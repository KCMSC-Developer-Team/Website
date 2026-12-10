import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteHelpArticleAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";

export const metadata = adminPageMetadata("Help Center | KCMSC Admin", "Manage help articles.");

export default async function HelpArticlesPage() {
  const articles = await prisma.helpArticle.findMany({ orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }] });
  const published = articles.filter((item) => item.isPublished).length;
  return <div>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#7c847d]">Content management</p><h1 className="mt-1 font-heading text-2xl text-ink">Help Center</h1><p className="mt-1 text-sm text-ink-muted">Manage bilingual help articles and frequently asked questions.</p></div><Link href="/admin/help/new" className="inline-flex w-fit rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-dark">New article</Link></div>
    <div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="rounded-xl border border-border bg-white p-5"><p className="text-xs text-ink-muted">Total articles</p><p className="mt-2 font-heading text-3xl text-ink">{articles.length}</p></div><div className="rounded-xl border border-border bg-white p-5"><p className="text-xs text-ink-muted">Published</p><p className="mt-2 font-heading text-3xl text-ink">{published}</p></div><div className="rounded-xl border border-border bg-white p-5"><p className="text-xs text-ink-muted">Drafts</p><p className="mt-2 font-heading text-3xl text-ink">{articles.length-published}</p></div></div>
    <div className="mt-7 overflow-hidden rounded-xl border border-border bg-white">{articles.length ? <div className="divide-y divide-border">{articles.map((article) => <div key={article.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-medium text-ink">{article.questionEn}</h2><span className={`rounded-full px-2 py-1 text-[12px] ${article.isPublished ? "bg-[#e9f6ee] text-primary" : "bg-[#efeee7] text-ink-muted"}`}>{article.isPublished ? "Published" : "Draft"}</span>{article.isFeatured && <span className="rounded-full bg-[#eef2fb] px-2 py-1 text-[12px] text-[#35558b]">Featured</span>}</div><p className="mt-1 text-sm text-ink-muted">{article.categoryEn} · {article.questionBn}</p><p className="mt-1 text-xs text-ink-muted">/{article.slug}</p></div><div className="flex shrink-0 items-center gap-4"><Link href={`/admin/help/${article.id}/edit`} className="text-sm text-primary hover:underline">Edit</Link><ConfirmDeleteForm action={deleteHelpArticleAction} id={article.id} message={`Delete the help article "${article.questionEn}"?`} /></div></div>)}</div> : <div className="p-10 text-center text-sm text-ink-muted">No help articles yet. Add your first article.</div>}</div>
    <p className="mt-4 text-xs text-ink-muted">Public page: <Link href="/en/help" target="_blank" className="text-primary underline">/en/help</Link></p>
  </div>;
}
