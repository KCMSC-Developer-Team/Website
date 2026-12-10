import { publicPageMetadata } from "@/lib/seo";

import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { prisma } from "@/lib/db";
import HelpCenterExplorer from "./HelpCenterExplorer";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "help", title: "Help Center", titleBn: "সহায়তা কেন্দ্র", description: "Find answers to common questions about KCMSC.", descriptionBn: "কেসিএমএসসি সম্পর্কে সাধারণ প্রশ্নের উত্তর দেখুন।" });
}

export const dynamic = "force-dynamic";

export default async function HelpCenterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const articles = await prisma.helpArticle.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { questionEn: "asc" }],
    select: {
      id: true,
      slug: true,
      questionEn: true,
      questionBn: true,
      answerEn: true,
      answerBn: true,
      categoryEn: true,
      categoryBn: true,
      isFeatured: true,
    },
  });

  return (
    <HelpCenterExplorer
      articles={articles}
      locale={rawLocale as Locale}
    />
  );
}
