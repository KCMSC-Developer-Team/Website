import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getPublicUploadUrl } from "@/lib/notice-image-url";
import { SITE_POPUP_ID } from "@/lib/site-popup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Public, read-only. Returns the pop-up only when it is switched on and has an image.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const popup = await prisma.sitePopup.findUnique({ where: { id: SITE_POPUP_ID } });
    if (!popup || !popup.isActive || !popup.imageUrl) {
      return NextResponse.json({ popup: null }, { headers });
    }
    return NextResponse.json(
      {
        popup: {
          imageUrl: getPublicUploadUrl(popup.imageUrl),
          ctaLabelEn: popup.ctaLabelEn,
          ctaLabelBn: popup.ctaLabelBn,
          ctaUrl: popup.ctaUrl,
        },
      },
      { headers },
    );
  } catch (error) {
    console.error("Unable to load site pop-up.", error);
    return NextResponse.json({ popup: null }, { headers });
  }
}
