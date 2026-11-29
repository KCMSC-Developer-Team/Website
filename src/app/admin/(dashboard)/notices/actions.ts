"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { unlink } from "node:fs/promises";
import { del } from "@vercel/blob";
import path from "node:path";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import { NOTICE_UPLOAD_DIR, noticeImageFilename, isNoticeBlobUrl, isValidNoticeImageUrl } from "@/lib/notice-images";
import { parseDhakaDate } from "@/lib/notice-format";
import { sendNoticeBroadcast } from "@/lib/resend";

// Only images this site uploaded to the notices folder can be attached.
const noticeImageUrl = z
  .string()
  .refine(isValidNoticeImageUrl, "Invalid image address");

const noticeSchema = z.object({
  titleEn: z.string().min(1, "English title is required"),
  titleBn: z.string().min(1, "Bangla title is required"),
  bodyEn: z.string().min(1, "English body is required"),
  bodyBn: z.string().min(1, "Bangla body is required"),
  isImportant: z.boolean(),
  isPublished: z.boolean(),
  noticeAt: z.date().nullable(),
  imageUrls: z.array(noticeImageUrl).max(10, "A notice can have up to 10 images")
}).superRefine((data, ctx) => {
  if (data.isPublished && !data.noticeAt) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["noticeAt"], message: "Set a publishing date before publishing." });
  }
  if (data.isPublished && data.imageUrls.length === 0) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["imageUrls"], message: "Add at least one image before publishing." });
  }
});

function parseForm(formData: FormData) {
  return noticeSchema.parse({
    titleEn: formData.get("titleEn"),
    titleBn: formData.get("titleBn"),
    bodyEn: formData.get("bodyEn"),
    bodyBn: formData.get("bodyBn"),
    isImportant: false,
    isPublished: formData.get("isPublished") === "on",
    noticeAt: parseDhakaDate(String(formData.get("noticeAt") ?? "")),
    imageUrls: formData.getAll("imageUrls").map(String).filter(Boolean)
  });
}

async function removeNoticeImages(urls: string[]) {
  for (const url of urls) {
    if (isNoticeBlobUrl(url)) {
      await del(url).catch((error) => {
        console.error("Unable to delete notice image from Vercel Blob.", error);
      });
      continue;
    }

    // Support cleanup of legacy images on VPS deployments.
    const filename = noticeImageFilename(url);
    if (filename) {
      await unlink(path.join(NOTICE_UPLOAD_DIR, filename)).catch(() => undefined);
    }
  }
}

function revalidateNotices() {
  revalidatePath("/admin/notices");
  revalidatePath("/en/notices");
  revalidatePath("/bn/notices");
  revalidatePath("/en");
  revalidatePath("/bn");
  revalidatePath("/en", "layout");
  revalidatePath("/bn", "layout");
}

async function deliverNoticeEmail(
  notice: {
    id: string;
    titleEn: string;
    titleBn: string;
    bodyEn: string;
    bodyBn: string;
    imageUrls: string[];
  },
  actor: { id: string; email: string },
) {
  try {
    const result = await sendNoticeBroadcast(notice);
    await logAudit({
      userId: actor.id,
      actorLabel: actor.email,
      action: result === "already_sent" ? "NOTICE_EMAIL_ALREADY_SENT" : "SEND_NOTICE_EMAIL",
      targetType: "Notice",
      targetId: notice.id,
    });
    return result;
  } catch (error) {
    console.error("Unable to send notice email to Resend subscribers.", {
      noticeId: notice.id,
      error: error instanceof Error ? error.message : error,
    });
    await logAudit({
      userId: actor.id,
      actorLabel: actor.email,
      action: "NOTICE_EMAIL_FAILED",
      targetType: "Notice",
      targetId: notice.id,
    });
    return "failed" as const;
  }
}

function emailResultQuery(result: Awaited<ReturnType<typeof deliverNoticeEmail>>) {
  return result === "failed" ? "failed" : result;
}

export async function createNoticeAction(formData: FormData) {
  const actor = await requireAdmin();
  const data = parseForm(formData);

  const notice = await prisma.notice.create({
    data: { ...data, publishedAt: data.isPublished ? new Date() : null }
  });

  const emailResult = data.isPublished
    ? await deliverNoticeEmail(notice, actor)
    : null;

  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "CREATE_NOTICE",
    targetType: "Notice",
    targetId: notice.id
  });

  revalidateNotices();
  redirect(
    emailResult
      ? `/admin/notices?email=${emailResultQuery(emailResult)}`
      : "/admin/notices",
  );
}

export async function updateNoticeAction(id: string, formData: FormData) {
  const actor = await requireAdmin();
  const data = parseForm(formData);
  const existing = await prisma.notice.findUniqueOrThrow({ where: { id } });

  const updatedNotice = await prisma.notice.update({
    where: { id },
    data: {
      ...data,
      publishedAt:
        data.isPublished && !existing.isPublished ? new Date() : existing.publishedAt
    }
  });

  const emailResult =
    data.isPublished && !existing.isPublished
      ? await deliverNoticeEmail(updatedNotice, actor)
      : null;

  // Images removed from this notice are deleted from disk.
  const removed = existing.imageUrls.filter((url) => !data.imageUrls.includes(url));
  await removeNoticeImages(removed);

  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "UPDATE_NOTICE",
    targetType: "Notice",
    targetId: id
  });

  revalidateNotices();
  redirect(
    emailResult
      ? `/admin/notices?email=${emailResultQuery(emailResult)}`
      : "/admin/notices",
  );
}

export async function sendNoticeEmailAction(formData: FormData) {
  const actor = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const notice = await prisma.notice.findUnique({ where: { id } });

  if (!notice?.isPublished) redirect("/admin/notices?email=unpublished");

  const result = await deliverNoticeEmail(notice, actor);
  revalidateNotices();
  redirect(`/admin/notices?email=${emailResultQuery(result)}`);
}

export async function deleteNoticeAction(formData: FormData) {
  const actor = await requireAdmin();
  const id = String(formData.get("id") ?? "");

  const existing = await prisma.notice.findUnique({
    where: { id },
    select: { imageUrls: true }
  });

  await prisma.notice.delete({ where: { id } });
  await removeNoticeImages(existing?.imageUrls ?? []);

  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "DELETE_NOTICE",
    targetType: "Notice",
    targetId: id
  });

  revalidateNotices();
}
