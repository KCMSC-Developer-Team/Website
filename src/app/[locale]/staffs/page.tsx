import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { Reveal } from "@/components/home/Reveal";
import { PersonCard } from "@/components/leadership/PersonCard";
import { SubpageHero, SubpageIntro } from "@/components/subpage/SubpageKit";
import { staffMembers } from "@/content/staff";

type StaffPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "staffs", title: "Staff", titleBn: "কর্মচারী", description: "Meet the administrative and support staff at KCMSC.", descriptionBn: "কেসিএমএসসির প্রশাসনিক ও সহায়তাকারী কর্মচারীদের পরিচিতি।" });
}

export default async function StaffPage({ params }: StaffPageProps) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const locale: Locale = rawLocale;
  const bn = locale === "bn";

  return (
    <div className="kc-sub-page" data-no-reveal>
      <SubpageHero
        compact
        kicker={bn ? "কে সি মডেল স্কুল অ্যান্ড কলেজ · কর্মচারীবৃন্দ" : "K C Model School & College · Staff"}
        title={
          bn
            ? "প্রতিদিনের কার্যক্রম যাঁরা সচল রাখেন।"
            : "The team that keeps everyday school life running."
        }
        body={
          bn
            ? undefined
            : "Our administrative, accounts, IT and support staff, who work behind the scenes every day."
        }
        image="/kcmsc/kc/kcmsc1.jpg"
        imageAlt="K C Model School & College campus"
        priority
      />

      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <SubpageIntro
            kicker={bn ? "কর্মচারীবৃন্দ" : "Our staff"}
            title={bn ? "আমাদের কর্মচারীবৃন্দ।" : "Our staff members."}
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {staffMembers.map((member, index) => (
              <Reveal key={member.name} delay={(index % 3) * 100} className="h-full">
                <PersonCard person={member} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
