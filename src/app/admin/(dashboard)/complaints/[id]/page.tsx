import { adminPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { ComplaintDetailClient } from "./ComplaintDetailClient";

export const metadata = adminPageMetadata("Complaint Details | KCMSC Admin", "Review a complaint and its administrative history.");

export const dynamic = "force-dynamic";

export default async function ComplaintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const complaint = await prisma.complaint.findUnique({
    where: { id },
    include: {
      attachments: { orderBy: { createdAt: "asc" } },
      notes: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { id: true, name: true, email: true } } },
      },
      activities: {
        orderBy: { createdAt: "desc" },
        include: { actor: { select: { id: true, name: true, email: true } } },
      },
    },
  });
  if (!complaint) notFound();

  return (
    <ComplaintDetailClient
      complaint={{
        ...complaint,
        incidentAt: complaint.incidentAt?.toISOString() ?? null,
        createdAt: complaint.createdAt.toISOString(),
        updatedAt: complaint.updatedAt.toISOString(),
        attachments: complaint.attachments.map((attachment) => ({
          ...attachment,
          createdAt: attachment.createdAt.toISOString(),
        })),
        notes: complaint.notes.map((note) => ({
          ...note,
          createdAt: note.createdAt.toISOString(),
        })),
        activities: complaint.activities.map((activity) => ({
          ...activity,
          createdAt: activity.createdAt.toISOString(),
          details: activity.details as unknown,
        })),
      }}
    />
  );
}
