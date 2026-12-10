import { publicPageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "admin", title: "KCMSC Administration", titleBn: "কেসিএমএসসি প্রশাসন", description: "Explore KCMSC administration and institutional leadership.", descriptionBn: "কেসিএমএসসি প্রশাসন ও প্রতিষ্ঠানের নেতৃত্ব সম্পর্কে জানুন।" });
}

export default function LocalizedAdminEntryPage() {
  redirect("/admin/login");
}
