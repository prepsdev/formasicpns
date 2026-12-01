import { randomUUID } from "node:crypto";
import type { Row } from "postgres";
import { sql } from "./db";
import {
  DURASI_MENIT,
  KOMPOSISI,
  PASSING_GRADE,
  type HasilTes,
  type Kategori,
  type Metode,
  type Review,
  type SesiTes,
  type SoalTes,
} from "./tes-types";

export const SESI_COOKIE = "skd_sesi";
const HURUF = ["A", "B", "C", "D", "E"] as const;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const isSesiId = (id: string | undefined): id is string => !!id && UUID_RE.test(id);

function acakOpsi() {
  const a: string[] = [...HURUF];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.join("");
}

export async function buatSesi(nama: string, metode: Metode) {
  const id = randomUUID();
  await sql.begin(async (tx) => {
    const q = tx as unknown as typeof sql;
    await q`INSERT INTO sesi_test (id, nama, metode, mulai_at) VALUES (${id}, ${nama}, ${metode}, now())`;
    const values: { sesi_id: string; nomor: number; soal_id: number; urutan_opsi: string }[] = [];
    for (const { kategori, jumlah } of KOMPOSISI) {
      const rows = await q`SELECT id FROM soal WHERE kategori = ${kategori} ORDER BY random() LIMIT ${jumlah}`;
      for (const r of rows) {
        values.push({ sesi_id: id, nomor: values.length + 1, soal_id: Number(r.id), urutan_opsi: acakOpsi() });
      }
    }
    await q`INSERT INTO sesi_soal ${q(values)}`;
  });
  return id;
}

type SesiRow = {
  nama: string;
  metode: Metode;
  selesai: boolean;
  sisa: number;
  skor_twk: number | null;
  skor_tiu: number | null;
  skor_tkp: number | null;
};

async function getSesiRow(id: string) {
  const [row] = await sql<SesiRow[]>`
    SELECT nama, metode, selesai_at IS NOT NULL AS selesai, skor_twk, skor_tiu, skor_tkp,
           GREATEST(0, FLOOR(${DURASI_MENIT * 60}::int - EXTRACT(EPOCH FROM now() - mulai_at)))::int AS sisa
    FROM sesi_test WHERE id = ${id}`;
  return row ?? null;
}

function toHasil(r: SesiRow): HasilTes {
  const skor = { TWK: r.skor_twk ?? 0, TIU: r.skor_tiu ?? 0, TKP: r.skor_tkp ?? 0 };
  return {
    nama: r.nama,
    skor,
    total: skor.TWK + skor.TIU + skor.TKP,
    lulus: (Object.keys(PASSING_GRADE) as Kategori[]).every((k) => skor[k] >= PASSING_GRADE[k]),
  };
}

function toReview(urutan: string, r: Row): Review {
  return {
    skor: urutan.split("").map((h) => Number(r[`skor_${h.toLowerCase()}`])),
    pembahasan: String(r.pembahasan),
  };
}

export async function getSesi(id: string): Promise<SesiTes | null> {
  const sesi = await getSesiRow(id);
  if (!sesi) return null;
  const selesai = sesi.selesai;
  const rows = await sql`
    SELECT ss.nomor, ss.urutan_opsi, ss.jawaban, s.kategori, s.sub_materi, s.pertanyaan,
           s.opsi_a, s.opsi_b, s.opsi_c, s.opsi_d, s.opsi_e,
           s.skor_a, s.skor_b, s.skor_c, s.skor_d, s.skor_e, s.pembahasan
    FROM sesi_soal ss JOIN soal s ON s.id = ss.soal_id
    WHERE ss.sesi_id = ${id} ORDER BY ss.nomor`;
  const soal: SoalTes[] = rows.map((r) => {
    const urutan = String(r.urutan_opsi);
    const jawaban = r.jawaban ? urutan.indexOf(String(r.jawaban)) : null;
    const tampilkanReview = selesai || (sesi.metode === "pembelajaran" && jawaban !== null);
    return {
      nomor: Number(r.nomor),
      kategori: r.kategori as Kategori,
      subMateri: String(r.sub_materi),
      pertanyaan: String(r.pertanyaan),
      opsi: urutan.split("").map((h) => String(r[`opsi_${h.toLowerCase()}`])),
      jawaban,
      review: tampilkanReview ? toReview(urutan, r) : null,
    };
  });
  return {
    nama: sesi.nama,
    metode: sesi.metode,
    sisaDetik: Number(sesi.sisa),
    selesai,
    soal,
    hasil: selesai ? toHasil(sesi) : null,
  };
}

export type JawabResult = { ok: true; review: Review | null } | { ok: false; error: string };

export async function jawab(id: string, nomor: number, pilihan: number): Promise<JawabResult> {
  const sesi = await getSesiRow(id);
  if (!sesi) return { ok: false, error: "Sesi tidak ditemukan." };
  if (sesi.selesai) return { ok: false, error: "Sesi sudah selesai." };
  if (sesi.metode === "simulasi" && Number(sesi.sisa) <= 0) return { ok: false, error: "Waktu sudah habis." };
  const [row] = await sql`
    SELECT ss.urutan_opsi, ss.jawaban, s.skor_a, s.skor_b, s.skor_c, s.skor_d, s.skor_e, s.pembahasan
    FROM sesi_soal ss JOIN soal s ON s.id = ss.soal_id
    WHERE ss.sesi_id = ${id} AND ss.nomor = ${nomor}`;
  if (!row) return { ok: false, error: "Soal tidak ditemukan." };
  const urutan = String(row.urutan_opsi);
  if (sesi.metode === "pembelajaran") {
    if (!row.jawaban) {
      await sql`
        UPDATE sesi_soal SET jawaban = ${urutan[pilihan]}, dijawab_at = now()
        WHERE sesi_id = ${id} AND nomor = ${nomor} AND jawaban IS NULL`;
    }
    return { ok: true, review: toReview(urutan, row) };
  }
  await sql`
    UPDATE sesi_soal SET jawaban = ${urutan[pilihan]}, dijawab_at = now()
    WHERE sesi_id = ${id} AND nomor = ${nomor}`;
  return { ok: true, review: null };
}

export async function selesaikan(id: string) {
  const rows = await sql`
    SELECT s.kategori,
           SUM(CASE ss.jawaban WHEN 'A' THEN s.skor_a WHEN 'B' THEN s.skor_b WHEN 'C' THEN s.skor_c
                               WHEN 'D' THEN s.skor_d WHEN 'E' THEN s.skor_e ELSE 0 END) AS skor
    FROM sesi_soal ss JOIN soal s ON s.id = ss.soal_id
    WHERE ss.sesi_id = ${id} GROUP BY s.kategori`;
  const skor: Record<string, number> = { TWK: 0, TIU: 0, TKP: 0 };
  for (const r of rows) skor[String(r.kategori)] = Number(r.skor);
  await sql`
    UPDATE sesi_test SET selesai_at = now(), skor_twk = ${skor.TWK}, skor_tiu = ${skor.TIU}, skor_tkp = ${skor.TKP}
    WHERE id = ${id} AND selesai_at IS NULL`;
  return getSesi(id);
}
