import { adminPageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import {
  complaintOrderBy,
  complaintSelectForList,
  parseComplaintListQuery,
} from "@/lib/complaint-admin";
import { ComplaintsDashboard } from "./ComplaintsDashboard";

export const metadata = adminPageMetadata("Complaints & Reports | KCMSC Admin", "Manage anonymous complaints and reports.");

export const dynamic = "force-dynamic";

export default async function ComplaintsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const rawParams = await searchParams;
  const params = new URLSearchParams();
  Object.entries(rawParams).forEach(([key, value]) => {
    if (typeof value === "string") params.set(key, value);
  });
  const query = parseComplaintListQuery(params);

  const [complaints, total, statusStats, totalComplaints, urgentHigh] = await Promise.all([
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
    prisma.complaint.count({ where: { isArchived: false } }),
    prisma.complaint.count({
      where: { isArchived: false, priority: { in: ["HIGH", "URGENT"] } },
    }),
  ]);

  const statusCounts = Object.fromEntries(
    statusStats.map((entry) => [entry.status, entry._count._all]),
  );
  const serializedComplaints = complaints.map((complaint) => ({
    ...complaint,
    incidentAt: complaint.incidentAt?.toISOString() ?? null,
    createdAt: complaint.createdAt.toISOString(),
    updatedAt: complaint.updatedAt.toISOString(),
  }));
  const filters = Object.fromEntries(params.entries());

  return (
    <ComplaintsDashboard
      complaints={serializedComplaints}
      summary={{
        total: totalComplaints,
        new: statusCounts.NEW || 0,
        underReview: statusCounts.UNDER_REVIEW || 0,
        investigating: statusCounts.INVESTIGATING || 0,
        resolved: statusCounts.RESOLVED || 0,
        dismissed: statusCounts.DISMISSED || 0,
        urgentHigh,
      }}
      pagination={{
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
      }}
      filters={filters}
      baseQuery={params.toString()}
    />
  );
}
