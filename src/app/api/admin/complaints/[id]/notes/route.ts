import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/session";
import { isSameOriginRequest } from "@/lib/request-security";

export const dynamic = "force-dynamic";

const noteSchema = z.object({ body: z.string().trim().min(2).max(5000) });

export async function POST(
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
  const parsed = noteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a note between 2 and 5,000 characters." }, { status: 400 });
  }

  try {
    const note = await prisma.$transaction(async (tx) => {
      const complaint = await tx.complaint.findUnique({ where: { id: params.id }, select: { id: true } });
      if (!complaint) return null;
      const created = await tx.complaintNote.create({
        data: { complaintId: params.id, authorId: admin.id, body: parsed.data.body },
        include: { author: { select: { id: true, name: true, email: true } } },
      });
      await tx.complaintActivity.create({
        data: {
          complaintId: params.id,
          actorId: admin.id,
          type: "NOTE_ADDED",
          details: { noteId: created.id },
        },
      });
      return created;
    });
    if (!note) return NextResponse.json({ error: "Complaint not found." }, { status: 404 });
    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    console.error("Unable to add complaint note.", error);
    return NextResponse.json({ error: "Unable to add the note." }, { status: 500 });
  }
}
