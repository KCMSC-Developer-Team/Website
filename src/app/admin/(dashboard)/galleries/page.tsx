import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteGalleryAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";

export const metadata = adminPageMetadata("Galleries | KCMSC Admin", "Manage galleries.");

export default async function GalleriesPage() {
  const galleries = await prisma.gallery.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { items: { select: { kind: true } } },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[.18em] text-primary">Content</p>
          <h1 className="mt-2 font-heading text-2xl text-ink">Galleries</h1>
          <p className="mt-1 text-sm text-ink-muted">Create photo collections, banners and YouTube video galleries for the public Gallery page.</p>
        </div>
        <Link href="/admin/galleries/new" className="bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-dark">Create gallery +</Link>
      </div>

      {!galleries.length ? (
        <p className="mt-8 border border-dashed border-border p-8 text-center text-sm text-ink-muted">No galleries yet. Create your first gallery to populate the Gallery page.</p>
      ) : (
        <div className="mt-6 divide-y divide-border border border-border bg-white">
          {galleries.map((gallery) => {
            const counts = gallery.items.reduce(
              (acc, item) => ({ ...acc, [item.kind]: (acc[item.kind] ?? 0) + 1 }),
              {} as Record<string, number>,
            );
            return (
              <article key={gallery.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-medium text-ink">{gallery.titleEn}</h2>
                    <span className={`text-[12px] uppercase tracking-wider ${gallery.isPublished ? "text-primary" : "text-ink-muted"}`}>
                      {gallery.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    {gallery.items.length} items · {counts.PHOTO ?? 0} photos · {counts.BANNER ?? 0} banners · {counts.VIDEO ?? 0} videos
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <Link href={`/admin/galleries/${gallery.id}/edit`} className="text-sm text-primary hover:underline">Edit</Link>
                  <ConfirmDeleteForm
                    action={deleteGalleryAction}
                    id={gallery.id}
                    message={`Delete the gallery "${gallery.titleEn}" and its items?`}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
