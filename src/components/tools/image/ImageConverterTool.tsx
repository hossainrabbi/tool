"use client";

import React, { useState, useSyncExternalStore } from "react";
import { saveAs } from "@/lib/download";
import {
  ArrowRight,
  Download,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import {
  BatchDownloadBar,
  type BatchDownloadItem,
} from "@/components/tools/BatchDownloadBar";
import { FailedFiles, mapFiles } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SendToToolButton } from "@/components/tools/SendToToolButton";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { useI18n } from "@/lib/i18n/context";
import {
  extensionFromMime,
  formatBytes,
  isAvifEncodingSupported,
  keepFormatMime,
  reencodeCleanImage,
  stripExtension,
} from "@/lib/image-utils";
import { cn } from "@/lib/utils";

type OutputFormat = "original" | "image/jpeg" | "image/png" | "image/webp" | "image/avif";

const FORMAT_OPTIONS: Array<{ mime: OutputFormat; label: string }> = [
  { mime: "original", label: "Same" },
  { mime: "image/webp", label: "WEBP" },
  { mime: "image/jpeg", label: "JPG" },
  { mime: "image/png", label: "PNG" },
  { mime: "image/avif", label: "AVIF" },
];

interface ConvertedResult {
  id: string;
  originalName: string;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  outputName: string;
  outputBlob: Blob;
  outputSize: number;
  outputUrl: string;
  width: number;
  height: number;
  mime: string;
}

const emptySubscribe = () => () => {};

export function ImageConverterTool({ mode = "convert" }: { mode?: "convert" | "compress" }) {
  const { locale } = useI18n();
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<OutputFormat>(
    mode === "compress" ? "original" : "image/webp"
  );
  const [quality, setQuality] = useState<number>(80);
  const [maxWidth, setMaxWidth] = useState<string>("");
  const [maxHeight, setMaxHeight] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<ConvertedResult[]>([]);
  const [failed, setFailed] = useState<string[]>([]);

  const avifSupported = useSyncExternalStore(
    emptySubscribe,
    () => isAvifEncodingSupported(),
    () => false
  );

  const handleFilesChange = (next: File[]) => {
    setFiles(next);
    if (next.length === 0) {
      setResults([]);
      setFailed([]);
    }
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    setProcessing(true);


    const parsedMaxW = maxWidth ? Math.max(16, Number(maxWidth)) : undefined;
    const parsedMaxH = maxHeight ? Math.max(16, Number(maxHeight)) : undefined;
    try {
      const batch = await mapFiles(files, async (file, i): Promise<ConvertedResult> => {
        const sourceMime = keepFormatMime(file);
        const targetMime =
          format === "original"
            ? sourceMime
            : format === "image/avif" && !avifSupported
            ? "image/webp"
            : format;
        const out = await reencodeCleanImage(file, {
          targetMime,
          quality: quality / 100,
          maxWidth: parsedMaxW,
          maxHeight: parsedMaxH,
        });
        // Re-encoding an already optimised file can make it bigger: keep the original then.
        const unchanged =
          mode === "compress" &&
          file.type === out.mime &&
          out.width === out.originalWidth &&
          out.height === out.originalHeight &&
          out.blob.size >= file.size;
        const outputBlob = unchanged ? file : out.blob;
        return {
          id: `${file.name}-${i}-${Date.now()}`,
          originalName: file.name,
          originalSize: file.size,
          originalWidth: out.originalWidth,
          originalHeight: out.originalHeight,
          outputName: `${stripExtension(file.name)}.${extensionFromMime(out.mime)}`,
          outputBlob,
          outputSize: outputBlob.size,
          outputUrl: blobUrl(outputBlob),
          width: out.width,
          height: out.height,
          mime: out.mime,
        };
      });
      setResults(batch.results);
      setFailed(batch.failed);
    } finally {
      setProcessing(false);
    }
  };

  const totalOriginal = results.reduce((sum, r) => sum + r.originalSize, 0);
  const totalOutput = results.reduce((sum, r) => sum + r.outputSize, 0);
  const totalDeltaPct =
    totalOriginal > 0
      ? Math.round(((totalOriginal - totalOutput) / totalOriginal) * 100)
      : 0;

  const zipItems: BatchDownloadItem[] = results.map((r) => ({
    filename: r.outputName,
    blob: r.outputBlob,
  }));

  return (
    <div className="space-y-6">
      <Dropzone
        files={files}
        onFilesChange={handleFilesChange}
        accept="image/*"
        multiple
      />

      {/* Settings Panel */}
      <div className="rounded-2xl border border-border bg-card shadow-lift p-5 space-y-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          <span>
            {locale === "bn" ? "সেটিংস" : "Settings"}
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {/* Output Format */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              {locale === "bn" ? "আউটপুট ফরম্যাট" : "Save as"}
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {FORMAT_OPTIONS.map((opt) => {
                const disabled = opt.mime === "image/avif" && !avifSupported;
                const active = format === opt.mime;
                return (
                  <button
                    key={opt.mime}
                    type="button"
                    disabled={disabled}
                    onClick={() => setFormat(opt.mime)}
                    title={
                      disabled
                        ? locale === "bn"
                          ? "এই ব্রাউজার AVIF এনকোডিং সমর্থন করে না"
                          : "AVIF encoding not supported in this browser"
                        : opt.label
                    }
                    className={cn(
                      "h-9 rounded-lg border text-xs font-semibold transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-40",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-muted/40 text-foreground hover:bg-accent"
                    )}
                  >
                    {opt.mime === "original" ? (locale === "bn" ? "একই" : "Same") : opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quality Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="quality-slider"
                className="font-medium text-muted-foreground"
              >
                {locale === "bn" ? "কোয়ালিটি" : "Quality"}
              </label>
              <span className="font-semibold text-foreground">
                <BnNumber value={`${quality}%`} />
              </span>
            </div>
            <input
              id="quality-slider"
              type="range"
              min={10}
              max={100}
              step={1}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer h-9"
            />
          </div>

          {/* Optional Resize */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              {locale === "bn"
                ? "সর্বোচ্চ প্রস্থ / উচ্চতা (ঐচ্ছিক, px)"
                : "Largest width and height in px (optional)"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                min={16}
                placeholder={locale === "bn" ? "প্রস্থ (px)" : "Width"}
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value)}
                className="h-9 text-xs"
              />
              <Input
                type="number"
                min={16}
                placeholder={locale === "bn" ? "উচ্চতা (px)" : "Height"}
                value={maxHeight}
                onChange={(e) => setMaxHeight(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-border/60">
          <Button
            type="button"
            onClick={handleConvert}
            disabled={files.length === 0 || processing}
            className="gap-2"
          >
            {processing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            {processing
              ? locale === "bn"
                ? "কনভার্ট হচ্ছে..."
                : "Converting..."
              : locale === "bn"
              ? mode === "compress" ? "ছবি ছোট করুন" : "রূপান্তর করুন"
              : mode === "compress" ? "Compress photos" : "Convert photos"}
          </Button>
        </div>
      </div>

      {files.some((f) => f.type === "image/png") &&
        (format === "original" || format === "image/png") && (
          <p className="text-xs text-muted-foreground">
            {locale === "bn"
              ? "PNG লসলেস, তাই কোয়ালিটি স্লাইডার কাজ করে না। ছোট ফাইলের জন্য WEBP বেছে নিন।"
              : "PNG is lossless, so the quality slider does not affect it. Choose WEBP for a much smaller file."}
          </p>
        )}
      <FailedFiles names={failed} />

      {/* Results */}
      {results.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => {
            const delta = item.originalSize - item.outputSize;
            const pct =
              item.originalSize > 0
                ? Math.round((delta / item.originalSize) * 100)
                : 0;
            const saved = delta > 0;

            return (
              <div
                key={item.id}
                className="flex flex-col rounded-xl border border-border bg-card p-3.5 shadow-xs"
              >
                <div className="relative overflow-hidden rounded-lg border border-border/60 bg-muted aspect-[16/10]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.outputUrl}
                    alt={item.outputName}
                    className="size-full object-cover"
                  />
                  <span
                    className={cn(
                      "absolute right-2 top-2 rounded-full px-2 py-0.5 text-xs font-semibold shadow-sm",
                      saved
                        ? "bg-success text-card"
                        : "bg-zinc-900/80 text-white"
                    )}
                  >
                    {pct === 0 ? (
                      locale === "bn" ? "আগের মতোই" : "Same size"
                    ) : (
                      <>
                        {saved ? "-" : "+"}
                        <BnNumber value={`${Math.abs(pct)}%`} />
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-3 flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {item.outputName}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <BnNumber value={`${item.originalWidth}×${item.originalHeight}`} />
                    <ArrowRight className="mx-1 inline size-3" />
                    <BnNumber value={`${item.width}×${item.height}`} /> px
                  </p>
                  <p className="mt-1.5 text-xs">
                    <span className="text-muted-foreground line-through">
                      <BnNumber value={formatBytes(item.originalSize)} />
                    </span>
                    <span className="mx-1.5 text-muted-foreground">→</span>
                    <span className="font-semibold text-foreground">
                      <BnNumber value={formatBytes(item.outputSize)} />
                    </span>
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => saveAs(item.outputBlob, item.outputName)}
                  className="mt-3 w-full gap-1.5"
                >
                  <Download className="size-3.5" />
                  {locale === "bn" ? "ডাউনলোড" : "Download"}
                </Button>
                <div className="mt-1.5 flex justify-end">
                  <SendToToolButton
                    blob={item.outputBlob}
                    filename={item.outputName}
                    targetSlug="passport-photo"
                    labelEn="Passport Photo"
                    labelBn="পাসপোর্ট ফটো"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BatchDownloadBar
        items={zipItems}
        zipFilename="utilbox-converted-images.zip"
        summaryText={
          totalDeltaPct > 0 ? (
            <>
              {locale === "bn" ? "মোট সাশ্রয়: " : "Saved "}
              <BnNumber value={`${totalDeltaPct}%`} />
            </>
          ) : undefined
        }
      />
    </div>
  );
}
