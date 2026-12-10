import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { SubpageHero } from "@/components/subpage/SubpageKit";
import { GalleryExplorer, type GalleryCollection } from "@/components/gallery/GalleryExplorer";
import { isLocale } from "@/i18n/config";
import { prisma } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "gallery", title: "Gallery", titleBn: "গ্যালারি", description: "View photos, videos, and highlights from life at KCMSC.", descriptionBn: "কেসিএমএসসি জীবনের ছবি, ভিডিও ও উল্লেখযোগ্য মুহূর্ত দেখুন।" });
}

export const dynamic = "force-dynamic";

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";

  const galleries = await prepare(bn ? "bn" : "en");

  return (
    <main className="kc-gallery-page bg-[#f7f5ef] text-[#1c3d30]">
      <SubpageHero
        kicker={bn ? "স্কুলজীবনের মুহূর্ত" : "THE GALLERY"}
        title={bn ? "স্মৃতির ছবি, ব্যানার ও ভিডিও।" : "Photos, banners and videos from school life."}
        body={
          bn
            ? "ক্লাস, খেলাধুলা, সাংস্কৃতিক অনুষ্ঠান ও শিক্ষা সফরের মুহূর্তগুলো এক জায়গায়।"
            : "Classes, sport, cultural programmes and educational trips, gathered in one place."
        }
        image="/kcmsc/media/vibrant_student_life2.jpg"
        imageAlt={bn ? "কেসিএমএসসি শিক্ষার্থীরা" : "KCMSC students at school"}
        priority
      />

      <section className="mx-auto max-w-[1240px] px-5 pb-24 pt-14 sm:px-8 sm:pt-20 lg:px-10">
        <GalleryExplorer locale={bn ? "bn" : "en"} galleries={galleries} />
      </section>
    </main>
  );
}

async function prepare(locale: "en" | "bn"): Promise<GalleryCollection[]> {
  try {
    const galleries = await prisma.gallery.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });
    return galleries
      .map((gallery) => ({
        id: gallery.id,
        title: locale === "bn" ? gallery.titleBn : gallery.titleEn,
        summary: (locale === "bn" ? gallery.summaryBn : gallery.summaryEn) || null,
        items: gallery.items.map((item) => ({
          id: item.id,
          kind: item.kind,
          src: item.imageUrl,
          youtubeId: item.youtubeId,
          caption: (locale === "bn" ? item.captionBn : item.captionEn) || null,
        })),
      }))
      .filter((gallery) => gallery.items.length > 0);
  } catch {
    return [];
  }
}
