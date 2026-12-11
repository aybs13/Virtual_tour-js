import type { NextApiRequest, NextApiResponse } from "next";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { setAdminCookie, signAdmin } from "@/lib/auth";

// Simple in-memory brake against password guessing: 5 tries per minute per IP.
const attempts = new Map<string, { n: number; until: number }>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  const a = attempts.get(ip);
  if (!a || a.until < now) {
    attempts.set(ip, { n: 1, until: now + 60_000 });
    return false;
  }
  a.n += 1;
  return a.n > 5;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0] || req.socket.remoteAddress || "?";
  if (tooMany(ip)) return res.status(429).json({ message: "Terlalu banyak percobaan. Coba lagi 1 menit lagi." });

  const { username, password } = (req.body ?? {}) as { username?: string; password?: string };
  if (!username || !password) return res.status(400).json({ message: "Isi username & password" });

  const [rows] = await db.query<RowDataPacket[]>("SELECT id_admin, username, password FROM admin WHERE username = ? LIMIT 1", [username]);
  const admin = rows[0];

  let ok = false;
  if (admin) {
    const stored = String(admin.password);
    if (stored.startsWith("$2")) {
      ok = await bcrypt.compare(password, stored);
    } else {
      // Old accounts stored the password as plain text: accept once, then hash it.
      const a = Buffer.from(stored);
      const b = Buffer.from(password);
      ok = a.length === b.length && crypto.timingSafeEqual(a, b);
      if (ok) await db.query("UPDATE admin SET password = ? WHERE id_admin = ?", [await bcrypt.hash(password, 12), admin.id_admin]);
    }
  }

  if (!ok) return res.status(401).json({ message: "Username atau password salah" });

  attempts.delete(ip);
  setAdminCookie(res, signAdmin({ id_admin: admin.id_admin, username: admin.username }));
  return res.status(200).json({ username: admin.username });
}
