import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/session";
import {
  complaintOrderBy,
  complaintSelectForList,
  parseComplaintListQuery,
} from "@/lib/complaint-admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const query = parseComplaintListQuery(searchParams);

  try {
    const [complaints, total, stats] = await Promise.all([
      prisma.complaint.findMany({
        where: query.where,
        orderBy: complaintOrderBy(query.sort),
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        select: complaintSelectForList(),
      }),
      prisma.complaint.count({ where: query.where }),
      prisma.complaint.groupBy({
        by: ["status"],
        where: { isArchived: false },
        _count: { _all: true },
      }),
    ]);

    const statusCounts = Object.fromEntries(
      stats.map((entry) => [entry.status, entry._count._all]),
    );
    const [totalComplaints, urgentHigh] = await Promise.all([
      prisma.complaint.count({ where: { isArchived: false } }),
      prisma.complaint.count({
        where: {
          isArchived: false,
          priority: { in: ["HIGH", "URGENT"] },
        },
      }),
    ]);

    return NextResponse.json({
      complaints,
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
      },
      summary: {
        total: totalComplaints,
        new: statusCounts.NEW || 0,
        underReview: statusCounts.UNDER_REVIEW || 0,
        investigating: statusCounts.INVESTIGATING || 0,
        resolved: statusCounts.RESOLVED || 0,
        dismissed: statusCounts.DISMISSED || 0,
        urgentHigh,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to list complaints.", error);
    return NextResponse.json({ error: "Unable to load complaints." }, { status: 500 });
  }
}
