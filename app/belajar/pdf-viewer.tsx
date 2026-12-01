"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import {
  LuChevronLeft,
  LuChevronRight,
  LuDownload,
  LuLoaderCircle,
  LuMaximize,
  LuMinimize,
  LuZoomIn,
  LuZoomOut,
} from "react-icons/lu";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

const ZOOM_STEPS = [0.75, 1, 1.25, 1.5, 2];
const MAX_PAGE_WIDTH = 880;
const RENDER_MARGIN = "1200px 0px";

function PageSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-white text-violet-300">
      <LuLoaderCircle className="h-6 w-6 animate-spin" />
    </div>
  );
}

export default function PdfViewer({ file, title }: { file: string; title: string }) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [numPages, setNumPages] = useState(0);
  const [ratio, setRatio] = useState(842 / 595);
  const [areaWidth, setAreaWidth] = useState(0);
  const [zoomIndex, setZoomIndex] = useState(1);
  const [current, setCurrent] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [rendered, setRendered] = useState<Set<number>>(() => new Set([1, 2]));
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen] = useState(() => Boolean(document.fullscreenEnabled));
  const [error, setError] = useState<string | null>(null);

  const zoom = ZOOM_STEPS[zoomIndex];
  const pageWidth = Math.floor(Math.min(areaWidth, MAX_PAGE_WIDTH) * zoom);
  const pixelRatio = Math.min(2, window.devicePixelRatio || 1);

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const observer = new ResizeObserver(([entry]) => setAreaWidth(Math.floor(entry.contentRect.width)));
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === viewerRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!numPages) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setRendered((prev) => {
          const next = new Set(prev);
          for (const entry of entries) {
            const page = Number((entry.target as HTMLElement).dataset.page);
            if (entry.isIntersecting) next.add(page);
            else next.delete(page);
          }
          return next;
        });
      },
      { rootMargin: RENDER_MARGIN },
    );
    pageRefs.current.slice(0, numPages).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [numPages]);

  const updateCurrent = useCallback(() => {
    const middle = window.innerHeight / 2;
    for (let i = 0; i < numPages; i++) {
      const rect = pageRefs.current[i]?.getBoundingClientRect();
      if (rect && rect.top <= middle && rect.bottom >= middle) {
        setCurrent(i + 1);
        setPageInput(String(i + 1));
        return;
      }
    }
  }, [numPages]);

  useEffect(() => {
    const viewer = viewerRef.current;
    window.addEventListener("scroll", updateCurrent, { passive: true });
    viewer?.addEventListener("scroll", updateCurrent, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateCurrent);
      viewer?.removeEventListener("scroll", updateCurrent);
    };
  }, [updateCurrent]);

  const goTo = useCallback(
    (page: number) => {
      const target = Math.min(Math.max(1, page), numPages || 1);
      pageRefs.current[target - 1]?.scrollIntoView({ behavior: "smooth", block: "start" });
      setCurrent(target);
      setPageInput(String(target));
    },
    [numPages],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight") goTo(current + 1);
      if (e.key === "ArrowLeft") goTo(current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, goTo]);

  const submitPage = (e: FormEvent) => {
    e.preventDefault();
    const page = Number(pageInput);
    if (Number.isFinite(page)) goTo(page);
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else viewerRef.current?.requestFullscreen();
  };

  const toolButton =
    "flex h-9 w-9 items-center justify-center rounded-full text-violet-700 transition hover:bg-violet-100 disabled:opacity-30";

  return (
    <div
      ref={viewerRef}
      className={`rounded-3xl border border-violet-100 bg-violet-50/60 shadow-sm ${
        fullscreen ? "overflow-y-auto rounded-none bg-violet-50" : ""
      }`}
    >
      <div
        className={`sticky z-10 flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 bg-white/90 px-3 py-2 backdrop-blur ${
          fullscreen ? "top-0" : "top-[57px] rounded-t-3xl"
        }`}
      >
        <div className="flex items-center gap-1">
          <button onClick={() => goTo(current - 1)} disabled={current <= 1} aria-label="Halaman sebelumnya" className={toolButton}>
            <LuChevronLeft className="h-5 w-5" />
          </button>
          <form onSubmit={submitPage} className="flex items-center gap-1 text-sm text-violet-900/70">
            <input
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ""))}
              onBlur={submitPage}
              inputMode="numeric"
              aria-label="Nomor halaman"
              className="w-12 rounded-lg border border-violet-200 bg-white px-1 py-1 text-center font-semibold text-violet-950 outline-none focus:border-violet-400"
            />
            <span>/ {numPages || "–"}</span>
          </form>
          <button onClick={() => goTo(current + 1)} disabled={current >= numPages} aria-label="Halaman berikutnya" className={toolButton}>
            <LuChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button onClick={() => setZoomIndex((z) => z - 1)} disabled={zoomIndex === 0} aria-label="Perkecil" className={toolButton}>
            <LuZoomOut className="h-5 w-5" />
          </button>
          <button
            onClick={() => setZoomIndex(1)}
            className="min-w-14 rounded-full px-2 py-1 text-sm font-semibold text-violet-800 hover:bg-violet-100"
            title="Pas lebar layar"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            onClick={() => setZoomIndex((z) => z + 1)}
            disabled={zoomIndex === ZOOM_STEPS.length - 1}
            aria-label="Perbesar"
            className={toolButton}
          >
            <LuZoomIn className="h-5 w-5" />
          </button>
          <a href={file} download aria-label="Unduh PDF" title="Unduh PDF" className={toolButton}>
            <LuDownload className="h-5 w-5" />
          </a>
          {canFullscreen && (
            <button onClick={toggleFullscreen} aria-label={fullscreen ? "Keluar layar penuh" : "Layar penuh"} className={toolButton}>
              {fullscreen ? <LuMinimize className="h-5 w-5" /> : <LuMaximize className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>

      <div ref={areaRef} className="overflow-x-auto px-2 py-4 sm:px-4">
        {error ? (
          <p className="rounded-2xl bg-rose-100 p-4 text-center text-sm text-rose-700">
            Gagal memuat PDF: {error}.{" "}
            <a href={file} className="font-semibold underline">
              Buka file langsung
            </a>
          </p>
        ) : (
          <Document
            file={file}
            onLoadSuccess={(pdf) => {
              setNumPages(pdf.numPages);
              pdf.getPage(1).then((page) => {
                const viewport = page.getViewport({ scale: 1 });
                setRatio(viewport.height / viewport.width);
              });
            }}
            onLoadError={(e) => setError(e.message)}
            loading={
              <div className="flex items-center justify-center gap-2 py-24 text-violet-500">
                <LuLoaderCircle className="h-5 w-5 animate-spin" />
                Memuat {title}...
              </div>
            }
            className="flex flex-col items-center gap-4"
          >
            {pageWidth > 0 &&
              Array.from({ length: numPages }, (_, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    pageRefs.current[i] = el;
                  }}
                  data-page={i + 1}
                  className="shrink-0 scroll-mt-32 overflow-hidden rounded-lg bg-white shadow-md"
                  style={{ width: pageWidth, minHeight: Math.round(pageWidth * ratio) }}
                >
                  {rendered.has(i + 1) ? (
                    <Page
                      pageNumber={i + 1}
                      width={pageWidth}
                      devicePixelRatio={pixelRatio}
                      loading={<div style={{ height: Math.round(pageWidth * ratio) }}><PageSkeleton /></div>}
                    />
                  ) : (
                    <div style={{ height: Math.round(pageWidth * ratio) }}>
                      <PageSkeleton />
                    </div>
                  )}
                </div>
              ))}
          </Document>
        )}
      </div>
    </div>
  );
}
