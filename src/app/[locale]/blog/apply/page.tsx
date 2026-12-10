import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import ApplicationForm from "./ApplicationForm";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "blog/apply", title: "Apply to Write for the KCMSC Blog", titleBn: "কেসিএমএসসি ব্লগে লেখার আবেদন", description: "Apply to contribute articles to the KCMSC student and faculty blog.", descriptionBn: "কেসিএমএসসি শিক্ষার্থী ও শিক্ষক ব্লগে লেখার জন্য আবেদন করুন।" });
}

export default async function BlogApplyPage({params}:{params: Promise<{locale:string}>}){if(!isLocale((await params).locale))notFound();const bn=(await params).locale==="bn";return <div className="mx-auto max-w-4xl px-5 py-14 sm:py-20"><Link href={`/${(await params).locale}/blog`} className="text-sm font-semibold text-[#176b45]">← {bn?"ব্লগে ফিরে যান":"Back to the blog"}</Link><p className="mt-8 text-xs font-bold uppercase tracking-[.18em] text-[#176b45]">KCMSC · {bn?"লেখক আবেদন":"Contributor programme"}</p><h1 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl">{bn?"ব্লগার হিসেবে আবেদন করুন":"Apply to become a blogger"}</h1><p className="mt-4 max-w-2xl leading-7 text-[#667066]">{bn?"শিক্ষার্থী ও শিক্ষকরা আবেদন করতে পারবেন। সব আবেদন প্রশাসনিক পর্যালোচনার মধ্য দিয়ে যাবে।":"Students and teachers are welcome to apply. Applications are reviewed by the school administration before accounts are activated."}</p><div className="mt-8"><ApplicationForm locale={(await params).locale}/></div></div>}
