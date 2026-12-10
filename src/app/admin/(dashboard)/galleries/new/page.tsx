import { adminPageMetadata } from "@/lib/seo";
import { GalleryForm } from "../GalleryForm";
import { createGalleryAction } from "../actions";

export const metadata = adminPageMetadata("New Gallery | KCMSC Admin", "Create a gallery.");

export default function NewGalleryPage() {
  return (
    <div>
      <a href="/admin/galleries" className="mb-4 inline-block text-sm text-primary hover:underline">← All galleries</a>
      <h1 className="font-heading text-2xl text-ink">Create gallery</h1>
      <p className="mt-2 mb-6 text-sm text-ink-muted">Add photos, banners and YouTube videos, then publish when ready.</p>
      <GalleryForm action={createGalleryAction} />
    </div>
  );
}
