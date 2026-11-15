import path from "node:path";

/**
 * Persistent application storage. On the VPS, set KCMSC_STORAGE_DIR to an
 * absolute path outside the release directory, e.g. /var/lib/kcmsc/storage.
 * Locally, it defaults to <project>/storage.
 */
export function getStorageRoot(): string {
  const configured = process.env.KCMSC_STORAGE_DIR?.trim();
  if (configured) {
    if (!path.isAbsolute(configured)) {
      throw new Error("KCMSC_STORAGE_DIR must be an absolute path.");
    }
    return path.resolve(configured);
  }
  return path.join(process.cwd(), "storage");
}

export function getUploadsRoot(): string {
  return path.join(getStorageRoot(), "uploads");
}

/** Build a path from trusted, application-controlled path segments. */
export function getUploadPath(...segments: string[]): string {
  const root = getUploadsRoot();
  const target = path.resolve(root, ...segments);
  if (target !== root && !target.startsWith(`${root}${path.sep}`)) {
    throw new Error("Invalid upload path.");
  }
  return target;
}
