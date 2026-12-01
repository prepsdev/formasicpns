"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Select, { type Theme } from "react-select";
import AsyncSelect from "react-select/async";
import type { IconType } from "react-icons";
import {
  LuBadgeCheck,
  LuBriefcase,
  LuBuilding2,
  LuCalendar,
  LuChevronLeft,
  LuChevronRight,
  LuClipboardList,
  LuEye,
  LuGraduationCap,
  LuLandmark,
  LuLayoutGrid,
  LuListChecks,
  LuMapPin,
  LuRotateCcw,
  LuSearch,
  LuTable,
  LuTag,
  LuUsers,
  LuWallet,
  LuX,
} from "react-icons/lu";
import {
  SEARCH_MIN_LENGTH,
  SEARCH_TYPES,
  type FilterOptions,
  type Formasi,
  type FormasiPage,
  type SearchResult,
  type SearchType,
} from "@/lib/formasi-types";

type Option = { value: string; label: string };
type SearchOption = Option & { type: SearchType };
type SearchGroup = { label: string; options: SearchOption[] };
type View = "card" | "table";

const PAGE_SIZE = 24;
const GROUP_LABELS: Record<SearchType, string> = {
  instansi: "Instansi",
  pendidikan: "Pendidikan",
  jabatan: "Jabatan",
};

const CARD_STYLE = "bg-violet-50/80 border-violet-200";

const JENIS_BADGE: Record<string, string> = {
  UMUM: "bg-sky-100 text-sky-700",
  "PENYANDANG DISABILITAS": "bg-emerald-100 text-emerald-700",
  "LULUSAN TERBAIK": "bg-amber-100 text-amber-700",
  "PUTRA/PUTRI PAPUA": "bg-rose-100 text-rose-700",
};

const selectTheme = (theme: Theme): Theme => ({
  ...theme,
  borderRadius: 12,
  colors: {
    ...theme.colors,
    primary: "#a78bfa",
    primary75: "#c4b5fd",
    primary50: "#ddd6fe",
    primary25: "#f5f3ff",
    neutral20: "#e9d5ff",
    neutral30: "#d8b4fe",
  },
});

const num = new Intl.NumberFormat("id-ID");
const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const toOptions = (values: string[]): Option[] => values.map((v) => ({ value: v, label: v }));
const gaji = (f: Formasi) => `${rupiah.format(f.gaji_min)} – ${rupiah.format(f.gaji_max)}`;

async function loadSearchOptions(input: string): Promise<SearchGroup[]> {
  const q = input.trim();
  if (q.length < SEARCH_MIN_LENGTH) return [];
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
  const data: SearchResult = await res.json();
  return SEARCH_TYPES.map((type) => ({
    label: GROUP_LABELS[type],
    options: data[type].map((v) => ({ value: v, label: v, type })),
  })).filter((g) => g.options.length > 0);
}

function FilterSelect({
  id,
  label,
  icon: Icon,
  options,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  icon: IconType;
  options: Option[];
  value: Option | null;
  onChange: (value: Option | null) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-violet-900/80">
        <Icon className="h-4 w-4 text-violet-400" />
        {label}
      </label>
      <Select<Option>
        instanceId={id}
        isClearable
        options={options}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        theme={selectTheme}
      />
    </div>
  );
}

export default function FormasiExplorer({ options }: { options: FilterOptions }) {
  const [search, setSearch] = useState<SearchOption | null>(null);
  const [pendidikan, setPendidikan] = useState<Option | null>(null);
  const [instansi, setInstansi] = useState<Option | null>(null);
  const [jabatan, setJabatan] = useState<Option | null>(null);
  const [jenis, setJenis] = useState<Option | null>(null);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<View>("card");
  const [result, setResult] = useState<{ query: string; data: FormasiPage } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pendidikanOptions = useMemo(() => toOptions(options.pendidikan), [options.pendidikan]);
  const instansiOptions = useMemo(() => toOptions(options.instansi), [options.instansi]);
  const jabatanOptions = useMemo(() => toOptions(options.jabatan), [options.jabatan]);
  const jenisOptions = useMemo(() => toOptions(options.jenis), [options.jenis]);

  const query = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
    if (search) {
      params.set("searchType", search.type);
      params.set("searchValue", search.value);
    }
    if (pendidikan) params.set("pendidikan", pendidikan.value);
    if (instansi) params.set("instansi", instansi.value);
    if (jabatan) params.set("jabatan", jabatan.value);
    if (jenis) params.set("jenis", jenis.value);
    return params.toString();
  }, [search, pendidikan, instansi, jabatan, jenis, page]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/formasi?${query}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<FormasiPage>;
      })
      .then((data) => {
        setResult({ query, data });
        setError(null);
      })
      .catch((e: Error) => {
        if (e.name !== "AbortError") setError(e.message);
      });
    return () => controller.abort();
  }, [query]);

  const loading = result?.query !== query && !error;
  const data = result?.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const hasFilter = Boolean(search || pendidikan || instansi || jabatan || jenis);

  const withPageReset =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setPage(1);
    };

  const resetFilters = () => {
    setSearch(null);
    setPendidikan(null);
    setInstansi(null);
    setJabatan(null);
    setJenis(null);
    setPage(1);
  };

  return (
    <section className="mt-8">
      <div className="rounded-3xl border border-violet-100 bg-white/80 p-5 shadow-sm backdrop-blur">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="md:col-span-2 lg:col-span-4">
            <label className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-violet-900/80">
              <LuSearch className="h-4 w-4 text-violet-400" />
              Cari
            </label>
            <AsyncSelect<SearchOption, false, SearchGroup>
              instanceId="search"
              cacheOptions
              isClearable
              loadOptions={loadSearchOptions}
              value={search}
              onChange={withPageReset(setSearch)}
              theme={selectTheme}
              placeholder="Cari instansi, pendidikan, atau jabatan..."
              noOptionsMessage={({ inputValue }) =>
                inputValue.trim().length < SEARCH_MIN_LENGTH
                  ? `Ketik minimal ${SEARCH_MIN_LENGTH} karakter`
                  : "Tidak ditemukan"
              }
              loadingMessage={() => "Mencari..."}
              formatOptionLabel={(o, { context }) =>
                context === "value" ? `${GROUP_LABELS[o.type]}: ${o.label}` : o.label
              }
              formatGroupLabel={(g) => (
                <div className="flex items-center justify-between text-violet-500">
                  <span>{g.label}</span>
                  <span className="rounded-full bg-violet-100 px-2 text-xs">{g.options.length}</span>
                </div>
              )}
            />
          </div>
          <FilterSelect id="pendidikan" label="Pendidikan" icon={LuGraduationCap} options={pendidikanOptions} value={pendidikan} onChange={withPageReset(setPendidikan)} placeholder="Semua pendidikan" />
          <FilterSelect id="instansi" label="Instansi" icon={LuBuilding2} options={instansiOptions} value={instansi} onChange={withPageReset(setInstansi)} placeholder="Semua instansi" />
          <FilterSelect id="jabatan" label="Jabatan" icon={LuBriefcase} options={jabatanOptions} value={jabatan} onChange={withPageReset(setJabatan)} placeholder="Semua jabatan" />
          <FilterSelect id="jenis" label="Jenis" icon={LuTag} options={jenisOptions} value={jenis} onChange={withPageReset(setJenis)} placeholder="Semua jenis" />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-violet-900/70">
          {data ? (
            <>
              <span className="flex items-center gap-1.5">
                <LuBriefcase className="h-4 w-4 text-violet-400" />
                <span className="font-bold text-violet-950">{num.format(data.total)}</span> formasi
              </span>
              <span className="flex items-center gap-1.5">
                <LuUsers className="h-4 w-4 text-violet-400" />
                <span className="font-bold text-violet-950">{num.format(data.kebutuhan)}</span> kebutuhan
              </span>
            </>
          ) : (
            "Memuat..."
          )}
          {hasFilter && (
            <button onClick={resetFilters} className="flex items-center gap-1 font-medium text-rose-500 hover:underline">
              <LuRotateCcw className="h-3.5 w-3.5" />
              Reset filter
            </button>
          )}
        </div>
        <div className="inline-flex rounded-full border border-violet-200 bg-white/80 p-1 text-sm font-semibold">
          {(["card", "table"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1 transition ${
                view === v ? "bg-violet-200 text-violet-900" : "text-violet-700/70 hover:bg-violet-50"
              }`}
            >
              {v === "card" ? <LuLayoutGrid className="h-4 w-4" /> : <LuTable className="h-4 w-4" />}
              {v === "card" ? "Card" : "Table"}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-4 rounded-2xl bg-rose-100 p-3 text-sm text-rose-700">Gagal memuat data: {error}</p>}

      <div className={`mt-4 transition-opacity ${loading ? "opacity-50" : ""}`}>
        {data && data.rows.length === 0 && (
          <p className="rounded-3xl border border-dashed border-violet-200 bg-white/60 p-10 text-center text-violet-900/60">
            Tidak ada formasi yang cocok.
          </p>
        )}
        {data && data.rows.length > 0 && (view === "card" ? <CardView rows={data.rows} /> : <TableView rows={data.rows} />)}
      </div>

      {data && data.total > 0 && (
        <nav className="mt-6 flex items-center justify-center gap-3 text-sm">
          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={page <= 1}
            className="flex items-center gap-1 rounded-full border border-violet-200 bg-white/80 px-4 py-1.5 font-medium text-violet-800 hover:bg-violet-50 disabled:opacity-40"
          >
            <LuChevronLeft className="h-4 w-4" />
            Sebelumnya
          </button>
          <span className="text-violet-900/70">
            Halaman {num.format(page)} dari {num.format(totalPages)}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages}
            className="flex items-center gap-1 rounded-full border border-violet-200 bg-white/80 px-4 py-1.5 font-medium text-violet-800 hover:bg-violet-50 disabled:opacity-40"
          >
            Berikutnya
            <LuChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}
    </section>
  );
}

function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${className}`}>{children}</span>;
}

function FormasiBadges({ f }: { f: Formasi }) {
  return (
    <>
      <Badge className={JENIS_BADGE[f.jenis] ?? "bg-violet-100 text-violet-700"}>
        <LuTag className="h-3 w-3" />
        {f.jenis}
      </Badge>
      {f.str && (
        <Badge className="bg-orange-100 text-orange-700">
          <LuBadgeCheck className="h-3 w-3" />
          Wajib STR
        </Badge>
      )}
    </>
  );
}

function SyaratList({ syarat }: { syarat: string[] }) {
  if (syarat.length === 0) return <p className="text-zinc-500">-</p>;
  return (
    <ol className="list-decimal space-y-1.5 pl-5 text-zinc-700">
      {syarat.map((s, i) => (
        <li key={i} className="leading-relaxed">
          {s}
        </li>
      ))}
    </ol>
  );
}

function DetailSection({ title, icon: Icon, children }: { title: string; icon: IconType; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-violet-500">
        <Icon className="h-3.5 w-3.5" />
        {title}
      </h4>
      {children}
    </section>
  );
}

function DetailModal({ formasi, onClose }: { formasi: Formasi | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (formasi && !dialog.open) dialog.showModal();
    if (!formasi && dialog.open) dialog.close();
  }, [formasi]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-3xl rounded-3xl border border-violet-200 bg-white p-0 shadow-xl backdrop:bg-violet-950/30 backdrop:backdrop-blur-sm"
    >
      {formasi && (
        <div className="max-h-[85vh] overflow-y-auto">
          <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-violet-100 bg-gradient-to-r from-rose-50 via-violet-50 to-sky-50 p-5">
            <div>
              <div className="flex flex-wrap gap-1.5">
                <FormasiBadges f={formasi} />
              </div>
              <h3 className="mt-2 text-lg font-bold text-zinc-800">{formasi.jabatan}</h3>
              <p className="flex items-center gap-1.5 text-sm font-medium text-zinc-600">
                <LuLandmark className="h-4 w-4 shrink-0 text-violet-400" />
                {formasi.instansi}
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Tutup"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-violet-700 shadow-sm hover:bg-violet-100"
            >
              <LuX className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 p-5 text-sm">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="rounded-2xl bg-violet-50 p-3">
                <p className="flex items-center gap-1 text-xs text-zinc-500">
                  <LuUsers className="h-3.5 w-3.5 text-violet-400" />
                  Kebutuhan
                </p>
                <p className="font-bold text-zinc-800">{num.format(formasi.jumlah)} orang</p>
              </div>
              <div className="rounded-2xl bg-violet-50 p-3">
                <p className="flex items-center gap-1 text-xs text-zinc-500">
                  <LuCalendar className="h-3.5 w-3.5 text-violet-400" />
                  Usia
                </p>
                <p className="font-bold text-zinc-800">
                  {formasi.usia_min}–{formasi.usia_max} tahun
                </p>
              </div>
              <div className="col-span-2 rounded-2xl bg-violet-50 p-3 sm:col-span-1">
                <p className="flex items-center gap-1 text-xs text-zinc-500">
                  <LuWallet className="h-3.5 w-3.5 text-violet-400" />
                  Perkiraan gaji
                </p>
                <p className="font-bold text-zinc-800">{gaji(formasi)}</p>
              </div>
            </div>

            <DetailSection title="Lokasi" icon={LuMapPin}>
              <p className="text-zinc-700">{formasi.lokasi}</p>
            </DetailSection>

            <DetailSection title={`Pendidikan (${formasi.grup})`} icon={LuGraduationCap}>
              <div className="flex flex-wrap gap-1.5">
                {formasi.pendidikan.split("|").map((p) => (
                  <span key={p} className="rounded-full bg-sky-50 px-2.5 py-1 text-xs text-sky-800">
                    {p.trim()}
                  </span>
                ))}
              </div>
            </DetailSection>

            <DetailSection title="Uraian tugas" icon={LuClipboardList}>
              <p className="leading-relaxed text-zinc-700">{formasi.jobdesc || "-"}</p>
            </DetailSection>

            <DetailSection title="Syarat" icon={LuListChecks}>
              <SyaratList syarat={formasi.syarat} />
            </DetailSection>
          </div>
        </div>
      )}
    </dialog>
  );
}

function CardView({ rows }: { rows: Formasi[] }) {
  const [selected, setSelected] = useState<Formasi | null>(null);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((f) => (
          <article key={f.id} className={`flex flex-col rounded-3xl border p-5 shadow-sm ${CARD_STYLE}`}>
            <div className="flex flex-wrap gap-1.5">
              <FormasiBadges f={f} />
            </div>
            <h3 className="mt-3 font-bold leading-snug text-zinc-800">{f.jabatan}</h3>
            <p className="mt-1 flex items-start gap-1.5 text-sm font-medium text-zinc-600">
              <LuLandmark className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
              {f.instansi}
            </p>
            <p className="mt-1 flex items-start gap-1.5 text-xs text-zinc-500" title={f.lokasi}>
              <LuMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
              <span className="line-clamp-2">{f.lokasi}</span>
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-2xl bg-white/80 p-2.5">
                <dt className="flex items-center gap-1 text-xs text-zinc-500">
                  <LuUsers className="h-3.5 w-3.5 text-violet-400" />
                  Kebutuhan
                </dt>
                <dd className="font-bold text-zinc-800">{num.format(f.jumlah)} orang</dd>
              </div>
              <div className="rounded-2xl bg-white/80 p-2.5">
                <dt className="flex items-center gap-1 text-xs text-zinc-500">
                  <LuCalendar className="h-3.5 w-3.5 text-violet-400" />
                  Usia
                </dt>
                <dd className="font-bold text-zinc-800">
                  {f.usia_min}–{f.usia_max} th
                </dd>
              </div>
              <div className="col-span-2 rounded-2xl bg-white/80 p-2.5">
                <dt className="flex items-center gap-1 text-xs text-zinc-500">
                  <LuWallet className="h-3.5 w-3.5 text-violet-400" />
                  Perkiraan gaji
                </dt>
                <dd className="font-bold text-zinc-800">{gaji(f)}</dd>
              </div>
            </dl>

            <div className="mt-3 flex-1">
              <p className="flex items-center gap-1 text-xs font-semibold text-zinc-500">
                <LuGraduationCap className="h-3.5 w-3.5 text-violet-400" />
                Pendidikan ({f.grup})
              </p>
              <p className="line-clamp-3 text-xs text-zinc-700" title={f.pendidikan}>
                {f.pendidikan}
              </p>
            </div>

            <button
              onClick={() => setSelected(f)}
              className="mt-4 flex items-center justify-center gap-1.5 rounded-full bg-violet-200 px-4 py-2 text-sm font-semibold text-violet-900 transition hover:bg-violet-300"
            >
              <LuEye className="h-4 w-4" />
              Lihat detail lengkap
            </button>
          </article>
        ))}
      </div>
      <DetailModal formasi={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function TableView({ rows }: { rows: Formasi[] }) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const toggle = (id: number) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="overflow-x-auto rounded-3xl border border-violet-100 bg-white/80 shadow-sm">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-gradient-to-r from-rose-100 via-violet-100 to-sky-100 text-xs uppercase text-violet-900/70">
          <tr>
            <th className="w-10 px-3 py-3" />
            <th className="px-4 py-3">Jabatan</th>
            <th className="px-4 py-3">Instansi</th>
            <th className="px-4 py-3">Pendidikan</th>
            <th className="px-4 py-3">Jenis</th>
            <th className="px-4 py-3 text-right">Kebutuhan</th>
            <th className="px-4 py-3">Usia</th>
            <th className="px-4 py-3">Perkiraan gaji</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-violet-50">
          {rows.map((f) => {
            const open = expanded.has(f.id);
            return (
              <Fragment key={f.id}>
                <tr
                  onClick={() => toggle(f.id)}
                  className={`cursor-pointer align-top transition hover:bg-violet-50/60 ${open ? "bg-violet-50/60" : ""}`}
                >
                  <td className="px-3 py-3">
                    <button
                      aria-expanded={open}
                      aria-label={open ? "Tutup detail" : "Lihat detail"}
                      className={`flex h-6 w-6 items-center justify-center rounded-full bg-violet-100 text-violet-700 transition-transform ${open ? "rotate-90" : ""}`}
                    >
                      <LuChevronRight className="h-4 w-4" />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-zinc-800">{f.jabatan}</div>
                  </td>
                  <td className="max-w-xs px-4 py-3 text-zinc-700">{f.instansi}</td>
                  <td className="max-w-xs px-4 py-3 text-zinc-700">{f.grup}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge className={JENIS_BADGE[f.jenis] ?? "bg-violet-100 text-violet-700"}>{f.jenis}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-zinc-800">{num.format(f.jumlah)}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {f.usia_min}–{f.usia_max}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{gaji(f)}</td>
                </tr>
                {open && (
                  <tr className="bg-violet-50/40">
                    <td />
                    <td colSpan={7} className="px-4 pb-4 pt-1">
                      <div className={`grid gap-4 rounded-2xl border p-4 text-xs md:grid-cols-2 ${CARD_STYLE}`}>
                        <DetailSection title="Lokasi" icon={LuMapPin}>
                          <p className="text-zinc-700">{f.lokasi}</p>
                        </DetailSection>
                        <DetailSection title="Pendidikan" icon={LuGraduationCap}>
                          <p className="text-zinc-700">{f.pendidikan}</p>
                        </DetailSection>
                        <div className="md:col-span-2">
                          <DetailSection title="Uraian tugas" icon={LuClipboardList}>
                            <p className="leading-relaxed text-zinc-700">{f.jobdesc || "-"}</p>
                          </DetailSection>
                        </div>
                        <div className="md:col-span-2">
                          <DetailSection title="Syarat" icon={LuListChecks}>
                            <SyaratList syarat={f.syarat} />
                          </DetailSection>
                        </div>
                        <div className="flex flex-wrap gap-1.5 md:col-span-2">
                          <FormasiBadges f={f} />
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
