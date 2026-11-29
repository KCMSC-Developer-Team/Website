import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { formatNoticeDate } from "@/lib/notice-format";
import { getPublicUploadUrl } from "@/lib/notice-image-url";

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

export function NoticeNewsSection({
  locale,
  notices,
  unavailable = false,
}: {
  locale: Locale;
  notices: NewsItem[];
  unavailable?: boolean;
}) {
  const isBn = locale === "bn";
  const visibleNotices = notices.filter((notice) => notice.imageUrls[0]);

  return (
    <section className="bg-[#f7f7f1] pt-8 pb-14 sm:pt-10 sm:pb-16 lg:pt-10 lg:pb-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[#d8e0d8] pb-7 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#176b45]">
              {isBn ? "নোটিশ ও সর্বশেষ সংবাদ" : "NOTICES & LATEST NEWS"}
            </p>
            <h2 className="mt-3 font-heading text-[clamp(2rem,4vw,3.5rem)] leading-[1.05] tracking-[-.035em] text-[#173c2e]">
              {isBn ? "ক্যাম্পাসের সর্বশেষ খবর" : "The latest from our campus"}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#5d6c63] sm:text-base">
              {isBn
                ? "গুরুত্বপূর্ণ নোটিশ, ঘোষণা ও প্রতিষ্ঠানের সাম্প্রতিক খবর এক জায়গায়।"
                : "Important notices, announcements and recent updates from K C Model School & College."}
            </p>
          </div>

          <Link
            href={`/${locale}/notices`}
            className="inline-flex w-fit shrink-0 items-center gap-3 rounded-lg border border-[#176b45]/30 px-5 py-3 text-sm font-semibold text-[#176b45] transition hover:border-[#176b45] hover:bg-[#e8f0e9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b45]"
          >
            {isBn ? "সব নোটিশ ও সংবাদ" : "Explore all updates"}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>

        {visibleNotices.length > 0 ? (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleNotices.map((notice, index) => (
              <li key={notice.id}>
                <NewsCard notice={notice} locale={locale} isLatest={index === 0} />
              </li>
            ))}
          </ul>
        ) : (
          <div
            role="status"
            className="mt-8 rounded-xl border border-dashed border-[#cbd8ce] bg-white/70 px-6 py-10 text-center text-sm leading-6 text-[#647168]"
          >
            {unavailable
              ? isBn
                ? "সর্বশেষ নোটিশ ও সংবাদ এখন লোড করা যাচ্ছে না। অনুগ্রহ করে পরে আবার চেষ্টা করুন।"
                : "Latest notices and updates are temporarily unavailable. Please try again later."
              : isBn
                ? "নতুন নোটিশ ও সংবাদ শিগগিরই প্রকাশিত হবে।"
                : "New notices and updates will appear here soon."}
          </div>
        )}
      </div>
    </section>
  );
}

function NewsCard({
  notice,
  locale,
  isLatest,
}: {
  notice: NewsItem;
  locale: Locale;
  isLatest: boolean;
}) {
  const isBn = locale === "bn";
  const title = isBn ? notice.titleBn : notice.titleEn;
  const body = isBn ? notice.bodyBn : notice.bodyEn;
  const date = formatNoticeDate(notice.noticeAt, locale);
  const image = notice.imageUrls[0];

  if (!image) return null;

  return (
    <Link
      href={`/${locale}/notices/${notice.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#dce4dc] bg-white shadow-[0_8px_24px_-16px_rgba(18,76,54,.22)] transition duration-300 hover:-translate-y-1 hover:border-[#9bb9a5] hover:shadow-[0_18px_36px_-18px_rgba(18,76,54,.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b45]"
    >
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
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[.13em] text-[#176b45]">
            {isBn ? "ক্যাম্পাস আপডেট" : isLatest ? "Latest update" : "Campus update"}
          </span>
          {date ? <time className="text-xs text-[#69766d]">{date}</time> : null}
        </div>
        <h3 className="mt-3 line-clamp-2 font-heading text-xl leading-snug text-[#173c2e] transition-colors group-hover:text-[#176b45]">
          {title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#647168]">{body}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-[#176b45]">
          {isBn ? "বিস্তারিত পড়ুন" : "Read the update"}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
