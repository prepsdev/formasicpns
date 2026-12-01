import type { Metadata } from "next";
import Link from "next/link";
import { shareMetadata } from "@/lib/site";
import { LuArrowLeft, LuBookOpen, LuSparkles } from "../icons";
import MateriCollapse from "./materi-collapse";
import PdfViewer from "./pdf-viewer-loader";
import StartForm from "./start-form";

const ogTitle = "Belajar SKD CPNS 2026: Cheatsheet TWK, TIU, TKP";
const ogDescription = "Cheatsheet SKD CPNS 2026 gratis: ringkasan TWK, TIU, TKP sebelum tryout.";

export const metadata: Metadata = {
  title: "Belajar SKD: Cheatsheet TWK, TIU, TKP",
  description:
    "Pelajari cheatsheet SKD CPNS 2026 (TWK, TIU, TKP) gratis sebelum mulai tryout. Ringkas, mudah dipahami, tanpa daftar.",
  ...shareMetadata(ogTitle, ogDescription, "/belajar"),
};

export default function BelajarPage() {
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
            href="/"
            className="flex items-center gap-1.5 rounded-full border border-violet-200 bg-white/80 px-3 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-50"
          >
            <LuArrowLeft className="h-3.5 w-3.5" />
            Kembali ke formasi
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-2 py-6 sm:px-6 sm:py-8">
        <div className="mb-5 px-2 sm:px-0">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-violet-500">
            <LuBookOpen className="h-4 w-4" />
            Materi belajar
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-violet-950">Belajar &amp; Tryout SKD</h1>
          <p className="text-sm text-violet-900/60">
            Pelajari ringkasan materi dulu, atau lewati dan langsung mulai tryout.
          </p>
        </div>
        <div className="space-y-6">
          <MateriCollapse>
            <PdfViewer file="/materi/cheatsheet-skd.pdf" title="Cheatsheet SKD" />
          </MateriCollapse>
          <StartForm />
        </div>
      </main>
    </div>
  );
}
