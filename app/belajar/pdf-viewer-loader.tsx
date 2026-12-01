"use client";

import dynamic from "next/dynamic";
import { LuLoaderCircle } from "react-icons/lu";

const PdfViewer = dynamic(() => import("./pdf-viewer"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center gap-2 rounded-3xl border border-violet-100 bg-white/70 py-24 text-violet-500">
      <LuLoaderCircle className="h-5 w-5 animate-spin" />
      Menyiapkan pembaca PDF...
    </div>
  ),
});

export default PdfViewer;
