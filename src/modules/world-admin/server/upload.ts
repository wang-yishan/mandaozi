"use server";

import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentAdmin } from "@/features/admin/server/actions";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");

function sanitizeSegment(value: string) {
  return value
    .replace(/[^a-zA-Z0-9._/-]/g, "-")
    .replace(/\.\.+/g, ".")
    .replace(/\/+/g, "/")
    .replace(/^\/|\/$/g, "") || "world-assets";
}

function resolveFolder(folder: string) {
  const safe = sanitizeSegment(folder);
  const full = path.join(UPLOAD_ROOT, safe);
  if (!full.startsWith(UPLOAD_ROOT)) throw new Error("Invalid folder");
  return { safe, full };
}

export async function uploadWorldAssetAction(formData: FormData) {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");

  const file = formData.get("file");
  const folder = String(formData.get("folder") || "world-assets");
  if (!(file instanceof File)) throw new Error("No file provided");
  const allowed = ["image/", "audio/", "video/"];
  if (!allowed.some((p) => (file.type || "").startsWith(p))) throw new Error("Unsupported file type");
  if (file.size > 10 * 1024 * 1024) throw new Error("File too large (max 10MB)");

  const { safe, full } = resolveFolder(folder);
  await mkdir(full, { recursive: true });

  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const filename = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const absPath = path.join(full, filename);
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(absPath, bytes);

  const relPath = `${safe}/${filename}`;
  return { url: `/uploads/${relPath}`, path: relPath };
}

export async function listWorldAssetsAction(folder = "world-assets") {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  const { safe, full } = resolveFolder(folder);
  await mkdir(full, { recursive: true });
  const entries = await readdir(full, { withFileTypes: true });
  const files = entries.filter((e) => e.isFile());
  const withTime = await Promise.all(files.map(async (e) => {
    const abs = path.join(full, e.name);
    const st = await stat(abs);
    return { name: e.name, mtime: st.mtimeMs, path: `${safe}/${e.name}`, url: `/uploads/${safe}/${e.name}` };
  }));
  withTime.sort((a, b) => b.mtime - a.mtime);
  return { configured: true as const, items: withTime.slice(0, 50).map(({ name, path, url }) => ({ name, path, url })) };
}
