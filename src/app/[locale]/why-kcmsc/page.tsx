import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { InstitutionalLanding } from "@/components/content/InstitutionalLanding";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "why-kcmsc", title: "Why Choose KCMSC", titleBn: "কেন কেসিএমএসসি", description: "Learn why families choose K C Model School & College.", descriptionBn: "পরিবার কেন কে সি মডেল স্কুল অ্যান্ড কলেজ বেছে নেয় জানুন।" });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) { if (!isLocale((await params).locale)) notFound(); return <InstitutionalLanding locale={(await params).locale as Locale} page="why" />; }
