import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteCareerAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";

function formatDate(date: Date | null) {
  if (!date) return "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export const metadata = adminPageMetadata("Careers | KCMSC Admin", "Manage career vacancies.");

export default async function CareersListPage() {
  const careers = await prisma.career.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  const published = careers.filter((career) => career.isPublished).length;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#7c847d]">
            Recruitment
          </p>

          <h1 className="mt-1 font-heading text-2xl text-ink">Careers</h1>

          <p className="mt-1 text-sm text-ink-muted">
            Post vacancies with an image, publish date, deadline and an apply link.
          </p>
        </div>

        <Link
          href="/admin/careers/new"
          className="inline-flex w-fit rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-dark"
        >
          New vacancy
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-ink-muted">Vacancies</p>
          <p className="mt-2 font-heading text-3xl text-ink">{careers.length}</p>
          <p className="mt-1 text-xs text-ink-muted">All posts, published and draft.</p>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-ink-muted">Published</p>
          <p className="mt-2 font-heading text-3xl text-ink">{published}</p>
          <p className="mt-1 text-xs text-ink-muted">Visible on the public Careers page.</p>
        </div>
      </div>

      {careers.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-border p-10 text-center text-ink-muted">
          No vacancies yet. Post the first one.
        </p>
      ) : (
        <div className="mt-8 space-y-4">
          {careers.map((career) => (
            <section
              key={career.id}
              className="flex flex-col gap-4 rounded-xl border border-border bg-white p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-4">
                {career.imageData ? (
                  <img src={career.imageData} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-[#efeee7] text-xs text-ink-muted">
                    No image
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-medium text-ink">{career.titleEn}</h2>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${
                        career.isPublished ? "bg-[#e9f6ee] text-primary" : "bg-[#efeee7] text-ink-muted"
                      }`}
                    >
                      {career.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-ink-muted">
                    Published {formatDate(career.publishedAt ?? career.createdAt)} · Deadline{" "}
                    {career.deadline ? formatDate(career.deadline) : "until further notice"}
                    {career.applyUrl ? " · Apply link set" : " · No apply link"}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-4">
                <Link href={`/admin/careers/${career.id}/edit`} className="text-sm text-primary hover:underline">
                  Edit
                </Link>

                <ConfirmDeleteForm
                  action={deleteCareerAction}
                  id={career.id}
                  message={`Delete the vacancy "${career.titleEn}"?`}
                />
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
