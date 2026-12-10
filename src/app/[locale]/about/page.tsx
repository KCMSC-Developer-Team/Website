import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { Reveal } from "@/components/home/Reveal";
import {
  SubpageCTA,
  SubpageHero,
  SubpageIntro,
} from "@/components/subpage/SubpageKit";
import { aboutContent } from "@/content/about";

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "about", title: "About KCMSC", titleBn: "কেসিএমএসসি সম্পর্কে", description: "Learn about KCMSC's history, mission, vision, and institutional values.", descriptionBn: "কেসিএমএসসির ইতিহাস, লক্ষ্য, আদর্শ ও প্রতিষ্ঠানের মূল্যবোধ জানুন।" });
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const locale: Locale = rawLocale;
  const dict = getDictionary(locale);
  const bn = locale === "bn";
  const c = aboutContent;

  const identity = [
    { label: "EIIN", value: "137368" },
    { label: bn ? "স্কুল কোড" : "School Code", value: "1417" },
    { label: bn ? "কলেজ কোড" : "College Code", value: "1290" },
  ];

  return (
    <div className="kc-sub-page" data-no-reveal>
      {/* Hero: structure unchanged, text updated */}
      <SubpageHero
        kicker={bn ? "আমাদের পরিচয়" : "About KCMSC"}
        title={
          bn
            ? "একটি বিদ্যালয়ের গল্প, শুরু থেকে আজ পর্যন্ত।"
            : "Building citizens for the 21st century, since 2014."
        }
        body={bn ? dict.about.body : c.intro}
        image="/kcmsc/student-life/student_trip1.jpg"
        imageAlt="K C Model School and College campus"
        priority
      />

      {/* Our story */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1fr] lg:px-10">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] border border-[#e4e2da] bg-[#fffdf8] shadow-[var(--kc-shadow-card)] sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src="/kcmsc/hero/kcmsc-building.jpg"
                alt="K C Model School and College building"
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover object-center transition duration-700 ease-out hover:scale-[1.03]"
                quality={90}
              />
            </div>
          </Reveal>

          <Reveal delay={120}>
            <p className="kc-classic-kicker">{bn ? "আমাদের কথা" : "Our story"}</p>
            <h2 className="kc-classic-title mt-3">
              {bn
                ? "একটি স্পষ্ট স্বপ্ন থেকে যাত্রা শুরু।"
                : "A school founded on a clear vision."}
            </h2>
            <div className="mt-6 space-y-5 text-[15px] leading-7 text-[#58645c]">
              {c.story.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {c.storyFacts.map((fact) => (
                <div key={fact.label} className="kc-sub-panel p-4 sm:p-5">
                  <p className="font-heading text-2xl tabular-nums text-[#176b45] sm:text-3xl">
                    {fact.value}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#69716b]">{fact.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Learning environment */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <SubpageIntro
            kicker={bn ? "শিক্ষা পরিবেশ" : "The learning environment"}
            title={
              bn
                ? "যেখানে শিক্ষার্থীরা দর্শক নয়, অংশগ্রহণকারী।"
                : "Where students take part, not just watch."
            }
            aside={
              <p className="max-w-sm text-[15px] leading-7 text-[#69716b]">
                {c.learning.intro}
              </p>
            }
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {c.learning.items.map((item, index) => (
              <Reveal key={item.title} delay={index * 100} className="h-full">
                <article className="kc-sub-panel flex h-full flex-col overflow-hidden">
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#e9e5da]">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(min-width: 640px) 50vw, 100vw"
                      className="object-cover object-center transition duration-700 hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-7 sm:p-8">
                    <h3 className="font-heading text-2xl leading-snug text-[#124c36]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-7 text-[#58645c]">{item.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Mission and vision */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto grid max-w-[1180px] gap-5 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
          <Reveal className="h-full">
            <div className="kc-faculty-band h-full rounded-[28px] p-9 sm:p-12 lg:p-14">
              <p className="kc-sub-hero-kicker">{bn ? "লক্ষ্য" : "Mission"}</p>
              <p className="mt-6 font-heading text-[clamp(1.9rem,3vw,3rem)] leading-[1.1] tracking-[-.02em]">
                “{bn ? dict.about.mission : c.mission}”
              </p>
            </div>
          </Reveal>
          <Reveal delay={120} className="h-full">
            <div className="kc-sub-panel h-full rounded-[28px] p-9 sm:p-12 lg:p-14">
              <p className="kc-classic-kicker">{bn ? "দৃষ্টিভঙ্গি" : "Vision"}</p>
              <p className="mt-6 font-heading text-[clamp(1.9rem,3vw,3rem)] leading-[1.1] tracking-[-.02em] text-[#124c36]">
                “{bn ? dict.about.vision : c.vision}”
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Growth */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <SubpageIntro
            kicker={bn ? "আমাদের পথচলা" : "Growth with purpose"}
            title={
              bn
                ? "ধীর, সুচিন্তিত ও টেকসই অগ্রগতি।"
                : "Steady, deliberate and built to last."
            }
          />

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {c.growth.map((item, index) => (
              <Reveal key={item.title} delay={index * 120} className="h-full">
                <article className="kc-sub-panel flex h-full flex-col p-7 sm:p-8">
                  <span className="font-heading text-3xl text-[#c9a83f]">
                    0{index + 1}
                  </span>
                  <h3 className="mt-8 font-heading text-2xl leading-snug text-[#124c36]">
                    {item.title}
                  </h3>
                  <p className="mt-3 flex-1 text-[15px] leading-7 text-[#58645c]">
                    {item.text}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Identity */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-5 sm:grid-cols-3">
            {identity.map((item, index) => (
              <Reveal key={item.label} delay={index * 120} className="h-full">
                <div className="kc-sub-panel relative h-full overflow-hidden p-7 sm:p-8">
                  <div
                    className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#27a872] to-[#176b45]"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-semibold uppercase tracking-[.16em] text-[#69716b]">
                    {item.label}
                  </p>
                  <p className="mt-4 font-heading text-4xl tabular-nums text-[#176b45]">
                    {item.value}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Closing statement */}
      <section className="pb-20 lg:pb-28">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <Reveal>
            <div className="kc-faculty-band rounded-[28px] p-9 sm:p-12 lg:p-14">
              <p className="kc-sub-hero-kicker">{bn ? "সামনের পথে" : "Looking ahead"}</p>
              <p className="mt-6 max-w-4xl font-heading text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.2] tracking-[-.01em]">
                {c.closing}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <SubpageCTA
        kicker={bn ? "আরও জানুন" : "Continue exploring"}
        title={
          bn
            ? "শিক্ষা ও দৈনন্দিন কার্যক্রমের মাধ্যমে কেসিএমএসসিকে আরও কাছ থেকে দেখুন।"
            : "See KCMSC through its teaching and everyday school life."
        }
        actions={
          <>
            <Link href={`/${locale}/about/leadership`} className="kc-classic-button kc-classic-button-light">
              {bn ? "নেতৃত্ব ও প্রশাসন" : "Meet our leadership"}
            </Link>
            <Link href={`/${locale}/academics`} className="kc-classic-button kc-classic-button-ghost-light">
              {bn ? "শিক্ষাব্যবস্থা" : "Academics"}
            </Link>
          </>
        }
      />
    </div>
  );
}
