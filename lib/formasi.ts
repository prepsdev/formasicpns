import { cacheLife } from "next/cache";
import type { Fragment, Row } from "postgres";
import { sql } from "./db";
import type {
  FilterOptions,
  Formasi,
  FormasiFilters,
  FormasiPage,
  SearchResult,
  Stats,
} from "./formasi-types";

const SEARCH_LIMIT = 20;

const escapeLike = (value: string) => value.replace(/[\\%_]/g, (m) => `\\${m}`);
const values = (rows: readonly Row[]) => rows.map((r) => String(r.v));

export async function getStats(): Promise<Stats> {
  "use cache";
  cacheLife("hours");
  const [r] = await sql`
    SELECT COALESCE(SUM(jumlah), 0) AS kebutuhan,
           COUNT(*) AS formasi,
           COUNT(DISTINCT instansi) AS instansi
    FROM formasi`;
  return { kebutuhan: Number(r.kebutuhan), formasi: Number(r.formasi), instansi: Number(r.instansi) };
}

export async function getLastUpdate(): Promise<string | null> {
  "use cache";
  cacheLife("hours");
  const rows = await sql`SELECT value FROM formasi_meta WHERE key = 'diperbarui'`;
  return rows.length ? String(rows[0].value) : null;
}

export async function getFilterOptions(): Promise<FilterOptions> {
  "use cache";
  cacheLife("hours");
  const [pendidikan, instansi, jabatan, jenis] = await Promise.all([
    sql`SELECT DISTINCT pendidikan AS v FROM formasi_pendidikan ORDER BY v`,
    sql`SELECT DISTINCT instansi AS v FROM formasi WHERE instansi IS NOT NULL ORDER BY v`,
    sql`SELECT DISTINCT jabatan AS v FROM formasi WHERE jabatan IS NOT NULL ORDER BY v`,
    sql`SELECT DISTINCT jenis AS v FROM formasi WHERE jenis IS NOT NULL ORDER BY v`,
  ]);
  return {
    pendidikan: values(pendidikan),
    instansi: values(instansi),
    jabatan: values(jabatan),
    jenis: values(jenis),
  };
}

export async function searchOptions(q: string): Promise<SearchResult> {
  const like = `%${escapeLike(q)}%`;
  const [instansi, pendidikan, jabatan] = await Promise.all([
    sql`SELECT DISTINCT instansi AS v FROM formasi WHERE instansi ILIKE ${like} ORDER BY v LIMIT ${SEARCH_LIMIT}`,
    sql`SELECT DISTINCT pendidikan AS v FROM formasi_pendidikan WHERE pendidikan ILIKE ${like} ORDER BY v LIMIT ${SEARCH_LIMIT}`,
    sql`SELECT DISTINCT jabatan AS v FROM formasi WHERE jabatan ILIKE ${like} ORDER BY v LIMIT ${SEARCH_LIMIT}`,
  ]);
  return { instansi: values(instansi), pendidikan: values(pendidikan), jabatan: values(jabatan) };
}

const pendidikanFilter = (value: string) =>
  sql`EXISTS (SELECT 1 FROM formasi_pendidikan fp WHERE fp.formasi_id = f.id AND fp.pendidikan = ${value})`;

export async function listFormasi(filters: FormasiFilters): Promise<FormasiPage> {
  const where: Fragment[] = [];

  if (filters.pendidikan) where.push(pendidikanFilter(filters.pendidikan));
  if (filters.instansi) where.push(sql`f.instansi = ${filters.instansi}`);
  if (filters.jabatan) where.push(sql`f.jabatan = ${filters.jabatan}`);
  if (filters.jenis) where.push(sql`f.jenis = ${filters.jenis}`);
  if (filters.searchType && filters.searchValue) {
    where.push(
      filters.searchType === "pendidikan"
        ? pendidikanFilter(filters.searchValue)
        : sql`${sql(`f.${filters.searchType}`)} = ${filters.searchValue}`,
    );
  }

  const whereSql = where.length
    ? sql`WHERE ${where.reduce((acc, w) => sql`${acc} AND ${w}`)}`
    : sql``;
  const offset = (filters.page - 1) * filters.pageSize;

  const [[count], rows] = await Promise.all([
    sql`SELECT COUNT(*) AS total, COALESCE(SUM(f.jumlah), 0) AS kebutuhan FROM formasi f ${whereSql}`,
    sql`
      SELECT f.id, f.instansi, f.jenis, f.jabatan, f.grup, f.pendidikan, f.lokasi,
             f.jumlah, f.usia_min, f.usia_max, f.gaji_min, f.gaji_max, f.str, f.jobdesc, f.syarat
      FROM formasi f ${whereSql}
      ORDER BY f.id
      LIMIT ${filters.pageSize} OFFSET ${offset}`,
  ]);

  return {
    rows: rows.map(
      (r) =>
        ({
          ...r,
          str: Boolean(r.str),
          syarat: r.syarat ? String(r.syarat).split(" || ").filter(Boolean) : [],
        }) as Formasi,
    ),
    total: Number(count.total),
    kebutuhan: Number(count.kebutuhan),
    page: filters.page,
    pageSize: filters.pageSize,
  };
}
