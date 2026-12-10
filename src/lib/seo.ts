import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";

const SITE_URL = "https://kcmsc.edu.bd";

export function adminPageMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false },
  };
}

export function publicPageMetadata({
  locale,
  path,
  title,
  titleBn,
  description,
  descriptionBn,
}: {
  locale: Locale;
  path: string;
  title: string;
  titleBn: string;
  description: string;
  descriptionBn: string;
}): Metadata {
  const normalizedPath = path === "/" ? "" : `/${path.replace(/^\/+/, "")}`;
  const canonicalPath = `/${locale}${normalizedPath}`;

  return {
    title: locale === "bn" ? titleBn : title,
    description: locale === "bn" ? descriptionBn : description,
    alternates: {
      canonical: canonicalPath,
      languages: {
        en: `/en${normalizedPath}`,
        bn: `/bn${normalizedPath}`,
        "x-default": `/en${normalizedPath}`,
      },
    },
    openGraph: {
      title: locale === "bn" ? titleBn : title,
      description: locale === "bn" ? descriptionBn : description,
      url: `${SITE_URL}${canonicalPath}`,
      locale: locale === "bn" ? "bn_BD" : "en_US",
      alternateLocale: locale === "bn" ? ["en_US"] : ["bn_BD"],
      type: "website",
    },
  };
}
