"use client";

import React, { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { useConfirm } from "@/components/shared/Confirm";
import { NumberInput } from "@/components/tools/digit-input";
import {
  ArrowDown, ArrowUp, Download, FileOutput, Highlighter, ImagePlus, Loader2, MousePointer2, PenTool, Redo2,
  RotateCw, Signature, Trash2, Type, Undo2, ZoomIn, ZoomOut,
} from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Dropzone } from "@/components/tools/Dropzone";
import { Check, ColorPicker, Field } from "@/components/tools/form";
import { ErrorNote, TextArea, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { BnNumber, toBengaliDigits } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { saveAs } from "@/lib/download";
import { canvasToBlob, loadImageElement, stripExtension } from "@/lib/image-utils";
import { openPdfForRender, pdfBlob, pdfErrorText } from "@/lib/pdf";
import { useIncomingFiles } from "@/lib/tool-handoff";
import { cn } from "@/lib/utils";
import { exportEditedPdf } from "./exportPdf";
import { PageStage } from "./PageStage";
import { SignaturePadModal } from "./SignaturePadModal";
import { viewSize, type EditorTool, type PdfAnnotation, type PdfPageItem } from "./types";

interface Doc {
  pages: PdfPageItem[];
  annotations: PdfAnnotation[];
}
interface History {
  past: Doc[];
  now: Doc;
  future: Doc[];
  /** Edits with the same key, such as typing in one box, undo as one step */
  key?: string;
}
type Action = { type: "reset"; doc: Doc } | { type: "edit"; edit: (d: Doc) => Doc; key?: string } | { type: "undo" } | { type: "redo" };

const EMPTY: Doc = { pages: [], annotations: [] };

/** Pages and annotations share one history, so deleting or rotating a page can be undone too. */
function reducer(h: History, action: Action): History {
  switch (action.type) {
    case "reset":
      return { past: [], now: action.doc, future: [] };
    case "edit": {
      const next = action.edit(h.now);
      if (next === h.now) return h;
      const past = action.key && action.key === h.key ? h.past : [...h.past.slice(-49), h.now];
      return { past, now: next, future: [], key: action.key };
    }
    case "undo":
      return h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future] } : h;
    case "redo":
      return h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h;
  }
}

const TOOLS: Array<{ id: EditorTool; icon: typeof Type; en: string; bn: string }> = [
  { id: "select", icon: MousePointer2, en: "Move", bn: "সরান" },
  { id: "text", icon: Type, en: "Text", bn: "লেখা" },
  { id: "highlight", icon: Highlighter, en: "Highlight", bn: "হাইলাইট" },
  { id: "draw", icon: PenTool, en: "Draw", bn: "আঁকুন" },
];

let counter = 0;
const newId = () => `a${++counter}`;

export function PdfEditorTool() {
  const L = useL();
  const confirm = useConfirm();
  const [files, setFiles] = useState<File[]>([]);
  const [source, setSource] = useState<{ bytes: ArrayBuffer; doc: PDFDocumentProxy } | null>(null);
  const [thumbs, setThumbs] = useState<Record<number, Blob>>({});
  const [history, dispatch] = useReducer(reducer, { past: [], now: EMPTY, future: [] });
  const { pages, annotations } = history.now;
  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [tool, setTool] = useState<EditorTool>("select");
  const [highlightColor, setHighlightColor] = useState("#facc15");
  const [inkColor, setInkColor] = useState("#111827");
  const [fontSize, setFontSize] = useState(14);
  const [textDraft, setTextDraft] = useState("");
  const [zoom, setZoom] = useState(1);
  const [signatureOpen, setSignatureOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadId = useRef(0);
  const stampInput = useRef<HTMLInputElement | null>(null);

  const active = pages.find((p) => p.uid === activeUid) ?? pages[0] ?? null;
  const selected = annotations.find((a) => a.id === selectedId) ?? null;
  const edit = useCallback((fn: (d: Doc) => Doc, key?: string) => dispatch({ type: "edit", edit: fn, key }), []);
  const removeAnnotation = useCallback(
    (id: string) =>
      confirm(L("Delete this item from the page?", "পৃষ্ঠা থেকে এটি মুছবেন?"), () => edit((d) => ({ ...d, annotations: d.annotations.filter((a) => a.id !== id) })), L("Undo brings it back.", "আগের অবস্থা বাটনে ফেরত আনা যাবে।")),
    [edit, confirm, L]
  );
  const changeAnnotation = (next: PdfAnnotation, key?: string) =>
    edit((d) => ({ ...d, annotations: d.annotations.map((a) => (a.id === next.id ? next : a)) }), key);

  useEffect(() => {
    if (!source) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.("input, textarea, select, [role=dialog], [role=alertdialog]")) return;
      const key = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && (key === "z" || key === "y")) {
        e.preventDefault();
        dispatch({ type: key === "y" || e.shiftKey ? "redo" : "undo" });
      } else if ((key === "delete" || key === "backspace") && selectedId) {
        e.preventDefault();
        removeAnnotation(selectedId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [source, selectedId, removeAnnotation]);

  const load = async (next: File[]) => {
    const run = ++loadId.current;
    setFiles(next);
    setError(null);
    setThumbs({});
    setSelectedId(null);
    setActiveUid(null);
    dispatch({ type: "reset", doc: EMPTY });
    void source?.doc.loadingTask.destroy();
    setSource(null);
    if (!next[0]) return;
    setLoading(true);
    try {
      const bytes = await next[0].arrayBuffer();
      const doc = await openPdfForRender(bytes);
      const list: PdfPageItem[] = [];
      for (let i = 0; i < doc.numPages; i++) {
        const { width, height } = (await doc.getPage(i + 1)).getViewport({ scale: 1 });
        list.push({ uid: `p${run}-${i}`, sourceIndex: i, rotation: 0, selected: false, width, height });
      }
      if (run !== loadId.current) return;
      dispatch({ type: "reset", doc: { pages: list, annotations: [] } });
      setSource({ bytes, doc });
      setLoading(false);
      // Thumbnails fill in afterwards, so long documents open at once.
      for (let i = 0; i < doc.numPages && run === loadId.current; i++) {
        const page = await doc.getPage(i + 1);
        const viewport = page.getViewport({ scale: 160 / Math.max(list[i].width, list[i].height) });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvas, viewport }).promise;
        const blob = await canvasToBlob(canvas, "image/jpeg", 0.8);
        if (run === loadId.current) setThumbs((t) => ({ ...t, [i]: blob }));
      }
    } catch (err) {
      if (run === loadId.current) setError(pdfErrorText(err, L));
    } finally {
      if (run === loadId.current) setLoading(false);
    }
  };

  const insertStamp = async (file: Blob) => {
    if (!active) return;
    try {
      const img = await loadImageElement(blobUrl(file));
      let image = file;
      if (file.type !== "image/png") {
        // Applies camera rotation and accepts formats a PDF cannot hold.
        const canvas = document.createElement("canvas");
        const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        canvas.width = Math.round(img.naturalWidth * k);
        canvas.height = Math.round(img.naturalHeight * k);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        image = await canvasToBlob(canvas, "image/jpeg", 0.92);
      }
      const view = viewSize(active, active.rotation);
      const width = 0.28;
      const height = (width * view.w * img.naturalHeight) / img.naturalWidth / view.h;
      const id = newId();
      edit((d) => ({ ...d, annotations: [...d.annotations, { id, kind: "stamp", pageUid: active.uid, angle: active.rotation, x: 0.36, y: 0.4, width, height, image }] }));
      setSelectedId(id);
      setTool("select");
    } catch {
      setError(L("This image could not be read.", "ছবিটি পড়া যায়নি।"));
    }
  };

  const exportPdf = async (onlySelected: boolean) => {
    if (!source) return;
    setExporting(true);
    setError(null);
    try {
      const bytes = await exportEditedPdf(source.bytes, onlySelected ? pages.filter((p) => p.selected) : pages, annotations);
      saveAs(pdfBlob(bytes), `${stripExtension(files[0].name)}-${onlySelected ? "pages" : "edited"}.pdf`);
    } catch (err) {
      setError(pdfErrorText(err, L));
    } finally {
      setExporting(false);
    }
  };

  const updatePage = (uid: string, fn: (p: PdfPageItem) => PdfPageItem) =>
    edit((d) => ({ ...d, pages: d.pages.map((p) => (p.uid === uid ? fn(p) : p)) }));
  const movePage = (i: number, by: number) =>
    edit((d) => {
      const next = [...d.pages];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      return { ...d, pages: next };
    });

  const picked = pages.filter((p) => p.selected).length;
  const icon = "size-8 p-0";
  const textTarget = selected?.kind === "text" && tool === "select" ? selected : null;

  useIncomingFiles(load);

  if (!source || !active) {
    return (
      <div className="space-y-5">
        <Dropzone files={files} onFilesChange={load} accept="application/pdf" multiple={false} showPreviews={false} disabled={loading} title={L("Drop a PDF to edit", "এডিট করতে একটি PDF দিন")} subtitle={L("Add text, sign, highlight, and arrange pages", "লেখা যোগ করুন, স্বাক্ষর দিন, হাইলাইট করুন, পৃষ্ঠা সাজান")} />
        {loading && <p role="status" className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground"><Loader2 className="size-5 animate-spin" />{L("Opening PDF...", "PDF খোলা হচ্ছে...")}</p>}
        <ErrorNote>{error}</ErrorNote>
        <p className="text-xs text-muted-foreground">{L("You can add new content on top of a page. Text already inside the PDF cannot be rewritten.", "পৃষ্ঠার উপরে নতুন কিছু যোগ করা যায়। PDF-এর ভেতরের পুরনো লেখা বদলানো যায় না।")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="sticky top-[84px] z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-2.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {TOOLS.map(({ id, icon: Icon, en, bn }) => (
            <Button key={id} type="button" size="sm" variant={tool === id ? "default" : "ghost"} aria-pressed={tool === id} aria-label={L(en, bn)} onClick={() => setTool(id)} className="gap-1.5">
              <Icon className="size-4" /><span className="hidden sm:inline">{L(en, bn)}</span>
            </Button>
          ))}
          <Button type="button" size="sm" variant="ghost" aria-label={L("Signature", "স্বাক্ষর")} onClick={() => setSignatureOpen(true)} className="gap-1.5"><Signature className="size-4" /><span className="hidden sm:inline">{L("Signature", "স্বাক্ষর")}</span></Button>
          <Button type="button" size="sm" variant="ghost" aria-label={L("Image", "ছবি")} onClick={() => stampInput.current?.click()} className="gap-1.5"><ImagePlus className="size-4" /><span className="hidden sm:inline">{L("Image", "ছবি")}</span></Button>
          <input ref={stampInput} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void insertStamp(f); }} />
          {tool === "highlight" && <ColorPicker value={highlightColor} onChange={setHighlightColor} aria-label={L("Highlight color", "হাইলাইটের রঙ")} />}
          {(tool === "text" || tool === "draw") && <ColorPicker value={inkColor} onChange={setInkColor} aria-label={L("Ink color", "কালির রঙ")} />}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" variant="ghost" className={icon} disabled={!history.past.length} aria-label={L("Undo", "আগের অবস্থা")} onClick={() => dispatch({ type: "undo" })}><Undo2 className="size-4" /></Button>
          <Button type="button" variant="ghost" className={icon} disabled={!history.future.length} aria-label={L("Redo", "পরের অবস্থা")} onClick={() => dispatch({ type: "redo" })}><Redo2 className="size-4" /></Button>
          <Button type="button" variant="ghost" className={icon} disabled={zoom <= 0.5} aria-label={L("Zoom out", "ছোট করুন")} onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}><ZoomOut className="size-4" /></Button>
          <span className="w-11 text-center text-xs tabular-nums"><BnNumber value={`${Math.round(zoom * 100)}%`} /></span>
          <Button type="button" variant="ghost" className={icon} disabled={zoom >= 3} aria-label={L("Zoom in", "বড় করুন")} onClick={() => setZoom((z) => Math.min(3, z + 0.25))}><ZoomIn className="size-4" /></Button>
          {picked > 0 && <Button type="button" variant="outline" size="sm" disabled={exporting} onClick={() => exportPdf(true)} className="gap-1.5"><FileOutput className="size-4" />{L("Save picked", "বাছাইগুলো সেভ")} (<BnNumber value={picked} />)</Button>}
          <Button type="button" size="sm" disabled={exporting} onClick={() => exportPdf(false)} className="gap-1.5">{exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}{L("Download PDF", "PDF ডাউনলোড")}</Button>
        </div>
      </div>

      {(tool === "text" || textTarget) && (
        <div className="grid items-end gap-3 rounded-xl border border-border bg-card p-3 sm:grid-cols-[1fr_90px]">
          <Field label={textTarget ? L("Edit the selected text", "নির্বাচিত লেখা বদলান") : L("Write here, then click on the page", "এখানে লিখে পৃষ্ঠায় ক্লিক করুন")}>
            <TextArea rows={1} value={textTarget ? textTarget.text : textDraft} onChange={(e) => (textTarget ? changeAnnotation({ ...textTarget, text: e.target.value }, `text-${textTarget.id}`) : setTextDraft(e.target.value))} className="py-2" />
          </Field>
          <Field label={L("Size (pt)", "সাইজ (pt)")}>
            <NumberInput min={6} max={120} value={textTarget ? textTarget.fontSize : fontSize} onChange={(v) => { const n = Math.min(120, Math.max(1, Number(v) || 1)); if (textTarget) changeAnnotation({ ...textTarget, fontSize: n }, `size-${textTarget.id}`); else setFontSize(n); }} />
          </Field>
        </div>
      )}
      <ErrorNote>{error}</ErrorNote>

      <div className="grid gap-4 lg:grid-cols-[190px_1fr]">
        <aside className="rounded-xl border border-border bg-card p-3">
          <div className="mb-3 flex items-center justify-between text-xs">
            <strong>{L("Pages", "পৃষ্ঠা")} (<BnNumber value={pages.length} />)</strong>
            <button type="button" onClick={() => confirm(L("Close this file?", "ফাইলটি বন্ধ করবেন?"), () => load([]), L("Changes you have not downloaded will be lost.", "ডাউনলোড না করা পরিবর্তন মুছে যাবে।"))} className="cursor-pointer text-muted-foreground hover:text-destructive">{L("Close file", "ফাইল বন্ধ")}</button>
          </div>
          <ol className="flex gap-3 overflow-auto lg:max-h-[75vh] lg:flex-col">
            {pages.map((p, i) => (
              <li key={p.uid} className={cn("w-36 shrink-0 rounded-lg border p-2 lg:w-auto", p.uid === active.uid ? "border-primary bg-primary/5" : "border-border")}>
                <Check checked={p.selected} onChange={() => updatePage(p.uid, (x) => ({ ...x, selected: !x.selected }))}><BnNumber value={i + 1} /></Check>
                <button type="button" aria-label={`${L("Open page", "পৃষ্ঠা খুলুন")} ${i + 1}`} onClick={() => { setActiveUid(p.uid); setSelectedId(null); }} className="grid h-28 w-full cursor-pointer place-items-center overflow-hidden rounded bg-muted">
                  {thumbs[p.sourceIndex] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={blobUrl(thumbs[p.sourceIndex])} alt="" className="max-h-24 max-w-24 border border-border transition-transform" style={{ transform: `rotate(${p.rotation}deg)` }} />
                  )}
                </button>
                <div className="mt-1.5 flex justify-between">
                  <Button type="button" variant="ghost" className="size-7 p-0" disabled={i === 0} aria-label={L("Move earlier", "আগে নিন")} onClick={() => movePage(i, -1)}><ArrowUp className="size-3.5" /></Button>
                  <Button type="button" variant="ghost" className="size-7 p-0" disabled={i === pages.length - 1} aria-label={L("Move later", "পরে নিন")} onClick={() => movePage(i, 1)}><ArrowDown className="size-3.5" /></Button>
                  <Button type="button" variant="ghost" className="size-7 p-0" aria-label={L("Rotate", "ঘোরান")} onClick={() => updatePage(p.uid, (x) => ({ ...x, rotation: (x.rotation + 90) % 360 }))}><RotateCw className="size-3.5" /></Button>
                  <Button type="button" variant="ghost" className="size-7 p-0" disabled={pages.length === 1} aria-label={L("Delete page", "পৃষ্ঠা মুছুন")} onClick={() => confirm(L(`Delete page ${i + 1}?`, `পৃষ্ঠা ${toBengaliDigits(i + 1)} মুছবেন?`), () => edit((d) => ({ pages: d.pages.filter((x) => x.uid !== p.uid), annotations: d.annotations.filter((a) => a.pageUid !== p.uid) })), L("Undo brings it back.", "আগের অবস্থা বাটনে ফেরত আনা যাবে।"))}><Trash2 className="size-3.5" /></Button>
                </div>
              </li>
            ))}
          </ol>
        </aside>
        <div className="min-w-0 rounded-xl border border-border bg-muted/50 p-3 sm:p-5">
          <PageStage
            doc={source.doc}
            page={active}
            annotations={annotations.filter((a) => a.pageUid === active.uid)}
            tool={tool}
            zoom={zoom}
            highlightColor={highlightColor}
            inkColor={inkColor}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onDelete={removeAnnotation}
            onChange={changeAnnotation}
            onAdd={(a) => {
              const base = { id: newId(), pageUid: active.uid, angle: active.rotation };
              const made: PdfAnnotation =
                a.kind === "text" ? { ...base, ...a, text: textDraft.trim() || L("Text", "লেখা"), color: inkColor, fontSize }
                : a.kind === "highlight" ? { ...base, ...a, color: highlightColor }
                : { ...base, ...a, color: inkColor, strokeWidth: 2 };
              edit((d) => ({ ...d, annotations: [...d.annotations, made] }));
              if (a.kind === "text") {
                setSelectedId(made.id);
                setTool("select");
              }
            }}
          />
        </div>
      </div>
      <SignaturePadModal open={signatureOpen} onOpenChange={setSignatureOpen} onSave={insertStamp} />
    </div>
  );
}
