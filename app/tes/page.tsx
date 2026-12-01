import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { shareMetadata } from "@/lib/site";
import { getSesi, isSesiId, SESI_COOKIE } from "@/lib/tes";
import { LuArrowLeft, LuSparkles } from "../icons";
import TestRunner from "./test-runner";

const ogTitle = "Tryout SKD CPNS 2026 Gratis Tanpa Daftar";
const ogDescription = "Latihan soal TWK, TIU, TKP gratis, langsung dapat nilai. Langsung mulai tanpa daftar akun.";

export const metadata: Metadata = {
  title: "Tryout SKD Gratis Tanpa Daftar",
  description:
    "Latihan Tryout SKD CPNS 2026 gratis: soal TWK, TIU dan TKP lengkap dengan nilai. Langsung mulai tanpa daftar akun.",
  ...shareMetadata(ogTitle, ogDescription, "/tes"),
};

export default function TesPage() {
  return (
    <div className="flex flex-1 flex-col bg-gradient-to-br from-rose-50 via-violet-50 to-sky-50">
      <header className="sticky top-0 z-20 border-b border-violet-100 bg-white/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-rose-200 to-violet-200 text-violet-700">
              <LuSparkles className="h-4 w-4" />
            </span>
            <span>
              <span className="text-rose-400">FORMASI</span>
              <span className="text-violet-400">CPNS</span>
            </span>
          </Link>
          <Link
            href="/belajar"
            className="flex items-center gap-1.5 rounded-full border border-violet-200 bg-white/80 px-3 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-50"
          >
            <LuArrowLeft className="h-3.5 w-3.5" />
            Halaman belajar
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-6 sm:px-6">
        <Suspense fallback={<p className="py-24 text-center text-violet-500">Memuat sesi tryout...</p>}>
          <TesContent />
        </Suspense>
      </main>
    </div>
  );
}

async function TesContent() {
  const id = (await cookies()).get(SESI_COOKIE)?.value;
  const sesi = isSesiId(id) ? await getSesi(id) : null;
  if (!sesi) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-violet-100 bg-white/80 p-8 text-center shadow-sm">
        <h1 className="text-lg font-bold text-violet-950">Belum ada sesi tryout</h1>
        <p className="mt-1 text-sm text-violet-900/60">Isi nama dan pilih metode untuk memulai.</p>
        <Link href="/belajar#tryout" className="mt-5 inline-block rounded-full bg-rose-400 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-500">
          Mulai tryout
        </Link>
      </div>
    );
  }
  return <TestRunner sesi={sesi} />;
}
