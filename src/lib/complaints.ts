import { randomUUID } from "node:crypto";
import path from "node:path";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { getStorageRoot } from "@/lib/storage";

export * from "@/lib/complaint-config";

export function getComplaintStorageRoot(): string {
  return path.join(getStorageRoot(), "complaints");
}

export function getComplaintAttachmentPath(storedName: string): string {
  if (!/^[a-f0-9-]{36}\.(pdf|jpg|png)$/i.test(storedName)) {
    throw new Error("Invalid complaint attachment name.");
  }
  return path.join(getComplaintStorageRoot(), storedName);
}

export function getComplaintReferenceId(): string {
  const year = new Date().getUTCFullYear();
  const suffix = randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();
  return `KCMSC-${year}-${suffix}`;
}

export function sanitizeAttachmentName(name: string): string {
  const base = path.basename(name).replace(/[^\w.\- ()]/g, "_");
  return base.slice(0, 180) || "supporting-document";
}

export function getAttachmentType(file: File):
  | { mimeType: "application/pdf"; extension: "pdf" }
  | { mimeType: "image/jpeg"; extension: "jpg" }
  | { mimeType: "image/png"; extension: "png" }
  | null {
  if (file.type === "application/pdf") {
    return { mimeType: "application/pdf", extension: "pdf" };
  }
  if (file.type === "image/jpeg") {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }
  if (file.type === "image/png") {
    return { mimeType: "image/png", extension: "png" };
  }
  return null;
}

export function hasAttachmentSignature(type: string, bytes: Buffer): boolean {
  if (type === "application/pdf") {
    return bytes.length >= 5 && bytes.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (type === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (type === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    );
  }
  return false;
}

export async function saveComplaintAttachment(
  file: File,
  extension: "pdf" | "jpg" | "png",
): Promise<{ storedName: string; bytes: Buffer }> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const storedName = `${randomUUID()}.${extension}`;
  const directory = getComplaintStorageRoot();
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, storedName), bytes, { flag: "wx" });
  return { storedName, bytes };
}

export async function removeComplaintAttachment(storedName: string): Promise<void> {
  await rm(getComplaintAttachmentPath(storedName), { force: true });
}
