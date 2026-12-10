import type { Locale } from "@/i18n/config";
import { prisma } from "@/lib/db";
import { aboutContent } from "@/content/about";
import { staffMembers } from "@/content/staff";
import { syllabusGroups } from "@/content/syllabus";
import { uniformContent } from "@/content/uniform";

export type SiteSearchResult = {
  title: string;
  excerpt: string;
  href: string;
  category: string;
};

type StaticPage = {
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  keywords: string;
  href: string;
};

const staticPages: StaticPage[] = [
  {
    title: { en: "About KCMSC", bn: "KCMSC সম্পর্কে" },
    description: {
      en: "Our story, mission, values, leadership, trustees, teachers and staff.",
      bn: "ইতিহাস, লক্ষ্য, মূল্যবোধ, নেতৃত্ব, ট্রাস্টি, শিক্ষক ও কর্মচারী।",
    },
    keywords: "about story mission vision values leadership trustees teachers staff পরিচিতি ইতিহাস লক্ষ্য মূল্যবোধ নেতৃত্ব শিক্ষক",
    href: "/about",
  },
  {
    title: { en: "Academics", bn: "একাডেমিক" },
    description: {
      en: "Academic programmes, classes, subjects, results and achievements.",
      bn: "শিক্ষা কার্যক্রম, শ্রেণি, বিষয়, ফলাফল ও অর্জন।",
    },
    keywords: "academics education classes subjects results achievements study একাডেমিক শিক্ষা শ্রেণি বিষয় ফলাফল অর্জন",
    href: "/academics",
  },
  {
    title: { en: "Admissions", bn: "ভর্তি" },
    description: {
      en: "Admission information, applications, requirements and uniforms.",
      bn: "ভর্তি তথ্য, আবেদন, প্রয়োজনীয়তা ও ইউনিফর্ম।",
    },
    keywords: "admission apply application requirements uniform ভর্তি আবেদন প্রয়োজনীয়তা ইউনিফর্ম",
    href: "/admissions",
  },
  {
    title: { en: "Academic calendar", bn: "একাডেমিক ক্যালেন্ডার" },
    description: {
      en: "Academic dates, holidays, exams and school events calendar.",
      bn: "একাডেমিক তারিখ, ছুটি, পরীক্ষা ও স্কুলের অনুষ্ঠানসূচি।",
    },
    keywords: "calendar dates holidays exams schedule ক্যালেন্ডার তারিখ ছুটি পরীক্ষা সময়সূচি",
    href: "/calendar",
  },
  {
    title: { en: "Class routine", bn: "ক্লাস রুটিন" },
    description: {
      en: "Class schedules and daily routines.",
      bn: "ক্লাসের সময়সূচি ও দৈনিক রুটিন।",
    },
    keywords: "class routine timetable schedule ক্লাস রুটিন সময়সূচি",
    href: "/class-routine",
  },
  {
    title: { en: "Student life", bn: "শিক্ষাজীবন" },
    description: {
      en: "Student activities, clubs, campus life and celebrations.",
      bn: "শিক্ষার্থীদের কার্যক্রম, ক্লাব, ক্যাম্পাস জীবন ও উদযাপন।",
    },
    keywords: "student life activities clubs campus celebrations শিক্ষার্থী জীবন কার্যক্রম ক্লাব ক্যাম্পাস",
    href: "/student-life",
  },
  {
    title: { en: "Facilities", bn: "সুবিধাসমূহ" },
    description: {
      en: "Campus facilities, classrooms, laboratories and learning spaces.",
      bn: "ক্যাম্পাসের সুবিধা, শ্রেণিকক্ষ, পরীক্ষাগার ও শিক্ষার স্থান।",
    },
    keywords: "facilities campus classrooms laboratories library playground সুবিধা ক্যাম্পাস শ্রেণিকক্ষ পরীক্ষাগার",
    href: "/facilities",
  },
  {
    title: { en: "Scholarships", bn: "বৃত্তি" },
    description: {
      en: "Scholarship information and student support.",
      bn: "বৃত্তির তথ্য ও শিক্ষার্থী সহায়তা।",
    },
    keywords: "scholarship financial support বৃত্তি আর্থিক সহায়তা",
    href: "/scholarships",
  },
  {
    title: { en: "Notices", bn: "নোটিশ" },
    description: {
      en: "Official school announcements and notices.",
      bn: "স্কুলের অফিসিয়াল ঘোষণা ও নোটিশ।",
    },
    keywords: "notices announcement updates নোটিশ ঘোষণা আপডেট",
    href: "/notices",
  },
  {
    title: { en: "Events", bn: "অনুষ্ঠান" },
    description: {
      en: "School events, programmes and celebrations.",
      bn: "স্কুলের অনুষ্ঠান, কার্যক্রম ও উদযাপন।",
    },
    keywords: "events programmes celebrations অনুষ্ঠান কার্যক্রম উদযাপন",
    href: "/events",
  },
  {
    title: { en: "Teachers", bn: "শিক্ষক" },
    description: {
      en: "Teacher directory, faculty, subjects and staff profiles.",
      bn: "শিক্ষক তালিকা, অনুষদ, বিষয় ও কর্মীদের পরিচিতি।",
    },
    keywords: "teachers faculty directory staff subjects শিক্ষক তালিকা অনুষদ কর্মী বিষয়",
    href: "/teachers",
  },
  {
    title: { en: "Staff", bn: "কর্মচারী" },
    description: {
      en: "School staff and leadership team.",
      bn: "স্কুলের কর্মচারী ও নেতৃত্ব দল।",
    },
    keywords: "staff employees কর্মচারী কর্মী",
    href: "/staffs",
  },
  {
    title: { en: "Alumni", bn: "প্রাক্তন শিক্ষার্থী" },
    description: {
      en: "Alumni stories, messages and graduate experiences.",
      bn: "প্রাক্তন শিক্ষার্থীদের গল্প, বার্তা ও অভিজ্ঞতা।",
    },
    keywords: "alumni graduates stories former students প্রাক্তন শিক্ষার্থী স্নাতক গল্প",
    href: "/alumni",
  },
  {
    title: { en: "Careers", bn: "ক্যারিয়ার" },
    description: {
      en: "Career opportunities and job applications.",
      bn: "ক্যারিয়ারের সুযোগ ও চাকরির আবেদন।",
    },
    keywords: "careers jobs vacancies opportunities চাকরি ক্যারিয়ার নিয়োগ",
    href: "/careers",
  },
  {
    title: { en: "Gallery", bn: "গ্যালারি" },
    description: {
      en: "School photos, videos and campus memories.",
      bn: "স্কুলের ছবি, ভিডিও ও ক্যাম্পাসের স্মৃতি।",
    },
    keywords: "gallery photos videos pictures ছবি ভিডিও গ্যালারি",
    href: "/gallery",
  },
  {
    title: { en: "Help center", bn: "সহায়তা কেন্দ্র" },
    description: {
      en: "Frequently asked questions and help articles.",
      bn: "সাধারণ প্রশ্ন ও সহায়তা নিবন্ধ।",
    },
    keywords: "help faq questions answers support সহায়তা প্রশ্ন উত্তর",
    href: "/help",
  },
  {
    title: { en: "Downloads", bn: "ডাউনলোড" },
    description: {
      en: "Downloadable school forms, documents and resources.",
      bn: "স্কুলের ফর্ম, নথি ও রিসোর্স ডাউনলোড করুন।",
    },
    keywords: "downloads documents forms resources ডাউনলোড নথি ফর্ম",
    href: "/downloads",
  },
  {
    title: { en: "Contact", bn: "যোগাযোগ" },
    description: {
      en: "Contact information, address, phone and directions.",
      bn: "যোগাযোগের তথ্য, ঠিকানা, ফোন ও দিকনির্দেশনা।",
    },
    keywords: "contact address phone email directions যোগাযোগ ঠিকানা ফোন ইমেইল",
    href: "/contact",
  },
  {
    title: {
      en: "Submit an Anonymous Complaint",
      bn: "নামবিহীন অভিযোগ দিন",
    },
    description: {
      en: "Report harassment, misconduct, unfair treatment, or another concern privately for administrative review.",
      bn: "হয়রানি, অনিয়ম, অবিচার বা অন্য কোনো উদ্বেগ গোপনে প্রশাসনিক পর্যালোচনার জন্য জানান।",
    },
    keywords:
      "anonymous complaint report harassment misconduct discrimination safety concern teacher staff issue unfair treatment private reporting নামবিহীন অভিযোগ হয়রানি অনিয়ম বৈষম্য নিরাপত্তা শিক্ষক কর্মচারী",
    href: "/complaints",
  },
  {
    title: { en: "Why choose KCMSC", bn: "কেন KCMSC" },
    description: {
      en: "The school’s learning approach, values and community.",
      bn: "স্কুলের শিক্ষাপদ্ধতি, মূল্যবোধ ও সম্প্রদায়।",
    },
    keywords: "why choose kcmsc learning approach values কেন শিক্ষা পদ্ধতি",
    href: "/why-kcmsc",
  },
  {
    title: { en: "Leadership messages", bn: "নেতৃত্বের বার্তা" },
    description: {
      en: "Messages from school leadership.",
      bn: "স্কুল নেতৃত্বের বার্তা।",
    },
    keywords: "leadership messages principal chairman বক্তব্য নেতৃত্ব বার্তা",
    href: "/leadership-messages",
  },
  {
    title: { en: "Virtual campus", bn: "ভার্চুয়াল ক্যাম্পাস" },
    description: {
      en: "Explore the KCMSC campus online.",
      bn: "অনলাইনে KCMSC ক্যাম্পাস ঘুরে দেখুন।",
    },
    keywords: "virtual campus online tour ভার্চুয়াল ক্যাম্পাস অনলাইন",
    href: "/virtual-campus",
  },
  {
    title: { en: "School blog", bn: "স্কুল ব্লগ" },
    description: {
      en: "Articles and stories from the KCMSC community.",
      bn: "KCMSC সম্প্রদায়ের নিবন্ধ ও গল্প।",
    },
    keywords: "blog journal articles stories ব্লগ নিবন্ধ গল্প",
    href: "/blog",
  },
];

function flattenText(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(flattenText);
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(flattenText);
  }
  return [];
}

function plainText(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function makeExcerpt(value: string, terms: string[]) {
  const text = plainText(value);
  const lower = text.toLocaleLowerCase();
  const matchAt = terms
    .map((term) => lower.indexOf(term.toLocaleLowerCase()))
    .find((index) => index >= 0);
  const start = Math.max(0, (matchAt ?? 0) - 60);
  const excerpt = text.slice(start, start + 180);

  return `${start > 0 ? "…" : ""}${excerpt}${start + 180 < text.length ? "…" : ""}`;
}

function localized(en: string, bn: string, locale: Locale) {
  return locale === "bn" ? bn || en : en || bn;
}

function result(
  title: string,
  excerpt: string,
  href: string,
  category: string,
  terms: string[],
): SiteSearchResult {
  return { title, excerpt: makeExcerpt(excerpt, terms), href, category };
}

export async function searchPublicContent(
  rawQuery: string,
  locale: Locale,
): Promise<SiteSearchResult[]> {
  const query = rawQuery.trim().slice(0, 100);
  const terms = [...new Set(query.split(/\s+/).filter(Boolean))].slice(0, 6);
  if (!terms.length) return [];

  const textFilter = (term: string) =>
    ({ contains: term, mode: "insensitive" as const });

  const staticResults = staticPages
    .filter((page) => {
      const searchable =
        `${page.title.en} ${page.title.bn} ${page.description.en} ${page.description.bn} ${page.keywords}`.toLocaleLowerCase();
      return terms.every((term) => searchable.includes(term.toLocaleLowerCase()));
    })
    .map((page) =>
      result(
        page.title[locale],
        page.description[locale],
        `/${locale}${page.href}`,
        locale === "bn" ? "পৃষ্ঠা" : "Page",
        terms,
      ),
    );
  const aboutText = flattenText(aboutContent).join(" ");
  const staticContentResults: SiteSearchResult[] = [];
  if (
    terms.every((term) =>
      aboutText.toLocaleLowerCase().includes(term.toLocaleLowerCase()),
    )
  ) {
    staticContentResults.push(
      result(
        locale === "bn" ? "KCMSC সম্পর্কে" : "About KCMSC",
        aboutText,
        `/${locale}/about`,
        locale === "bn" ? "পৃষ্ঠা" : "Page",
        terms,
      ),
    );
  }
  staticContentResults.push(
    ...staffMembers
      .filter((member) => {
        const searchable =
          `${member.name} ${member.role} ${member.detail ?? ""}`.toLocaleLowerCase();
        return terms.every((term) => searchable.includes(term.toLocaleLowerCase()));
      })
      .map((member) =>
        result(
          `${member.name} · ${member.role}`,
          member.detail || member.role,
          `/${locale}/staffs`,
          locale === "bn" ? "কর্মচারী" : "Staff",
          terms,
        ),
      ),
  );
  staticContentResults.push(
    ...syllabusGroups.flatMap((group) =>
      group.items
        .filter((item) => {
          const searchable =
            `${group.titleEn} ${group.titleBn} ${item.label} ${item.labelBn} syllabus সিলেবাস class ক্লাস`.toLocaleLowerCase();
          return terms.every((term) => searchable.includes(term.toLocaleLowerCase()));
        })
        .map((item) =>
          result(
            `${locale === "bn" ? group.titleBn : group.titleEn} · ${locale === "bn" ? item.labelBn : item.label}`,
            locale === "bn" ? "একাডেমিক সিলেবাস PDF ডাউনলোড করুন।" : "Download the academic syllabus PDF.",
            item.href,
            locale === "bn" ? "সিলেবাস" : "Syllabus",
            terms,
          ),
        ),
    ),
  );
  const uniformText = flattenText(uniformContent).join(" ");
  if (
    terms.every((term) =>
      uniformText.toLocaleLowerCase().includes(term.toLocaleLowerCase()),
    )
  ) {
    staticContentResults.push(
      result(
        locale === "bn" ? "স্কুল ইউনিফর্ম" : "School uniform",
        uniformText,
        `/${locale}/admissions/uniform`,
        locale === "bn" ? "ভর্তি" : "Admissions",
        terms,
      ),
    );
  }

  const [notices, events, achievements, clubs, facilities, alumni, careers, help, articles, teachers, galleries] =
    await Promise.all([
      prisma.notice.findMany({
        where: {
          isPublished: true,
          AND: terms.map((term) => ({
            OR: [
              { titleEn: textFilter(term) },
              { titleBn: textFilter(term) },
              { bodyEn: textFilter(term) },
              { bodyBn: textFilter(term) },
            ],
          })),
        },
        orderBy: [{ noticeAt: "desc" }, { publishedAt: "desc" }],
        take: 8,
        select: { id: true, titleEn: true, titleBn: true, bodyEn: true, bodyBn: true },
      }),
      prisma.event.findMany({
        where: {
          isPublished: true,
          AND: terms.map((term) => ({
            OR: [
              { titleEn: textFilter(term) },
              { titleBn: textFilter(term) },
              { summaryEn: textFilter(term) },
              { summaryBn: textFilter(term) },
              { descriptionEn: textFilter(term) },
              { descriptionBn: textFilter(term) },
              { venueEn: textFilter(term) },
              { venueBn: textFilter(term) },
            ],
          })),
        },
        orderBy: { startAt: "desc" },
        take: 8,
        select: { id: true, titleEn: true, titleBn: true, summaryEn: true, summaryBn: true, descriptionEn: true, descriptionBn: true },
      }),
      prisma.achievement.findMany({
        where: {
          AND: terms.map((term) => ({
            OR: [
              { titleEn: textFilter(term) },
              { titleBn: textFilter(term) },
              { descriptionEn: textFilter(term) },
              { descriptionBn: textFilter(term) },
              { category: textFilter(term) },
            ],
          })),
        },
        orderBy: [{ year: "desc" }, { createdAt: "desc" }],
        take: 8,
        select: { titleEn: true, titleBn: true, descriptionEn: true, descriptionBn: true, year: true, category: true },
      }),
      prisma.club.findMany({
        where: {
          AND: terms.map((term) => ({
            OR: [
              { nameEn: textFilter(term) },
              { nameBn: textFilter(term) },
              { descriptionEn: textFilter(term) },
              { descriptionBn: textFilter(term) },
            ],
          })),
        },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: { nameEn: true, nameBn: true, descriptionEn: true, descriptionBn: true },
      }),
      prisma.facility.findMany({
        where: {
          AND: terms.map((term) => ({
            OR: [
              { titleEn: textFilter(term) },
              { titleBn: textFilter(term) },
              { descriptionEn: textFilter(term) },
              { descriptionBn: textFilter(term) },
            ],
          })),
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 8,
        select: { titleEn: true, titleBn: true, descriptionEn: true, descriptionBn: true },
      }),
      prisma.alumniMessage.findMany({
        where: {
          isPublished: true,
          AND: terms.map((term) => ({
            OR: [
              { nameEn: textFilter(term) },
              { nameBn: textFilter(term) },
              { messageEn: textFilter(term) },
              { messageBn: textFilter(term) },
              { previewEn: textFilter(term) },
              { previewBn: textFilter(term) },
              { organizationEn: textFilter(term) },
              { organizationBn: textFilter(term) },
            ],
          })),
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: 8,
        select: { nameEn: true, nameBn: true, messageEn: true, messageBn: true, previewEn: true, previewBn: true },
      }),
      prisma.career.findMany({
        where: {
          isPublished: true,
          AND: terms.map((term) => ({
            OR: [
              { titleEn: textFilter(term) },
              { titleBn: textFilter(term) },
              { descriptionEn: textFilter(term) },
              { descriptionBn: textFilter(term) },
              { summaryEn: textFilter(term) },
              { summaryBn: textFilter(term) },
              { categoryEn: textFilter(term) },
              { categoryBn: textFilter(term) },
            ],
          })),
        },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: 8,
        select: { titleEn: true, titleBn: true, summaryEn: true, summaryBn: true, descriptionEn: true, descriptionBn: true },
      }),
      prisma.helpArticle.findMany({
        where: {
          isPublished: true,
          AND: terms.map((term) => ({
            OR: [
              { questionEn: textFilter(term) },
              { questionBn: textFilter(term) },
              { answerEn: textFilter(term) },
              { answerBn: textFilter(term) },
              { categoryEn: textFilter(term) },
              { categoryBn: textFilter(term) },
            ],
          })),
        },
        orderBy: [{ sortOrder: "asc" }, { questionEn: "asc" }],
        take: 8,
        select: { slug: true, questionEn: true, questionBn: true, answerEn: true, answerBn: true },
      }),
      prisma.blogArticle.findMany({
        where: {
          status: "PUBLISHED",
          AND: terms.map((term) => ({
            OR: [
              { title: textFilter(term) },
              { excerpt: textFilter(term) },
              { content: textFilter(term) },
            ],
          })),
        },
        orderBy: { publishedAt: "desc" },
        take: 8,
        select: { title: true, slug: true, excerpt: true, content: true },
      }),
      prisma.teacherProfile.findMany({
        where: {
          isPublished: true,
          isActive: true,
          AND: terms.map((term) => ({
            OR: [
              { name: textFilter(term) },
              { designation: textFilter(term) },
              { wing: textFilter(term) },
              { highestDegree: textFilter(term) },
              { university: textFilter(term) },
              { qualifications: textFilter(term) },
              { biography: textFilter(term) },
              { studentMessage: textFilter(term) },
              { subjects: { has: term } },
            ],
          })),
        },
        orderBy: [{ wing: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
        take: 8,
        select: { id: true, name: true, designation: true, wing: true, subjects: true, biography: true, studentMessage: true },
      }),
      prisma.gallery.findMany({
        where: {
          isPublished: true,
          AND: terms.map((term) => ({
            OR: [
              { titleEn: textFilter(term) },
              { titleBn: textFilter(term) },
              { summaryEn: textFilter(term) },
              { summaryBn: textFilter(term) },
              {
                items: {
                  some: {
                    OR: [
                      { captionEn: textFilter(term) },
                      { captionBn: textFilter(term) },
                    ],
                  },
                },
              },
            ],
          })),
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: 8,
        select: {
          titleEn: true,
          titleBn: true,
          summaryEn: true,
          summaryBn: true,
          items: {
            orderBy: { sortOrder: "asc" },
            take: 3,
            select: { captionEn: true, captionBn: true },
          },
        },
      }),
    ]);

  const dynamicResults: SiteSearchResult[] = [
    ...notices.map((item) =>
      result(localized(item.titleEn, item.titleBn, locale), localized(item.bodyEn, item.bodyBn, locale), `/${locale}/notices/${item.id}`, locale === "bn" ? "নোটিশ" : "Notice", terms),
    ),
    ...events.map((item) =>
      result(localized(item.titleEn, item.titleBn, locale), localized(item.summaryEn || item.descriptionEn, item.summaryBn || item.descriptionBn, locale), `/${locale}/events`, locale === "bn" ? "অনুষ্ঠান" : "Event", terms),
    ),
    ...achievements.map((item) =>
      result(localized(item.titleEn, item.titleBn, locale), localized(item.descriptionEn, item.descriptionBn, locale), `/${locale}/academics#results`, locale === "bn" ? "অর্জন" : "Achievement", terms),
    ),
    ...clubs.map((item) =>
      result(localized(item.nameEn, item.nameBn, locale), localized(item.descriptionEn, item.descriptionBn, locale), `/${locale}/student-life`, locale === "bn" ? "ক্লাব" : "Club", terms),
    ),
    ...facilities.map((item) =>
      result(localized(item.titleEn, item.titleBn, locale), localized(item.descriptionEn, item.descriptionBn, locale), `/${locale}/facilities`, locale === "bn" ? "সুবিধা" : "Facility", terms),
    ),
    ...alumni.map((item) =>
      result(localized(item.nameEn, item.nameBn, locale), localized(item.previewEn || item.messageEn, item.previewBn || item.messageBn, locale), `/${locale}/alumni`, locale === "bn" ? "প্রাক্তন শিক্ষার্থী" : "Alumni", terms),
    ),
    ...careers.map((item) =>
      result(localized(item.titleEn, item.titleBn, locale), localized(item.summaryEn || item.descriptionEn, item.summaryBn || item.descriptionBn, locale), `/${locale}/careers#opportunities`, locale === "bn" ? "ক্যারিয়ার" : "Career", terms),
    ),
    ...help.map((item) =>
      result(localized(item.questionEn, item.questionBn, locale), localized(item.answerEn, item.answerBn, locale), `/${locale}/help`, locale === "bn" ? "সহায়তা" : "Help", terms),
    ),
    ...articles.map((item) =>
      result(item.title, item.excerpt || item.content, `/${locale}/blog/${item.slug}`, locale === "bn" ? "ব্লগ" : "Blog", terms),
    ),
    ...teachers.map((item) =>
      result(item.name, `${item.designation} · ${item.wing} · ${item.subjects.join(", ")} · ${item.biography || item.studentMessage || ""}`, `/${locale}/teachers/${item.id}`, locale === "bn" ? "শিক্ষক" : "Teacher", terms),
    ),
    ...galleries.map((item) =>
      result(localized(item.titleEn, item.titleBn, locale), `${localized(item.summaryEn || "", item.summaryBn || "", locale)} ${item.items.map((entry) => localized(entry.captionEn || "", entry.captionBn || "", locale)).join(" ")}`, `/${locale}/gallery`, locale === "bn" ? "গ্যালারি" : "Gallery", terms),
    ),
  ];

  const queryLower = query.toLocaleLowerCase();
  const resultRank = (item: SiteSearchResult) => {
    const title = item.title.toLocaleLowerCase();
    if (title.includes(queryLower)) return 100;
    return terms.reduce(
      (score, term) => score + (title.includes(term.toLocaleLowerCase()) ? 1 : 0),
      0,
    );
  };

  return [...staticResults, ...staticContentResults, ...dynamicResults]
    .sort((a, b) => resultRank(b) - resultRank(a))
    .slice(0, 40);
}
