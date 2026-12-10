import { publicPageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "clubs", title: "Clubs & Activities", titleBn: "ক্লাব ও কার্যক্রম", description: "Explore clubs and co-curricular activities at KCMSC.", descriptionBn: "কেসিএমএসসির ক্লাব ও সহ-পাঠক্রমিক কার্যক্রম দেখুন।" });
}

export default async function ClubsPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!isLocale((await params).locale)) redirect("/en/student-life");
  redirect(`/${(await params).locale}/student-life#clubs`);
}
