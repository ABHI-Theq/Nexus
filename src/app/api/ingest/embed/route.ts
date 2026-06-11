import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ai } from '@/lib/gemini';

// Exponential backoff retry helper for Gemini API calls
async function embedContentWithRetry(aiClient: any, contents: string[], retries = 5, initialDelayMs = 2000) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await aiClient.models.embedContent({
        model: 'gemini-embedding-001',
        contents,
        config: { outputDimensionality: 768 },
      });
    } catch (err: any) {
      const isRateLimit = err.status === 429 || 
                          (err.message && err.message.includes('429')) || 
                          (err.message && err.message.includes('quota')) ||
                          (err.message && err.message.includes('RESOURCE_EXHAUSTED')) ||
                          (err.message && err.message.includes('Rate limit'));

      if (isRateLimit && attempt < retries - 1) {
        const wait = initialDelayMs * Math.pow(2, attempt);
        console.warn(`Gemini API rate limit (429) hit inside embed endpoint. Retrying in ${wait}ms... (Attempt ${attempt + 1}/${retries})`);
        await new Promise(resolve => setTimeout(resolve, wait));
      } else {
        throw err;
      }
    }
  }
  throw new Error(`Failed to generate embeddings after ${retries} attempts due to rate limiting.`);
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    // Fetch batch of 15 contacts missing vector embeddings
    const contacts = await prisma.$queryRawUnsafe<{ id: string; semanticDescription: string }[]>(
      `SELECT id, "semanticDescription" FROM "Contact" WHERE "userId" = $1 AND embedding IS NULL LIMIT $2`,
      userId,
      15
    );

    if (contacts.length === 0) {
      return NextResponse.json({
        success: true,
        embeddedCount: 0,
        remainingCount: 0
      });
    }

    const contents = contacts.map(c => c.semanticDescription || '');

    // Multi-content batch request using Google Gen AI SDK + retry backoff wrapper
    const embeddingRes = await embedContentWithRetry(ai, contents);

    // Safely extract multiple embeddings from SDK response structures
    let embeddingsList: any[] = [];
    if (Array.isArray((embeddingRes as any).embeddings)) {
      embeddingsList = (embeddingRes as any).embeddings;
    } else if (Array.isArray((embeddingRes as any).embedding)) {
      embeddingsList = (embeddingRes as any).embedding;
    } else if ((embeddingRes as any).embedding?.values) {
      embeddingsList = [(embeddingRes as any).embedding];
    }

    // Save pgvector coordinates back to PostgreSQL
    for (let j = 0; j < contacts.length; j++) {
      const contact = contacts[j];
      const embeddingObj = embeddingsList[j];
      const embeddingVector = embeddingObj?.values;

      if (!embeddingVector || embeddingVector.length !== 768) {
        console.warn(`Skipped profile vector initialization for contact ID: ${contact.id}`);
        continue;
      }

      const vectorString = `[${embeddingVector.join(',')}]`;
      await prisma.$executeRawUnsafe(
        `UPDATE "Contact" SET embedding = $1::vector WHERE id = $2`,
        vectorString,
        contact.id
      );
    }

    // Query updated pending count
    const remainingRes = await prisma.$queryRawUnsafe<{ count: any }[]>(
      `SELECT COUNT(*)::bigint as count FROM "Contact" WHERE "userId" = $1 AND embedding IS NULL`,
      userId
    );
    const remainingCount = Number(remainingRes[0]?.count || 0);

    return NextResponse.json({
      success: true,
      embeddedCount: contacts.length,
      remainingCount
    });
  } catch (error: any) {
    console.error('Batch embedding generation endpoint exception:', error);
    return NextResponse.json({ error: error.message || 'Fatal error within vector embedding batch handler.' }, { status: 500 });
  }
}
