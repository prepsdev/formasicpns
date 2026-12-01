import type { Metadata } from "next";

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000");

export const SITE_NAME = "Formasi CPNS 2026";

const ogImage = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Formasi CPNS 2026 dan Tryout SKD gratis tanpa daftar",
};

export function shareMetadata(title: string, description: string, url: string): Metadata {
  return {
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: SITE_NAME,
      url,
      title,
      description,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}
