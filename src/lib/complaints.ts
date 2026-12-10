import { randomUUID } from "node:crypto";
import path from "node:path";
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
