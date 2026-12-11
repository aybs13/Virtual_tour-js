import type { NextApiRequest, NextApiResponse } from "next";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// Light spam brake for the public form: one testimonial per IP every 30 seconds.
const lastPost = new Map<string, number>();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "GET") {
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 5));
      const page = Math.max(1, Number(req.query.page) || 1);
      const [rows] = await db.query<RowDataPacket[]>(
        "SELECT id_testimoni, nama, komentar, rating, feedback_admin, created_at FROM testimoni ORDER BY created_at DESC LIMIT ? OFFSET ?",
        [limit, (page - 1) * limit]
      );
      const [count] = await db.query<RowDataPacket[]>("SELECT COUNT(*) AS total FROM testimoni");
      return res.status(200).json({ data: rows, total: Number(count[0].total) });
    }

    if (req.method === "POST") {
      const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0] || req.socket.remoteAddress || "?";
      const now = Date.now();
      if ((lastPost.get(ip) ?? 0) > now - 30_000) {
        return res.status(429).json({ message: "Tunggu sebentar sebelum mengirim lagi." });
      }

      const nama = String(req.body?.nama ?? "").trim();
      const komentar = String(req.body?.komentar ?? "").trim();
      const rating = Number(req.body?.rating ?? 5);

      if (nama.length < 2 || nama.length > 80 || komentar.length < 5 || komentar.length > 1000) {
        return res.status(400).json({ message: "Nama (2–80 karakter) dan komentar (5–1000 karakter) wajib diisi." });
      }
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ message: "Rating harus 1 sampai 5." });
      }

      lastPost.set(ip, now);
      await db.query("INSERT INTO testimoni (nama, komentar, rating) VALUES (?, ?, ?)", [nama, komentar, rating]);
      return res.status(201).json({ message: "Testimoni ditambahkan" });
    }

    if (!requireAdmin(req, res)) return;

    if (req.method === "PUT") {
      const id = Number(req.body?.id_testimoni);
      const feedback = String(req.body?.feedback_admin ?? "").trim().slice(0, 1000);
      const [r] = await db.query<ResultSetHeader>("UPDATE testimoni SET feedback_admin=? WHERE id_testimoni=?", [feedback || null, id]);
      if (!r.affectedRows) return res.status(404).json({ message: "Testimoni tidak ditemukan" });
      return res.status(200).json({ message: "Feedback admin berhasil dikirim" });
    }

    if (req.method === "DELETE") {
      const id = Number(req.query.id_testimoni ?? req.query.id);
      const [r] = await db.query<ResultSetHeader>("DELETE FROM testimoni WHERE id_testimoni=?", [id]);
      if (!r.affectedRows) return res.status(404).json({ message: "Testimoni tidak ditemukan" });
      return res.status(200).json({ message: "Testimoni berhasil dihapus" });
    }

    return res.status(405).json({ message: "Method tidak diizinkan" });
  } catch (err) {
    console.error("Testimoni API error:", err);
    return res.status(500).json({ message: "Server error" });
  }
}
