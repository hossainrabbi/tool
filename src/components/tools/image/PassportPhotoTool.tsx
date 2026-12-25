"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import { ErrorNote, Field, Panel, Segmented, Select, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { saveAs } from "@/lib/download";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";
import { pdfBlob } from "@/lib/pdf";
import { cn } from "@/lib/utils";

/** Photo sizes in millimetres */
const PRESETS = [
  { id: "bd", en: "Passport 35 × 45 mm (Bangladesh, UK, EU)", bn: "পাসপোর্ট ৩৫ × ৪৫ মিমি (বাংলাদেশ, UK, EU)", w: 35, h: 45 },
  { id: "us", en: "US visa 2 × 2 inch", bn: "US ভিসা ২ × ২ ইঞ্চি", w: 50.8, h: 50.8 },
  { id: "in", en: "India passport 51 × 51 mm", bn: "ভারতীয় পাসপোর্ট ৫১ × ৫১ মিমি", w: 51, h: 51 },
  { id: "cn", en: "China visa 33 × 48 mm", bn: "চীন ভিসা ৩৩ × ৪৮ মিমি", w: 33, h: 48 },
  { id: "stamp", en: "Stamp size 20 × 25 mm", bn: "স্ট্যাম্প সাইজ ২০ × ২৫ মিমি", w: 20, h: 25 },
];
const PAGE = { w: 210, h: 297 };
const GAP = 3;
const MARGIN = 6;
const px = (mm: number, dpi: number) => Math.round((mm / 25.4) * dpi);

/** Positions, in mm, of as many photos as fit on an A4 page. */
function layout(size: { w: number; h: number }) {
  const cols = Math.floor((PAGE.w - MARGIN * 2 + GAP) / (size.w + GAP));
  const rows = Math.floor((PAGE.h - MARGIN * 2 + GAP) / (size.h + GAP));
  const left = (PAGE.w - cols * (size.w + GAP) + GAP) / 2;
  return Array.from({ length: cols * rows }, (_, i) => ({
    x: left + (i % cols) * (size.w + GAP),
    y: MARGIN + Math.floor(i / cols) * (size.h + GAP),
  }));
}

const BACKGROUNDS = [
  { color: "#ffffff", en: "White", bn: "সাদা" },
  { color: "#dbeafe", en: "Light blue", bn: "হালকা নীল" },
  { color: "#2563eb", en: "Blue", bn: "নীল" },
  { color: "#f3f4f6", en: "Gray", bn: "ধূসর" },
];

interface Look {
  size: { w: number; h: number };
  bg: string;
  zoom: number;
  /** Shift as a part of the photo width and height */
  x: number;
  y: number;
  copies: number;
  guides: boolean;
}

function drawPhoto(source: HTMLImageElement, look: Look, dpi: number, canvas = document.createElement("canvas")) {
  canvas.width = px(look.size.w, dpi);
  canvas.height = px(look.size.h, dpi);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = look.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  const scale = Math.max(canvas.width / source.naturalWidth, canvas.height / source.naturalHeight) * look.zoom;
  const [w, h] = [source.naturalWidth * scale, source.naturalHeight * scale];
  ctx.drawImage(source, (canvas.width - w) / 2 + look.x * canvas.width, (canvas.height - h) / 2 + look.y * canvas.height, w, h);
  return canvas;
}

function drawSheet(source: HTMLImageElement, look: Look, dpi: number, canvas = document.createElement("canvas")) {
  canvas.width = px(PAGE.w, dpi);
  canvas.height = px(PAGE.h, dpi);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const photo = drawPhoto(source, look, dpi);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = Math.max(1, dpi / 150);
  for (const s of layout(look.size).slice(0, look.copies)) {
    ctx.drawImage(photo, px(s.x, dpi), px(s.y, dpi));
    if (look.guides) ctx.strokeRect(px(s.x, dpi), px(s.y, dpi), photo.width, photo.height);
  }
  return canvas;
}

export function PassportPhotoTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [presetId, setPresetId] = useState("bd");
  const [bg, setBg] = useState("#ffffff");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [wanted, setWanted] = useState(8);
  const [guides, setGuides] = useState(true);
  const [sheetType, setSheetType] = useState<"pdf" | "jpg">("pdf");
  const [loaded, setLoaded] = useState<{ file: File; img: HTMLImageElement } | null>(null);
  const [error, setError] = useState(false);
  const singleRef = useRef<HTMLCanvasElement | null>(null);
  const sheetRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const pick = useCallback((next: File[]) => {
    setFiles(next);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setError(false);
  }, []);

  const file = files[0];
  useEffect(() => {
    if (!file) return;
    let stale = false;
    loadImageElement(blobUrl(file)).then(
      (img) => !stale && setLoaded({ file, img }),
      () => !stale && setError(true)
    );
    return () => {
      stale = true;
    };
  }, [file]);

  const img = loaded && loaded.file === file ? loaded.img : null;
  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const slots = layout(preset);
  const copies = Math.min(wanted, slots.length);

  const look = useMemo<Look>(
    () => ({ size: PRESETS.find((p) => p.id === presetId) ?? PRESETS[0], bg, zoom, x: offset.x, y: offset.y, copies, guides }),
    [presetId, bg, zoom, offset.x, offset.y, copies, guides]
  );

  useEffect(() => {
    if (!img) return;
    if (singleRef.current) drawPhoto(img, look, 300, singleRef.current);
    if (sheetRef.current) drawSheet(img, look, 72, sheetRef.current);
  }, [img, look]);

  const saveSheet = async () => {
    if (!img) return;
    if (sheetType === "jpg") {
      return saveAs(await canvasToBlob(drawSheet(img, look, 300), "image/jpeg", 0.95), `passport-a4-${preset.id}.jpg`);
    }
    // Millimetre positions in a PDF print at the exact photo size.
    const { PDFDocument, rgb } = await import("pdf-lib");
    const pt = (mm: number) => (mm / 25.4) * 72;
    const doc = await PDFDocument.create();
    const page = doc.addPage([pt(PAGE.w), pt(PAGE.h)]);
    const photo = await doc.embedJpg(await (await canvasToBlob(drawPhoto(img, look, 400), "image/jpeg", 0.95)).arrayBuffer());
    for (const s of slots.slice(0, copies)) {
      const box = { x: pt(s.x), y: pt(PAGE.h - s.y - preset.h), width: pt(preset.w), height: pt(preset.h) };
      page.drawImage(photo, box);
      if (guides) page.drawRectangle({ ...box, borderWidth: 0.5, borderColor: rgb(0.58, 0.64, 0.72) });
    }
    saveAs(pdfBlob(await doc.save()), `passport-a4-${preset.id}.pdf`);
  };

  const range = (label: React.ReactNode, value: number, min: number, max: number, step: number, set: (n: number) => void) => (
    <Field label={label}><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="w-full cursor-pointer accent-primary" /></Field>
  );

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={pick} accept="image/*" multiple={false} showPreviews={false} title={L("Drop a portrait photo", "একটি পোর্ট্রেট ছবি দিন")} />
      {error && <ErrorNote>{L("This image could not be read. Try a JPG or PNG file.", "ছবিটি পড়া যায়নি। JPG বা PNG ফাইল দিন।")}</ErrorNote>}
      {img && (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <Panel className="h-fit">
            <Field label={L("Photo size", "ছবির সাইজ")}>
              <Select value={presetId} onChange={(e) => setPresetId(e.target.value)}>{PRESETS.map((p) => <option key={p.id} value={p.id}>{L(p.en, p.bn)}</option>)}</Select>
            </Field>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">{L("Background (for photos with the background removed)", "ব্যাকগ্রাউন্ড (যে ছবির ব্যাকগ্রাউন্ড সরানো হয়েছে)")}</p>
              <div className="flex gap-2">
                {BACKGROUNDS.map((b) => <button key={b.color} type="button" aria-label={L(b.en, b.bn)} aria-pressed={bg === b.color} onClick={() => setBg(b.color)} className={cn("size-8 cursor-pointer rounded-full border border-border ring-offset-2 ring-offset-card", bg === b.color && "ring-2 ring-primary")} style={{ backgroundColor: b.color }} />)}
                <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} aria-label={L("Other color", "অন্য রঙ")} className="size-8 cursor-pointer rounded border border-border bg-transparent p-0.5" />
              </div>
            </div>
            {range(<>{L("Zoom", "জুম")}: <BnNumber value={`${zoom.toFixed(2)}×`} /></>, zoom, 0.5, 3, 0.01, setZoom)}
            {range(L("Move left or right", "ডানে-বামে সরান"), offset.x, -0.6, 0.6, 0.005, (x) => setOffset({ ...offset, x }))}
            {range(L("Move up or down", "উপরে-নিচে সরান"), offset.y, -0.6, 0.6, 0.005, (y) => setOffset({ ...offset, y }))}
            {range(<>{L("Copies on A4", "A4-এ কপি")}: <BnNumber value={`${copies}/${slots.length}`} /></>, copies, 1, slots.length, 1, setWanted)}
            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={guides} onChange={(e) => setGuides(e.target.checked)} className="accent-primary" />{L("Show cutting lines", "কাটার দাগ দেখান")}</label>
            <Segmented value={sheetType} onChange={setSheetType} label={L("Sheet file type", "শিটের ফাইল")} options={[{ id: "pdf", label: L("PDF, exact size", "PDF, সঠিক মাপ") }, { id: "jpg", label: "JPG 300 DPI" }]} />
            <div className="grid gap-2">
              <Button type="button" onClick={saveSheet} className="gap-2"><Download className="size-4" />{L("Download A4 sheet", "A4 শিট ডাউনলোড")}</Button>
              <Button type="button" variant="outline" className="gap-2" onClick={async () => saveAs(await canvasToBlob(drawPhoto(img, look, 300), "image/jpeg", 0.96), `photo-${preset.id}.jpg`)}><Download className="size-4" />{L("Download one photo", "একটি ছবি ডাউনলোড")}</Button>
            </div>
            <p className="text-xs text-muted-foreground">{L("When printing, choose 100% or \"Actual size\".", "প্রিন্টের সময় ১০০% বা \"Actual size\" বেছে নিন।")}</p>
          </Panel>
          <div className="grid h-fit gap-6 md:grid-cols-[230px_1fr]">
            <Panel className="flex h-fit flex-col items-center gap-3 space-y-0 p-4">
              <canvas
                ref={singleRef}
                aria-label={L("Photo preview, drag to move", "ছবির প্রিভিউ, টেনে সরান")}
                className="w-44 cursor-grab touch-none rounded border border-border active:cursor-grabbing"
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); dragRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }; }}
                onPointerMove={(e) => {
                  const d = dragRef.current;
                  if (!d) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  const lim = (n: number) => Math.min(0.6, Math.max(-0.6, n));
                  setOffset({ x: lim(d.ox + (e.clientX - d.x) / r.width), y: lim(d.oy + (e.clientY - d.y) / r.height) });
                }}
                onPointerUp={() => { dragRef.current = null; }}
                onPointerCancel={() => { dragRef.current = null; }}
              />
              <p className="text-center text-xs text-muted-foreground">{L("Drag the photo to position the face", "টেনে মুখ ঠিক জায়গায় আনুন")}</p>
            </Panel>
            <Panel className="flex justify-center bg-muted/50 p-4"><canvas ref={sheetRef} role="img" aria-label={L("A4 sheet preview", "A4 শিটের প্রিভিউ")} className="h-auto max-h-[620px] w-auto max-w-full shadow-md" /></Panel>
          </div>
        </div>
      )}
    </div>
  );
}
