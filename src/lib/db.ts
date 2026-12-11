import mysql from "mysql2/promise";

/**
 * One shared MySQL pool for every API route. Settings come from .env.local
 * (see .env.example), never from the code.
 */
const globalForDb = globalThis as unknown as { vtPool?: mysql.Pool };

export const db =
  globalForDb.vtPool ??
  mysql.createPool({
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "db_wisata",
    connectionLimit: 10,
  });

if (process.env.NODE_ENV !== "production") globalForDb.vtPool = db;
