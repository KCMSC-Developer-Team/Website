"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import { GALLERY_KINDS, MAX_GALLERY_ITEMS, isValidGalleryImageUrl, parseYouTubeId } from "@/lib/gallery";

const itemSchema = z.object({
  kind: z.enum(GALLERY_KINDS),
  imageUrl: z.string().max(500).nullable().optional(),
  youtubeUrl: z.string().max(500).nullable().optional(),
  captionEn: z.string().trim().max(300).optional().default(""),
  captionBn: z.string().trim().max(300).optional().default(""),
});

const gallerySchema = z.object({
  titleEn: z.string().trim().min(1).max(180),
  titleBn: z.string().trim().min(1).max(180),
  summaryEn: z.string().trim().max(600).optional().default(""),
  summaryBn: z.string().trim().max(600).optional().default(""),
  sortOrder: z.coerce.number().int().min(-9999).max(9999).default(0),
  isPublished: z.boolean(),
  items: z.array(itemSchema).max(MAX_GALLERY_ITEMS),
});

function parse(form: FormData) {
  const rawItems = String(form.get("items") || "[]");
  let parsedItems: unknown;
  try {
    parsedItems = JSON.parse(rawItems);
  } catch {
    throw new Error("The gallery items could not be read. Please try again.");
  }

  const raw = gallerySchema.parse({
    titleEn: form.get("titleEn"),
    titleBn: form.get("titleBn"),
    summaryEn: form.get("summaryEn") || "",
    summaryBn: form.get("summaryBn") || "",
    sortOrder: form.get("sortOrder") || 0,
    isPublished: form.get("isPublished") === "on",
    items: parsedItems,
  });

  const items = raw.items.map((item, index) => {
    if (item.kind === "VIDEO") {
      const youtubeId = parseYouTubeId(item.youtubeUrl ?? "");
      if (!youtubeId) throw new Error("Videos must be YouTube links (youtube.com or youtu.be).");
      return {
        kind: item.kind,
        imageUrl: null,
        youtubeId,
        captionEn: item.captionEn || null,
        captionBn: item.captionBn || null,
        sortOrder: index,
      };
    }
    const imageUrl = item.imageUrl ?? "";
    if (!isValidGalleryImageUrl(imageUrl)) {
      throw new Error("Each photo and banner must be uploaded through the image picker.");
    }
    return {
      kind: item.kind,
      imageUrl,
      youtubeId: null,
      captionEn: item.captionEn || null,
      captionBn: item.captionBn || null,
      sortOrder: index,
    };
  });

  return {
    titleEn: raw.titleEn,
    titleBn: raw.titleBn,
    summaryEn: raw.summaryEn || null,
    summaryBn: raw.summaryBn || null,
    sortOrder: raw.sortOrder,
    isPublished: raw.isPublished,
    items,
  };
}

function refresh() {
  for (const path of ["/admin/galleries", "/en/gallery", "/bn/gallery"]) revalidatePath(path);
}

export async function createGalleryAction(form: FormData) {
  const actor = await requireAdmin();
  const { items, ...data } = parse(form);
  const gallery = await prisma.gallery.create({ data: { ...data, items: { create: items } } });
  await logAudit({ userId: actor.id, actorLabel: actor.email, action: "CREATE_GALLERY", targetType: "Gallery", targetId: gallery.id });
  refresh();
  redirect("/admin/galleries");
}

export async function updateGalleryAction(id: string, form: FormData) {
  const actor = await requireAdmin();
  const { items, ...data } = parse(form);
  await prisma.gallery.update({
    where: { id },
    data: { ...data, items: { deleteMany: {}, create: items } },
  });
  await logAudit({ userId: actor.id, actorLabel: actor.email, action: "UPDATE_GALLERY", targetType: "Gallery", targetId: id });
  refresh();
  redirect("/admin/galleries");
}

export async function deleteGalleryAction(form: FormData) {
  const actor = await requireAdmin();
  const id = String(form.get("id") || "");
  if (!id) return;
  await prisma.gallery.delete({ where: { id } });
  await logAudit({ userId: actor.id, actorLabel: actor.email, action: "DELETE_GALLERY", targetType: "Gallery", targetId: id });
  refresh();
}
