import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import { formatNoticeDate } from "@/lib/notice-format";

type NewsItem = {
  id: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  imageUrls: string[];
  noticeAt: Date | null;
  publishedAt: Date | null;
};

const MIN_LOOP_CARDS = 8;

export function NoticeNewsSection({
  locale,
  notices,
}: {
  locale: Locale;
  notices: NewsItem[];
}) {
  const isBn = locale === "bn";
  const visibleNotices = notices.filter((notice) => notice.imageUrls[0]);

  const loop: NewsItem[] = [];
  while (
    visibleNotices.length > 0 &&
    loop.length < Math.max(MIN_LOOP_CARDS, visibleNotices.length)
  ) {
    loop.push(...visibleNotices);
  }

  const duration = `${Math.max(32, loop.length * 4)}s`;
  const trackStyle = { "--kc-news-duration": duration } as CSSProperties;

  return (
    <section className="kc-news-band relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div className="relative mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium uppercase tracking-[.18em] text-[#6fe0a9]">
              {isBn ? "নোটিশ ও সর্বশেষ সংবাদ" : "NOTICES & LATEST NEWS"}
            </p>
            <h2 className="mt-3 font-heading text-[clamp(2.15rem,4.4vw,4.25rem)] leading-[.99] tracking-[-.035em] text-white">
              {isBn
                ? "ক্যাম্পাসের সর্বশেষ খবর।"
                : "The latest from our campus."}
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-white/70">
              {isBn
                ? "গুরুত্বপূর্ণ নোটিশ, ঘোষণা ও প্রতিষ্ঠানের সাম্প্রতিক খবর এক জায়গায়।"
                : "Important notices, announcements and recent updates from K C Model School & College."}
            </p>
          </div>

          <Link
            href={`/${locale}/notices`}
            className="kc-faculty-link shrink-0"
          >
            {isBn ? "সব নোটিশ ও সংবাদ" : "Explore all updates"}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>

      {visibleNotices.length > 0 ? (
        <div
          className="kc-news-marquee relative mt-12"
          role="region"
          aria-label={isBn ? "সর্বশেষ সংবাদ" : "Latest campus news"}
        >
          <div className="kc-news-track" style={trackStyle}>
            {loop.map((notice, index) => (
              <NewsCard
                key={`a-${notice.id}-${index}`}
                notice={notice}
                locale={locale}
                index={index}
              />
            ))}
            {loop.map((notice, index) => (
              <div
                key={`b-${notice.id}-${index}`}
                aria-hidden="true"
                className="pointer-events-none"
              >
                <NewsCard
                  notice={notice}
                  locale={locale}
                  index={index}
                  duplicate
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto mt-12 max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <div className="rounded-2xl border border-white/15 bg-white/10 px-6 py-10 text-center text-sm text-white/70">
            {isBn
              ? "নতুন নোটিশ ও সংবাদ শিগগিরই প্রকাশিত হবে।"
              : "New notices and updates will appear here soon."}
          </div>
        </div>
      )}
    </section>
  );
}

function NewsCard({
  notice,
  locale,
  index,
  duplicate = false,
}: {
  notice: NewsItem;
  locale: Locale;
  index: number;
  duplicate?: boolean;
}) {
  const isBn = locale === "bn";
  const title = isBn ? notice.titleBn : notice.titleEn;
  const body = isBn ? notice.bodyBn : notice.bodyEn;
  const date = formatNoticeDate(notice.noticeAt, locale);
  const image = notice.imageUrls[0];

  const content = (
    <>
      <div className="relative aspect-[16/9] overflow-hidden bg-[#e3eee7]">
        {image ? (
          <Image
            src={image}
            alt={duplicate ? "" : title}
            fill
            sizes="(min-width: 640px) 340px, 82vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.055]"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#082d20]/65 via-transparent to-transparent"
        />
        <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#176b45] shadow-sm backdrop-blur-sm">
          {isBn
            ? "ক্যাম্পাস আপডেট"
            : index === 0
              ? "Latest update"
              : "Campus update"}
        </span>
        {date ? (
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-lg bg-[#123d2d]/90 px-3 py-2 text-[10px] font-semibold tracking-wide text-white backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#f0c96b]"
            />
            {date}
          </span>
        ) : null}
      </div>
      <div className="flex min-h-[190px] flex-1 flex-col gap-2 p-5">
        <h3 className="line-clamp-2 font-heading text-xl leading-snug text-[#124c36] transition-colors duration-300 group-hover:text-[#1f8a5b]">
          {title}
        </h3>
        <p className="line-clamp-3 text-[13px] leading-6 text-[#69716b]">
          {body}
        </p>
        <span className="mt-auto inline-flex items-center gap-2 pt-3 text-xs font-semibold text-[#1f8a5b]">
          {isBn ? "বিস্তারিত পড়ুন" : "Read the update"}
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            →
          </span>
        </span>
      </div>
    </>
  );

  const cardClass =
    "group flex w-[290px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#d3e3d8] bg-white shadow-[var(--kc-shadow-card)] transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-[#1f8a5b] hover:shadow-[var(--kc-shadow-lift)] sm:w-[340px]";

  return duplicate ? (
    <div className={cardClass}>{content}</div>
  ) : (
    <Link href={`/${locale}/notices/${notice.id}`} className={cardClass}>
      {content}
    </Link>
  );
}
