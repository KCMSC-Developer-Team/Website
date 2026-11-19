"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import { getUploadPath } from "@/lib/storage";
import {
  SITE_POPUP_ID,
  isValidCtaUrl,
  isValidSitePopupImageUrl,
  sitePopupFilename,
} from "@/lib/site-popup";

type ParsedPopup = {
  isActive: boolean;
  imageUrl: string | null;
  ctaLabelEn: string | null;
  ctaLabelBn: string | null;
  ctaUrl: string | null;
};

function clean(formData: FormData, key: string): string | null {
  const value = String(formData.get(key) ?? "").trim();
  return value === "" ? null : value;
}

// Returns either the cleaned values or an error code for the form to display.
function parseForm(formData: FormData): { data: ParsedPopup } | { error: string } {
  const data: ParsedPopup = {
    isActive: formData.get("isActive") === "on",
    imageUrl: clean(formData, "imageUrl"),
    ctaLabelEn: clean(formData, "ctaLabelEn"),
    ctaLabelBn: clean(formData, "ctaLabelBn"),
    ctaUrl: clean(formData, "ctaUrl"),
  };

  if (data.imageUrl && !isValidSitePopupImageUrl(data.imageUrl)) {
    return { error: "invalid_image" };
  }
  if (data.isActive && !data.imageUrl) {
    return { error: "missing_image" };
  }
  if (data.ctaUrl && !isValidCtaUrl(data.ctaUrl)) {
    return { error: "invalid_cta_url" };
  }
  if ((data.ctaLabelEn || data.ctaLabelBn) && !data.ctaUrl) {
    return { error: "cta_url_required" };
  }
  if (data.ctaUrl && !(data.ctaLabelEn || data.ctaLabelBn)) {
    return { error: "cta_label_required" };
  }

  return { data };
}

async function removePopupImage(url: string) {
  const filename = sitePopupFilename(url);
  if (!filename) return;
  await unlink(path.join(getUploadPath("site-popup"), filename)).catch(() => undefined);
}

export async function saveSitePopupAction(formData: FormData) {
  const actor = await requireAdmin();
  const parsed = parseForm(formData);

  if ("error" in parsed) {
    redirect(`/admin/site-popup?error=${parsed.error}`);
  }

  const { data } = parsed;
  const existing = await prisma.sitePopup.findUnique({
    where: { id: SITE_POPUP_ID },
    select: { imageUrl: true },
  });

  await prisma.sitePopup.upsert({
    where: { id: SITE_POPUP_ID },
    create: { id: SITE_POPUP_ID, ...data },
    update: data,
  });

  // The old poster file is removed only after the new settings are saved.
  if (existing?.imageUrl && existing.imageUrl !== data.imageUrl) {
    await removePopupImage(existing.imageUrl);
  }

  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "UPDATE_SITE_POPUP",
    targetType: "SitePopup",
    targetId: SITE_POPUP_ID,
  });

  revalidatePath("/admin/site-popup");
  redirect("/admin/site-popup?saved=1");
}
