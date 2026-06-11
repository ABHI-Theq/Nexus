import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ai } from '@/lib/gemini';
import csv from 'csv-parser';
import { Readable } from 'stream';

function bufferToStream(buffer: Buffer) {
  const stream = new Readable();
  stream.push(buffer);
  stream.push(null);
  return stream;
}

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
                          (err.message && err.message.includes('RESOURCE_EXHAUSTED'));

      if (isRateLimit && attempt < retries - 1) {
        const wait = initialDelayMs * Math.pow(2, attempt);
        console.warn(`Gemini API rate limit (429) hit. Retrying in ${wait}ms... (Attempt ${attempt + 1}/${retries})`);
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
    const formData = await req.formData();
    const userId = formData.get('userId') as string;
    const email = formData.get('email') as string;
    const connectionsFile = formData.get('connections') as File;
    const profileFile = formData.get('profile') as File;

    if (!userId || !email || !connectionsFile) {
      return NextResponse.json({ error: 'Missing account identifiers or connection data payloads.' }, { status: 400 });
    }

    // 1. Ensure the user record exists (Upsert)
    const systemUser = await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: { id: userId, email },
    });

    // 2. Parse Profile.csv if provided to hydrate user metadata
    if (profileFile) {
      const profileBuffer = Buffer.from(await profileFile.arrayBuffer());
      const profileRows: any[] = [];

      await new Promise<void>((resolve, reject) => {
        bufferToStream(profileBuffer)
          .pipe(csv())
          .on('data', (row) => {
            profileRows.push(row);
          })
          .on('end', () => resolve())
          .on('error', (err) => reject(err));
      });

      if (profileRows.length > 0) {
        const row = profileRows[0];
        const headline = row['Headline'] || row['headline'] || row['Summary'] || row['summary'] || null;
        const location = row['Geo Location'] || row['geo location'] || row['Location'] || row['location'] || null;
        if (headline || location) {
          await prisma.user.update({
            where: { id: systemUser.id },
            data: { 
              headline: headline ? String(headline) : undefined, 
              location: location ? String(location) : undefined 
            },
          });
        }
      }
    }

    // 3. Resilient Ingest: Dynamically scan for headers line (stripping metadata disclaimers)
    const connectionsBuffer = Buffer.from(await connectionsFile.arrayBuffer());
    const connectionsText = connectionsBuffer.toString('utf8');
    const lines = connectionsText.split(/\r?\n/);
    
    let headerIndex = -1;
    for (let i = 0; i < Math.min(lines.length, 10); i++) {
      const line = lines[i].toLowerCase();
      if (
        (line.includes('first name') && line.includes('last name')) ||
        (line.includes('firstname') && line.includes('lastname'))
      ) {
        headerIndex = i;
        break;
      }
    }

    let cleanConnectionsBuffer = connectionsBuffer;
    if (headerIndex !== -1) {
      const cleanCsvText = lines.slice(headerIndex).join('\n');
      cleanConnectionsBuffer = Buffer.from(cleanCsvText, 'utf8');
    } else {
      console.warn('Headers line not detected inside connections CSV. Direct ingestion mapping fallback active.');
    }

    const contactRows: any[] = [];
    await new Promise<void>((resolve, reject) => {
      bufferToStream(cleanConnectionsBuffer)
        .pipe(csv())
        .on('data', (row) => {
          const firstName = row['First Name'] || row['first name'] || row['FirstName'];
          const lastName = row['Last Name'] || row['last name'] || row['LastName'];
          if (firstName && lastName) {
            contactRows.push(row);
          }
        })
        .on('end', () => resolve())
        .on('error', (err) => reject(err));
    });

// 4. Decoupled Ingest: Fetch existing contacts to prevent duplicate database writes
    const existingContacts = await prisma.contact.findMany({
      where: { userId: systemUser.id },
      select: { firstName: true, lastName: true, company: true }
    });

    const existingSet = new Set(
      existingContacts.map(c => 
        `${(c.firstName || '').trim().toLowerCase()}|${(c.lastName || '').trim().toLowerCase()}|${(c.company || '').trim().toLowerCase()}`
      )
    );

    const newContactsToInsert = [];
    for (const row of contactRows) {
      const fName = (row['First Name'] || row['first name'] || row['FirstName'] || '').trim();
      const lName = (row['Last Name'] || row['last name'] || row['LastName'] || '').trim();
      const comp = (row['Company'] || row['company'] || 'Unspecified').trim();
      const pos = (row['Position'] || row['position'] || 'Unspecified').trim();
      const mail = (row['Email Address'] || row['email address'] || row['Email'] || '').trim() || null;
      const connOn = (row['Connected On'] || row['connected on'] || '').trim();
      const profileUrl = (row['URL'] || row['url'] || row['Url'] || row['Profile Url'] || row['Profile URL'] || '').trim() || null;
      const corpus = `${fName} ${lName} works as a ${pos} at ${comp}. Connected on ${connOn}.`;

      const key = `${fName.toLowerCase()}|${lName.toLowerCase()}|${comp.toLowerCase()}`;
      if (!existingSet.has(key)) {
        newContactsToInsert.push({
          userId: systemUser.id,
          firstName: fName,
          lastName: lName,
          email: mail,
          company: comp,
          position: pos,
          connectedOn: connOn,
          url: profileUrl,
          semanticDescription: corpus
        });
        existingSet.add(key);
      }
    }

    let contactsCreated = 0;
    if (newContactsToInsert.length > 0) {
      const batchRes = await prisma.contact.createMany({
        data: newContactsToInsert
      });
      contactsCreated = batchRes.count;
    }

    // Query pending count (un-embedded contacts) using raw SQL
    const pendingContactsRes = await prisma.$queryRawUnsafe<{ count: any }[]>(
      `SELECT COUNT(*)::bigint as count FROM "Contact" WHERE "userId" = $1 AND embedding IS NULL`,
      systemUser.id
    );
    const pendingCount = Number(pendingContactsRes[0]?.count || 0);

    return NextResponse.json({ 
      success: true, 
      contactsParsed: contactRows.length,
      contactsCreated: contactsCreated,
      pendingContacts: pendingCount
    });
  } catch (error: any) {
    console.error('Ingestion Core Fault:', error);
    return NextResponse.json({ error: error.message || 'Fatal error within processing stream.' }, { status: 500 });
  }
}