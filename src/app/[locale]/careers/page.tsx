import { publicPageMetadata } from "@/lib/seo";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import CareerExplorer from "./CareerExplorer";

async function getPublishedCareers() {
  try {
    return await prisma.career.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        titleEn: true,
        titleBn: true,
        descriptionEn: true,
        descriptionBn: true,
        summaryEn: true,
        summaryBn: true,
        categoryEn: true,
        categoryBn: true,
        imageData: true,
        publishedAt: true,
        createdAt: true,
        deadline: true,
        applyUrl: true,
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "careers", title: "Careers", titleBn: "কর্মসংস্থান", description: "View current career opportunities at K C Model School & College.", descriptionBn: "কে সি মডেল স্কুল অ্যান্ড কলেজের বর্তমান কর্মসংস্থান দেখুন।" });
}

export default async function CareersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (!isLocale((await params).locale)) notFound();

  const locale: Locale = (await params).locale as Locale;
  const page = getDictionary(locale).careersPage;
  const careers = await getPublishedCareers();

  return <CareerExplorer careers={careers} locale={locale} emptyMessage={page.empty} />;
}
