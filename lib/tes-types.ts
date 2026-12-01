export type Metode = "simulasi" | "pembelajaran";
export type Kategori = "TWK" | "TIU" | "TKP";

export type Review = { skor: number[]; pembahasan: string };

export type SoalTes = {
  nomor: number;
  kategori: Kategori;
  subMateri: string;
  pertanyaan: string;
  opsi: string[];
  jawaban: number | null;
  review: Review | null;
};

export type HasilTes = {
  nama: string;
  skor: Record<Kategori, number>;
  total: number;
  lulus: boolean;
};

export type SesiTes = {
  nama: string;
  metode: Metode;
  sisaDetik: number;
  selesai: boolean;
  soal: SoalTes[];
  hasil: HasilTes | null;
};

export const KOMPOSISI: { kategori: Kategori; jumlah: number; maks: number }[] = [
  { kategori: "TWK", jumlah: 30, maks: 150 },
  { kategori: "TIU", jumlah: 35, maks: 175 },
  { kategori: "TKP", jumlah: 45, maks: 225 },
];
export const PASSING_GRADE: Record<Kategori, number> = { TWK: 65, TIU: 80, TKP: 166 };
export const DURASI_MENIT = 100;
