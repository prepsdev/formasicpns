"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { buatSesi, isSesiId, jawab, selesaikan, SESI_COOKIE, type JawabResult } from "@/lib/tes";

export type MulaiState = { error?: string };

export async function mulaiTes(_prev: MulaiState, formData: FormData): Promise<MulaiState> {
  const nama = String(formData.get("nama") ?? "").trim().replace(/\s+/g, " ");
  const metode = formData.get("metode");
  if (nama.length < 2 || nama.length > 60) return { error: "Nama harus 2–60 karakter." };
  if (metode !== "simulasi" && metode !== "pembelajaran") return { error: "Pilih metode pengerjaan." };
  const id = await buatSesi(nama, metode);
  (await cookies()).set(SESI_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect("/tes");
}

async function sesiId() {
  const id = (await cookies()).get(SESI_COOKIE)?.value;
  return isSesiId(id) ? id : null;
}

export async function jawabSoal(nomor: number, pilihan: number): Promise<JawabResult> {
  const id = await sesiId();
  if (!id) return { ok: false, error: "Sesi tidak ditemukan." };
  if (!Number.isInteger(nomor) || !Number.isInteger(pilihan) || pilihan < 0 || pilihan > 4) {
    return { ok: false, error: "Jawaban tidak valid." };
  }
  return jawab(id, nomor, pilihan);
}

export async function selesaiTes() {
  const id = await sesiId();
  return id ? selesaikan(id) : null;
}

export async function sesiBaru() {
  (await cookies()).delete(SESI_COOKIE);
  redirect("/belajar#tryout");
}
