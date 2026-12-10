import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const revalidate = 3600;

const publicRoutes = [
  "",
  "about",
  "about/leadership",
  "academics",
  "achievements",
  "admin",
  "admissions",
  "admissions/uniform",
  "alumni",
  "blog",
  "blog/apply",
  "calendar",
  "careers",
  "class-routine",
  "clubs",
  "complaints",
  "contact",
  "downloads",
  "events",
  "facilities",
  "gallery",
  "help",
  "leadership-messages",
  "login",
  "notices",
  "scholarships",
  "search",
  "staffs",
  "student-life",
  "teachers",
  "virtual-campus",
  "why-kcmsc",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = publicRoutes.flatMap((route) => {
    const path = route ? `/${route}` : "";
    return [
      {
        url: `https://kcmsc.edu.bd/en${path}`,
        lastModified: new Date(),
        changeFrequency: route === "" ? "daily" : "weekly",
        priority: route === "" ? 1 : 0.8,
        alternates: {
          languages: {
            en: `https://kcmsc.edu.bd/en${path}`,
            bn: `https://kcmsc.edu.bd/bn${path}`,
          },
        },
      },
      {
        url: `https://kcmsc.edu.bd/bn${path}`,
        lastModified: new Date(),
        changeFrequency: route === "" ? "daily" : "weekly",
        priority: route === "" ? 1 : 0.8,
        alternates: {
          languages: {
            en: `https://kcmsc.edu.bd/en${path}`,
            bn: `https://kcmsc.edu.bd/bn${path}`,
          },
        },
      },
    ];
  });

  const [noticesResult, teachersResult, articlesResult] = await Promise.allSettled([
    prisma.notice.findMany({
      where: { isPublished: true },
      select: { id: true, updatedAt: true },
    }),
    prisma.teacherProfile.findMany({
      where: { isPublished: true, isActive: true },
      select: { id: true, updatedAt: true },
    }),
    prisma.blogArticle.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
  ]);
  const notices = noticesResult.status === "fulfilled" ? noticesResult.value : [];
  const teachers = teachersResult.status === "fulfilled" ? teachersResult.value : [];
  const articles = articlesResult.status === "fulfilled" ? articlesResult.value : [];

  if (
    noticesResult.status === "rejected" ||
    teachersResult.status === "rejected" ||
    articlesResult.status === "rejected"
  ) {
    console.error("Unable to load dynamic sitemap entries.", {
      notices: noticesResult.status === "rejected" ? noticesResult.reason : undefined,
      teachers: teachersResult.status === "rejected" ? teachersResult.reason : undefined,
      articles: articlesResult.status === "rejected" ? articlesResult.reason : undefined,
    });
  }

  for (const notice of notices) {
    entries.push({
      url: `https://kcmsc.edu.bd/en/notices/${notice.id}`,
      lastModified: notice.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    });
    entries.push({
      url: `https://kcmsc.edu.bd/bn/notices/${notice.id}`,
      lastModified: notice.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const teacher of teachers) {
    entries.push({
      url: `https://kcmsc.edu.bd/en/teachers/${teacher.id}`,
      lastModified: teacher.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    });
    entries.push({
      url: `https://kcmsc.edu.bd/bn/teachers/${teacher.id}`,
      lastModified: teacher.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const article of articles) {
    entries.push({
      url: `https://kcmsc.edu.bd/en/blog/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    });
    entries.push({
      url: `https://kcmsc.edu.bd/bn/blog/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return entries;
}
