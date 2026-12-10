import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { Reveal } from "@/components/home/Reveal";
import { SubpageHero, SubpageIntro } from "@/components/subpage/SubpageKit";
import { uniformContent, uniformPdfUrl } from "@/content/uniform";

type UniformPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "admissions/uniform", title: "School Uniform", titleBn: "স্কুল ইউনিফর্ম", description: "View KCMSC uniform guidelines and requirements.", descriptionBn: "কেসিএমএসসি ইউনিফর্ম নির্দেশিকা ও প্রয়োজনীয়তা দেখুন।" });
}

export default async function UniformPage({ params }: UniformPageProps) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const locale: Locale = rawLocale;
  const bn = locale === "bn";
  const c = uniformContent;

  return (
    <div className="kc-sub-page" data-no-reveal>
      <SubpageHero
        compact
        kicker={bn ? "ভর্তি · স্কুল ড্রেস" : "Admission · School uniform"}
        title={
          bn
            ? "নতুন শিক্ষাবর্ষের স্কুল ড্রেস।"
            : "School dress for the upcoming academic year."
        }
        body={
          bn
            ? undefined
            : "The approved tailors, how to place your order, and the official dress code details."
        }
        image="/kcmsc/student-life/students_under_proper_guideline.jpg"
        imageAlt="Students in school uniform"
        priority
      />

      {/* Notice */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <SubpageIntro
            kicker={bn ? "বিজ্ঞপ্তি" : "Notice to parents and guardians"}
            title={bn ? "অভিভাবকদের প্রতি।" : "Dear parents and guardians,"}
          />
          <div className="mt-8 max-w-3xl space-y-5 text-[15px] leading-7 text-[#58645c]">
            {c.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Approved tailors */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <p className="kc-classic-kicker">{bn ? "অনুমোদিত দর্জি" : "Approved tailors"}</p>
          <h2 className="kc-classic-title mt-3">
            {bn ? "কোথায় অর্ডার করবেন।" : "Where to place your order."}
          </h2>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {c.tailors.map((tailor, index) => (
              <Reveal key={tailor.name} delay={index * 100} className="h-full">
                <article className="kc-sub-panel relative flex h-full flex-col overflow-hidden p-7 sm:p-8">
                  <div
                    className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#27a872] to-[#176b45]"
                    aria-hidden="true"
                  />
                  <p className="text-[12px] font-semibold uppercase tracking-[.16em] text-[#1f8a5b]">
                    {bn ? "দর্জি" : "Tailor"} 0{index + 1}
                  </p>
                  <h3 className="mt-3 font-heading text-2xl leading-snug text-[#124c36]">
                    {tailor.name}
                  </h3>
                  <p className="mt-4 text-sm leading-6 text-[#69716b]">
                    {bn ? "প্রোপ্রাইটর" : "Proprietor"}: {tailor.proprietor}
                  </p>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[#69716b]">{tailor.address}</p>
                  <div className="mt-6 flex flex-col gap-2 border-t border-[#e4e2da] pt-5">
                    {tailor.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone}`}
                        className="font-medium text-[#176b45] transition hover:text-[#0e3b2a]"
                      >
                        {phone}
                      </a>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 max-w-3xl space-y-5 text-[15px] leading-7 text-[#58645c]">
            {c.notes.map((note) => (
              <p key={note.slice(0, 24)}>{note}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Download */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <Reveal>
            <div className="kc-faculty-band flex flex-col items-start justify-between gap-6 rounded-[28px] p-9 sm:flex-row sm:items-center sm:p-12">
              <div>
                <p className="kc-sub-hero-kicker">{bn ? "ডাউনলোড" : "Download"}</p>
                <p className="mt-4 font-heading text-[clamp(1.6rem,2.6vw,2.4rem)] leading-[1.15]">
                  {bn ? "পূর্ণাঙ্গ স্কুল ড্রেস বিবরণী" : "Full dress code details"}
                </p>
              </div>
              <a
                href={uniformPdfUrl}
                download
                className="kc-classic-button kc-classic-button-light"
              >
                {bn ? "স্কুল ড্রেসের বিবরণ ডাউনলোড" : "Download dress code details"}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <Link href={`/${locale}/admissions`} className="kc-classic-link">
            <span aria-hidden="true">←</span> {bn ? "ভর্তি তথ্যে ফিরুন" : "Back to admissions"}
          </Link>
        </div>
      </section>
    </div>
  );
}
