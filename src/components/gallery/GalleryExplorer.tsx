"use client";

import { useEffect, useMemo, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPlay, FiX } from "react-icons/fi";
import { Reveal } from "@/components/home/Reveal";
import { youtubeThumbnail } from "@/lib/gallery";

export type GalleryMediaItem = {
  id: string;
  kind: "PHOTO" | "VIDEO" | "BANNER";
  src: string | null;
  youtubeId: string | null;
  caption: string | null;
};

export type GalleryCollection = {
  id: string;
  title: string;
  summary: string | null;
  items: GalleryMediaItem[];
};

type Filter = "ALL" | "PHOTO" | "BANNER" | "VIDEO";

const copy = {
  en: {
    filters: { ALL: "All", PHOTO: "Photos", BANNER: "Banners", VIDEO: "Videos" },
    collection: "COLLECTION",
    video: "Video",
    banner: "Banner",
    close: "Close",
    previous: "Previous",
    next: "Next",
    playVideo: "Play video",
    emptyTitle: "Nothing in this category yet.",
    emptyBody: "Try another filter, or check back soon.",
    noGalleriesTitle: "Galleries are on their way.",
    noGalleriesBody: "New photos, banners and videos from school life will appear here once they are published.",
    count: (n: number) => `${n} ${n === 1 ? "item" : "items"}`,
  },
  bn: {
    filters: { ALL: "সব", PHOTO: "ছবি", BANNER: "ব্যানার", VIDEO: "ভিডিও" },
    collection: "সংগ্রহ",
    video: "ভিডিও",
    banner: "ব্যানার",
    close: "বন্ধ করুন",
    previous: "আগের",
    next: "পরের",
    playVideo: "ভিডিও চালান",
    emptyTitle: "এই বিভাগে এখনো কিছু নেই।",
    emptyBody: "অন্য একটি বিভাগ দেখুন, বা শীঘ্রই আবার দেখুন।",
    noGalleriesTitle: "গ্যালারি প্রস্তুত হচ্ছে।",
    noGalleriesBody: "স্কুলজীবনের নতুন ছবি, ব্যানার ও ভিডিও প্রকাশিত হলে এখানে দেখা যাবে।",
    count: (n: number) => `${n}টি`,
  },
} as const;

export function GalleryExplorer({ locale, galleries }: { locale: "en" | "bn"; galleries: GalleryCollection[] }) {
  const t = copy[locale];
  const bn = locale === "bn";
  const [filter, setFilter] = useState<Filter>("ALL");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [videoId, setVideoId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const all = galleries.flatMap((g) => g.items);
    return {
      ALL: all.length,
      PHOTO: all.filter((i) => i.kind === "PHOTO").length,
      BANNER: all.filter((i) => i.kind === "BANNER").length,
      VIDEO: all.filter((i) => i.kind === "VIDEO").length,
    } as Record<Filter, number>;
  }, [galleries]);

  // Images (photos and banners) across all visible galleries drive the lightbox.
  const visibleGalleries = useMemo(
    () =>
      galleries
        .map((g) => ({ ...g, items: g.items.filter((i) => filter === "ALL" || i.kind === filter) }))
        .filter((g) => g.items.length > 0),
    [galleries, filter],
  );
  const lightboxImages = useMemo(
    () => visibleGalleries.flatMap((g) => g.items).filter((i) => i.kind !== "VIDEO" && i.src),
    [visibleGalleries],
  );

  useEffect(() => {
    if (lightboxIndex === null && !videoId) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLightboxIndex(null);
        setVideoId(null);
      }
      if (lightboxIndex !== null && lightboxImages.length > 1) {
        if (event.key === "ArrowRight") setLightboxIndex((i) => (i === null ? i : (i + 1) % lightboxImages.length));
        if (event.key === "ArrowLeft") setLightboxIndex((i) => (i === null ? i : (i - 1 + lightboxImages.length) % lightboxImages.length));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIndex, videoId, lightboxImages.length]);

  const current = lightboxIndex !== null ? lightboxImages[lightboxIndex] : null;

  if (galleries.length === 0) {
    return (
      <div className="rounded-[28px] border border-dashed border-[#c9d6cc] bg-white px-6 py-16 text-center">
        <h3 className="font-heading text-2xl text-[#12324A]">{t.noGalleriesTitle}</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#64748B]">{t.noGalleriesBody}</p>
      </div>
    );
  }

  const filters: Filter[] = ["ALL", "PHOTO", "BANNER", "VIDEO"];

  return (
    <div>
      <Reveal>
        <div className="flex flex-wrap gap-2.5" role="tablist" aria-label={bn ? "মিডিয়ার ধরন" : "Media type"}>
          {filters.map((key) => {
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(key)}
                disabled={key !== "ALL" && counts[key] === 0}
                className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${
                  active
                    ? "border-[#176B45] bg-[#176B45] text-white shadow-[0_10px_24px_-12px_rgba(23,107,69,.55)]"
                    : "border-[#d5ddd6] bg-white text-[#1c3d30] hover:-translate-y-0.5 hover:border-[#1F8A5B] hover:bg-[#e3f2e9]"
                }`}
              >
                {t.filters[key]}
                <span className={`ml-2 text-xs ${active ? "text-white/75" : "text-[#7c847d]"}`}>{counts[key]}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      {visibleGalleries.length === 0 ? (
        <p className="mt-16 text-center">
          <span className="block font-heading text-2xl text-[#12324A]">{t.emptyTitle}</span>
          <span className="mt-2 block text-sm text-[#64748B]">{t.emptyBody}</span>
        </p>
      ) : (
        <div className="mt-14 space-y-20">
          {visibleGalleries.map((gallery, gi) => {
            let imageCursor = 0;
            return (
              <section key={`${gallery.id}-${filter}`} aria-labelledby={`gallery-${gallery.id}`}>
                <Reveal>
                  <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#d5ddd6] pb-6">
                    <div className="max-w-2xl">
                      <p className="kc-classic-kicker">{String(gi + 1).padStart(2, "0")} · {t.collection}</p>
                      <h2 id={`gallery-${gallery.id}`} className="kc-classic-title mt-3 !text-[clamp(1.9rem,3.4vw,3rem)]">{gallery.title}</h2>
                      {gallery.summary ? <p className="mt-4 text-[15px] leading-7 text-[#69716b]">{gallery.summary}</p> : null}
                    </div>
                    <p className="text-sm font-medium text-[#7c847d]">{t.count(gallery.items.length)}</p>
                  </div>
                </Reveal>

                <div className="grid auto-rows-auto gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.items.map((item, index) => {
                    const delay = Math.min(index * 60, 360);
                    const caption = item.caption;

                    if (item.kind === "VIDEO" && item.youtubeId) {
                      const id = item.youtubeId;
                      return (
                        <Reveal key={item.id} delay={delay} variant="scale" className="h-full">
                          <button
                            type="button"
                            onClick={() => setVideoId(id)}
                            aria-label={`${t.playVideo}${caption ? `: ${caption}` : ""}`}
                            className="group relative block aspect-video w-full overflow-hidden rounded-[22px] bg-[#0f2a20] text-left shadow-[0_18px_40px_-28px_rgba(18,76,54,.6)]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={youtubeThumbnail(id)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                            <span className="absolute inset-0 bg-gradient-to-t from-[#0b2a1f]/85 via-[#0b2a1f]/10 to-transparent transition-colors duration-500 group-hover:from-[#176B45]/90" />
                            <span className="absolute left-4 top-4 rounded-full bg-[#E6C77A] px-3 py-1 text-[11px] font-bold uppercase tracking-[.14em] text-[#12324A]">{t.video}</span>
                            <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-[#176B45] shadow-lg transition-transform duration-500 group-hover:scale-110">
                              <FiPlay className="ml-1 h-6 w-6" />
                            </span>
                            {caption ? <span className="absolute bottom-4 left-4 right-4 font-heading text-lg leading-snug text-white">{caption}</span> : null}
                          </button>
                        </Reveal>
                      );
                    }

                    if (!item.src) return null;
                    const position = imageCursor++;
                    const isBanner = item.kind === "BANNER";
                    return (
                      <Reveal key={item.id} delay={delay} variant="scale" className={isBanner ? "sm:col-span-2 lg:col-span-3" : "h-full"}>
                        <button
                          type="button"
                          onClick={() => {
                            const found = lightboxImages.findIndex((img) => img.id === item.id);
                            setLightboxIndex(found >= 0 ? found : position);
                          }}
                          aria-label={caption || (isBanner ? t.banner : bn ? "ছবি বড় করে দেখুন" : "Open photo")}
                          className={`group relative block w-full overflow-hidden rounded-[22px] bg-[#e4e8e2] text-left shadow-[0_18px_40px_-28px_rgba(18,76,54,.5)] ${
                            isBanner ? "aspect-[21/9]" : "aspect-[4/3]"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.src} alt={caption ?? ""} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          <span className="absolute inset-0 bg-[#176B45]/0 transition-all duration-500 group-hover:bg-[#176B45]/25" />
                          <span className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-[#0b2a1f]/85 to-transparent px-5 pb-4 pt-12 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                            {caption ? <span className="font-heading text-lg leading-snug text-white">{caption}</span> : null}
                          </span>
                          {isBanner ? <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-[.14em] text-[#176B45]">{t.banner}</span> : null}
                        </button>
                      </Reveal>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {current ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.caption ?? undefined}
          className="fixed inset-0 z-[120] flex flex-col bg-[#06140f]/95 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="flex items-center justify-between px-5 py-4 text-white" onClick={(e) => e.stopPropagation()}>
            <p className="max-w-[70%] truncate text-sm text-white/75">{current.caption ?? ""}</p>
            <button type="button" onClick={() => setLightboxIndex(null)} aria-label={t.close} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-[#27A872]">
              <FiX className="h-5 w-5" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-14 pb-8" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.src ?? ""} alt={current.caption ?? ""} className="max-h-full max-w-full rounded-[18px] object-contain shadow-2xl" />
            {lightboxImages.length > 1 ? (
              <>
                <button type="button" aria-label={t.previous} onClick={() => setLightboxIndex((i) => (i === null ? i : (i - 1 + lightboxImages.length) % lightboxImages.length))} className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#27A872]">
                  <FiChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" aria-label={t.next} onClick={() => setLightboxIndex((i) => (i === null ? i : (i + 1) % lightboxImages.length))} className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#27A872]">
                  <FiChevronRight className="h-6 w-6" />
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      {videoId ? (
        <div role="dialog" aria-modal="true" aria-label={t.playVideo} className="fixed inset-0 z-[120] flex items-center justify-center bg-[#06140f]/95 p-4 backdrop-blur-sm" onClick={() => setVideoId(null)}>
          <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setVideoId(null)} aria-label={t.close} className="absolute -top-14 right-0 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#27A872]">
              <FiX className="h-5 w-5" />
            </button>
            <div className="aspect-video overflow-hidden rounded-[22px] bg-black shadow-2xl">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
                title={t.playVideo}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
