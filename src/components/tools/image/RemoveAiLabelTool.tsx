"use client";

import React, { useState } from "react";
import { saveAs } from "@/lib/download";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import {
  BatchDownloadBar,
  type BatchDownloadItem,
} from "@/components/tools/BatchDownloadBar";
import { FailedFiles, mapFiles } from "@/components/tools/ui";
import { PreviewImage } from "@/components/preview/Preview";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { useI18n } from "@/lib/i18n/context";
import {
  extensionFromMime,
  formatBytes,
  inspectImageMetadata,
  reencodeCleanImage,
  stripExtension,
  type ImageMetadataReport,
} from "@/lib/image-utils";

interface CleanedResult {
  id: string;
  originalName: string;
  originalSize: number;
  report: ImageMetadataReport;
  outputBlob: Blob;
  outputName: string;
  outputSize: number;
  outputUrl: string;
  width: number;
  height: number;
}

export function RemoveAiLabelTool() {
  const { locale } = useI18n();
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<CleanedResult[]>([]);
  const [failed, setFailed] = useState<string[]>([]);

  const handleFilesChange = (next: File[]) => {
    setFiles(next);
    if (next.length === 0) {
      setResults([]);
    }
  };

  const handleProcess = async () => {
    if (files.length === 0) return;
    setProcessing(true);


    try {
      const batch = await mapFiles(files, async (file, i): Promise<CleanedResult> => {
        const report = await inspectImageMetadata(file);
        const cleaned = await reencodeCleanImage(file, { quality: 0.94 });
        return {
          id: `${file.name}-${file.size}-${i}`,
          originalName: file.name,
          originalSize: file.size,
          report,
          outputBlob: cleaned.blob,
          outputName: `${stripExtension(file.name)}-clean.${extensionFromMime(cleaned.mime)}`,
          outputSize: cleaned.blob.size,
          outputUrl: blobUrl(cleaned.blob),
          width: cleaned.width,
          height: cleaned.height,
        };
      });
      setResults(batch.results);
      setFailed(batch.failed);
    } finally {
      setProcessing(false);
    }
  };

  const totalTagsRemoved = results.reduce(
    (sum, r) => sum + r.report.totalTags,
    0
  );

  const zipItems: BatchDownloadItem[] = results.map((r) => ({
    filename: r.outputName,
    blob: r.outputBlob,
  }));

  return (
    <div className="space-y-6">
      <Dropzone
        files={files}
        onFilesChange={handleFilesChange}
        accept="image/jpeg,image/png,image/webp"
        multiple
        title={
          locale === "bn"
            ? "JPG, PNG বা WebP ছবি এখানে দিন"
            : "Drop JPG, PNG, or WebP images here"
        }
        subtitle={
          locale === "bn"
            ? "EXIF, XMP, IPTC, C2PA এবং AI-জেনারেটেড মেটাডেটা ব্রাউজারেই সম্পূর্ণ মুছে ফেলা হবে"
            : "EXIF, XMP, IPTC, C2PA, and AI-generation tags are stripped cleanly in your browser"
        }
      />

      {files.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card shadow-lift p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-success shrink-0" />
            <span>
              {locale === "bn"
                ? "ছবিটি নতুন করে সেভ করা হয়, তাই ফাইলের ভেতরের মেটাডেটা থাকে না। ছবির ভেতরের অদৃশ্য ওয়াটারমার্ক এতে মোছে না।"
                : "The image is saved again without its embedded metadata. Invisible watermarks inside the picture itself are not affected."}
            </span>
          </div>

          <Button
            type="button"
            onClick={handleProcess}
            disabled={processing}
            className="gap-2"
          >
            {processing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            {processing
              ? locale === "bn"
                ? "মেটাডেটা মুছা হচ্ছে..."
                : "Stripping Metadata..."
              : locale === "bn"
              ? "মেটাডেটা ও AI লেবেল মুছুন"
              : "Strip Metadata & AI Labels"}
          </Button>
        </div>
      )}

      <FailedFiles names={failed} />

      {/* Results Grid */}
      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground">
            {locale === "bn"
              ? "প্রসেসড ফলাফল (আগে বনাম পরে)"
              : "Results Summary (Before vs After)"}
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            {results.map((item) => {
              const delta = item.originalSize - item.outputSize;
              const savedPct =
                item.originalSize > 0
                  ? Math.round((delta / item.originalSize) * 100)
                  : 0;

              return (
                <div
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-border bg-card shadow-lift p-4 shadow-xs"
                >
                  <div className="flex items-start gap-3.5">
                    <PreviewImage items={[{ name: item.outputName, url: item.outputUrl }]} className="size-20 shrink-0 rounded-lg border border-border bg-muted" cover />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {item.outputName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        <BnNumber value={`${item.width}×${item.height}`} /> px ·{" "}
                        {item.report.format}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {item.report.hasAiSignals ? (
                          <Badge variant="warning">
                            <AlertTriangle className="size-2.5" />
                            {locale === "bn"
                              ? "AI/C2PA ট্যাগ মুছে ফেলা হয়েছে"
                              : "AI/C2PA tag stripped"}
                          </Badge>
                        ) : (
                          <Badge variant="instant">
                            <CheckCircle2 className="size-2.5" />
                            {locale === "bn" ? "পরিষ্কার" : "Cleaned"}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Metadata details */}
                  <div className="mt-4 rounded-lg border border-border/70 bg-muted/30 p-3 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        {locale === "bn" ? "সনাক্তকৃত ট্যাগ:" : "Detected & removed:"}
                      </span>
                      <span className="font-semibold text-foreground">
                        <BnNumber value={item.report.totalTags} />{" "}
                        {locale === "bn" ? "টি" : "tags"}
                      </span>
                    </div>

                    {item.report.tags.length > 0 ? (
                      <ul className="space-y-1 text-xs text-muted-foreground">
                        {item.report.tags.map((tag, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span
                              className={
                                tag.aiRelated
                                  ? "size-1.5 rounded-full bg-amber-500 shrink-0"
                                  : "size-1.5 rounded-full bg-success shrink-0"
                              }
                            />
                            <span className="font-medium text-foreground">
                              {tag.type}:
                            </span>
                            <span className="truncate">{tag.label}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        {locale === "bn"
                          ? "কোনো অতিরিক্ত EXIF/XMP/AI হেডার পাওয়া যায়নি; ছবিটি তবুও নিরাপদভাবে রি-এনকোড করা হয়েছে।"
                          : "No EXIF/XMP/AI headers found; image was still cleanly re-encoded for safety."}
                      </p>
                    )}
                  </div>

                  {/* Size comparison + single download */}
                  <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-border/60">
                    <div className="text-sm">
                      <span className="text-foreground">
                        {locale === "bn" ? "আগে " : "Before "}
                        <BnNumber value={formatBytes(item.originalSize)} />
                      </span>
                      <span className="mx-1.5 text-muted-foreground">→</span>
                      <span className="font-semibold text-foreground">
                        {locale === "bn" ? "এখন " : "Now "}
                        <BnNumber value={formatBytes(item.outputSize)} />
                      </span>
                      {savedPct > 0 && (
                        <span className="ml-1.5 text-xs font-medium text-success">
                          (-<BnNumber value={`${savedPct}%`} />)
                        </span>
                      )}
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => saveAs(item.outputBlob, item.outputName)}
                      className="gap-1.5"
                    >
                      <Download className="size-3.5" />
                      {locale === "bn" ? "ডাউনলোড" : "Download"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <BatchDownloadBar
        items={zipItems}
        zipFilename="utilbox-clean-images.zip"
        summaryText={
          locale === "bn" ? (
            <>
              <BnNumber value={totalTagsRemoved} /> টি মেটাডেটা ট্যাগ মুছে ফেলা হয়েছে
            </>
          ) : (
            <>
              <BnNumber value={totalTagsRemoved} /> metadata tags removed
            </>
          )
        }
      />
    </div>
  );
}
