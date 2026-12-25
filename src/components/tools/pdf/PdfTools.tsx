"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Download, FileText, Loader2, X } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { BatchDownloadBar } from "@/components/tools/BatchDownloadBar";
import { Dropzone } from "@/components/tools/Dropzone";
import { ErrorNote, FailedFiles, Field, Panel, Segmented, Stat, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { saveAs } from "@/lib/download";
import { canvasToBlob, formatBytes, loadImageElement, stripExtension } from "@/lib/image-utils";
import { parsePageRanges } from "@/lib/page-range";
import {
  loadPdf,
  openPdfForRender,
  pdfBlob,
  pdfErrorText,
  PdfTextWriter,
  placePage,
  rasterizePdf,
  renderPdfPage,
} from "@/lib/pdf";

/** Runs one action at a time and turns failures into a readable message. */
function useJob() {
  const L = useL();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (err) {
      setError(pdfErrorText(err, L));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}

function ActionButton({ busy, children, ...props }: React.ComponentProps<typeof Button> & { busy: boolean }) {
  return (
    <Button type="button" className="gap-2" {...props} disabled={props.disabled || busy}>
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
      {children}
    </Button>
  );
}

function FileOrderList({ files, onChange, preview }: { files: File[]; onChange: (f: File[]) => void; preview?: boolean }) {
  const L = useL();
  const move = (i: number, by: number) => {
    const next = [...files];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  return (
    <ol className="divide-y divide-border rounded-xl border border-border">
      {files.map((f, i) => (
        <li key={`${f.name}-${f.size}-${i}`} className="flex items-center gap-3 px-3 py-2 text-sm">
          <span className="w-5 text-center text-xs text-muted-foreground"><BnNumber value={i + 1} /></span>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={blobUrl(f)} alt="" className="size-10 rounded border border-border object-cover" />
          ) : (
            <FileText className="size-5 text-primary" />
          )}
          <span className="min-w-0 flex-1 truncate">{f.name}</span>
          <span className="hidden text-xs text-muted-foreground sm:inline"><BnNumber value={formatBytes(f.size)} /></span>
          <Button type="button" variant="ghost" size="icon-sm" disabled={i === 0} aria-label={L("Move up", "উপরে নিন")} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></Button>
          <Button type="button" variant="ghost" size="icon-sm" disabled={i === files.length - 1} aria-label={L("Move down", "নিচে নিন")} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></Button>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={L("Remove", "সরান")} onClick={() => onChange(files.filter((_, j) => j !== i))}><X className="size-4" /></Button>
        </li>
      ))}
    </ol>
  );
}

export function PdfMergeTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const job = useJob();
  const merge = () =>
    job.run(async () => {
      const out = await PDFDocument.create();
      for (const file of files) {
        try {
          const src = await loadPdf(await file.arrayBuffer());
          for (const page of await out.copyPages(src, src.getPageIndices())) out.addPage(page);
        } catch (err) {
          job.setError(`${file.name}: ${pdfErrorText(err, L)}`);
          return;
        }
      }
      saveAs(pdfBlob(await out.save()), "merged.pdf");
    });
  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={(f) => { setFiles(f); job.setError(null); }} accept="application/pdf" multiple showPreviews={false} title={L("Drop two or more PDF files", "দুই বা তার বেশি PDF দিন")} />
      {files.length > 0 && (
        <Panel>
          <p className="text-xs text-muted-foreground">{L("Files are joined from top to bottom.", "উপর থেকে নিচে এই ক্রমে জোড়া লাগবে।")}</p>
          <FileOrderList files={files} onChange={setFiles} />
          <ErrorNote>{job.error}</ErrorNote>
          <div className="flex justify-end"><ActionButton busy={job.busy} disabled={files.length < 2} onClick={merge}>{L("Merge and download", "জোড়া দিয়ে ডাউনলোড")}</ActionButton></div>
        </Panel>
      )}
    </div>
  );
}

export function PdfSplitTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [total, setTotal] = useState(0);
  const [mode, setMode] = useState<"extract" | "parts" | "each">("extract");
  const [range, setRange] = useState("1");
  const job = useJob();
  const parsed = mode === "each" ? null : parsePageRanges(range, total);

  const pick = (next: File[]) => {
    setFiles(next);
    setTotal(0);
    job.setError(null);
    if (next[0]) {
      void job.run(async () => {
        const n = (await loadPdf(await next[0].arrayBuffer())).getPageCount();
        setTotal(n);
        setRange(n > 1 ? `1-${Math.min(3, n)}` : "1");
      });
    }
  };

  const split = () =>
    job.run(async () => {
      const src = await loadPdf(await files[0].arrayBuffer());
      const base = stripExtension(files[0].name);
      const make = async (indices: number[]) => {
        const out = await PDFDocument.create();
        for (const page of await out.copyPages(src, indices)) out.addPage(page);
        return pdfBlob(await out.save());
      };
      const groups = mode === "each" ? src.getPageIndices().map((i) => [i]) : mode === "parts" ? parsed! : [parsed!.flat()];
      if (groups.length === 1) return saveAs(await make(groups[0]), `${base}-pages.pdf`);
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      for (const g of groups) {
        const name = g.length === 1 ? `page-${g[0] + 1}` : `pages-${g[0] + 1}-${g[g.length - 1] + 1}`;
        zip.file(`${base}-${name}.pdf`, await make(g));
      }
      saveAs(await zip.generateAsync({ type: "blob" }), `${base}-split.zip`);
    });

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={pick} accept="application/pdf" multiple={false} showPreviews={false} />
      <ErrorNote>{job.error}</ErrorNote>
      {total > 0 && (
        <Panel>
          <Segmented value={mode} onChange={setMode} options={[
            { id: "extract", label: L("Take pages into one PDF", "বাছাই পৃষ্ঠা এক PDF-এ") },
            { id: "parts", label: L("Cut into parts", "ভাগে ভাগ করুন") },
            { id: "each", label: L("Every page separate", "প্রতি পৃষ্ঠা আলাদা") },
          ]} />
          <p className="text-sm">{L("Pages in this file:", "এই ফাইলে পৃষ্ঠা:")} <strong><BnNumber value={total} /></strong></p>
          {mode !== "each" && (
            <Field label={mode === "extract" ? L("Pages to keep, e.g. 1-3, 5, 8-", "যে পৃষ্ঠা চান, যেমন 1-3, 5, 8-") : L("One part per comma, e.g. 1-3, 4-6", "প্রতি কমায় একটি ভাগ, যেমন 1-3, 4-6")}>
              <Input value={range} onChange={(e) => setRange(e.target.value)} />
            </Field>
          )}
          {mode !== "each" && !parsed && <ErrorNote>{L(`Use page numbers from 1 to ${total}.`, "১ থেকে শেষ পৃষ্ঠার মধ্যে সঠিক নম্বর দিন।")}</ErrorNote>}
          <div className="flex justify-end"><ActionButton busy={job.busy} disabled={mode !== "each" && !parsed} onClick={split}>{L("Split and download", "আলাদা করে ডাউনলোড")}</ActionButton></div>
        </Panel>
      )}
    </div>
  );
}

const A4 = { w: 595.28, h: 841.89 };

export function ImageToPdfTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [size, setSize] = useState<"a4" | "fit">("a4");
  const [margin, setMargin] = useState(24);
  const [failed, setFailed] = useState<string[]>([]);
  const job = useJob();

  const create = () =>
    job.run(async () => {
      const doc = await PDFDocument.create();
      const bad: string[] = [];
      for (const file of files) {
        try {
          // Going through a canvas applies the phone's EXIF rotation and accepts any image type.
          const img = await loadImageElement(blobUrl(file));
          const scale = Math.min(1, 3500 / Math.max(img.naturalWidth, img.naturalHeight));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("no-canvas");
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const jpg = await doc.embedJpg(await (await canvasToBlob(canvas, "image/jpeg", 0.92)).arrayBuffer());
          const wide = canvas.width > canvas.height;
          const inner = { w: canvas.width * 0.75, h: canvas.height * 0.75 };
          const [pw, ph] = size === "fit" ? [inner.w + margin * 2, inner.h + margin * 2] : wide ? [A4.h, A4.w] : [A4.w, A4.h];
          const k = Math.min((pw - margin * 2) / inner.w, (ph - margin * 2) / inner.h);
          const [w, h] = [inner.w * k, inner.h * k];
          doc.addPage([pw, ph]).drawImage(jpg, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        } catch {
          bad.push(file.name);
        }
      }
      setFailed(bad);
      if (doc.getPageCount() > 0) saveAs(pdfBlob(await doc.save()), "images.pdf");
    });

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={(f) => { setFiles(f); setFailed([]); }} accept="image/*" multiple showPreviews={false} title={L("Drop photos or scans", "ছবি বা স্ক্যান দিন")} />
      <FailedFiles names={failed} />
      <ErrorNote>{job.error}</ErrorNote>
      {files.length > 0 && (
        <Panel>
          <FileOrderList files={files} onChange={setFiles} preview />
          <div className="grid items-end gap-4 sm:grid-cols-2">
            <Segmented value={size} onChange={setSize} options={[{ id: "a4", label: L("A4 pages", "A4 পৃষ্ঠা") }, { id: "fit", label: L("Same size as image", "ছবির সমান") }]} />
            <Field label={<>{L("Margin", "মার্জিন")}: <BnNumber value={margin} /> pt</>}>
              <input type="range" min={0} max={72} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full cursor-pointer accent-primary" />
            </Field>
          </div>
          <div className="flex justify-end"><ActionButton busy={job.busy} onClick={create}>{L("Create PDF", "PDF তৈরি করুন")}</ActionButton></div>
        </Panel>
      )}
    </div>
  );
}

export function PdfToJpgTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [dpi, setDpi] = useState<"96" | "150" | "300">("150");
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  const [pages, setPages] = useState<Array<{ blob: Blob; name: string }>>([]);
  const [progress, setProgress] = useState("");
  const job = useJob();

  const convert = () =>
    job.run(async () => {
      setPages([]);
      const doc = await openPdfForRender(await files[0].arrayBuffer());
      try {
        const base = stripExtension(files[0].name);
        const pad = String(doc.numPages).length;
        for (let i = 1; i <= doc.numPages; i++) {
          setProgress(`${i}/${doc.numPages}`);
          const { canvas } = await renderPdfPage(doc, i, Number(dpi));
          const blob = await canvasToBlob(canvas, `image/${format}`, 0.92);
          canvas.width = canvas.height = 0;
          setPages((p) => [...p, { blob, name: `${base}-${String(i).padStart(pad, "0")}.${format === "png" ? "png" : "jpg"}` }]);
        }
      } finally {
        await doc.loadingTask.destroy();
      }
    });

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={(f) => { setFiles(f); setPages([]); job.setError(null); }} accept="application/pdf" multiple={false} showPreviews={false} disabled={job.busy} />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <Segmented value={dpi} onChange={setDpi} label={L("Quality", "মান")} options={[{ id: "96", label: L("Screen", "স্ক্রিন") }, { id: "150", label: L("Good", "ভালো") }, { id: "300", label: L("Print, 300 DPI", "প্রিন্ট, ৩০০ DPI") }]} />
          <Segmented value={format} onChange={setFormat} label={L("Format", "ফরম্যাট")} options={[{ id: "jpeg", label: "JPG" }, { id: "png", label: "PNG" }]} />
        </div>
        <div className="flex items-center justify-end gap-3">
          {job.busy && <span role="status" className="text-xs text-muted-foreground"><BnNumber value={progress} /></span>}
          <Button type="button" onClick={convert} disabled={!files[0] || job.busy} className="gap-2">{job.busy && <Loader2 className="size-4 animate-spin" />}{L("Convert pages", "পৃষ্ঠা রূপান্তর করুন")}</Button>
        </div>
      </Panel>
      <ErrorNote>{job.error}</ErrorNote>
      {pages.length > 0 && !job.busy && <BatchDownloadBar items={pages.map((p) => ({ filename: p.name, blob: p.blob }))} zipFilename={`${files[0] ? stripExtension(files[0].name) : "pdf"}-images.zip`} />}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {pages.map((p, i) => (
          <button key={p.name} type="button" onClick={() => saveAs(p.blob, p.name)} className="group cursor-pointer rounded-xl border border-border bg-card p-2 text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={blobUrl(p.blob)} alt={`${L("Page", "পৃষ্ঠা")} ${i + 1}`} className="h-48 w-full rounded-lg bg-muted object-contain" />
            <span className="flex items-center justify-between p-2 text-xs"><span><BnNumber value={i + 1} /></span><span className="flex items-center gap-1 text-primary group-hover:underline"><Download className="size-3.5" />{L("Download", "ডাউনলোড")}</span></span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PdfCompressTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [level, setLevel] = useState<"light" | "medium" | "strong">("medium");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<{ blob: Blob; name: string; before: number } | null>(null);
  const job = useJob();

  const compress = () =>
    job.run(async () => {
      setResult(null);
      setProgress("");
      const data = await files[0].arrayBuffer();
      const bytes =
        level === "light"
          ? await (await loadPdf(data)).save({ useObjectStreams: true })
          : await rasterizePdf(data, level === "medium" ? 130 : 90, level === "medium" ? 0.72 : 0.5, (d, t) => setProgress(`${d}/${t}`));
      setResult({ blob: pdfBlob(bytes), name: `${stripExtension(files[0].name)}-compressed.pdf`, before: files[0].size });
    });
  const saved = result ? Math.round((1 - result.blob.size / result.before) * 100) : 0;

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={(f) => { setFiles(f); setResult(null); job.setError(null); }} accept="application/pdf" multiple={false} showPreviews={false} disabled={job.busy} />
      <Panel>
        <Segmented value={level} onChange={(v) => { setLevel(v); setResult(null); }} options={[
          { id: "light", label: L("Light, text stays text", "হালকা, লেখা ঠিক থাকে") },
          { id: "medium", label: L("Medium", "মাঝারি") },
          { id: "strong", label: L("Smallest", "সবচেয়ে ছোট") },
        ]} />
        {level !== "light" && (
          <p className="text-xs text-muted-foreground">{L("Each page becomes an image. This works best for scans; text can no longer be selected or searched.", "প্রতিটি পৃষ্ঠা ছবি হয়ে যাবে। স্ক্যান করা ফাইলে সবচেয়ে ভালো কাজ করে; লেখা আর সিলেক্ট বা সার্চ করা যাবে না।")}</p>
        )}
        <div className="flex items-center justify-end gap-3">
          {job.busy && progress && <span role="status" className="text-xs text-muted-foreground"><BnNumber value={progress} /></span>}
          <Button type="button" onClick={compress} disabled={!files[0] || job.busy} className="gap-2">{job.busy && <Loader2 className="size-4 animate-spin" />}{L("Compress PDF", "PDF ছোট করুন")}</Button>
        </div>
        <ErrorNote>{job.error}</ErrorNote>
      </Panel>
      {result && (
        <Panel>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat value={<BnNumber value={formatBytes(result.before)} />} label={L("Before", "আগে")} />
            <Stat value={<BnNumber value={formatBytes(result.blob.size)} />} label={L("After", "পরে")} />
            <Stat value={<BnNumber value={`${Math.max(0, saved)}%`} />} label={L("Smaller", "ছোট হয়েছে")} />
          </div>
          {saved < 1 ? (
            <p className="text-sm">{L("This setting did not make the file smaller. Your original is already compact; keep it or try a stronger level.", "এই সেটিংসে ফাইল ছোট হয়নি। আসল ফাইলটিই রাখুন, অথবা আরও জোরালো লেভেল দিন।")}</p>
          ) : (
            <div className="flex justify-end"><ActionButton busy={false} onClick={() => saveAs(result.blob, result.name)}>{L("Download PDF", "PDF ডাউনলোড")}</ActionButton></div>
          )}
        </Panel>
      )}
    </div>
  );
}

export function PdfStampTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<"numbers" | "watermark" | "bates">("numbers");
  const [style, setStyle] = useState("Page {n} of {total}");
  const [place, setPlace] = useState<"left" | "center" | "right">("center");
  const [prefix, setPrefix] = useState("DOC-");
  const [start, setStart] = useState("1");
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(25);
  const [range, setRange] = useState("");
  const job = useJob();

  const apply = () =>
    job.run(async () => {
      const doc = await loadPdf(await files[0].arrayBuffer());
      const writer = new PdfTextWriter(doc);
      const pages = doc.getPages();
      const chosen = range.trim() ? parsePageRanges(range, pages.length)?.flat() : pages.map((_, i) => i);
      if (!chosen) return job.setError(L(`Use page numbers from 1 to ${pages.length}.`, "সঠিক পৃষ্ঠা নম্বর দিন।"));
      const first = Math.max(0, Math.round(Number(start) || 0));
      for (const [k, i] of chosen.entries()) {
        const p = placePage(pages[i]);
        if (mode === "watermark") {
          const label = text.trim() || "WATERMARK";
          const probe = await writer.width(label, { size: 40, color: "#666670", bold: true });
          const size = Math.round(Math.max(12, Math.min(110, (40 * Math.hypot(p.width, p.height) * 0.6) / probe)));
          const css = { size, color: "#666670", bold: true, opacity: opacity / 100 };
          const w = await writer.width(label, css);
          const tilt = (Math.atan2(p.height, p.width) * 180) / Math.PI;
          const rad = (tilt * Math.PI) / 180;
          // Centre of the text box on the centre of the page
          const [dx, dy] = [w / 2, size * 0.62];
          const x = p.width / 2 - (dx * Math.cos(rad) + dy * Math.sin(rad));
          const y = p.height / 2 - (-dx * Math.sin(rad) + dy * Math.cos(rad));
          await writer.draw(p, label, x, y, css, tilt);
        } else {
          const label = mode === "bates"
            ? `${prefix}${String(first + k).padStart(5, "0")}`
            : style.replaceAll("{n}", String(i + 1)).replaceAll("{total}", String(pages.length));
          const css = { size: 10, color: "#3f4754" };
          const w = await writer.width(label, css);
          const x = place === "left" ? 28 : place === "right" ? p.width - w - 28 : (p.width - w) / 2;
          await writer.draw(p, label, x, p.height - 34, css);
        }
      }
      saveAs(pdfBlob(await doc.save()), `${stripExtension(files[0].name)}-${mode === "watermark" ? "watermarked" : "numbered"}.pdf`);
    });

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={(f) => { setFiles(f); job.setError(null); }} accept="application/pdf" multiple={false} showPreviews={false} />
      <Panel>
        <Segmented value={mode} onChange={setMode} options={[
          { id: "numbers", label: L("Page numbers", "পৃষ্ঠা নম্বর") },
          { id: "watermark", label: L("Watermark", "ওয়াটারমার্ক") },
          { id: "bates", label: L("Document code", "ডকুমেন্ট কোড") },
        ]} />
        <div className="grid gap-4 sm:grid-cols-2">
          {mode === "numbers" && <Field label={L("Text ({n} = page, {total} = all pages)", "লেখা ({n} = পৃষ্ঠা, {total} = মোট)")}><Input value={style} onChange={(e) => setStyle(e.target.value)} /></Field>}
          {mode === "bates" && (
            <>
              <Field label={L("Text before the number", "নম্বরের আগের লেখা")}><Input value={prefix} onChange={(e) => setPrefix(e.target.value)} /></Field>
              <Field label={L("Start at", "শুরুর নম্বর")}><Input type="number" min={0} value={start} onChange={(e) => setStart(e.target.value)} /></Field>
            </>
          )}
          {mode === "watermark" && (
            <>
              <Field label={L("Watermark text", "ওয়াটারমার্ক লেখা")}><Input value={text} onChange={(e) => setText(e.target.value)} /></Field>
              <Field label={<>{L("Visibility", "স্পষ্টতা")}: <BnNumber value={`${opacity}%`} /></>}><input type="range" min={5} max={80} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="h-10 w-full cursor-pointer accent-primary" /></Field>
            </>
          )}
          <Field label={L("Only these pages (empty = all)", "শুধু এই পৃষ্ঠায় (খালি = সব)")}><Input value={range} onChange={(e) => setRange(e.target.value)} placeholder="1-3, 5" /></Field>
        </div>
        {mode !== "watermark" && <Segmented value={place} onChange={setPlace} label={L("Position", "অবস্থান")} options={[{ id: "left", label: L("Bottom left", "নিচে বামে") }, { id: "center", label: L("Bottom center", "নিচে মাঝে") }, { id: "right", label: L("Bottom right", "নিচে ডানে") }]} />}
        <ErrorNote>{job.error}</ErrorNote>
        <div className="flex justify-end"><ActionButton busy={job.busy} disabled={!files[0]} onClick={apply}>{L("Add and download", "যোগ করে ডাউনলোড")}</ActionButton></div>
      </Panel>
    </div>
  );
}

