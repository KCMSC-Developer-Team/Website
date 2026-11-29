import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ResendApiError,
  unsubscribeFromNoticeEmails,
  verifyNoticeUnsubscribeToken,
} from "@/lib/resend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const unsubscribeSchema = z.object({
  email: z.string().trim().email().max(254),
  token: z.string().regex(/^[a-f0-9]{64}$/i),
});

const pageHeaders = {
  "Cache-Control": "no-store",
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  "Content-Type": "text/html; charset=utf-8",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

function pageResponse(title: string, content: string, status = 200) {
  return new NextResponse(
    `<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${title} | K C Model School &amp; College</title>
      </head>
      <body style="margin:0;background:#f1f4f1;padding:24px 12px;font-family:Arial,sans-serif;color:#24352c">
        <main style="max-width:560px;margin:8vh auto;border:1px solid #dce5dc;border-radius:10px;background:#fff;overflow:hidden">
          <header style="background:#0b5a40;padding:22px 26px;color:#fff;font-size:13px;font-weight:bold">K C Model School &amp; College</header>
          <section style="padding:26px">
            <h1 style="margin:0 0 12px;color:#173c2e;font-size:23px">${title}</h1>
            ${content}
          </section>
        </main>
      </body>
    </html>`,
    { status, headers: pageHeaders },
  );
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value : "";
}

async function validateToken(email: string, token: string) {
  try {
    return verifyNoticeUnsubscribeToken(email, token);
  } catch (error) {
    console.error(
      "Unable to validate a notice unsubscribe link.",
      error instanceof Error ? error.message : "Unexpected error",
    );
    return null;
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = unsubscribeSchema.safeParse({
    email: url.searchParams.get("email"),
    token: url.searchParams.get("token"),
  });
  if (!parsed.success) {
    return pageResponse(
      "Invalid unsubscribe link",
      "<p>This unsubscribe link is invalid. Please use the link in your latest notice email.</p>",
      400,
    );
  }

  const validToken = await validateToken(parsed.data.email, parsed.data.token);
  if (validToken === null) {
    return pageResponse(
      "Temporarily unavailable",
      "<p>We could not verify this link right now. Please try again later.</p>",
      503,
    );
  }
  if (!validToken) {
    return pageResponse(
      "Invalid unsubscribe link",
      "<p>This unsubscribe link is invalid. Please use the link in your latest notice email.</p>",
      400,
    );
  }

  return pageResponse(
    "Unsubscribe from notices",
    `<p>Confirm that you want to stop receiving KCMSC notice emails.</p>
    <p>নোটিশ ইমেইল পাওয়া বন্ধ করতে নিশ্চিত করুন।</p>
    <form method="post" action="/api/notices/unsubscribe">
      <input type="hidden" name="email" value="${escapeHtml(parsed.data.email)}" />
      <input type="hidden" name="token" value="${escapeHtml(parsed.data.token)}" />
      <button type="submit" style="min-height:44px;border:0;border-radius:5px;background:#176b45;padding:10px 18px;color:#fff;font-size:14px;font-weight:bold;cursor:pointer">Confirm unsubscribe</button>
    </form>`,
  );
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 4096) {
    return pageResponse("Invalid request", "<p>This request is too large.</p>", 413);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return pageResponse(
      "Invalid request",
      "<p>This unsubscribe request is invalid. Please use the link in your email.</p>",
      400,
    );
  }

  const url = new URL(request.url);
  const parsed = unsubscribeSchema.safeParse({
    email:
      getString(formData.get("email")) || url.searchParams.get("email"),
    token:
      getString(formData.get("token")) || url.searchParams.get("token"),
  });
  if (!parsed.success) {
    return pageResponse(
      "Invalid unsubscribe link",
      "<p>This unsubscribe link is invalid. Please use the link in your latest notice email.</p>",
      400,
    );
  }

  const validToken = await validateToken(parsed.data.email, parsed.data.token);
  if (validToken === null) {
    return pageResponse(
      "Temporarily unavailable",
      "<p>We could not verify this request right now. Please try again later.</p>",
      503,
    );
  }
  if (!validToken) {
    return pageResponse(
      "Invalid unsubscribe link",
      "<p>This unsubscribe link is invalid. Please use the link in your latest notice email.</p>",
      400,
    );
  }

  try {
    await unsubscribeFromNoticeEmails(parsed.data.email);
  } catch (error) {
    console.error(
      "Unable to unsubscribe a notice contact in Resend.",
      error instanceof ResendApiError
        ? { status: error.status }
        : error instanceof Error
          ? error.message
          : "Unexpected error",
    );
    return pageResponse(
      "Temporarily unavailable",
      "<p>We could not update your subscription. Please try again later.</p>",
      503,
    );
  }

  return pageResponse(
    "You are unsubscribed",
    "<p>You will no longer receive KCMSC notice emails at this address.</p><p>নোটিশ ইমেইল পাঠানো বন্ধ করা হয়েছে।</p>",
  );
}
