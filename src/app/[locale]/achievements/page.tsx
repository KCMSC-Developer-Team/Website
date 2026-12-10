import { publicPageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "achievements", title: "Achievements", titleBn: "অর্জন", description: "Discover academic and co-curricular achievements by KCMSC students.", descriptionBn: "কেসিএমএসসি শিক্ষার্থীদের একাডেমিক ও সহ-পাঠক্রমিক অর্জন দেখুন।" });
}

export default async function AchievementsPage({ params }: { params: Promise<{ locale: string }> }) {
  redirect(`/${(await params).locale}/academics`);
}
