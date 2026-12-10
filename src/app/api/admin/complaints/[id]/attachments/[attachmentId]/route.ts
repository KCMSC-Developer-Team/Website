import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/session";
import { getComplaintAttachmentPath } from "@/lib/complaints";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const contentTypes: Record<string, string> = {
  "application/pdf": "application/pdf",
  "image/jpeg": "image/jpeg",
  "image/png": "image/png",
};

export async function GET(
  _request: Request,
  {
    params,
  }: {
    params: { id: string; attachmentId: string };
  },
) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const attachment = await prisma.complaintAttachment.findFirst({
    where: { id: params.attachmentId, complaintId: params.id },
  });
  if (!attachment) {
    return new NextResponse("Not found", { status: 404 });
  }

  const contentType = contentTypes[attachment.mimeType];
  if (!contentType) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const bytes = await readFile(getComplaintAttachmentPath(attachment.storedName));
    const safeName = attachment.originalName.replace(/[\r\n"]/g, "_");
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(safeName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new NextResponse("Not found", { status: 404 });
    }
    console.error("Unable to read complaint attachment.", error);
    return new NextResponse("Unable to read attachment", { status: 500 });
  }
}
