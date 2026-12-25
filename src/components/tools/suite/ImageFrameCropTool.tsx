"use client";

import React, { useState } from "react";
import { saveAs } from "@/lib/download";
import { Download, Frame, Loader2 } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import {
  BatchDownloadBar,
  type BatchDownloadItem,
} from "@/components/tools/BatchDownloadBar";
import { FailedFiles, Segmented, mapFiles } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { useI18n } from "@/lib/i18n/context";
import {
  canvasToBlob,
  formatBytes,
  loadImageElement,
  stripExtension,
} from "@/lib/image-utils";
import { cn } from "@/lib/utils";

type RatioId = "1:1" | "4:5" | "9:16" | "16:9" | "custom";

const RATIO_PRESETS: Record<Exclude<RatioId, "custom">, { w: number; h: number }> = {
  "1:1": { w: 1080, h: 1080 },
  "4:5": { w: 1080, h: 1350 },
  "9:16": { w: 1080, h: 1920 },
  "16:9": { w: 1920, h: 1080 },
};

const BG_GRADIENTS = [
  { id: "aurora", label: "Aurora", css: "linear-gradient(135deg, #6366f1 0%, #38bdf8 50%, #34d399 100%)", stops: ["#6366f1", "#38bdf8", "#34d399"] },
  { id: "sunset", label: "Sunset", css: "linear-gradient(135deg, #f97316 0%, #ec4899 100%)", stops: ["#f97316", "#ec4899"] },
  { id: "slate", label: "Obsidian", css: "linear-gradient(135deg, #18181b 0%, #3f3f46 100%)", stops: ["#18181b", "#3f3f46"] },
  { id: "clean", label: "Clean", css: "linear-gradient(135deg, #f4f4f5 0%, #e4e4e7 100%)", stops: ["#f4f4f5", "#e4e4e7"] },
];

interface FramedResult {
  id: string;
  filename: string;
  blob: Blob;
  url: string;
  width: number;
  height: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function ImageFrameCropTool() {
  const { locale } = useI18n();
  const [files, setFiles] = useState<File[]>([]);
  const [ratio, setRatio] = useState<RatioId>("4:5");
  const [customW, setCustomW] = useState(1200);
  const [customH, setCustomH] = useState(1200);
  const [padding, setPadding] = useState(80);
  const [radius, setRadius] = useState(24);
  const [fit, setFit] = useState<"fit" | "crop">("fit");
  const [shadow, setShadow] = useState(true);
  const [bgMode, setBgMode] = useState<"gradient" | "solid">("gradient");
  const [gradientId, setGradientId] = useState("aurora");
  const [solidColor, setSolidColor] = useState("#f4f4f5");
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<FramedResult[]>([]);
  const [failed, setFailed] = useState<string[]>([]);

  const targetDims = ratio === "custom" ? { w: Math.max(200, customW), h: Math.max(200, customH) } : RATIO_PRESETS[ratio];

  const handleRender = async () => {
    if (files.length === 0) return;
    setProcessing(true);

    try {
      const grad = BG_GRADIENTS.find((g) => g.id === gradientId) ?? BG_GRADIENTS[0];
      const batch = await mapFiles(files, async (file, i): Promise<FramedResult> => {
        const img = await loadImageElement(blobUrl(file));
        const canvas = document.createElement("canvas");
        canvas.width = targetDims.w;
        canvas.height = targetDims.h;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("no-canvas");

        if (bgMode === "gradient") {
          const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
          grad.stops.forEach((c, n) => g.addColorStop(n / (grad.stops.length - 1), c));
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = solidColor;
        }
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const availW = Math.max(40, canvas.width - padding * 2);
        const availH = Math.max(40, canvas.height - padding * 2);
        const pick = fit === "crop" ? Math.max : Math.min;
        const scale = pick(availW / img.naturalWidth, availH / img.naturalHeight);
        const imgW = img.naturalWidth * scale;
        const imgH = img.naturalHeight * scale;
        const boxW = Math.min(imgW, availW);
        const boxH = Math.min(imgH, availH);
        const dx = (canvas.width - boxW) / 2;
        const dy = (canvas.height - boxH) / 2;

        if (shadow && padding > 0) {
          ctx.save();
          ctx.shadowColor = "rgba(0,0,0,0.28)";
          ctx.shadowBlur = Math.max(12, Math.round(canvas.width * 0.04));
          ctx.shadowOffsetY = Math.round(canvas.height * 0.015);
          drawRoundedRect(ctx, dx, dy, boxW, boxH, radius);
          ctx.fillStyle = "#000000";
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        drawRoundedRect(ctx, dx, dy, boxW, boxH, radius);
        ctx.clip();
        ctx.drawImage(img, (canvas.width - imgW) / 2, (canvas.height - imgH) / 2, imgW, imgH);
        ctx.restore();

        const blob = await canvasToBlob(canvas, "image/png");
        return {
          id: `${file.name}-${i}-${Date.now()}`,
          filename: `${stripExtension(file.name)}-${ratio.replace(":", "x")}.png`,
          blob,
          url: blobUrl(blob),
          width: canvas.width,
          height: canvas.height,
        };
      });
      setResults(batch.results);
      setFailed(batch.failed);
    } finally {
      setProcessing(false);
    }
  };

  const zipItems: BatchDownloadItem[] = results.map((r) => ({
    filename: r.filename,
    blob: r.blob,
  }));

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={(next) => { setFiles(next); if (next.length === 0) setResults([]); }} accept="image/jpeg,image/png,image/webp" multiple />

      <div className="rounded-2xl border border-border bg-card shadow-lift p-5 space-y-5">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-medium text-muted-foreground">
              {locale === "bn" ? "রেশিও প্রিসেট" : "Aspect Ratio"}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(["1:1", "4:5", "9:16", "16:9", "custom"] as RatioId[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRatio(r)}
                  className={cn(
                    "h-9 rounded-lg border px-3 text-xs font-semibold cursor-pointer",
                    ratio === r ? "border-primary bg-primary text-primary-foreground" : "border-border bg-muted/40 hover:bg-accent"
                  )}
                >
                  <BnNumber value={r === "custom" ? (locale === "bn" ? "কাস্টম" : "Custom") : r} />
                </button>
              ))}
            </div>
            {ratio === "custom" && (
              <div className="flex gap-2 pt-1">
                <Input type="number" value={customW} onChange={(e) => setCustomW(Number(e.target.value))} placeholder="Width" className="h-8 text-xs" />
                <Input type="number" value={customH} onChange={(e) => setCustomH(Number(e.target.value))} placeholder="Height" className="h-8 text-xs" />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{locale === "bn" ? "প্যাডিং" : "Padding"}</span>
              <span className="font-semibold"><BnNumber value={`${padding}px`} /></span>
            </div>
            <input type="range" min={0} max={220} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="w-full accent-primary cursor-pointer" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{locale === "bn" ? "কর্নার রেডিয়াস" : "Roundness"}</span>
              <span className="font-semibold"><BnNumber value={`${radius}px`} /></span>
            </div>
            <input type="range" min={0} max={80} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-primary cursor-pointer" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-lg bg-muted/60 p-0.5 text-xs">
              <button type="button" onClick={() => setBgMode("gradient")} className={cn("rounded-md px-2.5 py-1 cursor-pointer", bgMode === "gradient" && "bg-card shadow-xs font-medium")}>{locale === "bn" ? "গ্র্যাডিয়েন্ট" : "Gradient"}</button>
              <button type="button" onClick={() => setBgMode("solid")} className={cn("rounded-md px-2.5 py-1 cursor-pointer", bgMode === "solid" && "bg-card shadow-xs font-medium")}>{locale === "bn" ? "সলিড" : "Solid"}</button>
            </div>

            {bgMode === "gradient" ? (
              <div className="flex gap-1.5">
                {BG_GRADIENTS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGradientId(g.id)}
                    title={g.label}
                    className={cn("size-7 rounded-full border-2 cursor-pointer", gradientId === g.id ? "border-foreground scale-110" : "border-border")}
                    style={{ background: g.css }}
                  />
                ))}
              </div>
            ) : (
              <input type="color" value={solidColor} onChange={(e) => setSolidColor(e.target.value)} className="size-7 rounded border border-border cursor-pointer bg-transparent p-0" />
            )}

            <Segmented
              value={fit}
              onChange={setFit}
              options={[
                { id: "fit", label: locale === "bn" ? "পুরো ছবি" : "Whole image" },
                { id: "crop", label: locale === "bn" ? "ক্রপ করে ভরাট" : "Crop to fill" },
              ]}
            />

            <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
              <input type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} className="accent-primary" />
              {locale === "bn" ? "ড্রপ শ্যাডো" : "Drop Shadow"}
            </label>
          </div>

          <Button type="button" onClick={handleRender} disabled={files.length === 0 || processing} className="gap-2">
            {processing ? <Loader2 className="size-4 animate-spin" /> : <Frame className="size-4" />}
            {locale === "bn" ? "ফ্রেম তৈরি করুন" : "Apply frame"}
          </Button>
        </div>
      </div>

      <FailedFiles names={failed} />

      {results.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <div key={item.id} className="rounded-xl border border-border bg-card p-3 space-y-3 shadow-xs">
              <div className="overflow-hidden rounded-lg border border-border/60 bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt={item.filename} className="w-full h-auto object-contain max-h-72" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{item.filename}</p>
                  <p className="text-xs text-muted-foreground">
                    <BnNumber value={`${item.width}×${item.height}`} /> · <BnNumber value={formatBytes(item.blob.size)} />
                  </p>
                </div>
                <Button type="button" size="sm" variant="outline" onClick={() => saveAs(item.blob, item.filename)} className="gap-1.5">
                  <Download className="size-3.5" />
                  PNG
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <BatchDownloadBar items={zipItems} zipFilename="utilbox-framed-images.zip" />
    </div>
  );
}
