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

  const primaryButton =
    "inline-flex items-center justify-center rounded-full bg-[#176b45] px-6 py-2.5 text-sm font-medium text-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:bg-[#124c36] hover:shadow-lift";
  const secondaryButton =
    "inline-flex items-center justify-center rounded-full border border-[#d9d8cf] bg-white px-5 py-2.5 text-sm font-medium text-[#124c36] transition duration-300 hover:border-[#176b45] hover:bg-[#e3f2e9]";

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
        className="absolute inset-0 bg-[#0d3b2a]/60 backdrop-blur-[3px]"
      />

      <div className="relative flex max-h-[92vh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-[#d9d8cf] bg-[#fffdf8] shadow-[0_24px_60px_rgba(13,59,42,0.35)]">
        {/* Brand header: matches the site's green top bar and logo. */}
        <div className="flex shrink-0 items-center justify-between bg-[#176b45] px-5 py-3 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#fffdf8]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/kcmsc/kcmsc-logo.png" alt="" className="h-full w-full object-contain" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-heading text-[15px] leading-tight">
                {isBn ? "কে সি মডেল স্কুল ও কলেজ" : "K C Model School & College"}
              </span>
              <span className="mt-0.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-[#c9e6d6]">
                {isBn ? "ঘোষণা" : "Announcement"}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={isBn ? "বন্ধ করুন" : "Close"}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white"
          >
            <FiX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Poster on a blurred copy of itself, so the side gaps blend into the image. */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#0d3b2a] p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={popup.imageUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={popup.imageUrl}
            alt={isBn ? "কেএসএমসি ঘোষণা" : "KCMSC announcement"}
            className="relative max-h-[60vh] w-auto max-w-full rounded-xl object-contain shadow-[0_18px_40px_rgba(0,0,0,0.35)] ring-1 ring-white/15"
          />
        </div>

        {/* Footer actions, styled like the site's buttons. */}
        <div className="flex shrink-0 flex-col items-stretch gap-3 border-t border-[#d9d8cf] bg-[#f7f5ef] px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          {href && label ? (
            isExternalHref(href) ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
                className={primaryButton}
              >
                {label}
              </a>
            ) : (
              <Link href={href} onClick={close} className={primaryButton}>
                {label}
              </Link>
            )
          ) : null}

          <button type="button" onClick={close} className={secondaryButton}>
            {isBn ? "বন্ধ করুন" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
