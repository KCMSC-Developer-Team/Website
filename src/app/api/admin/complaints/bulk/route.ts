import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/session";
import { COMPLAINT_PRIORITIES, COMPLAINT_STATUSES } from "@/lib/complaint-config";
import { isSameOriginRequest } from "@/lib/request-security";

export const dynamic = "force-dynamic";

const bulkSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("status"),
    ids: z.array(z.string().min(1)).min(1).max(100),
    value: z.enum(COMPLAINT_STATUSES),
  }),
  z.object({
    action: z.literal("priority"),
    ids: z.array(z.string().min(1)).min(1).max(100),
    value: z.enum(COMPLAINT_PRIORITIES),
  }),
  z.object({
    action: z.literal("archive"),
    ids: z.array(z.string().min(1)).min(1).max(100),
    value: z.boolean(),
  }),
]);

export async function POST(request: Request) {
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
  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Select valid complaints and an action." }, { status: 400 });
  }

  try {
    const updatedCount = await prisma.$transaction(async (tx) => {
      const complaints = await tx.complaint.findMany({
        where: { id: { in: parsed.data.ids } },
        select: { id: true, status: true, priority: true, isArchived: true },
      });

      for (const complaint of complaints) {
        if (parsed.data.action === "status") {
          if (complaint.status === parsed.data.value) continue;
          await tx.complaint.update({
            where: { id: complaint.id },
            data: { status: parsed.data.value },
          });
          await tx.complaintActivity.create({
            data: {
              complaintId: complaint.id,
              actorId: admin.id,
              type: "STATUS_CHANGED",
              details: { from: complaint.status, to: parsed.data.value },
            },
          });
          if (parsed.data.value === "RESOLVED") {
            await tx.complaintActivity.create({
              data: {
                complaintId: complaint.id,
                actorId: admin.id,
                type: "RESOLUTION_UPDATED",
                details: { status: parsed.data.value },
              },
            });
          }
        } else if (parsed.data.action === "priority") {
          if (complaint.priority === parsed.data.value) continue;
          await tx.complaint.update({
            where: { id: complaint.id },
            data: { priority: parsed.data.value },
          });
          await tx.complaintActivity.create({
            data: {
              complaintId: complaint.id,
              actorId: admin.id,
              type: "PRIORITY_CHANGED",
              details: { from: complaint.priority, to: parsed.data.value },
            },
          });
        } else if (complaint.isArchived !== parsed.data.value) {
          await tx.complaint.update({
            where: { id: complaint.id },
            data: { isArchived: parsed.data.value },
          });
          await tx.complaintActivity.create({
            data: {
              complaintId: complaint.id,
              actorId: admin.id,
              type: parsed.data.value ? "ARCHIVED" : "RESTORED",
              details: { archived: parsed.data.value },
            },
          });
        }
      }
      return complaints.length;
    });

    return NextResponse.json({ updated: updatedCount });
  } catch (error) {
    console.error("Unable to perform complaint bulk action.", error);
    return NextResponse.json({ error: "Unable to complete the bulk action." }, { status: 500 });
  }
}
