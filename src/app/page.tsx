import { redirect } from "next/navigation";
import { defaultLocale } from "@/i18n/config";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata({
  locale: "en",
  path: "",
  title: "K C Model School & College",
  titleBn: "কে সি মডেল স্কুল অ্যান্ড কলেজ",
  description: "Official website of K C Model School & College in Dakshinkhan, Dhaka.",
  descriptionBn: "ঢাকার দক্ষিণখানের কে সি মডেল স্কুল অ্যান্ড কলেজের প্রাতিষ্ঠানিক ওয়েবসাইট।",
});

export default function RootPage() {
  redirect(`/${defaultLocale}`);
}
