import { adminPageMetadata } from "@/lib/seo";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { SITE_POPUP_ID } from "@/lib/site-popup";
import { saveSitePopupAction } from "./actions";
import { SitePopupForm } from "./SitePopupForm";

export const metadata = adminPageMetadata("Site Pop-up | KCMSC Admin", "Manage the public site pop-up.");

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  missing_image: "Upload a poster image before turning the pop-up on.",
  invalid_image: "The image address is not valid. Upload the poster again.",
  invalid_cta_url: "Enter a site path such as / or /admissions, or a full https:// link.",
  cta_url_required: "Add a button link, or clear the button label.",
  cta_label_required: "Add a button label in English or Bangla, or clear the button link.",
};

export default async function SitePopupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { error, saved } = await searchParams;
  const errorMessage = error ? ERRORS[error] ?? "Unable to save the pop-up." : null;

  const popup = await prisma.sitePopup.findUnique({ where: { id: SITE_POPUP_ID } });

  return (
    <div className="max-w-[900px]">
      <header className="border-b border-[#d9d8cf] pb-7">
        <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-[#176b45]">Content</p>
        <h1 className="mt-2 font-heading text-3xl font-normal tracking-tight text-[#124c36]">Site pop-up</h1>
        <p className="mt-2 text-sm leading-6 text-[#69716b]">
          Show a poster with an optional button on the public site. It appears on a full page load, such as a refresh, and stays hidden while visitors browse between pages.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#efeee7] px-3 py-1 text-xs font-medium text-[#4f5751]">
          <span className={`h-2 w-2 rounded-full ${popup?.isActive ? "bg-[#176b45]" : "bg-[#b5bab6]"}`} />
          {popup?.isActive ? "Currently live" : "Currently off"}
        </p>
      </header>

      {errorMessage ? (
        <div className="mt-6 rounded-[12px] border border-[#b14d3b]/25 bg-[#b14d3b]/5 px-4 py-3 text-sm text-[#8f392b]">
          {errorMessage}
        </div>
      ) : null}
      {saved ? (
        <div className="mt-6 rounded-[12px] border border-[#176b45]/20 bg-[#176b45]/5 px-4 py-3 text-sm text-[#176b45]">
          Pop-up saved. Visitors will see the change on their next full page load.
        </div>
      ) : null}

      <div className="mt-7">
        <SitePopupForm
          action={saveSitePopupAction}
          defaults={{
            isActive: popup?.isActive ?? false,
            imageUrl: popup?.imageUrl ?? null,
            ctaLabelEn: popup?.ctaLabelEn ?? null,
            ctaLabelBn: popup?.ctaLabelBn ?? null,
            ctaUrl: popup?.ctaUrl ?? null,
          }}
        />
      </div>
    </div>
  );
}
