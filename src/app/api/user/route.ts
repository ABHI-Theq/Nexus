import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return NextResponse.json({ 
        user: {
          id: userId,
          email: '',
          headline: null,
          location: null,
          _count: { contacts: 0 }
        },
        totalContacts: 0,
        embeddedContacts: 0,
        pendingContacts: 0
      });
    }

    // Query contact counts (using raw SQL query for pgvector column)
    const [totalContacts, embeddedContacts] = await Promise.all([
      prisma.contact.count({
        where: { userId }
      }),
      prisma.$queryRawUnsafe<{ count: any }[]>(
        `SELECT COUNT(*)::bigint as count FROM "Contact" WHERE "userId" = $1 AND embedding IS NOT NULL`,
        userId
      ).then(res => Number(res[0]?.count || 0))
    ]);

    const pendingContacts = totalContacts - embeddedContacts;

    return NextResponse.json({
      user: {
        ...user,
        _count: {
          contacts: totalContacts
        }
      },
      totalContacts,
      embeddedContacts,
      pendingContacts
    });
  } catch (error: any) {
    console.error('User Metadata Retrieval Fault:', error);
    return NextResponse.json({ error: error.message || 'Database error.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    const { headline, location } = await req.json();

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        headline: headline !== undefined ? String(headline) : undefined,
        location: location !== undefined ? String(location) : undefined,
      },
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error: any) {
    console.error('User Metadata Update Fault:', error);
    return NextResponse.json({ error: error.message || 'Database update failed.' }, { status: 500 });
  }
}
