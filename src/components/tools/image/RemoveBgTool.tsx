"use client";

import React, { useRef, useState } from "react";
import { saveAs } from "@/lib/download";
import {
  AlertCircle,
  Download,
  Eraser,
  Loader2,
  Palette,
} from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import {
  BatchDownloadBar,
  type BatchDownloadItem,
} from "@/components/tools/BatchDownloadBar";
import { Button } from "@/components/ui/button";
import { SendToToolButton } from "@/components/tools/SendToToolButton";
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

interface BgResult {
  id: string;
  originalName: string;
  transparentBlob: Blob;
  transparentUrl: string;
  finalBlob: Blob;
  finalUrl: string;
  outputName: string;
}

const BG_PRESETS = [
  { id: "transparent", color: "transparent", labelEn: "Transparent", labelBn: "স্বচ্ছ" },
  { id: "white", color: "#ffffff", labelEn: "White", labelBn: "সাদা" },
  { id: "blue", color: "#1d4ed8", labelEn: "Passport Blue", labelBn: "পাসপোর্ট নীল" },
  { id: "sky", color: "#dbeafe", labelEn: "Soft Blue", labelBn: "হালকা নীল" },
];

async function applyBackgroundColor(
  transparentBlob: Blob,
  bgColor: string
): Promise<Blob> {
  if (bgColor === "transparent") return transparentBlob;

  const url = blobUrl(transparentBlob);
  const img = await loadImageElement(url);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return transparentBlob;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  return await canvasToBlob(canvas, "image/png", 0.95);
}

export function RemoveBgTool() {
  const { locale } = useI18n();
  const [files, setFiles] = useState<File[]>([]);
  const [selectedBg, setSelectedBg] = useState<string>("transparent");
  const [customColor, setCustomColor] = useState<string>("#0ea5e9");
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [progressStage, setProgressStage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<BgResult[]>([]);

  const handleFilesChange = (next: File[]) => {
    setFiles(next);
    setError(null);
    if (next.length === 0) {
      setResults([]);
    }
  };

  const handleRemoveBg = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setError(null);
    setProgress(5);
    setProgressStage(
      locale === "bn"
        ? "মডেল লোড হচ্ছে (প্রথমবার প্রায় ১০০ MB)..."
        : "Loading the model (about 100 MB the first time)..."
    );

    try {
      // Lazy-load @imgly/background-removal ONLY when requested
      const { removeBackground } = await import("@imgly/background-removal");

      const processed: BgResult[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const baseProgress = (i / files.length) * 100;
        const slice = 100 / files.length;

        const transparentBlob = await removeBackground(file, {
          progress: (key: string, current: number, total: number) => {
            const ratio = total > 0 ? Math.min(1, current / total) : 0;
            setProgress(Math.round(baseProgress + ratio * slice));
            if (key.includes("fetch")) {
              setProgressStage(
                locale === "bn"
                  ? "WASM/ONNX মডেল ডাউনলোড হচ্ছে..."
                  : "Downloading WASM/ONNX model..."
              );
            } else {
              setProgressStage(
                locale === "bn"
                  ? `ছবি প্রসেস হচ্ছে (${i + 1}/${files.length})...`
                  : `Processing image (${i + 1}/${files.length})...`
              );
            }
          },
        });

        const finalBlob = await applyBackgroundColor(transparentBlob, selectedBg);
        const transparentUrl = blobUrl(transparentBlob);
        const finalUrl =
          selectedBg === "transparent"
            ? transparentUrl
            : blobUrl(finalBlob);

        processed.push({
          id: `${file.name}-${i}-${Date.now()}`,
          originalName: file.name,
          transparentBlob,
          transparentUrl,
          finalBlob,
          finalUrl,
          outputName: `${stripExtension(file.name)}-nobg.png`,
        });
      }

      setProgress(100);
      setResults(processed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : locale === "bn"
          ? "ব্যাকগ্রাউন্ড সরাতে সমস্যা হয়েছে।"
          : "Failed to remove background."
      );
    } finally {
      setProcessing(false);
    }
  };

  const colorRequest = useRef(0);

  const handleChangeBgColor = async (color: string) => {
    const request = ++colorRequest.current;
    setSelectedBg(color);
    if (results.length === 0) return;

    const updated: BgResult[] = [];
    for (const r of results) {
      const nextBlob = await applyBackgroundColor(r.transparentBlob, color);
      const nextUrl =
        color === "transparent"
          ? r.transparentUrl
          : blobUrl(nextBlob);
      updated.push({
        ...r,
        finalBlob: nextBlob,
        finalUrl: nextUrl,
      });
    }
    // Dragging the colour picker fires many changes; only the last one counts.
    if (request === colorRequest.current) setResults(updated);
  };

  const zipItems: BatchDownloadItem[] = results.map((r) => ({
    filename: r.outputName,
    blob: r.finalBlob,
  }));

  return (
    <div className="space-y-6">
      <Dropzone
        files={files}
        onFilesChange={handleFilesChange}
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={processing}
      />

      {/* Background Color Replacement & Action Bar */}
      <div className="rounded-2xl border border-border bg-card shadow-lift p-5 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Palette className="size-3.5" />
              <span>
                {locale === "bn"
                  ? "ব্যাকগ্রাউন্ড রঙ নির্বাচন করুন"
                  : "Replacement Background"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {BG_PRESETS.map((preset) => {
                const active = selectedBg === preset.color;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleChangeBgColor(preset.color)}
                    className={cn(
                      "inline-flex h-8 items-center gap-2 rounded-lg border px-2.5 text-xs font-medium transition-all cursor-pointer",
                      active
                        ? "border-foreground bg-accent text-foreground ring-1 ring-foreground/20"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span
                      className="size-3.5 rounded-full border border-border/80 shrink-0"
                      style={
                        preset.color === "transparent"
                          ? {
                              backgroundImage:
                                "linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)",
                              backgroundSize: "6px 6px",
                              backgroundPosition: "0 0, 0 3px, 3px -3px, -3px 0",
                            }
                          : { backgroundColor: preset.color }
                      }
                    />
                    <span>{locale === "bn" ? preset.labelBn : preset.labelEn}</span>
                  </button>
                );
              })}

              <label className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground">
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    handleChangeBgColor(e.target.value);
                  }}
                  className="size-4 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span>{locale === "bn" ? "কাস্টম" : "Custom"}</span>
              </label>
            </div>
          </div>

          <Button
            type="button"
            onClick={handleRemoveBg}
            disabled={files.length === 0 || processing}
            className="gap-2 shrink-0 self-start sm:self-end"
          >
            {processing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Eraser className="size-4" />
            )}
            {processing
              ? locale === "bn"
                ? "প্রসেস হচ্ছে..."
                : "Processing..."
              : locale === "bn"
              ? "ব্যাকগ্রাউন্ড সরান"
              : "Remove Background"}
          </Button>
        </div>

        {/* Progress Bar */}
        {processing && (
          <div className="space-y-2 pt-2 border-t border-border/60">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{progressStage}</span>
              <span className="font-semibold text-foreground">
                <BnNumber value={`${progress}%`} />
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-foreground transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Results Grid */}
      {results.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <div
              key={item.id}
              className="flex flex-col rounded-xl border border-border bg-card p-3.5 shadow-xs"
            >
              <div
                className="relative overflow-hidden rounded-lg border border-border/60 aspect-square flex items-center justify-center"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)",
                  backgroundSize: "16px 16px",
                  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.finalUrl}
                  alt={item.outputName}
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {item.outputName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PNG · <BnNumber value={formatBytes(item.finalBlob.size)} />
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => saveAs(item.finalBlob, item.outputName)}
                  className="gap-1.5 shrink-0"
                >
                  <Download className="size-3.5" />
                  {locale === "bn" ? "ডাউনলোড" : "Save"}
                </Button>
              </div>
              <div className="mt-2 pt-2 border-t border-border/50 flex justify-end">
                <SendToToolButton
                  blob={item.finalBlob}
                  filename={item.outputName}
                  targetSlug="passport-photo"
                  labelEn="Send to Passport Photo"
                  labelBn="পাসপোর্ট ফটোতে পাঠান"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <BatchDownloadBar
        items={zipItems}
        zipFilename="utilbox-removed-bg.zip"
      />
    </div>
  );
}
