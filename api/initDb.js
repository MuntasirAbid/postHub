import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { db, verifyConnection } from "./connect.js";

const dir = path.dirname(fileURLToPath(import.meta.url));

// Creates any missing tables (CREATE TABLE IF NOT EXISTS), so a fresh database works.
export const initDb = async () => {
  await verifyConnection();
  const sql = fs.readFileSync(path.join(dir, "schema.sql"), "utf8");
  const statements = sql
    .replace(/^--.*$/gm, "")
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const conn = db.promise();
  for (const stmt of statements) await conn.query(stmt);
  console.log("Database schema ready");
};
