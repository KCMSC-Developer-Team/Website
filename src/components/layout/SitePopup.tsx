"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import { resolveCtaHref, isExternalHref } from "@/lib/site-popup";

export type SitePopupData = {
  imageUrl: string;
  ctaLabelEn: string | null;
  ctaLabelBn: string | null;
  ctaUrl: string | null;
};

// Show once per full page load, not on every client-side navigation.
let sitePopupShownThisLoad = false;

export function SitePopup({ locale }: { locale: "en" | "bn" }) {
  const [popup, setPopup] = useState<SitePopupData | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (sitePopupShownThisLoad) return;
    let cancelled = false;

    fetch("/api/site-popup", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { popup: SitePopupData | null } | null) => {
        if (cancelled || sitePopupShownThisLoad || !data?.popup) return;
        sitePopupShownThisLoad = true;
        setPopup(data.popup);
        setOpen(true);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!popup || !open) return null;

  const isBn = locale === "bn";
  const label = isBn
    ? popup.ctaLabelBn || popup.ctaLabelEn
    : popup.ctaLabelEn || popup.ctaLabelBn;
  const href = popup.ctaUrl ? resolveCtaHref(popup.ctaUrl, locale) : null;

  function close() {
    setOpen(false);
  }

  const ctaClass =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#176b45] px-7 py-3 text-sm font-semibold text-white shadow-[0_5px_18px_rgba(23,107,69,0.2)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#105638] hover:shadow-[0_8px_24px_rgba(23,107,69,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176b45] focus-visible:ring-offset-2 sm:w-auto";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? "বিশেষ ঘোষণা" : "Announcement"}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061c14]/75 p-0 backdrop-blur-sm"
    >
      <button
        type="button"
        aria-label={isBn ? "বন্ধ করুন" : "Close announcement"}
        onClick={close}
        className="absolute inset-0 h-full w-full cursor-default"
      />

      <section className="relative z-[1] flex h-full max-h-[100dvh] w-full max-w-[1180px] flex-col justify-center animate-in fade-in zoom-in-[0.99] duration-200 sm:h-auto sm:max-h-[94dvh]">
        <button
          type="button"
          onClick={close}
          aria-label={isBn ? "বন্ধ করুন" : "Close"}
          className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-4 sm:top-4"
        >
          <FiX className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* The announcement artwork is the entire visual. No card, frame, header or image mat. */}
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={popup.imageUrl}
            alt={isBn ? "কেএসএমসি ঘোষণা" : "KCMSC announcement"}
            className="block max-h-[calc(100dvh-104px)] w-full object-contain sm:max-h-[calc(94dvh-88px)]"
          />
        </div>

        {/* A single, clean bottom action bar. */}
        <footer className="flex shrink-0 items-center justify-center bg-[#fffefa] px-4 py-3.5 sm:px-6 sm:py-4">
          {href && label ? (
            isExternalHref(href) ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
                className={ctaClass}
              >
                {label}
                <FiArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <Link href={href} onClick={close} className={ctaClass}>
                {label}
                <FiArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )
          ) : (
            <button type="button" onClick={close} className={ctaClass}>
              {isBn ? "বন্ধ করুন" : "Close"}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}
