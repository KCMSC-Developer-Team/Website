import { isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { LandingExperience } from "@/components/home/LandingExperience";

export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  if (!isLocale((await params).locale)) notFound();
  const locale: Locale = (await params).locale as Locale;
  const [noticesResult, alumniResult, facultyResult] = await Promise.allSettled([
    prisma.notice.findMany({
      where: { isPublished: true, noticeAt: { not: null }, imageUrls: { isEmpty: false } },
      orderBy: [{ noticeAt: "desc" }, { publishedAt: "desc" }],
      take: 3,
    }),
    prisma.alumniMessage.findMany({
      where: { isPublished: true, isFeatured: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 3,
    }),
    prisma.teacherProfile.findMany({
      where: { isActive: true, isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, designation: true, wing: true, photoUrl: true, subjects: true },
      take: 30,
    }),
  ]);

  if (noticesResult.status === "rejected") {
    console.error("Failed to load homepage notices.", noticesResult.reason);
  }
  if (alumniResult.status === "rejected") {
    console.error("Failed to load homepage alumni messages.", alumniResult.reason);
  }
  if (facultyResult.status === "rejected") {
    console.error("Failed to load homepage faculty.", facultyResult.reason);
  }

  return (
    <LandingExperience
      locale={locale}
      alumni={alumniResult.status === "fulfilled" ? alumniResult.value : []}
      faculty={facultyResult.status === "fulfilled" ? facultyResult.value : []}
      notices={noticesResult.status === "fulfilled" ? noticesResult.value : []}
      noticesUnavailable={noticesResult.status === "rejected"}
    />
  );
}
