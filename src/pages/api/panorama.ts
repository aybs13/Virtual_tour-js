import type { NextApiRequest, NextApiResponse } from "next";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { field, firstFile, parseForm, readJson, removeImage } from "@/lib/upload";

export const config = { api: { bodyParser: false } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "GET") {
      const [rows] = await db.query<RowDataPacket[]>("SELECT * FROM tb_panorama ORDER BY urutan ASC, id_panorama ASC");
      res.setHeader("Cache-Control", "public, max-age=30");
      return res.status(200).json(rows);
    }

    if (!requireAdmin(req, res)) return;

    if (req.method === "POST" || req.method === "PUT") {
      const { fields, files } = await parseForm(req, 40);
      const file = firstFile(files, "gambar");
      const id = Number(field(fields, "id_panorama"));
      const nama = field(fields, "nama_lokasi");
      const deskripsi = field(fields, "deskripsi");
      const urutan = Number(field(fields, "urutan"));

      if (!nama || nama.length > 120 || deskripsi.length > 2000 || !Number.isInteger(urutan) || urutan < 1) {
        await removeImage(file?.newFilename);
        return res.status(400).json({ message: "Nama lokasi dan urutan (angka ≥ 1) wajib diisi." });
      }

      if (req.method === "POST") {
        if (!file) return res.status(400).json({ message: "Gambar panorama (JPG/PNG/WebP) wajib diunggah." });
        await db.query("INSERT INTO tb_panorama (nama_lokasi, deskripsi, gambar, urutan) VALUES (?, ?, ?, ?)", [nama, deskripsi, file.newFilename, urutan]);
        return res.status(201).json({ message: "Panorama berhasil ditambahkan" });
      }

      const [old] = await db.query<RowDataPacket[]>("SELECT gambar FROM tb_panorama WHERE id_panorama = ?", [id]);
      if (!old[0]) {
        await removeImage(file?.newFilename);
        return res.status(404).json({ message: "Panorama tidak ditemukan" });
      }
      const gambar = file ? file.newFilename : old[0].gambar;
      await db.query("UPDATE tb_panorama SET nama_lokasi=?, deskripsi=?, gambar=?, urutan=? WHERE id_panorama=?", [nama, deskripsi, gambar, urutan, id]);
      // Hotspots point at a panorama by its image name, so keep them attached.
      if (file) {
        await db.query("UPDATE tb_tradisi SET panorama=? WHERE panorama=?", [gambar, old[0].gambar]);
        await removeImage(old[0].gambar);
      }
      return res.status(200).json({ message: "Panorama berhasil diperbarui" });
    }

    if (req.method === "DELETE") {
      const id = Number(req.query.id ?? (await readJson<{ id_panorama?: number }>(req)).id_panorama);
      const [old] = await db.query<RowDataPacket[]>("SELECT gambar FROM tb_panorama WHERE id_panorama = ?", [id]);
      const [r] = await db.query<ResultSetHeader>("DELETE FROM tb_panorama WHERE id_panorama=?", [id]);
      if (!r.affectedRows) return res.status(404).json({ message: "Panorama tidak ditemukan" });
      await removeImage(old[0]?.gambar);
      return res.status(200).json({ message: "Panorama berhasil dihapus" });
    }

    return res.status(405).json({ message: "Method tidak diizinkan" });
  } catch (error) {
    console.error("Panorama API error:", error);
    return res.status(500).json({ message: "Gagal memproses data panorama" });
  }
}
