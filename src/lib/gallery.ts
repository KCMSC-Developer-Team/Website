// Shared gallery helpers. Safe for both server and client code (no database access).

export const GALLERY_KINDS = ["PHOTO", "VIDEO", "BANNER"] as const;
export type GalleryKind = (typeof GALLERY_KINDS)[number];

export const MAX_GALLERY_ITEMS = 80;

export const GALLERY_UPLOAD_DIR_NAME = "galleries";
export const GALLERY_URL_PREFIX = "/uploads/galleries/";
const galleryFilenamePattern = /^gallery-[a-f0-9-]+\.(jpg|png|webp)$/i;

/** Only files produced by the gallery image upload route are accepted. */
export function isValidGalleryImageUrl(value: string): boolean {
  if (!value.startsWith(GALLERY_URL_PREFIX)) return false;
  return galleryFilenamePattern.test(value.slice(GALLERY_URL_PREFIX.length));
}

/**
 * Accepts the common YouTube address forms (watch, youtu.be, embed, shorts,
 * live) and returns the 11-character video id, or null when it is not a
 * YouTube video link.
 */
export function parseYouTubeId(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
  let id: string | null = null;

  if (host === "youtu.be") {
    const segment = url.pathname.split("/")[1];
    id = segment ? segment : null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else {
      const match = url.pathname.match(
        /^\/(embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/,
      );
      id = match?.[2] ?? null;
    }
  }

  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

export function youtubeThumbnail(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function youtubeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}
