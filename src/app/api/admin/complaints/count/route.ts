import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const count = await prisma.complaint.count({
      where: { status: "NEW", isArchived: false },
    });
    return NextResponse.json({ count }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Unable to count new complaints.", error);
    return NextResponse.json({ error: "Unable to load the new complaint count." }, { status: 500 });
  }
}
