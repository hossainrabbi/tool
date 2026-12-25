"use client";

import React, { useRef, useState, useSyncExternalStore } from "react";
import { NumberInput } from "@/components/tools/digit-input";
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
import { Range } from "@/components/tools/form";
import { FailedFiles, mapFiles } from "@/components/tools/ui";
import { PreviewImage } from "@/components/preview/Preview";
import { Button } from "@/components/ui/button";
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
  /** Nothing smaller came out, so this is the file the user gave. */
  kept: boolean;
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
  /** What the results on screen were made with. */
  const [doneWith, setDoneWith] = useState<{ files: File[]; format: OutputFormat; quality: number; maxWidth: string; maxHeight: string } | null>(null);

  const avifSupported = useSyncExternalStore(
    emptySubscribe,
    () => isAvifEncodingSupported(),
    () => false
  );

  /** Counts up with every start, so an older run that is still going gets dropped. */
  const run = useRef(0);

  const handleFilesChange = (next: File[]) => {
    setFiles(next);
    if (next.length === 0) {
      run.current++;
      setProcessing(false);
      setResults([]);
      setFailed([]);
    }
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    const id = ++run.current;
    setProcessing(true);

    const parsedMaxW = maxWidth ? Math.max(16, Number(maxWidth)) : undefined;
    const parsedMaxH = maxHeight ? Math.max(16, Number(maxHeight)) : undefined;
    try {
      const batch = await mapFiles(files, async (file, i): Promise<ConvertedResult> => {
        if (id !== run.current) throw new Error("Replaced by a newer run");
        const sourceMime = keepFormatMime(file);
        const targetMime =
          format === "original"
            ? sourceMime
            : format === "image/avif" && !avifSupported
            ? "image/webp"
            : format;
        const out = await reencodeCleanImage(file, {
          targetMime,
          // Above 92% a photo looks no better, but is much bigger and slower to save.
          quality: (mode === "compress" ? Math.min(quality, 92) : quality) / 100,
          maxWidth: parsedMaxW,
          maxHeight: parsedMaxH,
          // Photos are often saved at a low quality already, and the slider alone would then change nothing.
          // So every step also has a size to stay under: 90% of the original at the top, 45% at the bottom.
          maxBytes: mode === "compress" ? Math.floor(file.size * (0.4 + quality / 200)) : undefined,
        });
        // Re-encoding an already optimised file can make it bigger, whatever the format: keep the original then.
        const kept =
          mode === "compress" &&
          out.width === out.originalWidth &&
          out.height === out.originalHeight &&
          out.blob.size >= file.size;
        const outputBlob = kept ? file : out.blob;
        return {
          id: `${file.name}-${i}-${Date.now()}`,
          originalName: file.name,
          originalSize: file.size,
          originalWidth: out.originalWidth,
          originalHeight: out.originalHeight,
          outputName: kept ? file.name : `${stripExtension(file.name)}.${extensionFromMime(out.mime)}`,
          outputBlob,
          outputSize: outputBlob.size,
          outputUrl: blobUrl(outputBlob),
          width: out.width,
          height: out.height,
          kept,
        };
      });
      if (id !== run.current) return;
      setResults(batch.results);
      setDoneWith({ files, format, quality, maxWidth, maxHeight });
      setFailed(batch.failed);
    } finally {
      if (id === run.current) setProcessing(false);
    }
  };

  const outdated =
    results.length > 0 && !processing && doneWith !== null &&
    (doneWith.files !== files || doneWith.format !== format || doneWith.quality !== quality || doneWith.maxWidth !== maxWidth || doneWith.maxHeight !== maxHeight);

  const totalOriginal = results.reduce((sum, r) => sum + r.originalSize, 0);
  const totalOutput = results.reduce((sum, r) => sum + r.outputSize, 0);
  // PNG only makes photos bigger, so the compressor does not offer it.
  const formats = FORMAT_OPTIONS.filter((o) => mode !== "compress" || o.mime !== "image/png");

  const change = (before: number, after: number) => {
    const pct = before > 0 ? Math.round((Math.abs(after - before) / before) * 100) : 0;
    if (pct === 0) return locale === "bn" ? "সাইজ একই আছে" : "Same size";
    const smaller = after < before;
    return (
      <>
        <BnNumber value={`${pct}%`} /> {locale === "bn" ? (smaller ? "কমেছে" : "বেড়েছে") : smaller ? "smaller" : "larger"}
      </>
    );
  };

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
            <label className="block text-sm font-medium text-foreground">
              {locale === "bn" ? "আউটপুট ফরম্যাট" : "Save as"}
            </label>
            <div className="grid auto-cols-fr grid-flow-col gap-1.5">
              {formats.map((opt) => {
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
                      "h-10 rounded-lg border text-sm font-semibold transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-40",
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
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">
                {locale === "bn" ? "কোয়ালিটি" : "Quality"}
              </span>
              <span className="font-semibold text-foreground">
                <BnNumber value={`${quality}%`} />
              </span>
            </div>
            <Range min={10} max={100} value={quality} onChange={setQuality} aria-label={locale === "bn" ? "কোয়ালিটি" : "Quality"} />
          </div>

          {/* Optional Resize */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              {locale === "bn"
                ? "সর্বোচ্চ প্রস্থ / উচ্চতা (px)"
                : "Largest width and height (px)"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <NumberInput
                min={16}
                placeholder={locale === "bn" ? "প্রস্থ (px)" : "Width"}
                value={maxWidth}
                onChange={setMaxWidth}
                className="h-10 text-sm"
              />
              <NumberInput
                min={16}
                placeholder={locale === "bn" ? "উচ্চতা (px)" : "Height"}
                value={maxHeight}
                onChange={setMaxHeight}
                className="h-10 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 border-t border-border/60 pt-3">
          <p role="status" className="text-sm text-muted-foreground">
            {outdated && (locale === "bn" ? "নতুন ফল পেতে বাটনে চাপুন।" : "Press the button to update the results.")}
          </p>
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
          <p className="text-sm text-muted-foreground">
            {locale === "bn"
              ? "PNG লসলেস, তাই কোয়ালিটি স্লাইডার কাজ করে না। ছোট ফাইলের জন্য WEBP বেছে নিন।"
              : "PNG is lossless, so the quality slider does not affect it. Choose WEBP for a much smaller file."}
          </p>
        )}
      <FailedFiles names={failed} />

      {/* Results */}
      {results.length > 0 && (
        <div aria-busy={processing} className={cn("grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3", processing && "opacity-60")}>
          {results.map((item) => {
            const saved = item.outputSize < item.originalSize;
            const grew = item.outputSize > item.originalSize;

            return (
              <div
                key={item.id}
                className="flex flex-col rounded-xl border border-border bg-card p-3.5 shadow-xs"
              >
                <div className="relative overflow-hidden rounded-lg border border-border/60 bg-muted aspect-[16/10]">
                  <PreviewImage items={[{ name: item.outputName, url: item.outputUrl }]} className="size-full" cover />
                  <span
                    className={cn(
                      "pointer-events-none absolute right-2 top-2 rounded-full px-3 py-1 text-sm font-bold shadow-sm",
                      saved
                        ? "bg-success text-card"
                        : grew
                          ? "bg-destructive text-destructive-foreground"
                          : "bg-zinc-900 text-white"
                    )}
                  >
                    {change(item.originalSize, item.outputSize)}
                  </span>
                </div>

                <div className="mt-3 flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {item.outputName}
                  </p>
                  <dl className="mt-2.5 grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-muted px-3 py-2">
                      <dt className="text-xs text-muted-foreground">{locale === "bn" ? "আগে ছিল" : "Before"}</dt>
                      <dd className="font-semibold text-foreground"><BnNumber value={formatBytes(item.originalSize)} /></dd>
                    </div>
                    <div className="rounded-lg bg-muted px-3 py-2">
                      <dt className="text-xs text-muted-foreground">{locale === "bn" ? "এখন" : "Now"}</dt>
                      <dd className={cn("font-bold", saved ? "text-success" : grew ? "text-destructive" : "text-foreground")}><BnNumber value={formatBytes(item.outputSize)} /></dd>
                    </div>
                  </dl>
                  <p className="mt-2 text-sm text-muted-foreground">
                    <BnNumber value={`${item.originalWidth}×${item.originalHeight}`} />
                    {(item.width !== item.originalWidth || item.height !== item.originalHeight) && (
                      <>
                        <ArrowRight className="mx-1 inline size-3.5" />
                        <BnNumber value={`${item.width}×${item.height}`} />
                      </>
                    )}{" "}
                    px
                  </p>
                  {item.kept && (
                    <p className="mt-2 text-sm">
                      {locale === "bn"
                        ? "ছবিটি এই ফরম্যাটে আর ছোট হয়নি, তাই আসল ফাইলই রাখা হয়েছে। WEBP বেছে দেখুন।"
                        : "This format could not make it any smaller, so you get your original file. Try WEBP."}
                    </p>
                  )}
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
          totalOutput < totalOriginal ? (
            <>
              <BnNumber value={formatBytes(totalOriginal)} /> → <BnNumber value={formatBytes(totalOutput)} />, {change(totalOriginal, totalOutput)}
            </>
          ) : undefined
        }
      />
    </div>
  );
}
