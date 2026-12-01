"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCircleCheck,
  LuCircleX,
  LuClipboardList,
  LuGraduationCap,
  LuHouse,
  LuLightbulb,
  LuLoaderCircle,
  LuRotateCcw,
  LuSend,
  LuTimer,
  LuTrophy,
  LuX,
} from "react-icons/lu";
import { KOMPOSISI, PASSING_GRADE, type HasilTes, type SesiTes, type SoalTes } from "@/lib/tes-types";
import { alertError, alertInfo, confirmDialog } from "@/lib/alert";
import { jawabSoal, selesaiTes, sesiBaru } from "./actions";

const HURUF = ["A", "B", "C", "D", "E"];

const formatWaktu = (detik: number) => {
  const j = Math.floor(detik / 3600);
  const m = Math.floor((detik % 3600) / 60);
  const d = detik % 60;
  return [j, m, d].map((n) => String(n).padStart(2, "0")).join(":");
};

export default function TestRunner({ sesi }: { sesi: SesiTes }) {
  const simulasi = sesi.metode === "simulasi";
  const [soal, setSoal] = useState<SoalTes[]>(sesi.soal);
  const [index, setIndex] = useState(0);
  const [hasil, setHasil] = useState<HasilTes | null>(sesi.hasil);
  const [showHasil, setShowHasil] = useState(sesi.selesai);
  const [sisa, setSisa] = useState(sesi.sisaDetik);
  const [menjawab, setMenjawab] = useState(false);
  const [finishing, startFinish] = useTransition();

  const selesai = hasil !== null;
  const current = soal[index];
  const terjawab = soal.filter((s) => s.jawaban !== null).length;

  const finish = useCallback(() => {
    startFinish(async () => {
      const data = await selesaiTes();
      if (!data?.hasil) {
        alertError("Gagal menyelesaikan sesi. Coba lagi.");
        return;
      }
      setSoal(data.soal);
      setHasil(data.hasil);
      setShowHasil(true);
    });
  }, []);

  useEffect(() => {
    if (!simulasi || selesai) return;
    const end = Date.now() + sesi.sisaDetik * 1000;
    const timer = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setSisa(s);
      if (s === 0) {
        clearInterval(timer);
        alertInfo("Waktu habis", "Jawabanmu otomatis dikumpulkan dan nilai sedang dihitung.");
        finish();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [simulasi, selesai, sesi.sisaDetik, finish]);

  const pilih = async (pilihan: number) => {
    if (selesai || menjawab || (!simulasi && current.jawaban !== null)) return;
    const nomor = current.nomor;
    const sebelumnya = current.jawaban;
    const update = (patch: Partial<SoalTes>) =>
      setSoal((list) => list.map((s) => (s.nomor === nomor ? { ...s, ...patch } : s)));
    update({ jawaban: pilihan });
    setMenjawab(true);
    const res = await jawabSoal(nomor, pilihan);
    setMenjawab(false);
    if (!res.ok) {
      update({ jawaban: sebelumnya });
      alertError(res.error);
      return;
    }
    if (res.review) update({ review: res.review });
  };

  const konfirmasiSelesai = async () => {
    const kosong = soal.length - terjawab;
    const pesan = kosong
      ? `Masih ada ${kosong} soal belum dijawab. Jawaban tidak bisa diubah setelah selesai.`
      : "Jawaban tidak bisa diubah setelah selesai.";
    if (await confirmDialog("Selesaikan tryout?", pesan, "Ya, selesai")) finish();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm text-violet-900/60">Peserta</p>
            <h1 className="text-lg font-bold text-violet-950">{sesi.nama}</h1>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-violet-700 shadow-sm">
            {simulasi ? <LuTimer className="h-3.5 w-3.5" /> : <LuGraduationCap className="h-3.5 w-3.5" />}
            {simulasi ? "Metode Simulasi" : "Metode Pembelajaran"}
          </span>
        </div>

        <QuestionCard
          soal={current}
          total={soal.length}
          tampilkanReview={current.review !== null}
          locked={selesai || (!simulasi && current.jawaban !== null) || menjawab}
          onPilih={pilih}
        />

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={index === 0}
            className="flex items-center gap-1.5 rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50 disabled:opacity-40"
          >
            <LuArrowLeft className="h-4 w-4" />
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => Math.min(soal.length - 1, i + 1))}
            disabled={index === soal.length - 1}
            className="flex items-center gap-1.5 rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-600 disabled:opacity-40"
          >
            Berikutnya
            <LuArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-3xl border border-violet-100 bg-white/80 p-4 shadow-sm">
          {simulasi && !selesai && (
            <div
              className={`mb-3 flex items-center justify-center gap-2 rounded-2xl py-3 font-mono text-2xl font-bold ${
                sisa <= 300 ? "bg-rose-100 text-rose-600" : "bg-violet-50 text-violet-700"
              }`}
            >
              <LuTimer className="h-5 w-5" />
              {formatWaktu(sisa)}
            </div>
          )}
          <p className="flex items-center gap-1.5 text-sm font-semibold text-violet-900">
            <LuClipboardList className="h-4 w-4" />
            Terjawab {terjawab} / {soal.length}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-violet-100">
            <div className="h-full rounded-full bg-violet-400" style={{ width: `${(terjawab / soal.length) * 100}%` }} />
          </div>

          {KOMPOSISI.map((k) => (
            <div key={k.kategori} className="mt-4">
              <p className="mb-1.5 text-xs font-bold text-violet-500">{k.kategori}</p>
              <div className="grid grid-cols-8 gap-1.5">
                {soal.map((s, i) =>
                  s.kategori !== k.kategori ? null : (
                    <button
                      key={s.nomor}
                      type="button"
                      onClick={() => setIndex(i)}
                      className={`h-8 rounded-lg text-xs font-semibold transition ${navStyle(s, i === index)}`}
                    >
                      {s.nomor}
                    </button>
                  ),
                )}
              </div>
            </div>
          ))}

          {selesai ? (
            <button
              type="button"
              onClick={() => setShowHasil(true)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-violet-500 py-2.5 text-sm font-bold text-white hover:bg-violet-600"
            >
              <LuTrophy className="h-4 w-4" />
              Lihat nilai
            </button>
          ) : (
            <button
              type="button"
              onClick={konfirmasiSelesai}
              disabled={finishing}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-rose-400 py-2.5 text-sm font-bold text-white hover:bg-rose-500 disabled:opacity-60"
            >
              {finishing ? <LuLoaderCircle className="h-4 w-4 animate-spin" /> : <LuSend className="h-4 w-4" />}
              Selesai &amp; lihat nilai
            </button>
          )}
        </div>
      </aside>

      {showHasil && hasil && <HasilModal hasil={hasil} onClose={() => setShowHasil(false)} />}
    </div>
  );
}

function navStyle(s: SoalTes, aktif: boolean) {
  const ring = aktif ? " ring-2 ring-violet-500 ring-offset-1" : "";
  if (s.review && s.jawaban !== null) {
    const benar = s.review.skor[s.jawaban] === Math.max(...s.review.skor);
    return (benar ? "bg-emerald-200 text-emerald-900" : "bg-rose-200 text-rose-900") + ring;
  }
  if (s.jawaban !== null) return "bg-violet-400 text-white" + ring;
  return "bg-violet-50 text-violet-700 hover:bg-violet-100" + ring;
}

function QuestionCard({
  soal,
  total,
  tampilkanReview,
  locked,
  onPilih,
}: {
  soal: SoalTes;
  total: number;
  tampilkanReview: boolean;
  locked: boolean;
  onPilih: (pilihan: number) => void;
}) {
  const review = tampilkanReview ? soal.review : null;
  const maks = review ? Math.max(...review.skor) : 0;
  const tkp = soal.kategori === "TKP";
  return (
    <div className="rounded-3xl border border-violet-100 bg-white/80 p-5 shadow-sm sm:p-6">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-violet-500 px-2.5 py-0.5 font-bold text-white">
          Soal {soal.nomor} / {total}
        </span>
        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-semibold text-rose-700">{soal.kategori}</span>
        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-semibold text-sky-700">{soal.subMateri}</span>
      </div>
      <p className="whitespace-pre-line text-base leading-relaxed text-violet-950">{soal.pertanyaan}</p>

      <div className="mt-4 space-y-2">
        {soal.opsi.map((teks, i) => {
          const dipilih = soal.jawaban === i;
          let style = dipilih ? "border-violet-400 bg-violet-100" : "border-violet-100 bg-white hover:border-violet-300";
          if (review) {
            if (review.skor[i] === maks) style = "border-emerald-400 bg-emerald-50";
            else if (dipilih) style = "border-rose-300 bg-rose-50";
            else style = "border-violet-100 bg-white";
          }
          return (
            <button
              key={i}
              type="button"
              disabled={locked}
              onClick={() => onPilih(i)}
              className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left text-sm transition disabled:cursor-default ${style}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  dipilih ? "bg-violet-500 text-white" : "bg-violet-50 text-violet-700"
                }`}
              >
                {HURUF[i]}
              </span>
              <span className="flex-1 pt-1 text-violet-950">{teks}</span>
              {review && (
                <span className="flex shrink-0 items-center gap-1 pt-1 text-xs font-semibold">
                  {tkp ? (
                    <span className="rounded-full bg-white px-2 py-0.5 text-violet-700 ring-1 ring-violet-200">
                      Skor {review.skor[i]}
                    </span>
                  ) : review.skor[i] === maks ? (
                    <LuCircleCheck className="h-5 w-5 text-emerald-500" />
                  ) : dipilih ? (
                    <LuCircleX className="h-5 w-5 text-rose-400" />
                  ) : null}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {review && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="mb-1 flex items-center gap-1.5 font-bold">
            <LuLightbulb className="h-4 w-4" />
            Pembahasan · Kunci {HURUF[soal.opsi.findIndex((_, i) => review.skor[i] === maks)]}
            {soal.jawaban === null && <span className="font-normal text-amber-800/70">(tidak dijawab)</span>}
          </p>
          <p className="whitespace-pre-line leading-relaxed">{review.pembahasan}</p>
        </div>
      )}
    </div>
  );
}

function HasilModal({ hasil, onClose }: { hasil: HasilTes; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-violet-950/40 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-4 top-4 rounded-full p-1.5 text-violet-400 hover:bg-violet-50"
        >
          <LuX className="h-5 w-5" />
        </button>
        <div className="text-center">
          <span
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              hasil.lulus ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-500"
            }`}
          >
            <LuTrophy className="h-7 w-7" />
          </span>
          <p className="mt-3 text-sm text-violet-900/60">Hasil tryout</p>
          <h2 className="text-xl font-bold text-violet-950">{hasil.nama}</h2>
          <span
            className={`mt-2 inline-block rounded-full px-4 py-1 text-sm font-bold ${
              hasil.lulus ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-600"
            }`}
          >
            {hasil.lulus ? "Melebihi Ambang Batas Minimum" : "Belum Mencapai Ambang Batas Minimum"}
          </span>
        </div>

        <table className="mt-5 w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-violet-500">
              <th className="pb-2">Komponen</th>
              <th className="pb-2 text-right">Nilai</th>
              <th className="pb-2 text-right">Passing grade</th>
              <th className="pb-2" />
            </tr>
          </thead>
          <tbody>
            {KOMPOSISI.map((k) => {
              const lulus = hasil.skor[k.kategori] >= PASSING_GRADE[k.kategori];
              return (
                <tr key={k.kategori} className="border-t border-violet-100">
                  <td className="py-2 font-semibold text-violet-950">{k.kategori}</td>
                  <td className="py-2 text-right font-bold text-violet-950">
                    {hasil.skor[k.kategori]}
                    <span className="font-normal text-violet-900/50"> / {k.maks}</span>
                  </td>
                  <td className="py-2 text-right text-violet-900/70">{PASSING_GRADE[k.kategori]}</td>
                  <td className="py-2 pl-2">
                    {lulus ? (
                      <LuCircleCheck className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <LuCircleX className="h-4 w-4 text-rose-400" />
                    )}
                  </td>
                </tr>
              );
            })}
            <tr className="border-t-2 border-violet-200">
              <td className="py-2 font-bold text-violet-950">Total</td>
              <td className="py-2 text-right font-black text-violet-950">
                {hasil.total}
                <span className="font-normal text-violet-900/50"> / 550</span>
              </td>
              <td colSpan={2} />
            </tr>
          </tbody>
        </table>

        <div className="mt-6 grid gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center gap-2 rounded-full bg-violet-500 py-2.5 text-sm font-bold text-white hover:bg-violet-600"
          >
            <LuLightbulb className="h-4 w-4" />
            Lihat pembahasan
          </button>
          <form action={sesiBaru}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-rose-400 py-2.5 text-sm font-bold text-white hover:bg-rose-500"
            >
              <LuRotateCcw className="h-4 w-4" />
              Mulai sesi baru
            </button>
          </form>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-full border border-violet-200 py-2.5 text-sm font-semibold text-violet-700 hover:bg-violet-50"
          >
            <LuHouse className="h-4 w-4" />
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
