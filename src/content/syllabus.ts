/**
 * Academic syllabus files. This is the single source for the syllabus on the
 * Academics page and in the Downloads library.
 *
 * The PDFs live in public/kcmsc/syllabus/ using the exact file names below.
 */

const classes = [
  { slug: "six", en: "Class Six", bn: "ষষ্ঠ শ্রেণি" },
  { slug: "seven", en: "Class Seven", bn: "সপ্তম শ্রেণি" },
  { slug: "eight", en: "Class Eight", bn: "অষ্টম শ্রেণি" },
  { slug: "nine", en: "Class Nine", bn: "নবম শ্রেণি" },
  { slug: "ten", en: "Class Ten", bn: "দশম শ্রেণি" },
];

const versions = [
  { id: "bv", en: "Bangla Version", bn: "বাংলা ভার্সন" },
  { id: "ev", en: "English Version", bn: "ইংরেজি ভার্সন" },
];

export type SyllabusItem = {
  label: string;
  labelBn: string;
  href: string;
};

export type SyllabusGroup = {
  id: string;
  titleEn: string;
  titleBn: string;
  items: SyllabusItem[];
};

export const syllabusGroups: SyllabusGroup[] = versions.map((version) => ({
  id: version.id,
  titleEn: version.en,
  titleBn: version.bn,
  items: classes.map((cls) => ({
    label: cls.en,
    labelBn: cls.bn,
    href: `/kcmsc/syllabus/class-${cls.slug}-${version.id}.pdf`,
  })),
}));

/** Download-library sections built from the same syllabus data. */
export function syllabusDownloadSections(locale: "en" | "bn") {
  const bn = locale === "bn";
  return syllabusGroups.map((group) => ({
    title: bn ? `সিলেবাস · ${group.titleBn}` : `Syllabus · ${group.titleEn}`,
    body: bn
      ? "২০২৫ শিক্ষাবর্ষের একাডেমিক সিলেবাস।"
      : "Academic syllabus 2025 for each class.",
    items: group.items.map((item) => ({
      title: bn ? `${item.labelBn} সিলেবাস` : `${item.label} syllabus`,
      body: bn
        ? "সিলেবাসের PDF সরাসরি ডাউনলোড করুন।"
        : "Download the syllabus as a PDF.",
      href: item.href,
      label: bn ? "ডাউনলোড (PDF)" : "Download PDF",
      download: true,
    })),
  }));
}
