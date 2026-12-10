import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { InstitutionalLanding } from "@/components/content/InstitutionalLanding";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "scholarships", title: "Scholarships", titleBn: "বৃত্তি", description: "Find scholarship information and opportunities at KCMSC.", descriptionBn: "কেসিএমএসসির বৃত্তির তথ্য ও সুযোগ জানুন।" });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) { if (!isLocale((await params).locale)) notFound(); return <InstitutionalLanding locale={(await params).locale as Locale} page="scholarships" />; }
