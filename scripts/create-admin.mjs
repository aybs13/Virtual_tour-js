// Creates or resets an admin account with a bcrypt-hashed password.
// Usage: npm run create-admin -- <username> <password>
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import { readFileSync, existsSync } from "fs";

// Load .env.local without extra dependencies.
for (const file of [".env.local", ".env"]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const [username, password] = process.argv.slice(2);
if (!username || !password || password.length < 8) {
  console.error("Usage: npm run create-admin -- <username> <password (min 8 chars)>");
  process.exit(1);
}

const db = await mysql.createConnection({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "db_wisata",
});

const hash = await bcrypt.hash(password, 12);
await db.query(
  "INSERT INTO admin (username, password) VALUES (?, ?) ON DUPLICATE KEY UPDATE password = VALUES(password)",
  [username, hash]
);
await db.end();
console.log(`Admin "${username}" saved.`);
