import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/session";
import { COMPLAINT_PRIORITIES, COMPLAINT_STATUSES } from "@/lib/complaint-config";
import { isSameOriginRequest } from "@/lib/request-security";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  status: z.enum(COMPLAINT_STATUSES).optional(),
  priority: z.enum(COMPLAINT_PRIORITIES).optional(),
  isArchived: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const complaint = await prisma.complaint.findUnique({
    where: { id: params.id },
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

  if (!complaint) return NextResponse.json({ error: "Complaint not found." }, { status: 404 });
  return NextResponse.json({ complaint }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "The request could not be verified." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success || Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "Select a valid update." }, { status: 400 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const current = await tx.complaint.findUnique({ where: { id: params.id } });
      if (!current) return null;

      const updated = await tx.complaint.update({
        where: { id: params.id },
        data: parsed.data,
      });

      const activities = [];
      if (parsed.data.status && parsed.data.status !== current.status) {
        activities.push({
          complaintId: params.id,
          actorId: admin.id,
          type: "STATUS_CHANGED" as const,
          details: { from: current.status, to: parsed.data.status },
        });
        if (parsed.data.status === "RESOLVED") {
          activities.push({
            complaintId: params.id,
            actorId: admin.id,
            type: "RESOLUTION_UPDATED" as const,
            details: { status: parsed.data.status },
          });
        }
      }
      if (parsed.data.priority && parsed.data.priority !== current.priority) {
        activities.push({
          complaintId: params.id,
          actorId: admin.id,
          type: "PRIORITY_CHANGED" as const,
          details: { from: current.priority, to: parsed.data.priority },
        });
      }
      if (parsed.data.isArchived !== undefined && parsed.data.isArchived !== current.isArchived) {
        activities.push({
          complaintId: params.id,
          actorId: admin.id,
          type: parsed.data.isArchived ? ("ARCHIVED" as const) : ("RESTORED" as const),
          details: { archived: parsed.data.isArchived },
        });
      }
      if (activities.length) await tx.complaintActivity.createMany({ data: activities });
      return updated;
    });

    if (!result) return NextResponse.json({ error: "Complaint not found." }, { status: 404 });
    return NextResponse.json({ complaint: result });
  } catch (error) {
    console.error("Unable to update complaint.", error);
    return NextResponse.json({ error: "Unable to update the complaint." }, { status: 500 });
  }
}
