import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/session";
import {
  complaintOrderBy,
  parseComplaintListQuery,
} from "@/lib/complaint-admin";
import {
  CATEGORY_LABELS,
  csvCell,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/complaint-config";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const query = parseComplaintListQuery(searchParams);
  const selectedIds = searchParams.get("ids")?.split(",").filter(Boolean) ?? [];
  if (selectedIds.length) {
    query.where = { ...query.where, id: { in: selectedIds } };
  }
  const includeNotes = searchParams.get("includeNotes") === "true";

  try {
    const complaints = await prisma.complaint.findMany({
      where: query.where,
      orderBy: complaintOrderBy(query.sort),
      take: 10000,
      include: {
        attachments: { select: { originalName: true } },
        notes: includeNotes
          ? {
              orderBy: { createdAt: "asc" },
              select: { body: true, createdAt: true },
            }
          : false,
      },
    });

    const headers = [
      "Reference ID",
      "Category",
      "Subject",
      "Description",
      "Location / Department",
      "Incident Date",
      "Relevant People / Positions",
      "Additional Information",
      "Submission Date",
      "Status",
      "Priority",
      "Archived",
      "Attachments",
      ...(includeNotes ? ["Administrative Notes"] : []),
    ];
    const rows = complaints.map((complaint) => {
      const values = [
        complaint.referenceId,
        CATEGORY_LABELS[complaint.category],
        complaint.subject,
        complaint.description,
        complaint.locationDepartment,
        complaint.incidentAt?.toISOString().slice(0, 10),
        complaint.involvedPeople,
        complaint.additionalInfo,
        complaint.createdAt.toISOString(),
        STATUS_LABELS[complaint.status],
        PRIORITY_LABELS[complaint.priority],
        complaint.isArchived ? "Yes" : "No",
        complaint.attachments.map((attachment) => attachment.originalName).join("; "),
        ...(includeNotes
          ? [
              complaint.notes
                .map((note) => `${note.createdAt.toISOString()}: ${note.body}`)
                .join("\n"),
            ]
          : []),
      ];
      return values.map(csvCell).join(",");
    });

    const csv = `\uFEFF${[headers.map(csvCell).join(","), ...rows].join("\r\n")}`;
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="anonymous-complaints.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Unable to export complaints.", error);
    return NextResponse.json({ error: "Unable to export complaints." }, { status: 500 });
  }
}
