import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { InstitutionalLanding } from "@/components/content/InstitutionalLanding";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "calendar", title: "Academic Calendar", titleBn: "একাডেমিক ক্যালেন্ডার", description: "View important academic dates and events at KCMSC.", descriptionBn: "কেসিএমএসসির গুরুত্বপূর্ণ একাডেমিক তারিখ ও অনুষ্ঠান দেখুন।" });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) { if (!isLocale((await params).locale)) notFound(); return <InstitutionalLanding locale={(await params).locale as Locale} page="calendar" />; }
