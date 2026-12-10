import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { InstitutionalLanding } from "@/components/content/InstitutionalLanding";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "virtual-campus", title: "Virtual Campus", titleBn: "ভার্চুয়াল ক্যাম্পাস", description: "Explore KCMSC facilities and campus spaces online.", descriptionBn: "অনলাইনে কেসিএমএসসি সুবিধা ও ক্যাম্পাস দেখুন।" });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) { if (!isLocale((await params).locale)) notFound(); return <InstitutionalLanding locale={(await params).locale as Locale} page="virtual" />; }
