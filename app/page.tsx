import { getFilterOptions, getLastUpdate, getStats } from "@/lib/formasi";
import Link from "next/link";
import type { ComponentType } from "react";
import FormasiExplorer from "./formasi-explorer";
import { LuArrowRight, LuBriefcase, LuBuilding2, LuRocket, LuSparkles, LuUsers } from "./icons";

const num = new Intl.NumberFormat("id-ID");
const updateDate = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const STAT_STYLES = [
  "from-rose-100 to-pink-50 border-rose-200 text-rose-900",
  "from-sky-100 to-indigo-50 border-sky-200 text-sky-900",
  "from-emerald-100 to-teal-50 border-emerald-200 text-emerald-900",
];

function StatCard({
  label,
  value,
  style,
  icon: Icon,
}: {
  label: string;
  value: number;
  style: string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className={`rounded-3xl border bg-gradient-to-br p-5 shadow-sm ${style}`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold opacity-80">{label}</p>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/70">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-1 text-3xl font-extrabold tracking-tight">{num.format(value)}</p>
    </div>
  );
}

export default async function Home() {
  const [stats, options, lastUpdate] = await Promise.all([getStats(), getFilterOptions(), getLastUpdate()]);

  return (
    <div className="flex flex-1 flex-col bg-gradient-to-br from-rose-50 via-violet-50 to-sky-50">
      <header className="sticky top-0 z-20 border-b border-violet-100 bg-white/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <span className="flex items-center gap-2 text-xl font-black tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-rose-200 to-violet-200 text-violet-700">
              <LuSparkles className="h-4 w-4" />
            </span>
            <span>
              <span className="text-rose-400">FORMASI</span>
            <span className="text-violet-400">CPNS</span>
            </span>
          </span>
          {lastUpdate && (
            <span className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="animate-pulse">Last update {updateDate.format(new Date(lastUpdate))}</span>
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-violet-950">Formasi CASN 2026</h1>
          <p className="text-sm text-violet-900/60">Sumber data: SSCASN BKN</p>
        </div>

        <Link
          href="/belajar"
          className="group mb-6 flex flex-col items-start justify-between gap-4 rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-100 via-rose-100 to-violet-100 p-5 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-rose-500">
              <LuRocket className="h-6 w-6" />
            </span>
            <div>
              <p className="font-bold text-violet-950">Siap hadapi SKD CPNS 2026?</p>
              <p className="text-sm text-violet-900/70">Pelajari cheatsheet SKD sebelum mulai tryout.</p>
            </div>
          </div>
          <span className="flex items-center gap-2 rounded-full bg-rose-400 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition group-hover:bg-rose-500">
            Coba Tryout SKD Gratis!
            <LuArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </Link>

        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Kebutuhan Pegawai" value={stats.kebutuhan} style={STAT_STYLES[0]} icon={LuUsers} />
          <StatCard label="Jumlah Formasi" value={stats.formasi} style={STAT_STYLES[1]} icon={LuBriefcase} />
          <StatCard label="Instansi" value={stats.instansi} style={STAT_STYLES[2]} icon={LuBuilding2} />
        </section>

        <FormasiExplorer options={options} />
      </main>
    </div>
  );
}
