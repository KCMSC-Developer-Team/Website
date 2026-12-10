import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { InstitutionalLanding } from "@/components/content/InstitutionalLanding";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "downloads", title: "Downloads & Resources", titleBn: "ডাউনলোড ও সংস্থান", description: "Download forms and access useful KCMSC resources.", descriptionBn: "ফর্ম ডাউনলোড ও প্রয়োজনীয় কেসিএমএসসি সংস্থান ব্যবহার করুন।" });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) { if (!isLocale((await params).locale)) notFound(); return <InstitutionalLanding locale={(await params).locale as Locale} page="downloads" />; }
