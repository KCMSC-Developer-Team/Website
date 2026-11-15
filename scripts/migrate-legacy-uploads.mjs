import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";

const projectRoot = process.cwd();
const storageRoot = process.env.KCMSC_STORAGE_DIR
  ? path.resolve(process.env.KCMSC_STORAGE_DIR)
  : path.join(projectRoot, "storage");
if (process.env.KCMSC_STORAGE_DIR && !path.isAbsolute(process.env.KCMSC_STORAGE_DIR)) {
  throw new Error("KCMSC_STORAGE_DIR must be an absolute path.");
}

const sourceRoot = path.join(projectRoot, "public", "uploads");
const destinationRoot = path.join(storageRoot, "uploads");
let copied = 0;
let skipped = 0;

async function copyTree(source, destination) {
  let entries;
  try {
    entries = await readdir(source, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }

  await mkdir(destination, { recursive: true });
  for (const entry of entries) {
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      await copyTree(from, to);
    } else if (entry.isFile()) {
      try {
        await copyFile(from, to, 1); // COPYFILE_EXCL: never overwrite existing uploads.
        copied += 1;
      } catch (error) {
        if (error.code === "EEXIST") skipped += 1;
        else throw error;
      }
    }
  }
}

await mkdir(destinationRoot, { recursive: true });
await copyTree(sourceRoot, destinationRoot);
console.log(`Legacy upload migration finished. Copied: ${copied}; already existed: ${skipped}.`);
console.log(`Storage destination: ${destinationRoot}`);
