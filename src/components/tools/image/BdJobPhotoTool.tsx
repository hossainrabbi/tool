"use client";

import React, { useState } from "react";
import { NumberInput } from "@/components/tools/digit-input";
import { Download, IdCard, Loader2 } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import { Field } from "@/components/tools/form";
import { ErrorNote, Panel, Segmented, useL } from "@/components/tools/ui";
import { PreviewImage } from "@/components/preview/Preview";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { saveAs } from "@/lib/download";
import { canvasToBlob, formatBytes, loadImageElement } from "@/lib/image-utils";

type Preset = "photo" | "signature" | "custom";
const SIZES: Record<Exclude<Preset, "custom">, { w: number; h: number; kb: number }> = {
  photo: { w: 300, h: 300, kb: 100 },
  signature: { w: 300, h: 80, kb: 60 },
};

/** Finds the ink on a signature photo, so empty paper around it can be cut away. */
function inkBounds(img: HTMLImageElement) {
  const scale = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const full = { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight };
  if (!ctx) return full;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const lum = (i: number) => (data[i] * 3 + data[i + 1] * 6 + data[i + 2]) / 10;
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += lum(i);
  const limit = (sum / (w * h)) * 0.7;
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (lum((y * w + x) * 4) < limit) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    }
  }
  if (x1 - x0 < 5 || y1 - y0 < 5) return full;
  const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04);
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w, x1 + pad);
  y1 = Math.min(h, y1 + pad);
  return { x: x0 / scale, y: y0 / scale, w: (x1 - x0) / scale, h: (y1 - y0) / scale };
}

export function BdJobPhotoTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [preset, setPreset] = useState<Preset>("photo");
  const [custom, setCustom] = useState({ w: "300", h: "300", kb: "100" });
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; name: string; w: number; h: number; fits: boolean } | null>(null);

  const clamp = (v: string, max: number) => Math.min(max, Math.max(1, Math.round(Number(v) || 1)));
  const size = preset === "custom" ? { w: clamp(custom.w, 4000), h: clamp(custom.h, 4000), kb: clamp(custom.kb, 20000) } : SIZES[preset];

  const handleGenerate = async () => {
    if (!files[0]) return;
    setProcessing(true);
    setError(null);
    try {
      const img = await loadImageElement(blobUrl(files[0]));
      const canvas = document.createElement("canvas");
      canvas.width = size.w;
      canvas.height = size.h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no-canvas");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size.w, size.h);
      ctx.imageSmoothingQuality = "high";
      const sign = preset === "signature";
      const src = sign ? inkBounds(img) : { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight };
      // A photo fills the frame; a signature must never be cut, so it is fitted inside.
      const scale = (sign ? Math.min : Math.max)(size.w / src.w, size.h / src.h);
      const [dw, dh] = [src.w * scale, src.h * scale];
      // Portraits are cropped from the bottom more than from the top, to keep the head.
      const dy = !sign && dh > size.h ? (size.h - dh) * 0.25 : (size.h - dh) / 2;
      ctx.drawImage(img, src.x, src.y, src.w, src.h, (size.w - dw) / 2, dy, dw, dh);

      let quality = 0.95;
      let blob = await canvasToBlob(canvas, "image/jpeg", quality);
      while (blob.size > size.kb * 1024 && quality > 0.1) {
        quality -= 0.07;
        blob = await canvasToBlob(canvas, "image/jpeg", Math.max(0.05, quality));
      }
      setResult({ blob, name: `${preset}-${size.w}x${size.h}.jpg`, w: size.w, h: size.h, fits: blob.size <= size.kb * 1024 });
    } catch {
      setError(L("This image could not be read. Try a JPG or PNG file.", "ছবিটি পড়া যায়নি। JPG বা PNG ফাইল দিন।"));
    } finally {
      setProcessing(false);
    }
  };

  const num = (k: keyof typeof custom, label: string) => (
    <Field label={label}><NumberInput min={1} value={custom[k]} onChange={(v) => { setCustom({ ...custom, [k]: v }); setResult(null); }} /></Field>
  );

  return (
    <div className="space-y-6">
      <Segmented
        value={preset}
        onChange={(p) => { setPreset(p); setResult(null); }}
        options={[
          { id: "photo", label: L("Photo 300×300, under 100 KB", "ছবি ৩০০×৩০০, ১০০ KB-এর কম") },
          { id: "signature", label: L("Signature 300×80, under 60 KB", "স্বাক্ষর ৩০০×৮০, ৬০ KB-এর কম") },
          { id: "custom", label: L("Other size", "অন্য সাইজ") },
        ]}
      />
      {preset === "custom" && (
        <Panel className="grid gap-4 space-y-0 sm:grid-cols-3">
          {num("w", L("Width (px)", "প্রস্থ (px)"))}
          {num("h", L("Height (px)", "উচ্চতা (px)"))}
          {num("kb", L("Largest file size (KB)", "সর্বোচ্চ ফাইল সাইজ (KB)"))}
        </Panel>
      )}
      <Dropzone files={files} onFilesChange={(n) => { setFiles(n); setResult(null); setError(null); }} accept="image/*" multiple={false} />
      <ErrorNote>{error}</ErrorNote>
      <div className="flex justify-end">
        <Button type="button" size="lg" onClick={handleGenerate} disabled={!files[0] || processing} className="gap-2">
          {processing ? <Loader2 className="size-4 animate-spin" /> : <IdCard className="size-4" />}
          {L("Make form image", "ফর্মের ছবি তৈরি করুন")}
        </Button>
      </div>
      {result && (
        <Panel className="flex flex-col items-center justify-between gap-4 space-y-0 sm:flex-row">
          <div className="flex items-center gap-4">
            <PreviewImage items={[{ name: result.name, blob: result.blob }]} className="h-32 w-40 shrink-0 rounded-lg border border-border bg-white" />
            <div className="space-y-1 text-xs">
              <p className="text-sm font-semibold">{result.name}</p>
              <p className="text-muted-foreground"><BnNumber value={`${result.w}×${result.h}`} /> px, <BnNumber value={formatBytes(result.blob.size)} /></p>
              {!result.fits && <p className="text-destructive">{L("Still larger than the limit. Use smaller dimensions.", "এখনও সীমার চেয়ে বড়। মাপ ছোট করুন।")}</p>}
            </div>
          </div>
          <Button type="button" onClick={() => saveAs(result.blob, result.name)} className="gap-1.5"><Download className="size-4" />{L("Download JPG", "JPG ডাউনলোড")}</Button>
        </Panel>
      )}
    </div>
  );
}
