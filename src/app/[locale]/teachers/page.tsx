import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { prisma } from "@/lib/db";
import TeachersDirectory from "./TeachersDirectory";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "teachers", title: "Teachers & Faculty", titleBn: "শিক্ষক ও faculty", description: "Meet the teachers and faculty members at KCMSC.", descriptionBn: "কেসিএমএসসির শিক্ষক ও শিক্ষকমণ্ডলী পরিচিতি।" });
}

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ wing?: string | string[] }>;
};

const VALID_WINGS = new Set([
  "College Wing",
  "Senior Wing",
  "Junior Wing",
  "Primary Wing",
  "Administration",
  "Unassigned",
]);

export default async function Page({ params, searchParams }: PageProps) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();

  const query = searchParams ? await searchParams : {};
  const requestedWing = Array.isArray(query.wing) ? query.wing[0] : query.wing;
  const initialWing =
    requestedWing && VALID_WINGS.has(requestedWing) ? requestedWing : "all";

  const teachers = await prisma.teacherProfile.findMany({
    where: { isActive: true, isPublished: true },
    orderBy: [{ wing: "asc" }, { sortOrder: "asc" }, { designation: "asc" }, { name: "asc" }],
    select: { id: true, staffId: true, name: true, designation: true, wing: true, subjects: true, photoUrl: true, highestDegree: true, university: true },
  });

  return (
    <TeachersDirectory
      locale={rawLocale as Locale}
      teachers={teachers}
      initialWing={initialWing}
    />
  );
}
