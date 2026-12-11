import type { NextApiRequest } from "next";
import formidable, { type Fields, type File, type Files } from "formidable";
import fs from "fs/promises";
import path from "path";

export const IMAGES_DIR = path.join(process.cwd(), "public", "images");
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

/**
 * Parses a multipart form. Only JPG/PNG/WebP images up to `maxMb` are
 * accepted, and every file gets a random name chosen by formidable.
 */
export function parseForm(req: NextApiRequest, maxMb = 25): Promise<{ fields: Fields; files: Files }> {
  const form = formidable({
    uploadDir: IMAGES_DIR,
    keepExtensions: true,
    maxFiles: 1,
    maxFileSize: maxMb * 1024 * 1024,
    filter: (part) => !part.mimetype || ALLOWED.includes(part.mimetype),
  });
  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => (err ? reject(err) : resolve({ fields, files })));
  });
}

export function field(fields: Fields, name: string): string {
  const v = fields[name];
  return (Array.isArray(v) ? v[0] : v ?? "").toString().trim();
}

export function firstFile(files: Files, name: string): File | undefined {
  const f = files[name];
  return Array.isArray(f) ? f[0] : f;
}

/** Deletes an uploaded image by name; ignores missing files and path tricks. */
export async function removeImage(name?: string | null) {
  if (!name) return;
  const safe = path.basename(name);
  await fs.unlink(path.join(IMAGES_DIR, safe)).catch(() => undefined);
}

export async function readJson<T = Record<string, unknown>>(req: NextApiRequest): Promise<T> {
  if (req.body && typeof req.body === "object") return req.body as T;
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(typeof c === "string" ? Buffer.from(c) : c);
  const raw = Buffer.concat(chunks).toString();
  return (raw ? JSON.parse(raw) : {}) as T;
}
