"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Loader2, X, ZoomIn, ZoomOut } from "lucide-react";
import { BnNumber } from "@/components/shared/BnNumber";
import { useL } from "@/components/tools/ui";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { blobUrl } from "@/lib/blob-url";
import { saveAs } from "@/lib/download";
import { canvasToBlob, formatBytes } from "@/lib/image-utils";
import { openPdfForRender, pdfErrorText, renderPdfPage } from "@/lib/pdf";
import { cn } from "@/lib/utils";
import { previewKind, type PreviewItem } from "./Preview";

type PdfDoc = Awaited<ReturnType<typeof openPdfForRender>>;
const ZOOMS = [1, 1.5, 2, 3];

/** Draws itself when it comes near the visible part of the list. */
function PdfPage({ doc, number, ratio, zoom, root }: { doc: PdfDoc; number: number; ratio: number; zoom: number; root: React.RefObject<HTMLDivElement | null> }) {
  const L = useL();
  const box = useRef<HTMLDivElement | null>(null);
  const [page, setPage] = useState<{ blob: Blob; ratio: number } | null>(null);
  useEffect(() => {
    let live = true;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        renderPdfPage(doc, number, 144)
          .then(async ({ canvas, width, height }) => {
            const blob = await canvasToBlob(canvas, "image/jpeg", 0.9);
            canvas.width = canvas.height = 0;
            if (live) setPage({ blob, ratio: width / height });
          })
          .catch(() => undefined);
      },
      { root: root.current, rootMargin: "600px 0px" }
    );
    if (box.current) watch.observe(box.current);
    return () => {
      live = false;
      watch.disconnect();
    };
  }, [doc, number, root]);
  return (
    <div ref={box} data-pdf-page={number} style={{ aspectRatio: page?.ratio ?? ratio, width: `${zoom * 100}%` }} className="relative mx-auto max-w-none shrink-0 overflow-hidden rounded-md bg-white shadow-xl">
      {page ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={blobUrl(page.blob)} alt={`${L("Page", "পৃষ্ঠা")} ${number}`} className="size-full" />
      ) : (
        <Loader2 className="absolute left-1/2 top-24 size-6 -translate-x-1/2 animate-spin text-[#565c70]" />
      )}
    </div>
  );
}

function PdfView({ blob, zoom }: { blob: Blob; zoom: number }) {
  const L = useL();
  const root = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<{ doc: PdfDoc; ratio: number } | { error: unknown } | null>(null);
  useEffect(() => {
    let live = true;
    const opening = blob.arrayBuffer().then(openPdfForRender);
    opening
      .then(async (doc) => {
        const { width, height } = (await doc.getPage(1)).getViewport({ scale: 1 });
        if (live) setState({ doc, ratio: width / height });
      })
      .catch((error: unknown) => live && setState({ error }));
    return () => {
      live = false;
      void opening.then((doc) => doc.loadingTask.destroy()).catch(() => undefined);
    };
  }, [blob]);
  return (
    <div ref={root} tabIndex={0} className="absolute inset-0 overflow-auto overscroll-contain px-3 pb-10 outline-none sm:px-8">
      {!state ? (
        <Loader2 className="mx-auto mt-32 size-8 animate-spin" />
      ) : "error" in state ? (
        <p className="mt-32 text-center">{pdfErrorText(state.error, L)}</p>
      ) : (
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {Array.from({ length: state.doc.numPages }, (_, i) => <PdfPage key={i} doc={state.doc} number={i + 1} ratio={state.ratio} zoom={zoom} root={root} />)}
        </div>
      )}
    </div>
  );
}

const tool = "grid size-10 cursor-pointer place-items-center rounded-xl text-white outline-none transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-spark disabled:pointer-events-none disabled:opacity-35";

export default function PreviewDialog({ open, items, index, onIndex, onClose }: { open: boolean; items: PreviewItem[]; index: number; onIndex: (index: number) => void; onClose: () => void }) {
  const L = useL();
  const item = items[index];
  const kind = previewKind(item);
  const src = item.blob ? blobUrl(item.blob) : item.url;
  const [zoomed, setZoomed] = useState({ index, zoom: 1 });
  const zoom = zoomed.index === index && open ? zoomed.zoom : 1;
  const step = (by: number) => setZoomed({ index, zoom: ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, ZOOMS.indexOf(zoom) + by))] });
  const go = (by: number) => items.length > 1 && onIndex((index + by + items.length) % items.length);
  const zoomable = kind === "image" || kind === "pdf";
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        showCloseButton={false}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLMediaElement) return;
          if (e.key === "ArrowLeft") go(-1);
          else if (e.key === "ArrowRight") go(1);
          else if (zoomable && (e.key === "+" || e.key === "=")) step(1);
          else if (zoomable && e.key === "-") step(-1);
        }}
        className="flex h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden border-white/10 bg-ink p-0 text-white sm:h-[calc(100dvh-3rem)] sm:max-w-[min(76rem,calc(100%-3rem))]"
      >
        <div className="flex items-center gap-1 py-2.5 pl-5 pr-2.5">
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate leading-snug">{item.name}</DialogTitle>
            <DialogDescription className="text-xs text-white/65">
              {items.length > 1 && <><BnNumber value={`${index + 1}/${items.length}`} />{item.blob && ", "}</>}
              {item.blob ? <BnNumber value={formatBytes(item.blob.size)} /> : items.length > 1 ? null : L("Preview", "প্রিভিউ")}
            </DialogDescription>
          </div>
          {zoomable && (
            <>
              <button type="button" className={tool} disabled={zoom === 1} onClick={() => step(-1)} aria-label={L("Zoom out", "ছোট করুন")}><ZoomOut className="size-5" /></button>
              <button type="button" className={tool} disabled={zoom === ZOOMS[ZOOMS.length - 1]} onClick={() => step(1)} aria-label={L("Zoom in", "বড় করুন")}><ZoomIn className="size-5" /></button>
            </>
          )}
          {item.save && item.blob && <button type="button" className={tool} onClick={() => saveAs(item.blob!, item.name)} aria-label={L("Download", "ডাউনলোড")}><Download className="size-5" /></button>}
          <DialogClose className={tool} aria-label={L("Close", "বন্ধ করুন")}><X className="size-5" /></DialogClose>
        </div>
        <div className="relative min-h-0 flex-1">
          {kind === "pdf" && item.blob ? (
            <PdfView key={index} blob={item.blob} zoom={zoom} />
          ) : kind === "video" ? (
            <div className="absolute inset-0 grid place-items-center p-4"><video key={src} src={src} controls playsInline className="max-h-full min-h-0 max-w-full rounded-lg" /></div>
          ) : kind === "audio" ? (
            <div className="absolute inset-0 grid place-items-center p-6"><audio key={src} src={src} controls className="w-full max-w-lg" /></div>
          ) : (
            <div className={cn("absolute inset-0 flex overflow-auto overscroll-contain p-3 sm:p-6", items.length > 1 && "sm:px-20")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={src}
                src={src}
                alt={item.name}
                onClick={() => setZoomed({ index, zoom: zoom === 1 ? 2 : 1 })}
                style={zoom > 1 ? { width: `${zoom * 100}%` } : undefined}
                className={cn("checker m-auto animate-in fade-in duration-300", zoom > 1 ? "max-w-none cursor-zoom-out" : "max-h-full max-w-full cursor-zoom-in object-contain")}
              />
            </div>
          )}
          {items.length > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label={L("Previous", "আগেরটি")} className={cn(tool, "absolute left-3 top-1/2 size-12 -translate-y-1/2 rounded-full bg-black/60 hover:bg-black/80")}><ChevronLeft className="size-6" /></button>
              <button type="button" onClick={() => go(1)} aria-label={L("Next", "পরেরটি")} className={cn(tool, "absolute right-3 top-1/2 size-12 -translate-y-1/2 rounded-full bg-black/60 hover:bg-black/80")}><ChevronRight className="size-6" /></button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
