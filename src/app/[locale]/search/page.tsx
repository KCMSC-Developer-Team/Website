import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { searchPublicContent } from "@/lib/site-search";
import { publicPageMetadata } from "@/lib/seo";

type SearchPageProps = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ q?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: SearchPageProps): Promise<Metadata> {
  const { locale } = await params;
  const normalizedLocale = locale === "bn" ? "bn" as const : "en" as const;
  return {
    ...publicPageMetadata({
      locale: normalizedLocale,
      path: "search",
      title: "Search the website",
      titleBn: "ওয়েবসাইটে খুঁজুন",
      description: "Search KCMSC notices, events, teachers, help articles, and more.",
      descriptionBn: "কেসিএমএসসি নোটিশ, অনুষ্ঠান, শিক্ষক, সহায়তা নিবন্ধ ও আরও অনেক কিছু খুঁজুন।",
    }),
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({
  params,
  searchParams,
}: SearchPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const paramsValue = searchParams ? await searchParams : {};
  const rawQuery = Array.isArray(paramsValue.q)
    ? paramsValue.q[0] ?? ""
    : paramsValue.q ?? "";
  const query = rawQuery.trim().slice(0, 100);
  const results =
    query.length >= 2 ? await searchPublicContent(query, locale) : [];
  const bn = locale === "bn";

  return (
    <div className="min-h-[70vh] bg-[#f7f5ef]">
      <section className="mx-auto max-w-5xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#176b45]">
          KCMSC · {bn ? "অনুসন্ধান" : "Search"}
        </p>
        <h1 className="mt-4 font-heading text-4xl font-normal tracking-[-0.035em] text-[#17382b] sm:text-5xl">
          {bn ? "ওয়েবসাইটে খুঁজুন" : "Search the website"}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#69716b] sm:text-base">
          {bn
            ? "নোটিশ, অনুষ্ঠান, শিক্ষক, সহায়তা নিবন্ধ এবং আরও অনেক কিছু খুঁজুন।"
            : "Find notices, events, teachers, help articles and more across KCMSC."}
        </p>

        <form
          action={`/${locale}/search`}
          method="get"
          role="search"
          className="mt-8 flex items-center gap-3 rounded-2xl border border-[#d9d8cf] bg-[#fffdf8] p-2 shadow-[0_12px_36px_-28px_rgba(18,76,54,.35)] transition focus-within:border-[#176b45] focus-within:ring-4 focus-within:ring-[#176b45]/10"
        >
          <label htmlFor="site-search-query" className="sr-only">
            {bn ? "অনুসন্ধান" : "Search KCMSC"}
          </label>
          <svg
            className="ml-3 h-5 w-5 shrink-0 text-[#69716b]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            id="site-search-query"
            type="search"
            name="q"
            defaultValue={query}
            minLength={2}
            maxLength={100}
            autoComplete="off"
            placeholder={bn ? "কী খুঁজছেন?" : "What are you looking for?"}
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-[#252a25] outline-none placeholder:text-[#929890]"
          />
          <button
            type="submit"
            className="min-h-11 shrink-0 rounded-xl bg-[#176b45] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#124c36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b45]"
          >
            {bn ? "খুঁজুন" : "Search"}
          </button>
        </form>

        {query.length < 2 ? (
          <p className="mt-8 text-sm text-[#69716b]">
            {bn
              ? "অনুসন্ধান শুরু করতে অন্তত ২টি অক্ষর লিখুন।"
              : "Enter at least 2 characters to search."}
          </p>
        ) : results.length ? (
          <div className="mt-10">
            <p className="mb-4 text-sm text-[#69716b]">
              {bn
                ? `${results.length}টি ফলাফল পাওয়া গেছে`
                : `${results.length} results found`}
            </p>
            <ul className="grid gap-3">
              {results.map((item, index) => (
                <li key={`${item.href}-${item.title}-${index}`}>
                  <Link
                    href={item.href}
                    className="group block rounded-2xl border border-[#e1dfd5] bg-[#fffdf8] p-5 transition hover:-translate-y-0.5 hover:border-[#9bb9a5] hover:shadow-[0_14px_32px_-24px_rgba(18,76,54,.4)] sm:p-6"
                  >
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8a7440]">
                      {item.category}
                    </span>
                    <h2 className="mt-2 font-heading text-xl text-[#17382b] group-hover:text-[#176b45]">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[#69716b]">
                      {item.excerpt}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#e1dfd5] bg-[#fffdf8] p-6 sm:p-8">
            <h2 className="font-heading text-2xl text-[#17382b]">
              {bn ? "কোনো ফলাফল পাওয়া যায়নি" : "No results found"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#69716b]">
              {bn
                ? "বানান পরীক্ষা করে আবার চেষ্টা করুন বা অন্য শব্দ দিয়ে খুঁজুন।"
                : "Check the spelling or try another search term."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
