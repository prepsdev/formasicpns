"use client";

import { useActionState, useEffect } from "react";
import { LuGraduationCap, LuLoaderCircle, LuPlay, LuTimer, LuUser } from "react-icons/lu";
import { alertError } from "@/lib/alert";
import { DURASI_MENIT, KOMPOSISI, PASSING_GRADE } from "@/lib/tes-types";
import { mulaiTes, type MulaiState } from "../tes/actions";

const METODE = [
  {
    value: "simulasi",
    title: "Metode Simulasi",
    icon: LuTimer,
    desc: `Seperti CAT asli: batas waktu ${DURASI_MENIT} menit, nilai dan pembahasan muncul setelah selesai.`,
  },
  {
    value: "pembelajaran",
    title: "Metode Pembelajaran",
    icon: LuGraduationCap,
    desc: "Tanpa batas waktu. Kunci dan pembahasan langsung muncul setiap selesai menjawab satu soal.",
  },
];

export default function StartForm() {
  const [state, action, pending] = useActionState<MulaiState, FormData>(mulaiTes, {});
  useEffect(() => {
    if (state.error) alertError(state.error);
  }, [state]);
  return (
    <section id="tryout" className="scroll-mt-20 rounded-3xl border border-rose-100 bg-white/80 p-5 shadow-sm sm:p-7">
      <h2 className="text-xl font-bold text-violet-950">Coba Tryout SKD Gratis</h2>
      <p className="mt-1 text-sm text-violet-900/60">
        Setiap sesi berisi {KOMPOSISI.map((k) => `${k.jumlah} soal ${k.kategori}`).join(", ")} yang diacak dari bank soal.
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {KOMPOSISI.map((k) => (
          <span key={k.kategori} className="rounded-full bg-violet-50 px-3 py-1 font-semibold text-violet-700">
            Passing grade {k.kategori}: {PASSING_GRADE[k.kategori]}
          </span>
        ))}
      </div>

      <form action={action} className="mt-5 space-y-5">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-violet-900">
            <LuUser className="h-4 w-4" />
            Nama
          </span>
          <input
            name="nama"
            required
            minLength={2}
            maxLength={60}
            placeholder="Tulis nama kamu"
            className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />
        </label>

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-violet-900">Pilih metode</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {METODE.map((m, i) => (
              <label
                key={m.value}
                className="flex cursor-pointer gap-3 rounded-2xl border border-violet-100 bg-violet-50/40 p-4 transition has-[:checked]:border-violet-400 has-[:checked]:bg-violet-100/70"
              >
                <input type="radio" name="metode" value={m.value} defaultChecked={i === 0} className="mt-1 accent-violet-500" />
                <span>
                  <span className="flex items-center gap-1.5 font-bold text-violet-950">
                    <m.icon className="h-4 w-4 text-violet-500" />
                    {m.title}
                  </span>
                  <span className="mt-1 block text-xs text-violet-900/70">{m.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 rounded-full bg-rose-400 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-rose-500 disabled:opacity-60"
        >
          {pending ? <LuLoaderCircle className="h-4 w-4 animate-spin" /> : <LuPlay className="h-4 w-4" />}
          Mulai tryout
        </button>
      </form>
    </section>
  );
}
