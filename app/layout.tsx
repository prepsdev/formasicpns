import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono } from "next/font/google";
import { shareMetadata, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const gaId = process.env.NEXT_PUBLIC_GA_ID;

const title = "Formasi CPNS 2026 & Tryout SKD Gratis Tanpa Daftar";
const description =
  "Cek formasi CPNS 2026 terbaru dari data resmi SSCASN BKN, cari sesuai jurusan dan instansi, lalu latihan Tryout SKD (TWK, TIU, TKP) gratis tanpa perlu daftar akun.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  keywords: [
    "formasi CPNS 2026",
    "formasi CASN 2026",
    "SSCASN BKN",
    "tryout SKD gratis",
    "tryout CPNS gratis",
    "latihan soal TWK TIU TKP",
    "cheatsheet SKD",
  ],
  ...shareMetadata(
    title,
    "Cek formasi CPNS 2026 sesuai jurusanmu dan latihan Tryout SKD gratis, tanpa daftar. Data resmi SSCASN BKN.",
    "/",
  ),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  );
}
