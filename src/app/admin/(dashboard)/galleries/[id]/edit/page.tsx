import { adminPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { GalleryForm } from "../../GalleryForm";
import { updateGalleryAction } from "../../actions";

export const metadata = adminPageMetadata("Edit Gallery | KCMSC Admin", "Edit a gallery.");

export default async function EditGalleryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gallery = await prisma.gallery.findUnique({
    where: { id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });
  if (!gallery) notFound();

  const action = updateGalleryAction.bind(null, gallery.id);
  return (
    <div>
      <a href="/admin/galleries" className="mb-4 inline-block text-sm text-primary hover:underline">← All galleries</a>
      <h1 className="font-heading text-2xl text-ink">Edit gallery</h1>
      <p className="mt-2 mb-6 text-sm text-ink-muted">Changes appear on the public Gallery page once the gallery is published.</p>
      <GalleryForm action={action} defaults={gallery} />
    </div>
  );
}
