import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatNoticeDate } from "@/lib/notice-format";
import { getPublicUploadUrl } from "@/lib/notice-image-url";
import { NoticeSubscribeForm } from "@/components/notices/NoticeSubscribeForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "notices", title: "Notices & News", titleBn: "নোটিশ ও সংবাদ", description: "Read official notices and latest news from KCMSC.", descriptionBn: "কেসিএমএসসির প্রাতিষ্ঠানিক নোটিশ ও সাম্প্রতিক সংবাদ পড়ুন।" });
}

export const dynamic = "force-dynamic";

async function getPublishedNotices() {
  return prisma.notice.findMany({
    where: { isPublished: true, noticeAt: { not: null }, imageUrls: { isEmpty: false } },
    orderBy: [{ noticeAt: "desc" }, { publishedAt: "desc" }]
  });
}

export default async function NoticesPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!isLocale((await params).locale)) notFound();
  const locale: Locale = (await params).locale as Locale;
  const page = getDictionary(locale).noticesPage;
  const notices = await getPublishedNotices();
  const isBn = locale === "bn";

  return (
    <main className="min-h-screen bg-[#f7f7f1]">
      <header className="relative overflow-hidden bg-[#0b5a40] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[#2c8a61]/30 blur-3xl" />
        <div className="relative mx-auto max-w-[1240px] px-6 pb-14 pt-28 sm:px-10 sm:pb-16 sm:pt-32 lg:px-12 lg:pb-20">
          <nav aria-label={isBn ? "ব্রেডক্রাম্ব" : "Breadcrumb"} className="text-sm text-white/65">
            <Link href={`/${locale}`} className="transition hover:text-white focus-visible:underline">
              {isBn ? "হোম" : "Home"}
            </Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" className="text-white">{page.heading}</span>
          </nav>
          <div className="mt-8 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#e6c77a]">
              {isBn ? "ক্যাম্পাস আপডেট" : "CAMPUS UPDATES"}
            </p>
            <h1 className="mt-4 font-heading text-[clamp(2.6rem,6vw,5.25rem)] leading-[.98] tracking-[-.04em]">
              {page.heading}
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
              {isBn
                ? "প্রতিষ্ঠানের গুরুত্বপূর্ণ ঘোষণা, নোটিশ এবং সাম্প্রতিক খবর এক জায়গায় দেখুন।"
                : "Find official announcements, important notices and the latest news from our school community."}
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1240px] px-6 py-12 sm:px-10 sm:py-16 lg:px-12 lg:py-20">
        {!notices || notices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cbd8ce] bg-white/70 px-6 py-16 text-center">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#176b45]">
              {isBn ? "নোটিশ বোর্ড" : "NOTICE BOARD"}
            </p>
            <h2 className="mt-3 font-heading text-2xl text-[#173c2e] sm:text-3xl">
              {isBn ? "এখনো কোনো আপডেট নেই" : "No updates just yet"}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#647168]">{page.empty}</p>
          </div>
        ) : (
          <>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#d6ded6] pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#176b45]">
                  01 / {isBn ? "সাম্প্রতিক আপডেট" : "LATEST UPDATES"}
                </p>
                <h2 className="mt-2 font-heading text-3xl text-[#173c2e] sm:text-4xl">
                  {isBn ? "সাম্প্রতিক নোটিশ ও সংবাদ" : "Recent notices & news"}
                </h2>
              </div>
              <p className="text-sm text-[#647168]">
                {notices.length} {isBn ? "টি আপডেট" : notices.length === 1 ? "update" : "updates"}
              </p>
            </div>

            {notices[0] ? <FeaturedNotice notice={notices[0]} locale={locale} /> : null}

            {notices.length > 1 ? (
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {notices.slice(1).map((notice) => (
                  <NoticeCard key={notice.id} notice={notice} locale={locale} />
                ))}
              </ul>
            ) : null}
          </>
        )}
        <NoticeSubscribeForm locale={locale} />
      </section>
    </main>
  );
}

type Notice = NonNullable<Awaited<ReturnType<typeof getPublishedNotices>>>[number];

function FeaturedNotice({ notice, locale }: { notice: Notice; locale: Locale }) {
  const isBn = locale === "bn";
  const title = isBn ? notice.titleBn : notice.titleEn;
  const body = isBn ? notice.bodyBn : notice.bodyEn;
  const date = formatNoticeDate(notice.noticeAt, locale);
  const image = notice.imageUrls[0];

  return (
    <article className="grid overflow-hidden rounded-2xl border border-[#dce4dc] bg-white shadow-[0_12px_36px_-24px_rgba(18,76,54,.3)] md:grid-cols-[1.05fr_.95fr]">
      <Link
        href={`/${locale}/notices/${notice.id}`}
        aria-label={title}
        className="group relative block min-h-[240px] overflow-hidden bg-[#e6ece6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#176b45] md:min-h-[380px]"
      >
        {image ? (
          <Image
            src={getPublicUploadUrl(image)}
            alt={title}
            fill
            unoptimized
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-[1.035]"
          />
        ) : null}
      </Link>
      <div className="flex flex-col items-start justify-center p-6 sm:p-8 lg:p-10">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#176b45]">
          {isBn ? "সর্বশেষ আপডেট" : "LATEST UPDATE"}
        </p>
        {date ? <time className="mt-3 text-sm text-[#69766d]">{date}</time> : null}
        <h3 className="mt-3 font-heading text-2xl leading-tight tracking-[-.02em] text-[#173c2e] sm:text-3xl">
          {title}
        </h3>
        <p className="mt-4 line-clamp-4 whitespace-pre-line text-sm leading-7 text-[#647168] sm:text-base">
          {body}
        </p>
        <Link
          href={`/${locale}/notices/${notice.id}`}
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#176b45] hover:gap-3 focus-visible:underline"
        >
          {isBn ? "বিস্তারিত পড়ুন" : "Read the full notice"}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

function NoticeCard({ notice, locale }: { notice: Notice; locale: Locale }) {
  const isBn = locale === "bn";
  const title = isBn ? notice.titleBn : notice.titleEn;
  const body = isBn ? notice.bodyBn : notice.bodyEn;
  const date = formatNoticeDate(notice.noticeAt, locale);
  const image = notice.imageUrls[0];

  return (
    <li>
      <Link
        href={`/${locale}/notices/${notice.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#dce4dc] bg-white transition hover:-translate-y-1 hover:border-[#9bb9a5] hover:shadow-[0_18px_36px_-18px_rgba(18,76,54,.25)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b45]"
      >
        {image ? (
          <div className="relative aspect-[16/9] overflow-hidden bg-[#e6ece6]">
            <Image
              src={getPublicUploadUrl(image)}
              alt={title}
              fill
              unoptimized
              sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw"
              className="object-cover transition duration-500 group-hover:scale-[1.035]"
            />
          </div>
        ) : null}
        <div className="flex flex-1 flex-col p-5">
          {date ? <time className="text-xs font-semibold text-[#176b45]">{date}</time> : null}
          <h3 className="mt-3 line-clamp-2 font-heading text-xl leading-snug text-[#173c2e]">
            {title}
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#647168]">{body}</p>
          <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-[#176b45]">
            {isBn ? "বিস্তারিত পড়ুন" : "Read more"}
            <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
    </li>
  );
}
