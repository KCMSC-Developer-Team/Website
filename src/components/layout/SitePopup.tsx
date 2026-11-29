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
    "inline-flex min-h-11 max-w-[calc(100vw-2rem)] items-center justify-center gap-2 rounded-full bg-[#176b45]/95 px-5 py-2.5 text-center text-sm font-semibold text-white shadow-[0_8px_28px_rgba(0,0,0,0.3)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-[#124c36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#124c36]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? "বিশেষ ঘোষণা" : "Announcement"}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061c14]/75 p-3 backdrop-blur-md sm:p-6"
    >
      <button
        type="button"
        aria-label={isBn ? "বন্ধ করুন" : "Close announcement"}
        onClick={close}
        className="absolute inset-0 h-full w-full cursor-default"
      />

      <section className="relative z-[1] flex max-h-[94dvh] w-full max-w-[1180px] items-center justify-center animate-in fade-in zoom-in-[0.99] duration-200">
        <div className="relative flex max-h-[92dvh] max-w-full items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={popup.imageUrl}
            alt={isBn ? "কেএসএমসি ঘোষণা" : "KCMSC announcement"}
            className="block max-h-[92dvh] max-w-full w-auto object-contain"
          />
          {href && label ? (
            <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
              {isExternalHref(href) ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={close}
                  className={ctaClass}
                >
                  {label}
                  <FiArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <Link href={href} onClick={close} className={ctaClass}>
                  {label}
                  <FiArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>
          ) : null}
          <button
            type="button"
            onClick={close}
            aria-label={isBn ? "বন্ধ করুন" : "Close"}
            className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <FiX className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
