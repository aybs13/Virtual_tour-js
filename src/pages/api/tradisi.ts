import type { NextApiRequest, NextApiResponse } from "next";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { field, firstFile, parseForm, readJson, removeImage } from "@/lib/upload";

export const config = { api: { bodyParser: false } };

const num = (v: string) => (v === "" || Number.isNaN(Number(v)) ? null : Number(v));

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "GET") {
      const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM tb_tradisi ORDER BY id_tradisi DESC");
      res.setHeader("Cache-Control", "public, max-age=30");
      return res.status(200).json(rows);
    }

    if (!requireAdmin(req, res)) return;

    if (req.method === "POST" || req.method === "PUT") {
      const { fields, files } = await parseForm(req, 8);
      const file = firstFile(files, "gambar");
      const id = Number(field(fields, "id_tradisi"));
      const nama = field(fields, "nama_tradisi");
      const deskripsi = field(fields, "deskripsi");
      const panorama = field(fields, "panorama");
      const [x, y, z] = ["posisi_x", "posisi_y", "posisi_z"].map((k) => num(field(fields, k)));

      if (!nama || nama.length > 120 || deskripsi.length > 4000 || !panorama || x === null || y === null || z === null) {
        await removeImage(file?.newFilename);
        return res.status(400).json({ message: "Nama, panorama, dan posisi X/Y/Z wajib diisi." });
      }

      if (req.method === "POST") {
        if (!file) return res.status(400).json({ message: "Gambar tradisi wajib diunggah." });
        await db.query(
          "INSERT INTO tb_tradisi (nama_tradisi, deskripsi, gambar, panorama, posisi_x, posisi_y, posisi_z) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [nama, deskripsi, file.newFilename, panorama, x, y, z]
        );
        return res.status(201).json({ message: "Tradisi berhasil ditambahkan" });
      }

      const [old] = await db.query<RowDataPacket[]>("SELECT gambar FROM tb_tradisi WHERE id_tradisi = ?", [id]);
      if (!old[0]) {
        await removeImage(file?.newFilename);
        return res.status(404).json({ message: "Tradisi tidak ditemukan" });
      }
      const gambar = file ? file.newFilename : old[0].gambar;
      await db.query(
        "UPDATE tb_tradisi SET nama_tradisi=?, deskripsi=?, gambar=?, panorama=?, posisi_x=?, posisi_y=?, posisi_z=? WHERE id_tradisi=?",
        [nama, deskripsi, gambar, panorama, x, y, z, id]
      );
      if (file) await removeImage(old[0].gambar);
      return res.status(200).json({ message: "Tradisi berhasil diperbarui" });
    }

    if (req.method === "DELETE") {
      const id = Number(req.query.id ?? (await readJson<{ id_tradisi?: number }>(req)).id_tradisi);
      const [old] = await db.query<RowDataPacket[]>("SELECT gambar FROM tb_tradisi WHERE id_tradisi = ?", [id]);
      const [r] = await db.query<ResultSetHeader>("DELETE FROM tb_tradisi WHERE id_tradisi=?", [id]);
      if (!r.affectedRows) return res.status(404).json({ message: "Tradisi tidak ditemukan" });
      await removeImage(old[0]?.gambar);
      return res.status(200).json({ message: "Tradisi berhasil dihapus" });
    }

    return res.status(405).json({ message: "Method tidak diizinkan" });
  } catch (error) {
    console.error("Tradisi API error:", error);
    return res.status(500).json({ message: "Gagal memproses data tradisi" });
  }
}
