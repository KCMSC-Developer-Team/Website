import path from "node:path";
import { getUploadPath } from "@/lib/storage";

// Notice images are stored outside the application release directory.
export const NOTICE_UPLOAD_DIR = getUploadPath("notifications");
export const NOTICE_URL_PREFIX = "/uploads/notifications/";

const noticeFilenamePattern = /^notice-[a-f0-9-]+\.(jpg|png|webp)$/i;
const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

export function noticeImageFilename(url: string): string | null {
  if (!url.startsWith(NOTICE_URL_PREFIX)) return null;
  const filename = url.slice(NOTICE_URL_PREFIX.length);
  return noticeFilenamePattern.test(filename) ? filename : null;
}

export function isNoticeBlobUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const filename = path.basename(url.pathname);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(BLOB_HOST_SUFFIX) &&
      url.pathname.startsWith("/notices/") &&
      noticeFilenamePattern.test(filename)
    );
  } catch {
    return false;
  }
}

export function isValidNoticeImageUrl(value: string): boolean {
  return noticeImageFilename(value) !== null || isNoticeBlobUrl(value);
}
