import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '../../../../prisma/generated/client';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '20'));
    const skip = (page - 1) * limit;

    const companyFilter = searchParams.get('company') || '';
    const positionFilter = searchParams.get('position') || '';
    const searchFilter = searchParams.get('search') || '';
    const sort = searchParams.get('sort') || 'name_asc';

    // Construct query conditions
    const whereClause: Prisma.ContactWhereInput = {
      userId: userId,
    };

    if (companyFilter) {
      whereClause.company = { contains: companyFilter, mode: 'insensitive' };
    }

    if (positionFilter) {
      whereClause.position = { contains: positionFilter, mode: 'insensitive' };
    }

    if (searchFilter) {
      whereClause.OR = [
        { firstName: { contains: searchFilter, mode: 'insensitive' } },
        { lastName: { contains: searchFilter, mode: 'insensitive' } },
        { company: { contains: searchFilter, mode: 'insensitive' } },
        { position: { contains: searchFilter, mode: 'insensitive' } },
      ];
    }

    // Determine sorting
    let orderByClause: Prisma.ContactOrderByWithRelationInput = { firstName: 'asc' };
    if (sort === 'name_desc') {
      orderByClause = { firstName: 'desc' };
    } else if (sort === 'date_desc') {
      orderByClause = { createdAt: 'desc' };
    } else if (sort === 'date_asc') {
      orderByClause = { createdAt: 'asc' };
    }

    // Fetch total matching records & items
    const [total, contacts] = await Promise.all([
      prisma.contact.count({ where: whereClause }),
      prisma.contact.findMany({
        where: whereClause,
        orderBy: orderByClause,
        skip,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      contacts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Contacts Retrieval Error:', error);
    return NextResponse.json({ error: error.message || 'Database query failed.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    // Delete all contacts associated with the user
    const deleteResult = await prisma.contact.deleteMany({
      where: { userId: userId },
    });

    // Reset user location and headline as well to clear ingestion footprint completely
    await prisma.user.update({
      where: { id: userId },
      data: { headline: null, location: null },
    });

    return NextResponse.json({ success: true, count: deleteResult.count });
  } catch (error: any) {
    console.error('Contacts Clear Ingestion Index Error:', error);
    return NextResponse.json({ error: error.message || 'Database execution failed.' }, { status: 500 });
  }
}
