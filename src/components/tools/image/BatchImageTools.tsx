"use client";

import React, { useState } from "react";
import { Crop, Loader2, Palette, Stamp } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import { ImageResultGrid, type ImageResult } from "@/components/tools/image/ImageResultGrid";
import { CopyButton, FailedFiles, Field, Panel, Segmented, Select, mapFiles, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { rgbToHsl, toHex } from "@/lib/color";
import {
  canvasToBlob,
  extensionFromMime,
  keepFormatMime,
  loadImageElement,
  stripExtension,
} from "@/lib/image-utils";

function useBatch() {
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<ImageResult[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);

  /** Draws every file on a canvas and exports it in its own format. */
  const run = async (
    suffix: string,
    draw: (img: HTMLImageElement, canvas: HTMLCanvasElement) => CanvasRenderingContext2D
  ) => {
    setProcessing(true);
    const batch = await mapFiles(files, async (file, i): Promise<ImageResult> => {
      const img = await loadImageElement(blobUrl(file));
      const canvas = document.createElement("canvas");
      draw(img, canvas);
      const mime = keepFormatMime(file);
      const blob = await canvasToBlob(canvas, mime, 0.92);
      return {
        id: `${file.name}-${i}-${Date.now()}`,
        filename: `${stripExtension(file.name)}-${suffix}.${extensionFromMime(blob.type || mime)}`,
        blob,
        w: canvas.width,
        h: canvas.height,
      };
    });
    setResults(batch.results);
    setFailed(batch.failed);
    setProcessing(false);
  };

  return {
    files,
    results,
    failed,
    processing,
    run,
    onFilesChange: (next: File[]) => {
      setFiles(next);
      setFailed([]);
      if (next.length === 0) setResults([]);
    },
  };
}

function sized(canvas: HTMLCanvasElement, w: number, h: number) {
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no-canvas");
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

const SIZE_PRESETS = [
  { id: "custom", en: "Custom size", bn: "নিজের মতো", w: 0, h: 0 },
  { id: "fb-post", en: "Facebook / Instagram square", bn: "ফেসবুক / ইনস্টাগ্রাম স্কয়ার", w: 1080, h: 1080 },
  { id: "ig-portrait", en: "Instagram portrait", bn: "ইনস্টাগ্রাম পোর্ট্রেট", w: 1080, h: 1350 },
  { id: "story", en: "Story / Reel", bn: "স্টোরি / রিল", w: 1080, h: 1920 },
  { id: "fb-cover", en: "Facebook cover", bn: "ফেসবুক কভার", w: 1640, h: 624 },
  { id: "yt", en: "YouTube thumbnail", bn: "ইউটিউব থাম্বনেইল", w: 1280, h: 720 },
];

export function ImageResizerTool() {
  const L = useL();
  const batch = useBatch();
  const [width, setWidth] = useState("1080");
  const [height, setHeight] = useState("1080");
  const [preset, setPreset] = useState("custom");
  const [mode, setMode] = useState<"fit" | "crop" | "stretch">("fit");
  const w = Math.min(12000, Math.max(1, Number(width) || 0));
  const h = Math.min(12000, Math.max(1, Number(height) || 0));

  const handleResize = () =>
    batch.run(`${w}x${h}`, (img, canvas) => {
      const { naturalWidth: iw, naturalHeight: ih } = img;
      if (mode === "fit") {
        const ratio = Math.min(w / iw, h / ih);
        const ctx = sized(canvas, iw * ratio, ih * ratio);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        return ctx;
      }
      const ctx = sized(canvas, w, h);
      if (mode === "stretch") ctx.drawImage(img, 0, 0, w, h);
      else {
        const ratio = Math.max(w / iw, h / ih);
        ctx.drawImage(img, (w - iw * ratio) / 2, (h - ih * ratio) / 2, iw * ratio, ih * ratio);
      }
      return ctx;
    });

  return (
    <div className="space-y-6">
      <Dropzone files={batch.files} onFilesChange={batch.onFilesChange} accept="image/*" multiple />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr_1fr]">
          <Field label={L("Preset", "প্রিসেট")}>
            <Select
              value={preset}
              onChange={(e) => {
                setPreset(e.target.value);
                const p = SIZE_PRESETS.find((s) => s.id === e.target.value);
                if (p && p.w > 0) {
                  setWidth(String(p.w));
                  setHeight(String(p.h));
                  setMode("crop");
                }
              }}
            >
              {SIZE_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {L(p.en, p.bn)} {p.w > 0 ? `(${p.w}×${p.h})` : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={L("Width (px)", "প্রস্থ (px)")}>
            <Input type="number" min={1} max={12000} value={width} onChange={(e) => { setWidth(e.target.value); setPreset("custom"); }} />
          </Field>
          <Field label={L("Height (px)", "উচ্চতা (px)")}>
            <Input type="number" min={1} max={12000} value={height} onChange={(e) => { setHeight(e.target.value); setPreset("custom"); }} />
          </Field>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            label={L("How to fit", "কীভাবে বসবে")}
            value={mode}
            onChange={setMode}
            options={[
              { id: "fit", label: L("Keep whole image", "পুরো ছবি রাখুন") },
              { id: "crop", label: L("Crop to fill", "ক্রপ করে ভরাট") },
              { id: "stretch", label: L("Stretch", "টেনে বসান") },
            ]}
          />
          <Button type="button" onClick={handleResize} disabled={batch.files.length === 0 || batch.processing || !Number(width) || !Number(height)} className="gap-2">
            {batch.processing ? <Loader2 className="size-4 animate-spin" /> : <Crop className="size-4" />}
            {L("Resize images", "রিসাইজ করুন")}
          </Button>
        </div>
      </Panel>
      <FailedFiles names={batch.failed} />
      <ImageResultGrid results={batch.results} zipName="utilbox-resized.zip" />
    </div>
  );
}

type Spot = "bottom-right" | "bottom-left" | "top-right" | "center" | "tile";

export function BulkWatermarkTool() {
  const L = useL();
  const batch = useBatch();
  const [text, setText] = useState("© My Shop");
  const [opacity, setOpacity] = useState(50);
  const [size, setSize] = useState(5);
  const [color, setColor] = useState("#ffffff");
  const [spot, setSpot] = useState<Spot>("bottom-right");

  const handleApply = async () => {
    const family = getComputedStyle(document.body).fontFamily;
    await document.fonts.load(`700 40px ${family}`, text);
    await batch.run("watermarked", (img, canvas) => {
      const ctx = sized(canvas, img.naturalWidth, img.naturalHeight);
      const { width: w, height: h } = canvas;
      ctx.drawImage(img, 0, 0);
      const px = Math.max(12, Math.round((Math.min(w, h) * size) / 100));
      ctx.font = `700 ${px}px ${family}`;
      ctx.globalAlpha = opacity / 100;
      ctx.fillStyle = color;
      ctx.strokeStyle = "rgba(0,0,0,0.4)";
      ctx.lineWidth = Math.max(1, px * 0.06);
      ctx.lineJoin = "round";
      ctx.textBaseline = "middle";
      const put = (x: number, y: number) => {
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
      };
      if (spot === "tile") {
        ctx.textAlign = "center";
        ctx.translate(w / 2, h / 2);
        ctx.rotate(-Math.PI / 6);
        const stepX = ctx.measureText(text).width + px * 3;
        const stepY = px * 4;
        const reach = Math.hypot(w, h) / 2 + stepX;
        for (let y = -reach, row = 0; y < reach; y += stepY, row++) {
          for (let x = -reach + (row % 2 ? stepX / 2 : 0); x < reach; x += stepX) put(x, y);
        }
      } else if (spot === "center") {
        ctx.textAlign = "center";
        put(w / 2, h / 2);
      } else {
        ctx.textAlign = spot.endsWith("right") ? "right" : "left";
        put(spot.endsWith("right") ? w - px : px, spot.startsWith("top") ? px : h - px);
      }
      return ctx;
    });
  };

  return (
    <div className="space-y-6">
      <Dropzone files={batch.files} onFilesChange={batch.onFilesChange} accept="image/*" multiple />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L("Watermark text", "ওয়াটারমার্ক টেক্সট")}>
            <Input value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Field label={L("Position", "অবস্থান")}>
            <Select value={spot} onChange={(e) => setSpot(e.target.value as Spot)}>
              <option value="bottom-right">{L("Bottom right", "নিচে ডানে")}</option>
              <option value="bottom-left">{L("Bottom left", "নিচে বামে")}</option>
              <option value="top-right">{L("Top right", "উপরে ডানে")}</option>
              <option value="center">{L("Center", "মাঝখানে")}</option>
              <option value="tile">{L("Repeat across the image", "পুরো ছবিজুড়ে")}</option>
            </Select>
          </Field>
          <Field label={<>{L("Opacity", "অস্বচ্ছতা")}: <BnNumber value={`${opacity}%`} /></>}>
            <input type="range" min={10} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full cursor-pointer accent-primary" />
          </Field>
          <Field label={<>{L("Text size", "লেখার সাইজ")}: <BnNumber value={`${size}%`} /></>}>
            <input type="range" min={2} max={20} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full cursor-pointer accent-primary" />
          </Field>
        </div>
        <div className="flex items-center justify-between gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="size-8 cursor-pointer rounded border border-border bg-transparent p-0" />
            {L("Text color", "লেখার রঙ")}
          </label>
          <Button type="button" onClick={handleApply} disabled={batch.files.length === 0 || batch.processing || !text.trim()} className="gap-2">
            {batch.processing ? <Loader2 className="size-4 animate-spin" /> : <Stamp className="size-4" />}
            {L("Add watermark", "ওয়াটারমার্ক বসান")}
          </Button>
        </div>
      </Panel>
      <FailedFiles names={batch.failed} />
      <ImageResultGrid results={batch.results} zipName="utilbox-watermarked.zip" />
    </div>
  );
}

interface Swatch {
  hex: string;
  rgb: string;
  hsl: string;
  share: number;
}

async function extractPalette(file: File): Promise<Swatch[]> {
  const img = await loadImageElement(blobUrl(file));
  const canvas = document.createElement("canvas");
  const ctx = sized(canvas, 96, 96);
  ctx.drawImage(img, 0, 0, 96, 96);
  const { data } = ctx.getImageData(0, 0, 96, 96);
  // Group similar pixels, but report the real average color of each group.
  const groups = new Map<number, { n: number; r: number; g: number; b: number }>();
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
    const g = groups.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    g.n++;
    g.r += data[i];
    g.g += data[i + 1];
    g.b += data[i + 2];
    groups.set(key, g);
    total++;
  }
  const picked: Array<{ n: number; c: [number, number, number] }> = [];
  for (const g of [...groups.values()].sort((a, b) => b.n - a.n)) {
    const c: [number, number, number] = [g.r / g.n, g.g / g.n, g.b / g.n].map(Math.round) as [number, number, number];
    const near = picked.find((p) => Math.hypot(p.c[0] - c[0], p.c[1] - c[1], p.c[2] - c[2]) < 40);
    if (near) near.n += g.n;
    else if (picked.length < 8) picked.push({ n: g.n, c });
  }
  return picked
    .sort((a, b) => b.n - a.n)
    .map(({ n, c }) => {
      const [h, s, l] = rgbToHsl(...c);
      return {
        hex: toHex(...c),
        rgb: `rgb(${c.join(", ")})`,
        hsl: `hsl(${h}, ${s}%, ${l}%)`,
        share: Math.round((n / total) * 100),
      };
    });
}

export function ColorPaletteExtractorTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [swatches, setSwatches] = useState<Swatch[]>([]);
  const [failed, setFailed] = useState<string[]>([]);

  return (
    <div className="space-y-6">
      <Dropzone
        files={files}
        onFilesChange={async (next) => {
          setFiles(next);
          setSwatches([]);
          setFailed([]);
          if (!next[0]) return;
          try {
            setSwatches(await extractPalette(next[0]));
          } catch {
            setFailed([next[0].name]);
          }
        }}
        accept="image/*"
        multiple={false}
      />
      <FailedFiles names={failed} />
      {swatches.length > 0 && (
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Palette className="size-4 text-primary" />
              {L("Main colors", "প্রধান রঙসমূহ")}
            </span>
            <CopyButton text={swatches.map((s) => s.hex).join(", ")} label={L("Copy all HEX", "সব HEX কপি")} />
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {swatches.map((sw) => (
              <div key={sw.hex} className="overflow-hidden rounded-xl border border-border">
                <div className="h-20" style={{ backgroundColor: sw.hex }} />
                <div className="space-y-1.5 p-3">
                  <p className="flex justify-between font-mono text-sm font-semibold">
                    {sw.hex.toUpperCase()}
                    <span className="text-xs font-normal text-muted-foreground"><BnNumber value={`${sw.share}%`} /></span>
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">{sw.rgb}</p>
                  <p className="font-mono text-xs text-muted-foreground">{sw.hsl}</p>
                  <CopyButton text={sw.hex} className="w-full" />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
