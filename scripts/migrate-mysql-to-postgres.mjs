// One-off copy of formasi + bank soal data from the local MySQL `cpns` database to PostgreSQL.
// Usage: DATABASE_URL="postgres://..." pnpm db:migrate
// WARNING: truncates all tables in the target (including sesi_test / sesi_soal) before copying.
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";
import postgres from "postgres";

const raw = process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
if (!raw) throw new Error("Set DATABASE_URL to the target PostgreSQL connection string.");
const targetUrl = new URL(raw);
targetUrl.searchParams.delete("supa");
const target = targetUrl.toString();

const my = await mysql.createConnection({
  host: process.env.MYSQL_HOST ?? "127.0.0.1",
  port: Number(process.env.MYSQL_PORT ?? 3306),
  user: process.env.MYSQL_USER ?? "root",
  password: process.env.MYSQL_PASSWORD ?? "",
  database: process.env.MYSQL_DATABASE ?? "cpns",
  charset: "utf8mb4",
});
const pg = postgres(target, { prepare: false, max: 1, onnotice: () => {} });

const toBool = (v) => (v === null ? null : Boolean(v));
const TABLES = [
  { name: "formasi", batch: 1000, map: (r) => ({ ...r, str: toBool(r.str), disabilitas: toBool(r.disabilitas) }) },
  { name: "formasi_pendidikan", batch: 5000 },
  { name: "formasi_meta", batch: 100 },
  { name: "soal", batch: 500 },
];

try {
  const schema = await readFile(new URL("../sql/postgres/schema.sql", import.meta.url), "utf8");
  await pg.unsafe(schema);
  await pg.begin(async (tx) => {
    await tx`TRUNCATE sesi_soal, sesi_test, soal, formasi_meta, formasi_pendidikan, formasi RESTART IDENTITY`;
    for (const { name, batch, map = (r) => r } of TABLES) {
      const [rows] = await my.query(`SELECT * FROM \`${name}\``);
      for (let i = 0; i < rows.length; i += batch) {
        await tx`INSERT INTO ${tx(name)} ${tx(rows.slice(i, i + batch).map(map))}`;
      }
      console.log(`${name}: ${rows.length} rows`);
    }
    for (const name of ["formasi", "soal"]) {
      await tx.unsafe(`SELECT setval(pg_get_serial_sequence('${name}', 'id'), (SELECT MAX(id) FROM ${name}))`);
    }
  });
  console.log("Done.");
} finally {
  await my.end();
  await pg.end();
}
