import { SubmitButton } from "@/components/admin/SubmitButton";
import { SitePopupImageField } from "./SitePopupImageField";

type SitePopupDefaults = {
  isActive: boolean;
  imageUrl: string | null;
  ctaLabelEn: string | null;
  ctaLabelBn: string | null;
  ctaUrl: string | null;
};

const inputClass =
  "mt-2 w-full rounded-lg border border-[#d9d8cf] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#176b45]";

export function SitePopupForm({
  action,
  defaults,
}: {
  action: (formData: FormData) => void;
  defaults: SitePopupDefaults;
}) {
  return (
    <form action={action} className="space-y-6">
      <section className="rounded-2xl border border-[#d9d8cf] bg-[#fffdf8] p-6">
        <h2 className="font-heading text-xl text-[#124c36]">Poster</h2>
        <p className="mt-2 text-sm leading-6 text-[#69716b]">
          The poster is shown in a pop-up when the public site is opened or refreshed. It does not reappear while visitors move between pages.
        </p>
        <div className="mt-6">
          <SitePopupImageField defaultUrl={defaults.imageUrl} />
        </div>
      </section>

      <section className="rounded-2xl border border-[#d9d8cf] bg-[#fffdf8] p-6">
        <h2 className="font-heading text-xl text-[#124c36]">Call to action</h2>
        <p className="mt-2 text-sm leading-6 text-[#69716b]">
          Optional. Adds a button under the poster. Leave both fields empty for a poster with no button.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="text-xs font-medium text-[#4f5751]">Button label (English)</span>
            <input name="ctaLabelEn" maxLength={60} defaultValue={defaults.ctaLabelEn ?? ""} className={inputClass} />
          </label>
          <label>
            <span className="text-xs font-medium text-[#4f5751]">Button label (বাংলা)</span>
            <input name="ctaLabelBn" maxLength={60} defaultValue={defaults.ctaLabelBn ?? ""} className={`${inputClass} font-bangla`} />
          </label>
          <label className="sm:col-span-2">
            <span className="text-xs font-medium text-[#4f5751]">Button link</span>
            <input
              name="ctaUrl"
              placeholder="/  or  /admissions  or  https://example.com"
              defaultValue={defaults.ctaUrl ?? ""}
              className={inputClass}
            />
            <span className="mt-2 block text-xs leading-5 text-[#8a918b]">
              Use <code>/</code> for the home page, a site path such as <code>/admissions</code> (the visitor&apos;s language is added automatically), or a full <code>https://</code> link to another website.
            </span>
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-[#d9d8cf] bg-[#fffdf8] p-6">
        <label className="flex items-center gap-3 text-sm font-medium text-[#242824]">
          <input type="checkbox" name="isActive" defaultChecked={defaults.isActive} className="h-4 w-4 accent-[#176b45]" />
          Show this pop-up on the public site
        </label>
        <p className="mt-2 text-xs leading-5 text-[#8a918b]">
          A poster image is required before the pop-up can be turned on. Changes apply the next time a visitor fully loads the site.
        </p>
      </section>

      <SubmitButton label="Save pop-up" pendingLabel="Saving…" />
    </form>
  );
}
