import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  complaintSubmissionSchema,
  getComplaintReferenceId,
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

  try {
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
      },
    });

    return NextResponse.json({ referenceId }, {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Anonymous complaint submission failed.", error);
    return errorResponse("Your complaint could not be saved. Please try again.", 500);
  }
}
