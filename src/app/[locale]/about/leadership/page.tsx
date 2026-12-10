import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { Reveal } from "@/components/home/Reveal";
import { PersonCard } from "@/components/leadership/PersonCard";
import {
  SubpageCTA,
  SubpageHero,
  SubpageIntro,
} from "@/components/subpage/SubpageKit";
import { aboutContent } from "@/content/about";

type LeadershipPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "about/leadership", title: "Leadership & Trustees", titleBn: "নেতৃত্ব ও ট্রাস্টি", description: "Meet KCMSC leadership, advisors, and trustees.", descriptionBn: "কেসিএমএসসির নেতৃত্ব, উপদেষ্টা ও ট্রাস্টি পরিচিতি।" });
}

export default async function LeadershipPage({ params }: LeadershipPageProps) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const locale: Locale = rawLocale;
  const dict = getDictionary(locale);
  const bn = locale === "bn";
  const c = aboutContent;

  return (
    <div className="kc-sub-page" data-no-reveal>
      <SubpageHero
        compact
        kicker={bn ? "নেতৃত্ব ও প্রশাসন" : "Leadership & administration"}
        title={
          bn
            ? "যাঁরা প্রতিষ্ঠানটিকে এগিয়ে নিচ্ছেন।"
            : "The people who guide KCMSC every day."
        }
        body={
          bn
            ? undefined
            : "Our chairman, principal, administrators, advisors and trustees, and the roles each of them plays."
        }
        image="/kcmsc/about/leadership-gathering.jpg"
        imageAlt="KCMSC leadership and school community gathering"
      />

      {/* Leaders */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <SubpageIntro
            kicker={bn ? "নেতৃত্ব" : "Leadership"}
            title={bn ? "যাঁরা প্রতিষ্ঠানটির নেতৃত্ব দেন।" : "The people who lead the institution."}
            aside={
              <p className="max-w-sm text-[15px] leading-7 text-[#69716b]">
                {c.leadershipIntro}
              </p>
            }
          />

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {c.leaders.map((person, index) => (
              <Reveal key={person.name} delay={index * 120} className="h-full">
                <PersonCard person={person} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Administration */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <Reveal>
            <p className="kc-classic-kicker">{bn ? "প্রশাসন" : "Administration"}</p>
            <h2 className="kc-classic-title mt-3">
              {bn ? "প্রশাসনিক দল।" : "Our administrative team."}
            </h2>
          </Reveal>

          <p className="mt-10 text-[12px] font-semibold uppercase tracking-[.16em] text-[#1f8a5b]">
            {bn ? "উপাধ্যক্ষ" : "Vice principals"}
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.vicePrincipals.map((person, index) => (
              <Reveal key={person.name} delay={index * 100} className="h-full">
                <PersonCard person={person} />
              </Reveal>
            ))}
          </div>

          <p className="mt-14 text-[12px] font-semibold uppercase tracking-[.16em] text-[#1f8a5b]">
            {bn ? "সমন্বয়কারী" : "Co-ordinators"}
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.coordinators.map((person, index) => (
              <Reveal key={person.name} delay={(index % 3) * 100} className="h-full">
                <PersonCard person={person} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Advisory board */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <SubpageIntro
            kicker={bn ? "উপদেষ্টা পর্ষদ" : "Advisory board"}
            title={bn ? "দিকনির্দেশনা ও অভিজ্ঞতা।" : "Guidance and experience."}
          />

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {c.advisors.map((person, index) => (
              <Reveal key={person.name} delay={index * 120} className="h-full">
                <PersonCard person={person} wide />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Trustee board */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <SubpageIntro
            kicker={bn ? "ট্রাস্টি বোর্ড" : "Trustee board"}
            title={bn ? dict.trusteeBoard.heading : "Governing the institution with care."}
            aside={
              <p className="max-w-sm text-[15px] leading-7 text-[#69716b]">
                {c.trustees.intro}
              </p>
            }
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {c.trustees.members.map((member, index) => (
              <Reveal key={member.name} delay={index * 100} className="h-full">
                <PersonCard person={member} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <SubpageCTA
        kicker={bn ? "আরও জানুন" : "Back to the story"}
        title={
          bn
            ? "প্রতিষ্ঠানের ইতিহাস ও লক্ষ্য সম্পর্কে জানুন।"
            : "Read the school’s story, mission and vision."
        }
        actions={
          <>
            <Link href={`/${locale}/about`} className="kc-classic-button kc-classic-button-light">
              {bn ? "আমাদের গল্প" : "Our story"}
            </Link>
            <Link href={`/${locale}/leadership-messages`} className="kc-classic-button kc-classic-button-ghost-light">
              {bn ? "নেতৃত্বের বার্তা" : "Leadership messages"}
            </Link>
          </>
        }
      />
    </div>
  );
}
