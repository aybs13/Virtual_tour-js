import type { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";

export const COOKIE = "vt_admin";
const MAX_AGE = 60 * 60 * 8; // 8 hours

export type AdminToken = { id_admin: number; username: string };

function secret(): string {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error("JWT_SECRET is missing or shorter than 32 characters. Set it in .env.local.");
  }
  return s;
}

export function signAdmin(payload: AdminToken): string {
  return jwt.sign(payload, secret(), { expiresIn: MAX_AGE });
}

/** httpOnly cookie, so the token is never readable from JavaScript. */
export function setAdminCookie(res: NextApiResponse, token: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${COOKIE}=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${MAX_AGE}${secure}`);
}

export function clearAdminCookie(res: NextApiResponse) {
  res.setHeader("Set-Cookie", `${COOKIE}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0`);
}

export function readAdmin(req: NextApiRequest): AdminToken | null {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  try {
    return jwt.verify(token, secret()) as AdminToken;
  } catch {
    return null;
  }
}

/** Sends 401 and returns null when the request is not from a logged-in admin. */
export function requireAdmin(req: NextApiRequest, res: NextApiResponse): AdminToken | null {
  const admin = readAdmin(req);
  if (!admin) {
    res.status(401).json({ message: "Silakan login sebagai admin." });
    return null;
  }
  return admin;
}
