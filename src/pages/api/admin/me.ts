import type { NextApiRequest, NextApiResponse } from "next";
import { readAdmin } from "@/lib/auth";

/** Session probe for the UI. Visitors without a session get `username: null` (not an error). */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  const admin = readAdmin(req);
  return res.status(200).json({ username: admin?.username ?? null });
}
