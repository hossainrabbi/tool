"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { FileAudio, FileText, Film, Lock, Maximize2 } from "lucide-react";
import { BnNumber } from "@/components/shared/BnNumber";
import { useL } from "@/components/tools/ui";
import { blobUrl } from "@/lib/blob-url";
import { canvasToBlob } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

export interface PreviewItem {
  name: string;
  blob?: Blob;
  /** Used when there is no blob */
  url?: string;
  /** Shows a download button in the viewer */
  save?: boolean;
}

export type PreviewKind = "image" | "pdf" | "video" | "audio" | "other";

export function previewKind({ name, blob, url }: PreviewItem): PreviewKind {
  const type = blob?.type ?? "";
  if (type === "application/pdf" || /\.pdf$/i.test(name)) return "pdf";
  if (type.startsWith("video/") || /\.(mp4|mov|mkv|webm|avi)$/i.test(name)) return "video";
  if (type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|opus)$/i.test(name)) return "audio";
  if (type.startsWith("image/") || url || /\.(jpe?g|png|webp|avif|gif|svg|bmp)$/i.test(name)) return "image";
  return "other";
}

type Open = (items: PreviewItem[], index?: number) => void;
const PreviewContext = createContext<Open>(() => {});
/** Opens the full-screen viewer. */
export const usePreview = () => useContext(PreviewContext);

const PreviewDialog = dynamic(() => import("./PreviewDialog"), { ssr: false });

export function PreviewProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<{ items: PreviewItem[]; index: number } | null>(null);
  // Kept while the viewer fades out
  const [open, setOpen] = useState(false);
  const [show] = useState<Open>(() => (items: PreviewItem[], index = 0) => {
    setView({ items, index });
    setOpen(true);
  });
  return (
    <PreviewContext.Provider value={show}>
      {children}
      {view && <PreviewDialog open={open} items={view.items} index={view.index} onIndex={(index) => setView({ ...view, index })} onClose={() => setOpen(false)} />}
    </PreviewContext.Provider>
  );
}

interface FirstPage {
  url: string;
  pages: number;
}
const firstPages = new WeakMap<Blob, Promise<FirstPage | "locked" | null>>();
let queue: Promise<unknown> = Promise.resolve();

/** Draws page 1 of a PDF once per file, one file at a time. */
function firstPage(blob: Blob) {
  let made = firstPages.get(blob);
  if (!made) {
    made = queue.then(async () => {
      try {
        const { openPdfForRender, renderPdfPage } = await import("@/lib/pdf");
        const doc = await openPdfForRender(await blob.arrayBuffer());
        try {
          const { canvas } = await renderPdfPage(doc, 1, 72);
          return { url: blobUrlFor(blob, await canvasToBlob(canvas, "image/png")), pages: doc.numPages };
        } finally {
          await doc.loadingTask.destroy();
        }
      } catch (err) {
        return (err as { code?: string })?.code === "encrypted" ? ("locked" as const) : null;
      }
    });
    queue = made;
    firstPages.set(blob, made);
  }
  return made;
}
/** Holds the drawn page for as long as its PDF is in memory. */
const drawn = new WeakMap<Blob, Blob>();
function blobUrlFor(owner: Blob, image: Blob) {
  drawn.set(owner, image);
  return blobUrl(image);
}

export function usePdfFirstPage(blob: Blob | null | undefined) {
  const [state, setState] = useState<{ blob: Blob; page: FirstPage | "locked" | null } | null>(null);
  useEffect(() => {
    if (!blob) return;
    let live = true;
    void firstPage(blob).then((page) => live && setState({ blob, page }));
    return () => {
      live = false;
    };
  }, [blob]);
  return state && state.blob === blob ? state.page : undefined;
}

/** A small picture of a file. With `onOpen` it becomes a button that opens the viewer. */
export function PreviewThumb({ item, onOpen, className, cover }: { item: PreviewItem; onOpen?: () => void; className?: string; cover?: boolean }) {
  const L = useL();
  const kind = previewKind(item);
  const page = usePdfFirstPage(kind === "pdf" ? item.blob : null);
  const src = item.blob ? blobUrl(item.blob) : (item.url ?? "");
  const [broken, setBroken] = useState<string | null>(null);
  const failed = broken === src;
  const ext = item.name.split(".").pop()?.slice(0, 5) ?? "";

  let body: React.ReactNode;
  if (kind === "image" && !failed) {
    // eslint-disable-next-line @next/next/no-img-element
    body = <img src={src} alt={item.name} decoding="async" onError={() => setBroken(src)} className={cn("checker size-full transition-transform duration-300 group-hover/thumb:scale-[1.03]", cover ? "object-cover" : "size-auto max-h-full max-w-full object-contain")} />;
  } else if (kind === "pdf" && page && page !== "locked") {
    body = (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={page.url} alt={item.name} className="max-h-[92%] max-w-[88%] bg-white object-contain shadow-md transition-transform duration-300 group-hover/thumb:-translate-y-0.5" />
        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-ink/85 px-1.5 py-0.5 text-[11px] font-semibold leading-tight text-white"><BnNumber value={page.pages} /> {L(page.pages === 1 ? "page" : "pages", "পৃষ্ঠা")}</span>
      </>
    );
  } else if (kind === "pdf" && page === undefined) {
    body = <span aria-label={L("Loading preview", "প্রিভিউ আসছে")} role="img" className="h-[82%] w-[58%] animate-pulse rounded-md bg-card shadow-md" />;
  } else if (kind === "video" && !failed) {
    body = <video src={`${src}#t=0.1`} preload="metadata" muted playsInline onError={() => setBroken(src)} className="size-full object-cover" />;
  } else {
    const Icon = page === "locked" ? Lock : kind === "audio" ? FileAudio : kind === "video" ? Film : FileText;
    body = <span className="flex flex-col items-center gap-1 text-muted-foreground"><Icon className="size-7" strokeWidth={1.6} /><span className="font-mono text-[11px] uppercase">{ext}</span></span>;
  }

  const box = cn("group/thumb relative grid place-items-center overflow-hidden bg-muted [&>*]:min-h-0 [&>*]:min-w-0", className);
  const canOpen = onOpen && !failed && kind !== "other" && page !== "locked" && page !== null;
  if (!canOpen) return <span className={box}>{body}</span>;
  return (
    <button type="button" onClick={onOpen} aria-label={`${L("Preview", "প্রিভিউ")}: ${item.name}`} className={cn(box, "cursor-zoom-in outline-none focus-visible:ring-4 focus-visible:ring-ring/40")}>
      {body}
      <span className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-lg bg-ink/80 text-white opacity-0 transition-opacity group-hover/thumb:opacity-100 group-focus-visible/thumb:opacity-100"><Maximize2 className="size-3.5" /></span>
    </button>
  );
}

/** A result image that opens in the viewer, together with its neighbours. */
export function PreviewImage({ items, index = 0, alt, className, cover }: { items: PreviewItem[]; index?: number; alt?: string; className?: string; cover?: boolean }) {
  const L = useL();
  const open = usePreview();
  const item = items[index];
  return (
    <button type="button" onClick={() => open(items.map((i) => ({ ...i, save: Boolean(i.blob) })), index)} aria-label={`${L("Preview", "প্রিভিউ")}: ${alt ?? item.name}`} className={cn("group/thumb grid cursor-zoom-in place-items-center overflow-hidden outline-none focus-visible:ring-4 focus-visible:ring-ring/40", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.blob ? blobUrl(item.blob) : item.url} alt={alt ?? item.name} className={cn("min-h-0 min-w-0 transition-transform duration-300 group-hover/thumb:scale-[1.03]", cover ? "size-full object-cover" : "max-h-full max-w-full object-contain")} />
    </button>
  );
}
