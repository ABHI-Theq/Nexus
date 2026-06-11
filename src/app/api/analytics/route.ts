import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    // 1. Top Companies (group-by + count)
    const companyAggr = await prisma.contact.groupBy({
      by: ['company'],
      where: { userId },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 6,
    });

    const topCompanies = companyAggr.map(item => ({
      name: item.company || 'Unspecified',
      count: item._count.id,
    }));

    // 2. Top Positions (group-by + count)
    const positionAggr = await prisma.contact.groupBy({
      by: ['position'],
      where: { userId },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 6,
    });

    const topPositions = positionAggr.map(item => ({
      name: item.position || 'Unspecified',
      count: item._count.id,
    }));

    // 3. Connection Timeline (parse Connected On values to build timeline trends)
    const rawTimeline = await prisma.contact.findMany({
      where: { userId },
      select: {
        connectedOn: true,
      },
    });

    const timelineMap: Record<string, number> = {};
    rawTimeline.forEach((item) => {
      const dateStr = item.connectedOn;
      if (!dateStr) return;

      // Extract year or month-year. Standard LinkedIn Connected On typically: "12-Mar-2023" or similar.
      // Let's extract the year for high-level yearly timelines, and month-year for detailed timelines.
      // We can try to split by dash, space, or comma.
      // E.g. "12-Mar-2023" -> parts: ["12", "Mar", "2023"]. Year is "2023".
      // E.g. "Mar 12, 2023" -> part: "2023".
      // Let's implement a robust parser.
      let year = 'Unknown';
      const cleanDate = dateStr.trim();
      const match = cleanDate.match(/\b(20\d{2}|19\d{2})\b/);
      if (match) {
        year = match[1];
      }

      timelineMap[year] = (timelineMap[year] || 0) + 1;
    });

    // Convert to sorted array
    const timeline = Object.keys(timelineMap)
      .map(year => ({
        year,
        count: timelineMap[year],
      }))
      .filter(item => item.year !== 'Unknown')
      .sort((a, b) => a.year.localeCompare(b.year));

    return NextResponse.json({
      topCompanies,
      topPositions,
      timeline,
      totalCount: rawTimeline.length,
    });
  } catch (error: any) {
    console.error('Analytics Fetch Error:', error);
    return NextResponse.json({ error: error.message || 'Database analytics failure.' }, { status: 500 });
  }
}
