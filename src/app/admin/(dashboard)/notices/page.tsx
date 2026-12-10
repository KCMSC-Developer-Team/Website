import { adminPageMetadata } from "@/lib/seo";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteNoticeAction, sendNoticeEmailAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";

export const metadata = adminPageMetadata("Notices | KCMSC Admin", "Manage notices and latest news.");

export const dynamic = "force-dynamic";

const EMAIL_MESSAGES: Record<string, { text: string; isError?: boolean }> = {
  sent: { text: "The notice email was sent to the Website Subscribers segment." },
  already_sent: { text: "This notice was already sent; no duplicate email was created." },
  failed: {
    text: "The notice was saved, but Resend could not send the email. Check the Resend settings and retry.",
    isError: true,
  },
  unpublished: { text: "Only published notices can be emailed.", isError: true },
};

export default async function NoticesListPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;
  const notices = await prisma.notice.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl text-ink">Notices & latest news</h1>
        <Link
          href="/admin/notices/new"
          className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-dark"
        >
          New notice
        </Link>
      </div>

      {email && EMAIL_MESSAGES[email] ? (
        <p
          role={EMAIL_MESSAGES[email]!.isError ? "alert" : "status"}
          className={`mt-4 border px-4 py-3 text-sm ${
            EMAIL_MESSAGES[email]!.isError
              ? "border-red-300 bg-red-50 text-red-800"
              : "border-green-300 bg-green-50 text-green-800"
          }`}
        >
          {EMAIL_MESSAGES[email]!.text}
        </p>
      ) : null}

      {notices.length === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed border-border p-8 text-center text-ink-muted">
          No news or notices yet. Create the first one.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-white">
          {notices.map((n) => (
            <li
              key={n.id}
              className="flex items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{n.titleEn}</p>
                <p className="mt-1 flex gap-2 text-xs">
                  <span
                    className={
                      n.isPublished ? "text-primary" : "text-ink-muted"
                    }
                  >
                    {n.isPublished ? "Published" : "Draft"}
                  </span>
                  <span className="text-brick">
                    {`${n.imageUrls?.length ?? 0} image${(n.imageUrls?.length ?? 0) === 1 ? "" : "s"}` }
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                {n.isPublished ? (
                  <form action={sendNoticeEmailAction}>
                    <input type="hidden" name="id" value={n.id} />
                    <button type="submit" className="text-sm text-primary hover:underline">
                      Send email
                    </button>
                  </form>
                ) : null}
                <Link
                  href={`/admin/notices/${n.id}/edit`}
                  className="text-sm text-primary hover:underline"
                >
                  Edit
                </Link>
                <ConfirmDeleteForm
                  action={deleteNoticeAction}
                  id={n.id}
                  message={`Delete the notice "${n.titleEn}"?`}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
