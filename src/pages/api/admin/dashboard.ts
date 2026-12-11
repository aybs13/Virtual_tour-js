import type { NextApiRequest, NextApiResponse } from "next";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") return res.status(405).json({ message: "Method not allowed" });
  if (!requireAdmin(req, res)) return;

  try {
    const count = async (table: string) => {
      const [r] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM ${table}`);
      return Number(r[0].total);
    };
    const [ratingCount] = await db.query<RowDataPacket[]>(
      "SELECT rating, COUNT(*) AS jumlah FROM testimoni GROUP BY rating ORDER BY rating DESC"
    );
    const [recentTestimoni] = await db.query<RowDataPacket[]>(
      "SELECT id_testimoni, nama, komentar, rating, created_at FROM testimoni ORDER BY created_at DESC LIMIT 5"
    );

    return res.status(200).json({
      tradisi: await count("tb_tradisi"),
      panorama: await count("tb_panorama"),
      testimoni: await count("testimoni"),
      ratingCount,
      recentTestimoni,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    return res.status(500).json({ message: "Gagal mengambil data dashboard" });
  }
}
