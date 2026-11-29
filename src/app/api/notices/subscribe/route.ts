import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ResendApiError,
  sendSubscriptionConfirmation,
  subscribeToNoticeSegment,
} from "@/lib/resend";

const subscriptionSchema = z.object({
  email: z.string().trim().email().max(254),
  consent: z.literal(true),
});

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 4096) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = subscriptionSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid email address and agree to receive notices." },
      { status: 400 },
    );
  }

  try {
    await subscribeToNoticeSegment(parsed.data.email.toLowerCase());
  } catch (error) {
    console.error(
      "Unable to save a notice subscriber in Resend.",
      error instanceof ResendApiError
        ? { status: error.status }
        : error instanceof Error
          ? error.message
          : "Unexpected error",
    );
    return NextResponse.json(
      { error: "Subscription is temporarily unavailable. Please try again later." },
      { status: 503 },
    );
  }

  try {
    await sendSubscriptionConfirmation(parsed.data.email.toLowerCase());
  } catch (error) {
    console.error(
      "Unable to send a notice subscription confirmation email.",
      error instanceof ResendApiError
        ? { status: error.status, message: error.message }
        : error instanceof Error
          ? error.message
          : "Unexpected error",
    );
    return NextResponse.json(
      {
        error:
          "Your subscription is active, but the confirmation email could not be sent. Please submit again to retry.",
        subscriptionSaved: true,
      },
      { status: 502 },
    );
  }

  return NextResponse.json(
    { ok: true, confirmationEmailSent: true },
    { status: 201 },
  );
}
