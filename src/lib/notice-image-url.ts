const PUBLIC_APP_URL = "https://update.kcmsc.edu.bd";
const PUBLIC_UPLOAD_PREFIXES = [
  "/uploads/notifications/",
  "/uploads/site-popup/",
];

export function getPublicUploadUrl(imageUrl: string): string {
  if (!PUBLIC_UPLOAD_PREFIXES.some((prefix) => imageUrl.startsWith(prefix))) {
    return imageUrl;
  }

  const appUrl =
    process.env.NEXT_PUBLIC_NOTICE_IMAGE_ORIGIN?.trim() ||
    (process.env.NODE_ENV === "production"
      ? process.env.NEXT_PUBLIC_APP_URL?.trim()
      : undefined) ||
    PUBLIC_APP_URL;
  return new URL(imageUrl, appUrl).toString();
}
