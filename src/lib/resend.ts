import { createHmac, timingSafeEqual } from "node:crypto";
import { getPublicUploadUrl } from "@/lib/notice-image-url";

const RESEND_API_URL = "https://api.resend.com";
const DEFAULT_PUBLIC_APP_URL = "https://update.kcmsc.edu.bd";

type ResendContact = {
  id: string;
  email: string;
  unsubscribed: boolean;
};

type ResendBroadcast = {
  id: string;
  name: string;
  status: string;
};

type ResendList<T> = {
  data: T[];
  has_more: boolean;
};

type NoticeEmail = {
  id: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  imageUrls: string[];
};

export class ResendApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ResendApiError";
  }
}

function getApiKey() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");
  return apiKey;
}

function getSegmentId() {
  const segmentId = process.env.RESEND_SEGMENT_ID?.trim();
  if (!segmentId) throw new Error("RESEND_SEGMENT_ID is not configured.");
  return segmentId;
}

async function resendRequest<T>(
  endpoint: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`${RESEND_API_URL}${endpoint}`, {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(options.body === undefined
      ? {}
      : { body: JSON.stringify(options.body) }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new Error("Resend returned an invalid JSON response.");
      }
    }
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `Resend request failed with status ${response.status}.`;
    throw new ResendApiError(message, response.status);
  }

  if (typeof payload !== "object" || payload === null) {
    throw new Error("Resend returned an invalid response.");
  }
  return payload as T;
}

async function addContactToSegment(email: string, segmentId: string) {
  try {
    await resendRequest(
      `/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(segmentId)}`,
      { method: "POST" },
    );
  } catch (error) {
    if (error instanceof ResendApiError && error.status === 409) return;
    throw error;
  }
}

export async function subscribeToNoticeSegment(email: string) {
  const segmentId = getSegmentId();
  const contactPath = `/contacts/${encodeURIComponent(email)}`;

  let existing: ResendContact | null = null;
  try {
    existing = await resendRequest<ResendContact>(contactPath);
  } catch (error) {
    if (!(error instanceof ResendApiError) || error.status !== 404) throw error;
  }

  if (!existing) {
    try {
      await resendRequest("/contacts", {
        method: "POST",
        body: {
          email,
          unsubscribed: false,
          segments: [{ id: segmentId }],
        },
      });
      return "subscribed" as const;
    } catch (error) {
      if (!(error instanceof ResendApiError) || error.status !== 409) throw error;
    }
  }

  await resendRequest(contactPath, {
    method: "PATCH",
    body: { unsubscribed: false },
  });
  await addContactToSegment(email, segmentId);
  return "subscribed" as const;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeEmailBody(value: string) {
  return escapeHtml(value).replace(/\r?\n/g, "<br>");
}

function getPublicAppUrl() {
  const configuredUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || DEFAULT_PUBLIC_APP_URL;
  const appUrl = new URL(configuredUrl);
  if (appUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use HTTPS for notice emails.");
  }
  return appUrl;
}

function getNoticeLink(noticeId: string) {
  return new URL(
    `/en/notices/${encodeURIComponent(noticeId)}`,
    getPublicAppUrl(),
  ).toString();
}

function getKcmscLogoUrl() {
  return new URL("/kcmsc/kcmsc-logo.png", getPublicAppUrl()).toString();
}

function buildEmailHeader(subtitle: string) {
  const logoUrl = getKcmscLogoUrl();
  return `<div style="background:#0b5a40;padding:18px 26px;color:#fff">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td width="74" valign="middle" style="padding-right:14px">
          <img src="${escapeHtml(logoUrl)}" alt="K C Model School &amp; College logo" width="60" height="60" style="display:block;width:60px;height:60px;object-fit:contain;border:0;border-radius:6px;background:#fff;padding:3px" />
        </td>
        <td valign="middle">
          <p style="margin:0;color:#fff;font-size:15px;font-weight:bold;line-height:1.5">K C Model School &amp; College</p>
          <p style="margin:4px 0 0;color:#d9e8dc;font-size:12px;line-height:1.6">${escapeHtml(subtitle)}</p>
        </td>
      </tr>
    </table>
  </div>`;
}

function getUnsubscribeToken(email: string) {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret) throw new Error("AUTH_SECRET is not configured.");
  return createHmac("sha256", secret)
    .update(`kcmsc-notice-unsubscribe:${email.toLowerCase()}`)
    .digest("hex");
}

export function verifyNoticeUnsubscribeToken(email: string, token: string) {
  if (!/^[a-f0-9]{64}$/i.test(token)) return false;
  const expected = Buffer.from(getUnsubscribeToken(email), "hex");
  const supplied = Buffer.from(token, "hex");
  return (
    supplied.length === expected.length && timingSafeEqual(supplied, expected)
  );
}

function getUnsubscribeUrl(email: string) {
  const url = new URL("/api/notices/unsubscribe", getPublicAppUrl());
  url.searchParams.set("email", email);
  url.searchParams.set("token", getUnsubscribeToken(email));
  return url.toString();
}

function buildNoticeEmail(notice: NoticeEmail) {
  const url = getNoticeLink(notice.id);
  const images = notice.imageUrls
    .map((image) => {
      const imageUrl = new URL(getPublicUploadUrl(image));
      if (imageUrl.protocol !== "https:") {
        throw new Error("Notice email images must be publicly available over HTTPS.");
      }
      return `<img src="${escapeHtml(imageUrl.toString())}" alt="${escapeHtml(notice.titleEn)}" width="600" style="display:block;width:100%;height:auto;margin:0 0 16px;border:0;border-radius:6px" />`;
    })
    .join("");

  const html = `
    <div style="margin:0;background:#f1f4f1;padding:24px 12px;font-family:Arial,'Noto Sans Bengali',sans-serif;color:#24352c">
      <div style="max-width:640px;margin:0 auto;border:1px solid #dce5dc;border-radius:10px;background:#fff;overflow:hidden">
        ${buildEmailHeader("Official notice / অফিসিয়াল নোটিশ")}
        <div style="padding:26px">
          <h1 style="margin:0 0 12px;color:#173c2e;font-size:24px;line-height:1.35">${escapeHtml(notice.titleEn)}</h1>
          <p style="margin:0;color:#53645a;font-size:15px;line-height:1.8">${escapeEmailBody(notice.bodyEn)}</p>
          <hr style="height:1px;margin:24px 0;border:0;background:#e2e8e2" />
          <h2 style="margin:0 0 12px;color:#173c2e;font-size:21px;line-height:1.5">${escapeHtml(notice.titleBn)}</h2>
          <p style="margin:0;color:#53645a;font-size:15px;line-height:1.9">${escapeEmailBody(notice.bodyBn)}</p>
          ${images}
          <p style="margin:22px 0 0">
            <a href="${escapeHtml(url)}" style="display:inline-block;border-radius:5px;background:#176b45;padding:12px 18px;color:#fff;font-size:14px;font-weight:bold;text-decoration:none">View full notice / সম্পূর্ণ নোটিশ দেখুন</a>
          </p>
        </div>
        <div style="border-top:1px solid #e2e8e2;padding:18px 26px;color:#718078;font-size:12px;line-height:1.7">
          <p style="margin:0 0 8px">You are receiving this email because you subscribed to school notices.</p>
          <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#176b45">Unsubscribe from notices</a>
        </div>
      </div>
    </div>`;
  const text = [
    notice.titleEn,
    notice.bodyEn,
    notice.titleBn,
    notice.bodyBn,
    `Read the full notice: ${url}`,
    "Unsubscribe: {{{RESEND_UNSUBSCRIBE_URL}}}",
  ].join("\n\n");

  return { html, text, url };
}

function buildSubscriptionConfirmation(email: string) {
  const unsubscribeUrl = getUnsubscribeUrl(email);
  const html = `
    <div style="margin:0;background:#f1f4f1;padding:24px 12px;font-family:Arial,'Noto Sans Bengali',sans-serif;color:#24352c">
      <div style="max-width:600px;margin:0 auto;border:1px solid #dce5dc;border-radius:10px;background:#fff;overflow:hidden">
        ${buildEmailHeader("Email updates / ইমেইল আপডেট")}
        <div style="padding:26px">
          <h1 style="margin:0 0 12px;color:#173c2e;font-size:24px;line-height:1.35">Subscription confirmed / সাবস্ক্রিপশন নিশ্চিত হয়েছে</h1>
          <p style="margin:0;color:#35473c;font-size:15px;line-height:1.8">Thank you for subscribing to official school notices. You will receive an email when a new notice is published.</p>
          <p style="margin:14px 0 0;color:#35473c;font-size:15px;line-height:1.9">প্রতিষ্ঠানের নোটিশ পেতে সাবস্ক্রাইব করার জন্য ধন্যবাদ। নতুন নোটিশ প্রকাশিত হলে আপনি ইমেইল পাবেন।</p>
        </div>
        <div style="border-top:1px solid #e2e8e2;padding:18px 26px;color:#718078;font-size:12px;line-height:1.7">
          <p style="margin:0 0 12px">You can unsubscribe from future notices at any time.</p>
          <a href="${escapeHtml(unsubscribeUrl)}" style="display:inline-block;border-radius:5px;background:#176b45;padding:10px 16px;color:#fff;font-size:13px;font-weight:bold;text-decoration:none">Unsubscribe / আনসাবস্ক্রাইব</a>
        </div>
      </div>
    </div>`;
  const text = [
    "Subscription confirmed / সাবস্ক্রিপশন নিশ্চিত হয়েছে",
    "Thank you for subscribing to official school notices. You will receive an email when a new notice is published.",
    "প্রতিষ্ঠানের নোটিশ পেতে সাবস্ক্রাইব করার জন্য ধন্যবাদ। নতুন নোটিশ প্রকাশিত হলে আপনি ইমেইল পাবেন।",
    `Unsubscribe from notices: ${unsubscribeUrl}`,
  ].join("\n\n");

  return { html, text, unsubscribeUrl };
}

export async function sendSubscriptionConfirmation(email: string) {
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!from) throw new Error("RESEND_FROM_EMAIL is not configured.");

  const { html, text, unsubscribeUrl } =
    buildSubscriptionConfirmation(email);
  await resendRequest<{ id: string }>("/emails", {
    method: "POST",
    body: {
      from,
      to: [email],
      subject: "Subscription confirmed | K C Model School & College",
      html,
      text,
      headers: {
        "List-Unsubscribe": `<${unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    },
  });
}

export async function unsubscribeFromNoticeEmails(email: string) {
  await resendRequest(`/contacts/${encodeURIComponent(email)}`, {
    method: "PATCH",
    body: { unsubscribed: true },
  });
}

async function listNoticeBroadcasts(name: string) {
  const matches: ResendBroadcast[] = [];
  let after: string | undefined;

  while (true) {
    const query = new URLSearchParams({ limit: "100" });
    if (after) query.set("after", after);
    const page = await resendRequest<ResendList<ResendBroadcast>>(
      `/broadcasts?${query.toString()}`,
    );
    matches.push(...page.data.filter((broadcast) => broadcast.name === name));

    if (!page.has_more) return matches;
    const lastId = page.data.at(-1)?.id;
    if (!lastId || lastId === after) {
      throw new Error("Resend returned an invalid broadcast pagination cursor.");
    }
    after = lastId;
  }
}

export async function sendNoticeBroadcast(notice: NoticeEmail) {
  const segmentId = getSegmentId();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!from) throw new Error("RESEND_FROM_EMAIL is not configured.");

  const name = `KCMSC_NOTICE_${notice.id}`;
  const existing = await listNoticeBroadcasts(name);
  const alreadySent = existing.find((broadcast) =>
    ["sent", "scheduled", "sending"].includes(broadcast.status),
  );
  if (alreadySent) return "already_sent" as const;

  const draft = existing.find((broadcast) => broadcast.status === "draft");
  if (draft) {
    await resendRequest(`/broadcasts/${encodeURIComponent(draft.id)}/send`, {
      method: "POST",
    });
    return "sent" as const;
  }

  if (existing.length) {
    throw new Error(
      `The Resend broadcast for this notice has status "${existing[0]!.status}". Review it in Resend before retrying.`,
    );
  }

  const { html, text } = buildNoticeEmail(notice);
  const subject = notice.titleEn.replace(/[\r\n]+/g, " ").slice(0, 200);
  await resendRequest("/broadcasts", {
    method: "POST",
    body: {
      segment_id: segmentId,
      from,
      subject,
      name,
      html,
      text,
      send: true,
    },
  });
  return "sent" as const;
}
