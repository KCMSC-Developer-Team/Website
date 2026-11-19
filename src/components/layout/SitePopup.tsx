"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import { resolveCtaHref, isExternalHref } from "@/lib/site-popup";

export type SitePopupData = {
  imageUrl: string;
  ctaLabelEn: string | null;
  ctaLabelBn: string | null;
  ctaUrl: string | null;
};

// Module scope: reset only when the page is fully loaded (a refresh or a fresh
// entry into the site). Moving between pages inside the site keeps the module
// loaded, so the pop-up does not reappear on every page.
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
    "inline-flex w-full items-center justify-center rounded-full bg-[#176b45] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#125a39] sm:w-auto";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? "বিশেষ ঘোষণা" : "Announcement"}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={close}
        className="absolute inset-0 bg-[#0f2f22]/70 backdrop-blur-[2px]"
      />

      <div className="relative flex max-h-[92vh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        <button
          type="button"
          onClick={close}
          aria-label={isBn ? "বন্ধ করুন" : "Close"}
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[#17332a] shadow transition hover:bg-white"
        >
          <FiX className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex shrink-0 items-center justify-center bg-[#f4f5f1]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={popup.imageUrl}
            alt={isBn ? "কেএসএমসি ঘোষণা" : "KCMSC announcement"}
            className="max-h-[70vh] w-full object-contain"
          />
        </div>

        <div className="flex flex-col items-stretch gap-3 p-5 sm:flex-row sm:items-center sm:justify-end sm:p-6">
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
              </a>
            ) : (
              <Link href={href} onClick={close} className={ctaClass}>
                {label}
              </Link>
            )
          ) : null}

          <button
            type="button"
            onClick={close}
            className="rounded-full px-5 py-2.5 text-sm font-medium text-[#4b5b55] transition hover:bg-[#f4f5f1] hover:text-[#17332a]"
          >
            {isBn ? "বন্ধ করুন" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
