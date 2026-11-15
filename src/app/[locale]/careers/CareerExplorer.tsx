"use client";

import { useEffect, useState } from "react";

type CareerItem = {
  id: string;
  titleEn: string;
  titleBn: string;
  imageData: string | null;
  publishedAt: Date | string | null;
  createdAt: Date | string;
  deadline: Date | string | null;
  applyUrl: string | null;
};

type Props = {
  careers: CareerItem[] | null;
  locale: "en" | "bn";
  emptyMessage: string;
};

function formatDate(value: Date | string | null, locale: "en" | "bn") {
  if (!value) return null;
  return new Date(value).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function deadlineLabel(deadline: Date | string | null, locale: "en" | "bn") {
  if (!deadline) return locale === "bn" ? "পরবর্তী ঘোষণা পর্যন্ত" : "Until further notice";
  return formatDate(deadline, locale);
}

// A deadline date is valid until the end of that calendar day (UTC, matching the server).
function hasDeadlinePassed(deadline: Date | string | null) {
  if (!deadline) return false;
  const end = new Date(deadline);
  end.setUTCHours(23, 59, 59, 999);
  return new Date() > end;
}

export default function CareerExplorer({ careers, locale, emptyMessage }: Props) {
  const isBn = locale === "bn";
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = careers?.find((career) => career.id === selectedId) ?? null;

  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  const publishedLabel = isBn ? "প্রকাশের তারিখ" : "Published";
  const deadlineText = isBn ? "শেষ তারিখ" : "Deadline";

  const openCareers = careers?.filter((career) => !hasDeadlinePassed(career.deadline)) ?? [];
  const closedCareers = careers?.filter((career) => hasDeadlinePassed(career.deadline)) ?? [];
  const total = careers?.length ?? 0;

  function renderCards(items: CareerItem[], closed: boolean) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((career) => {
          const title = isBn ? career.titleBn : career.titleEn;
          const published = formatDate(career.publishedAt ?? career.createdAt, locale);
          return (
            <article
              key={career.id}
              className={`kc-job-card group flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-[#fffdf8] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(18,76,54,0.10)] ${
                closed ? "border-[#e4e2d8] opacity-80 hover:border-[#d9d8cf]" : "border-[#d9d8cf] hover:border-[#b7c6b8]"
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedId(career.id)}
                aria-label={`${isBn ? "বিস্তারিত দেখুন" : "View details for"} ${title}`}
                className="block w-full px-5 pt-6 text-left sm:px-6 sm:pt-7"
              >
                <h3 className="font-heading text-2xl leading-tight text-[#124c36] transition-colors group-hover:text-[#176b45] sm:text-3xl">
                  {title}
                </h3>
              </button>

              <div className="flex flex-1 flex-col p-5 pt-5 sm:p-6 sm:pt-5">
                <dl className="grid grid-cols-2 gap-4 border-t border-[#e7e5dc] pt-4">
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.15em] text-[#858a80]">{publishedLabel}</dt>
                    <dd className="mt-1 text-xs font-medium text-[#37483c]">{published ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.15em] text-[#858a80]">{deadlineText}</dt>
                    <dd className="mt-1 text-xs font-medium text-[#37483c]">{deadlineLabel(career.deadline, locale)}</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setSelectedId(career.id)}
                  className="mt-5 inline-flex min-h-10 w-fit items-center gap-3 rounded-full bg-[#176b45] px-4 text-xs font-semibold text-white transition hover:bg-[#124c36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b45]"
                >
                  {isBn ? "বিস্তারিত" : "View role"}<span aria-hidden="true">↗</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <>
      <main className="kc-page-shell min-h-screen">
        <section className="kc-careers-hero relative isolate overflow-hidden">
          <div className="kc-careers-hero-image" aria-hidden="true" />
          <div className="kc-careers-hero-shade" aria-hidden="true" />
          <div className="relative mx-auto grid min-h-[570px] max-w-[1440px] items-end gap-12 px-6 pb-12 pt-20 sm:px-10 sm:pb-16 lg:min-h-[640px] lg:grid-cols-[1fr_310px] lg:px-16 lg:pb-20">
            <div className="max-w-3xl text-white">
              <div className="mb-6 flex items-center gap-3">
                <span className="h-px w-9 bg-[#d8c58a]" />
                <span className="text-[12px] font-semibold uppercase tracking-[0.24em] text-white/80">
                  {isBn ? "কেসিএমএসসি · ক্যারিয়ার" : "K C MODEL SCHOOL & COLLEGE · CAREERS"}
                </span>
              </div>
              <h1 className="max-w-3xl font-heading text-5xl leading-[0.96] tracking-[-0.05em] sm:text-7xl lg:text-[6.6rem]">
                {isBn ? "আপনার কাজের অর্থ থাকুক" : "Make your work"}<br />
                <span className="text-[#e0d09b]">{isBn ? "একটি পরিবর্তন।" : "mean something."}</span>
              </h1>
              <p className="mt-7 max-w-xl text-sm leading-7 text-white/80 sm:text-base sm:leading-8">
                {isBn
                  ? "শিক্ষার্থীদের সম্ভাবনা, কৌতূহল ও ভবিষ্যৎ গড়ে তুলতে আমাদের সঙ্গে যুক্ত হোন।"
                  : "Join a community shaping curious minds, opening doors and building the next generation. Bring your perspective. Help us move education forward."}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a href="#opportunities" className="inline-flex min-h-12 items-center gap-5 rounded-full bg-[#f8f6ef] px-6 text-xs font-semibold text-[#124c36] transition hover:bg-[#e0d09b]">
                  {isBn ? "সুযোগগুলো দেখুন" : "Explore opportunities"}<span aria-hidden="true">↘</span>
                </a>
                <span className="text-xs text-white/65">
                  {isBn ? "আপনার পরবর্তী অধ্যায় এখানেই শুরু হতে পারে" : "Your next chapter could start here"}
                </span>
              </div>
            </div>

            <aside className="kc-careers-hero-note">
              <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-[#e0d09b]">
                {isBn ? "একসঙ্গে এগিয়ে চলি" : "GROW WITH US"}
              </p>
              <p className="mt-5 font-heading text-5xl leading-none">{String(openCareers.length).padStart(2, "0")}</p>
              <p className="mt-2 text-xs text-white/70">{isBn ? "খোলা আবেদন" : "open applications"}</p>
              <div className="my-6 h-px bg-white/20" />
              <p className="font-heading text-2xl leading-snug">{isBn ? "শিক্ষার ভবিষ্যৎ মানুষই গড়ে।" : "Education moves forward because people do."}</p>
              <p className="mt-3 text-xs leading-6 text-white/65">
                {isBn ? "শিক্ষা, প্রযুক্তি ও সহায়ক কাজে অবদান রাখুন।" : "Bring your ideas to teaching, technology and the work that keeps a school thriving."}
              </p>
            </aside>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-px bg-white/25" />
        </section>

        <section id="opportunities" className="mx-auto max-w-[1440px] scroll-mt-8 px-6 py-14 sm:px-10 sm:py-20 lg:px-16">
          <div className="mb-8 flex flex-col gap-5 border-b border-[#d9d8cf] pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="kc-section-label">{isBn ? "আপনার পরবর্তী অধ্যায়" : "FIND YOUR PLACE"}</p>
              <h2 className="mt-3 font-heading text-3xl tracking-[-0.035em] text-[#124c36] sm:text-5xl">
                {isBn ? "খোলা আবেদন" : "Open applications"}<span className="text-[#b59a4a]">.</span>
              </h2>
            </div>
            <span className="shrink-0 rounded-full border border-[#d9d8cf] px-3 py-2 text-[12px] font-medium uppercase tracking-wider text-[#526258]">
              {String(openCareers.length).padStart(2, "0")} {isBn ? "টি পদ" : "roles"}
            </span>
          </div>

          {total === 0 ? (
            <p className="rounded-xl border border-dashed border-[#d9d8cf] p-10 text-center text-[#69716b]">{emptyMessage}</p>
          ) : openCareers.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#d9d8cf] p-10 text-center text-[#69716b]">
              {isBn ? "এই মুহূর্তে কোনো খোলা পদ নেই।" : "No open positions right now."}
            </p>
          ) : (
            renderCards(openCareers, false)
          )}
        </section>

        {closedCareers.length > 0 ? (
          <section className="mx-auto max-w-[1440px] px-6 pb-14 sm:px-10 sm:pb-20 lg:px-16">
            <div className="mb-8 flex flex-col gap-5 border-b border-[#d9d8cf] pb-7 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="kc-section-label">{isBn ? "পূর্ববর্তী পদ" : "PAST POSITIONS"}</p>
                <h2 className="mt-3 font-heading text-3xl tracking-[-0.035em] text-[#526258] sm:text-4xl">
                  {isBn ? "বন্ধ আবেদন" : "Closed applications"}
                </h2>
              </div>
              <span className="shrink-0 rounded-full border border-[#d9d8cf] px-3 py-2 text-[12px] font-medium uppercase tracking-wider text-[#858a80]">
                {String(closedCareers.length).padStart(2, "0")} {isBn ? "টি পদ" : "roles"}
              </span>
            </div>
            {renderCards(closedCareers, true)}
          </section>
        ) : null}

        <section className="border-t border-[#d9d8cf] bg-[#eeede5]">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-6 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-16">
            <div><p className="kc-section-label">K C MODEL SCHOOL & COLLEGE</p><p className="mt-2 font-heading text-2xl text-[#124c36]">{isBn ? "ভবিষ্যৎ গড়ার কাজে যুক্ত হোন।" : "Bring your talent. Build what matters."}</p></div>
            <a href="#opportunities" className="kc-classic-link w-fit">{isBn ? "সব পদ দেখুন" : "Explore all positions"}<span aria-hidden="true">↗</span></a>
          </div>
        </section>
      </main>

      {selected ? (
        <div className="kc-career-modal-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="kc-career-modal-title" className="kc-career-modal">
            {selected.imageData ? (
              <div className="kc-career-modal-cover">
                <img
                  src={selected.imageData}
                  alt={isBn ? `সম্পূর্ণ ${selected.titleBn} বিজ্ঞপ্তি` : `Full ${selected.titleEn} vacancy notice`}
                  className="block h-auto max-h-[70vh] w-full object-contain"
                />
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label={isBn ? "বন্ধ করুন" : "Close details"}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#d9d8cf] bg-white/90 text-xl text-[#124c36] shadow-sm backdrop-blur-sm transition hover:bg-[#124c36] hover:text-white"
            >
              ×
            </button>

            <div className="kc-career-modal-body">
              <h2 id="kc-career-modal-title" className="mb-6 font-heading text-3xl leading-tight text-[#124c36] sm:text-4xl">
                {isBn ? selected.titleBn : selected.titleEn}
              </h2>
              <dl className="grid grid-cols-2 gap-4 border-b border-[#e4e2d8] pb-6 text-sm">
                <div>
                  <dt className="text-[12px] font-semibold uppercase tracking-[0.15em] text-[#858a80]">{publishedLabel}</dt>
                  <dd className="mt-1 font-medium text-[#37483c]">{formatDate(selected.publishedAt ?? selected.createdAt, locale) ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-[12px] font-semibold uppercase tracking-[0.15em] text-[#858a80]">{deadlineText}</dt>
                  <dd className="mt-1 font-medium text-[#37483c]">{deadlineLabel(selected.deadline, locale)}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" onClick={() => setSelectedId(null)} className="kc-classic-button kc-classic-button-outline">
                  {isBn ? "ফিরে যান" : "Back to positions"}
                </button>

                {hasDeadlinePassed(selected.deadline) ? (
                  <p className="rounded-xl border border-[#ead6c8] bg-[#fff6ef] px-4 py-3 text-sm text-[#9b4d28]">
                    {isBn ? "এই পদের আবেদনের সময়সীমা শেষ হয়েছে।" : "Applications for this position have closed."}
                  </p>
                ) : selected.applyUrl ? (
                  <a
                    href={selected.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#176b45] px-6 text-xs font-semibold text-white transition hover:bg-[#124c36]"
                  >
                    {isBn ? "এখনই আবেদন করুন" : "Apply now"}<span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <p className="text-sm text-[#7a817a]">
                    {isBn ? "আবেদনের লিংক শীঘ্রই প্রকাশ করা হবে।" : "The application link will be announced soon."}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
