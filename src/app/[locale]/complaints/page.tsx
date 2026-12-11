import { publicPageMetadata } from "@/lib/seo";
import { isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { ComplaintSubmissionForm } from "./ComplaintSubmissionForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "complaints", title: "Submit an Anonymous Complaint", titleBn: "নামবিহীন অভিযোগ দিন", description: "Submit a private concern for administrative review without creating an account.", descriptionBn: "অ্যাকাউন্ট ছাড়াই প্রশাসনিক পর্যালোচনার জন্য গোপনীয় অভিযোগ দিন।" });
}

export default async function ComplaintPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const rawLocale = (await params).locale;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;

  return (
    <>
      <section className="border-b border-[#d9d8cf] bg-[#f7f5ef]">
        <div className="mx-auto max-w-content px-4 py-8 sm:px-6 sm:py-14 lg:py-18">
          <p className="kc-classic-kicker">Confidential reporting</p>
          <h1 className="kc-classic-title mt-3 !text-[2rem] sm:mt-4 sm:!text-[clamp(2.15rem,4.4vw,4.25rem)]">
            Submit an Anonymous Complaint
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[#59615b] sm:mt-6 sm:text-base sm:leading-8">
            Your voice matters. If you have experienced or witnessed harassment,
            misconduct, unfair treatment, issues involving teachers or staff,
            service-related problems, or any other concern, you can report it here.
          </p>
          <p className="mt-3 hidden max-w-3xl text-sm leading-7 text-[#69716b] sm:block sm:mt-4">
            This reporting system is designed to protect your privacy. You are not
            required to provide your name, phone number, email address, account
            information, or other personal identification.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-content px-4 py-7 sm:px-6 sm:py-12 lg:py-16">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
          <div className="rounded-xl border border-[#d9d8cf] bg-[#fffdf8] p-4 sm:p-8">
            <h2 className="font-heading text-xl text-[#124c36] sm:text-2xl">Complaint Form</h2>
            <p className="mt-2 text-xs leading-5 text-[#69716b] sm:text-sm sm:leading-6">
              Review the reporting rules and terms first. The complaint form will
              open only after you choose to continue.
            </p>
            <div className="mt-5 sm:mt-7">
              <ComplaintSubmissionForm locale={locale} />
            </div>
          </div>

          <aside className="hidden space-y-6 lg:block">
            <section className="rounded-xl border border-[#b8d3c2] bg-[#f4faf6] p-5">
              <h2 className="font-heading text-xl text-[#124c36]">Anonymous Reporting</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[#4f5952]">
                <li>No name required.</li>
                <li>No phone number required.</li>
                <li>No email address required.</li>
                <li>No student or registration ID required.</li>
                <li>No account identity attached to complaints.</li>
              </ul>
            </section>

            <section className="rounded-xl border border-[#d9d8cf] bg-white p-5">
              <h2 className="font-heading text-xl text-[#124c36]">
                How to Submit a Clear and Helpful Complaint
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-6 text-[#59615b]">
                <li>Describe what happened clearly and factually.</li>
                <li>Mention when and where it happened, if known.</li>
                <li>Identify relevant roles or positions, if appropriate.</li>
                <li>Explain the impact, if relevant.</li>
                <li>Distinguish personal experiences from information heard from others.</li>
                <li>Avoid unsupported accusations, insults, offensive language, and unnecessary personal information.</li>
              </ul>
              <p className="mt-4 text-sm leading-6 text-[#69716b]">
                Formal language and supporting evidence are not required. Please
                provide the most accurate information you can.
              </p>
            </section>

            <section className="rounded-xl border border-[#e2d7b6] bg-[#fffaf0] p-5">
              <h2 className="font-heading text-lg text-[#684e16]">Privacy notice</h2>
              <p className="mt-3 text-sm leading-6 text-[#6b6047]">
                We do not request or associate an account identity with this form.
                Standard hosting and security systems may process technical request
                data to protect the service; this information is not added to the
                complaint record. Absolute anonymity cannot be guaranteed across
                every external network or device.
              </p>
            </section>
          </aside>
        </div>
      </section>
    </>
  );
}
