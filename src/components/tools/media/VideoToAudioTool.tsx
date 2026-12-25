"use client";

import React, { useState } from "react";
import { saveAs } from "@/lib/download";
import { Download, Loader2, Music } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import {
  BatchDownloadBar,
  type BatchDownloadItem,
} from "@/components/tools/BatchDownloadBar";
import { FFmpegStatusBanner } from "@/components/tools/media/FFmpegStatusBanner";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { useI18n } from "@/lib/i18n/context";
import { useFFmpeg } from "@/hooks/useFFmpeg";
import { formatBytes, stripExtension } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

type AudioFormat = "mp3" | "wav" | "aac";
type Bitrate = "128k" | "192k" | "320k";

interface AudioResult {
  id: string;
  originalName: string;
  outputName: string;
  format: AudioFormat;
  blob: Blob;
  url: string;
}

const MIME_BY_FORMAT: Record<AudioFormat, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  aac: "audio/aac",
};

export function VideoToAudioTool() {
  const { locale } = useI18n();
  const engine = useFFmpeg();

  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<AudioFormat>("mp3");
  const [bitrate, setBitrate] = useState<Bitrate>("192k");
  const [results, setResults] = useState<AudioResult[]>([]);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setResults([]);
    const codec =
      format === "mp3"
        ? ["-codec:a", "libmp3lame", "-b:a", bitrate]
        : format === "wav"
        ? ["-codec:a", "pcm_s16le"]
        : ["-codec:a", "aac", "-b:a", bitrate];

    await engine.run(async (exec) => {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const blob = await exec({
          file,
          args: (input, output) => ["-i", input, "-vn", ...codec, output],
          outputExt: format,
          mime: MIME_BY_FORMAT[format],
        }).catch((err: unknown) => {
          throw new Error(`${file.name}: ${err instanceof Error ? err.message : String(err)}`);
        });
        // Show each track as soon as it is ready; a later failure keeps earlier results.
        setResults((prev) => [
          ...prev,
          {
            id: `${file.name}-${i}-${Date.now()}`,
            originalName: file.name,
            outputName: `${stripExtension(file.name)}.${format}`,
            format,
            blob,
            url: blobUrl(blob),
          },
        ]);
      }
    });
  };

  const zipItems: BatchDownloadItem[] = results.map((r) => ({
    filename: r.outputName,
    blob: r.blob,
  }));

  return (
    <div className="space-y-6">
      <Dropzone
        files={files}
        onFilesChange={(next) => {
          setFiles(next);
          engine.clearError();
          if (next.length === 0) setResults([]);
        }}
        accept="video/*,.mkv,.mov"
        multiple
        maxSizeMB={300}
        showPreviews={false}
        title={
          locale === "bn"
            ? "এক বা একাধিক ভিডিও ফাইল দিন"
            : "Drop one or multiple video files"
        }
        subtitle={
          locale === "bn"
            ? "MP3, WAV অথবা AAC অডিও হিসেবে এক্সপোর্ট করুন"
            : "Export clean audio tracks as MP3, WAV, or AAC"
        }
      />

      <div className="rounded-2xl border border-border bg-card shadow-lift p-5 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {/* Format */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted-foreground">
              {locale === "bn" ? "অডিও ফরম্যাট" : "Output Format"}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["mp3", "wav", "aac"] as AudioFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={cn(
                    "h-9 rounded-lg border text-xs font-semibold uppercase cursor-pointer transition-all",
                    format === fmt
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted/40 hover:bg-accent"
                  )}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Bitrate */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted-foreground">
              {locale === "bn" ? "বিটরেট (কোয়ালিটি)" : "Bitrate (Quality)"}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["128k", "192k", "320k"] as Bitrate[]).map((br) => (
                <button
                  key={br}
                  type="button"
                  disabled={format === "wav"}
                  onClick={() => setBitrate(br)}
                  className={cn(
                    "h-9 rounded-lg border text-xs font-semibold cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed",
                    bitrate === br && format !== "wav"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted/40 hover:bg-accent"
                  )}
                >
                  <BnNumber value={br.replace("k", " kbps")} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-border/60 pt-3">
          <Button
            type="button"
            onClick={handleConvert}
            disabled={files.length === 0 || engine.busy}
            className="gap-2"
          >
            {engine.busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Music className="size-4" />
            )}
            {engine.busy
              ? locale === "bn"
                ? "কনভার্ট হচ্ছে..."
                : "Converting..."
              : locale === "bn"
              ? "অডিওতে কনভার্ট করুন"
              : "Convert to Audio"}
          </Button>
        </div>
      </div>

      <FFmpegStatusBanner engine={engine} />

      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border bg-card shadow-lift p-4 space-y-3 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {item.outputName}
                  </p>
                  <p className="text-xs text-muted-foreground uppercase">
                    {item.format} · <BnNumber value={formatBytes(item.blob.size)} />
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => saveAs(item.blob, item.outputName)}
                  className="gap-1.5"
                >
                  <Download className="size-3.5" />
                  {locale === "bn" ? "ডাউনলোড" : "Download"}
                </Button>
              </div>
              <audio controls src={item.url} className="w-full h-9" />
            </div>
          ))}
        </div>
      )}

      <BatchDownloadBar
        items={zipItems}
        zipFilename="utilbox-audio-tracks.zip"
      />
    </div>
  );
}
