import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  complaintSubmissionSchema,
  getAttachmentType,
  getComplaintReferenceId,
  hasAttachmentSignature,
  MAX_COMPLAINT_ATTACHMENTS,
  MAX_COMPLAINT_ATTACHMENT_BYTES,
  removeComplaintAttachment,
  sanitizeAttachmentName,
  saveComplaintAttachment,
} from "@/lib/complaints";
import { isSameOriginRequest } from "@/lib/request-security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const submissionAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

function getRequestKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(request: Request): boolean {
  const key = getRequestKey(request);
  const now = Date.now();
  if (submissionAttempts.size > 5000) {
    for (const [attemptKey, entry] of submissionAttempts) {
      if (entry.resetAt <= now) submissionAttempts.delete(attemptKey);
    }
  }
  const entry = submissionAttempts.get(key);

  if (!entry || entry.resetAt <= now) {
    submissionAttempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return errorResponse("The request could not be verified. Please submit from this page.", 403);
  }

  if (isRateLimited(request)) {
    return errorResponse(
      "Too many submissions were received recently. Please wait before trying again.",
      429,
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse("The submitted form could not be read.");
  }

  if (String(form.get("website") ?? "").trim()) {
    return errorResponse("The submission could not be accepted.");
  }

  const parsed = complaintSubmissionSchema.safeParse({
    category: form.get("category"),
    subject: form.get("subject"),
    description: form.get("description"),
    locationDepartment: form.get("locationDepartment"),
    incidentDate: form.get("incidentDate"),
    involvedPeople: form.get("involvedPeople"),
    additionalInfo: form.get("additionalInfo"),
  });

  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message || "Please review the required fields.");
  }

  const files = form.getAll("attachments").filter((value): value is File => value instanceof File);
  if (files.some((file) => file.size === 0)) {
    return errorResponse("One of the selected files is empty.");
  }
  if (files.length > MAX_COMPLAINT_ATTACHMENTS) {
    return errorResponse(`You can attach up to ${MAX_COMPLAINT_ATTACHMENTS} files.`);
  }

  const preparedAttachments: Array<{
    originalName: string;
    storedName: string;
    mimeType: string;
    sizeBytes: number;
  }> = [];

  try {
    for (const file of files) {
      const attachmentType = getAttachmentType(file);
      if (!attachmentType) {
        return errorResponse("Attachments must be PDF, JPG, or PNG files.");
      }
      if (file.size > MAX_COMPLAINT_ATTACHMENT_BYTES) {
        return errorResponse("Each attachment must be 5 MB or smaller.");
      }

      const bytes = Buffer.from(await file.arrayBuffer());
      if (!hasAttachmentSignature(attachmentType.mimeType, bytes)) {
        return errorResponse("One of the selected files has an invalid or mismatched format.");
      }

      const saved = await saveComplaintAttachment(file, attachmentType.extension);
      preparedAttachments.push({
        originalName: sanitizeAttachmentName(file.name),
        storedName: saved.storedName,
        mimeType: attachmentType.mimeType,
        sizeBytes: file.size,
      });
    }

    const referenceId = getComplaintReferenceId();
    await prisma.complaint.create({
      data: {
        referenceId,
        category: parsed.data.category,
        subject: parsed.data.subject,
        description: parsed.data.description,
        locationDepartment: parsed.data.locationDepartment,
        incidentAt: parsed.data.incidentDate
          ? new Date(`${parsed.data.incidentDate}T00:00:00.000Z`)
          : null,
        involvedPeople: parsed.data.involvedPeople,
        additionalInfo: parsed.data.additionalInfo,
        attachments: {
          create: preparedAttachments,
        },
      },
    });

    return NextResponse.json({ referenceId }, {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    await Promise.all(
      preparedAttachments.map((attachment) =>
        removeComplaintAttachment(attachment.storedName).catch(() => undefined),
      ),
    );
    console.error("Anonymous complaint submission failed.", error);
    return errorResponse("Your complaint could not be saved. Please try again.", 500);
  }
}
