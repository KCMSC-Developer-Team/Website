// Shared, dependency-free helpers for the public site pop-up.
// Safe to import from both server and client code.

export const SITE_POPUP_ID = "site-popup";
export const SITE_POPUP_URL_PREFIX = "/uploads/site-popup/";

const popupFilenamePattern = /^popup-[a-f0-9-]+\.(jpg|png|webp)$/i;

/** Returns the stored filename when the URL points at a pop-up image this site uploaded. */
export function sitePopupFilename(url: string): string | null {
  if (!url.startsWith(SITE_POPUP_URL_PREFIX)) return null;
  const filename = url.slice(SITE_POPUP_URL_PREFIX.length);
  return popupFilenamePattern.test(filename) ? filename : null;
}

export function isValidSitePopupImageUrl(value: string): boolean {
  return sitePopupFilename(value) !== null;
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/**
 * Accepts a full https:// (or http://) link, or a site path starting with a single "/".
 * Paths are written without a locale, e.g. "/" or "/admissions".
 */
export function isValidCtaUrl(value: string): boolean {
  if (/^https?:\/\/\S+$/i.test(value)) return true;
  return value.startsWith("/") && !value.startsWith("//") && !/\s/.test(value);
}

/**
 * Turns the admin-entered link into a real href for the visitor's language.
 * "/" -> "/en" (or "/bn"), "/admissions" -> "/en/admissions", and paths that
 * already include a locale are left untouched.
 */
export function resolveCtaHref(url: string, locale: "en" | "bn"): string {
  if (isExternalHref(url)) return url;
  if (/^\/(en|bn)(?=[/?#]|$)/.test(url)) return url;
  if (url === "/") return `/${locale}`;
  return `/${locale}${url}`;
}
