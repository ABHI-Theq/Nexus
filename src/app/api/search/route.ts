import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ai } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const { userId, query } = await req.json();

    if (!userId || !query) {
      return NextResponse.json({ error: 'Missing user identification or query string parameters.' }, { status: 400 });
    }

    // Vectorize search strings via identical model configuration
    const embeddingRes = await ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: query,
      config: { outputDimensionality: 768 },
    });

    // Safe extraction for different SDK response formats
    let queryVector: number[] | undefined = undefined;
    if ((embeddingRes as any).embedding?.values) {
      queryVector = (embeddingRes as any).embedding.values;
    } else if ((embeddingRes as any).embeddings?.[0]?.values) {
      queryVector = (embeddingRes as any).embeddings[0].values;
    }

    if (!queryVector || queryVector.length !== 768) {
      throw new Error("Search calculation index broken: failed to generate query vector.");
    }

    const vectorString = `[${queryVector.join(',')}]`;

    // Calculate proximity metrics directly inside Postgres via native operators
    const matchedRecords: any[] = await prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        "firstName", 
        "lastName", 
        email, 
        company, 
        position, 
        "connectedOn", 
        "semanticDescription",
        1 - (embedding <=> $1::vector) AS similarity
      FROM "Contact"
      WHERE "userId" = $2 AND 1 - (embedding <=> $1::vector) > 0.20
      ORDER BY embedding <=> $1::vector ASC
      LIMIT 12;
    `, vectorString, userId);

    return NextResponse.json({ results: matchedRecords });
  } catch (error: any) {
    console.error('Search Engine Processing Exception:', error);
    return NextResponse.json({ error: error.message || 'Database vector query calculation error.' }, { status: 500 });
  }
}