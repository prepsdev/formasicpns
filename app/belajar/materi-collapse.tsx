"use client";

import { useState, type ReactNode } from "react";
import { LuBookOpen, LuChevronDown, LuChevronUp, LuPlay } from "react-icons/lu";

export default function MateriCollapse({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="rounded-3xl border border-violet-100 bg-white/60 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <LuBookOpen className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-bold text-violet-950">Cheatsheet SKD</h2>
            <p className="text-xs text-violet-900/60">Ringkasan materi TWK, TIU dan TKP</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="#tryout"
            onClick={() => setOpen(false)}
            className="flex items-center gap-1.5 rounded-full bg-rose-400 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
          >
            <LuPlay className="h-3.5 w-3.5" />
            Lewati, langsung tryout
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="flex items-center gap-1.5 rounded-full border border-violet-200 bg-white px-4 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-50"
          >
            {open ? <LuChevronUp className="h-3.5 w-3.5" /> : <LuChevronDown className="h-3.5 w-3.5" />}
            {open ? "Sembunyikan materi" : "Tampilkan materi"}
          </button>
        </div>
      </div>
      {open && <div className="border-t border-violet-100 p-2 sm:p-4">{children}</div>}
    </section>
  );
}
