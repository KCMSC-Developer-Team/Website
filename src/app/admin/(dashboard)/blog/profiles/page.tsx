import { adminPageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { deleteBloggerAccount, resetBloggerPassword, updateBloggerProfile } from "./actions";

export const metadata = adminPageMetadata("Blogger Profiles | KCMSC Admin", "Manage blogger profiles.");

export const dynamic = "force-dynamic";

export default async function BloggerProfilesPage({ searchParams }: { searchParams: Promise<{ q?: string; edit?: string; error?: string; updated?: string; reset?: string; deleted?: string }> }) {
  await requireAdmin();
  const p = await searchParams;
  const q = (p.q || "").trim();
  const profiles = await prisma.bloggerProfile.findMany({ where: q ? { OR: [{ displayName: { contains: q, mode: "insensitive" } }, { schoolId: { contains: q, mode: "insensitive" } }, { user: { email: { contains: q, mode: "insensitive" } } }] } : {}, orderBy: { displayName: "asc" }, take: 100, include: { user: { select: { name: true, email: true } }, _count: { select: { articles: true } } } });
  const editing = profiles.find((profile) => profile.id === p.edit);
  return <section className="max-w-[1200px]">
    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#176b45]">Blog management</p><h1 className="mt-2 font-serif text-4xl">Blogger profiles</h1><p className="mt-3 text-sm text-[#687168]">Manage existing blogger accounts. Article history remains attached to its author.</p>
    {p.error ? <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{p.error === "has-articles" ? "This account has articles. Delete or reassign those articles before removing the account; this preserves their history." : p.error === "password" ? "Use a 12+ character password with uppercase, lowercase, a number, and a symbol. It must match confirmation and differ from the school ID." : p.error === "conflict" ? "That school ID is already in use." : p.error === "delete-failed" ? "The account could not be deleted because related records still depend on it." : p.error === "not-found" ? "That account no longer exists." : "Please check the submitted fields."}</p> : null}
    {p.updated || p.reset || p.deleted ? <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{p.updated ? "Profile updated." : p.reset ? "Password reset successfully." : "Blogger account deleted. Applications and articles were retained."}</p> : null}
    <form className="mt-6 flex gap-2" method="get"><input name="q" defaultValue={q} placeholder="Search name, email or school ID" className="min-w-0 flex-1 rounded-lg border border-[#d8ddd4] bg-white px-4 py-2.5 text-sm"/><button className="rounded-lg bg-[#176b45] px-4 py-2 text-sm font-semibold text-white">Search</button></form>
    <div className="mt-5 space-y-3">{profiles.map((profile) => <article key={profile.id} className="rounded-2xl border border-[#e1e4db] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">{profile.displayName}</h2><p className="mt-1 text-sm text-[#687168]">{profile.user.email} · {profile.type} · {profile.schoolId}</p><p className="mt-1 text-xs text-[#687168]">{profile._count.articles} articles · Joined {profile.createdAt.toLocaleDateString()}</p></div><a href={`/admin/blog/profiles?${new URLSearchParams({ q, edit: profile.id })}`} className="text-sm font-medium text-[#176b45] underline">{editing?.id === profile.id ? "Editing" : "Edit details"}</a></div>
      {editing?.id === profile.id ? <div className="mt-5 grid gap-5 border-t border-[#eceee7] pt-5 lg:grid-cols-2">
        <form action={updateBloggerProfile} className="grid gap-3"><input type="hidden" name="id" value={profile.id}/>{([["Display name", "displayName", profile.displayName], ["School ID", "schoolId", profile.schoolId], ["Phone", "phone", profile.phone || ""], ["Form teacher", "formTeacher", profile.formTeacher || ""], ["Subject", "subject", profile.subject || ""]] as const).map(([label, name, value]) => <label key={name} className="text-xs text-[#687168]">{label}<input name={name} defaultValue={value} className="mt-1 block w-full rounded-lg border border-[#d8ddd4] px-3 py-2 text-sm text-[#242824]"/></label>)}<button className="w-fit rounded-lg bg-[#176b45] px-4 py-2 text-sm font-semibold text-white">Save profile</button></form>
        <div><h3 className="font-semibold">Reset password</h3><p className="mt-1 text-xs text-[#687168]">Use 12+ characters with uppercase, lowercase, a number, and a symbol.</p><form action={resetBloggerPassword} className="mt-3 space-y-3"><input type="hidden" name="id" value={profile.id}/><input type="password" name="password" required minLength={12} maxLength={100} autoComplete="new-password" placeholder="New password" className="block w-full rounded-lg border border-[#d8ddd4] px-3 py-2 text-sm"/><input type="password" name="confirmation" required minLength={12} maxLength={100} autoComplete="new-password" placeholder="Confirm new password" className="block w-full rounded-lg border border-[#d8ddd4] px-3 py-2 text-sm"/><button className="rounded-lg border border-[#d8ddd4] px-4 py-2 text-sm font-semibold text-[#176b45]">Reset password</button></form>
        <ConfirmDeleteForm action={deleteBloggerAccount} id={profile.id} message={`Delete blogger account ${profile.displayName}? The profile and its name-change requests will be deleted. Application history remains. Accounts with articles cannot be deleted until those articles are removed or reassigned.`} label="Delete blogger account"/>
        </div>
      </div> : null}</article>)}{profiles.length === 0 ? <div className="rounded-2xl border border-dashed border-[#cfd5ca] bg-white p-12 text-center text-[#687168]">No blogger profiles found.</div> : null}</div>
  </section>;
}
