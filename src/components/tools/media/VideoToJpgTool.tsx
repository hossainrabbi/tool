"use client";

import React, { useRef, useState } from "react";
import { saveAs } from "@/lib/download";
import {
  Camera,
  Download,
  Film,
  Images,
  Loader2,
  Trash2,
} from "lucide-react";
import { useConfirm } from "@/components/shared/Confirm";
import { Dropzone } from "@/components/tools/Dropzone";
import {
  BatchDownloadBar,
  type BatchDownloadItem,
} from "@/components/tools/BatchDownloadBar";
import { durationHandlers } from "@/components/tools/media/TrimRange";
import { ErrorNote } from "@/components/tools/ui";
import { PreviewImage } from "@/components/preview/Preview";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { useI18n } from "@/lib/i18n/context";
import { formatTime } from "@/hooks/useFFmpeg";
import { canvasToBlob, formatBytes, stripExtension } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

interface ExtractedFrame {
  id: string;
  label: string;
  timestamp: number;
  filename: string;
  blob: Blob;
  url: string;
}

/** Keeps memory use reasonable on phones. */
const MAX_FRAMES = 200;

type ExtractMode = "current" | "interval" | "ends";

export function VideoToJpgTool() {
  const { locale } = useI18n();
  const confirm = useConfirm();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [mode, setMode] = useState<ExtractMode>("current");
  const [intervalSec, setIntervalSec] = useState<number>(2);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [processing, setProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [frames, setFrames] = useState<ExtractedFrame[]>([]);

  const videoUrl = blobUrl(files[0]);

  const baseName = files[0] ? stripExtension(files[0].name) : "frame";

  const clearFrames = () => {
    setFrames([]);
  };

  const capture = async (video: HTMLVideoElement, label?: string): Promise<ExtractedFrame> => {
    if (!video.videoWidth) throw new Error("no-picture");
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no-canvas");
    ctx.drawImage(video, 0, 0);
    const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
    const ts = video.currentTime;
    return {
      id: `${Date.now()}-${Math.random()}`,
      label: label ?? formatTime(ts),
      timestamp: ts,
      filename: `${baseName}-${ts.toFixed(1).replace(".", "_")}s.jpg`,
      blob,
      url: blobUrl(blob),
    };
  };

  const seek = (video: HTMLVideoElement, time: number) =>
    new Promise<void>((resolve, reject) => {
      const done = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(() => {
        video.removeEventListener("seeked", done);
        reject(new Error("seek-timeout"));
      }, 15000);
      video.addEventListener("seeked", done, { once: true });
      video.currentTime = time;
    });

  const extract = async (points: Array<{ time: number; label?: string }>, append: boolean) => {
    const video = videoRef.current;
    if (!video) return;
    setProcessing(true);
    setError(null);
    setProgress(0);
    if (!append) setFrames([]);
    try {
      video.pause();
      for (let i = 0; i < points.length; i++) {
        await seek(video, points[i].time);
        const frame = await capture(video, points[i].label);
        setFrames((prev) => [...prev, frame]);
        setProgress(Math.round(((i + 1) / points.length) * 100));
      }
    } catch {
      setError(readError);
    } finally {
      setProcessing(false);
    }
  };

  const readError =
    locale === "bn"
      ? "এই ভিডিওর ছবি পড়া যাচ্ছে না। আগে MP4 (H.264) ফরম্যাটে রূপান্তর করে নিন।"
      : "Your browser cannot read frames from this video. Convert it to MP4 (H.264) first.";

  const handleCaptureCurrent = async () => {
    const video = videoRef.current;
    if (!video) return;
    setError(null);
    try {
      const frame = await capture(video);
      setFrames((prev) => [...prev, frame]);
    } catch {
      setError(readError);
    }
  };

  const frameCount = Math.min(MAX_FRAMES, Math.floor(duration / intervalSec) + 1);

  const handleExtractInterval = () =>
    extract(
      Array.from({ length: frameCount }, (_, i) => ({
        time: Math.min(i * intervalSec, Math.max(0, duration - 0.05)),
      })),
      false
    );

  const handleExtractEnds = () =>
    extract(
      [
        { time: 0.001, label: locale === "bn" ? "প্রথম ফ্রেম" : "First frame" },
        {
          time: Math.max(0, duration - 0.05),
          label: locale === "bn" ? "শেষ ফ্রেম" : "Last frame",
        },
      ],
      false
    );

  const zipItems: BatchDownloadItem[] = frames.map((f) => ({
    filename: f.filename,
    blob: f.blob,
  }));

  return (
    <div className="space-y-6">
      <Dropzone
        files={files}
        onFilesChange={(next) => {
          setFiles(next);
          clearFrames();
          setDuration(0);
          setCurrentTime(0);
          setError(null);
        }}
        accept="video/*,.mov"
        multiple={false}
        maxSizeMB={250}
        showPreviews={false}
        title={
          locale === "bn"
            ? "ভিডিও ফাইল এখানে দিন (MP4, WebM, MOV)"
            : "Drop a video file here (MP4, WebM, MOV)"
        }
        subtitle={
          locale === "bn"
            ? "ফ্রেম সরাসরি আপনার ব্রাউজারেই আলাদা হবে"
            : "Frames are extracted locally inside your browser"
        }
      />

      {videoUrl && (
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          {/* Video Preview */}
          <div className="rounded-2xl border border-border bg-card shadow-lift p-4 space-y-3">
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              playsInline
              {...durationHandlers(setDuration)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              className="w-full rounded-lg bg-black max-h-[380px]"
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Film className="size-3.5" />
                <BnNumber value={formatTime(currentTime)} /> /{" "}
                <BnNumber value={formatTime(duration)} />
              </span>
              <span>
                <BnNumber value={formatBytes(files[0]?.size ?? 0)} />
              </span>
            </div>
          </div>

          {/* Extraction Controls */}
          <div className="rounded-2xl border border-border bg-card shadow-lift p-5 space-y-5 h-fit">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-muted-foreground">
                {locale === "bn" ? "ফ্রেম নেওয়ার মোড" : "Extraction Mode"}
              </label>
              <div className="grid gap-2">
                {(
                  [
                    {
                      id: "current" as const,
                      en: "Capture Current Frame",
                      bn: "বর্তমান ফ্রেম ক্যাপচার করুন",
                    },
                    {
                      id: "interval" as const,
                      en: "1 Frame Every X Seconds",
                      bn: "প্রতি X সেকেন্ডে ১টি ফ্রেম",
                    },
                    {
                      id: "ends" as const,
                      en: "First & Last Frame",
                      bn: "প্রথম ও শেষ ফ্রেম",
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMode(opt.id)}
                    className={cn(
                      "rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-all cursor-pointer",
                      mode === opt.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-muted/30 text-foreground hover:bg-accent"
                    )}
                  >
                    {locale === "bn" ? opt.bn : opt.en}
                  </button>
                ))}
              </div>
            </div>

            {mode === "interval" && (
              <div className="space-y-2 border-t border-border/60 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {locale === "bn" ? "বিরতি (সেকেন্ড)" : "Interval (seconds)"}
                  </span>
                  <span className="font-semibold text-foreground">
                    <BnNumber value={`${intervalSec}s`} />
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 5, 10].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setIntervalSec(sec)}
                      className={cn(
                        "h-8 rounded-lg border text-xs font-semibold cursor-pointer",
                        intervalSec === sec
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-muted/40 hover:bg-accent"
                      )}
                    >
                      <BnNumber value={`${sec}s`} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Button
              type="button"
              onClick={
                mode === "current"
                  ? handleCaptureCurrent
                  : mode === "interval"
                  ? handleExtractInterval
                  : handleExtractEnds
              }
              disabled={processing || (mode !== "current" && duration === 0)}
              className="w-full gap-2"
            >
              {processing ? (
                <Loader2 className="size-4 animate-spin" />
              ) : mode === "current" ? (
                <Camera className="size-4" />
              ) : (
                <Images className="size-4" />
              )}
              {mode === "current"
                ? locale === "bn"
                  ? "এই ফ্রেমটি সেভ করুন"
                  : "Capture Current Frame"
                : locale === "bn"
                ? "ফ্রেম বের করুন"
                : "Extract Frames"}
            </Button>

            {mode === "interval" && duration > 0 && (
              <p className="text-xs text-muted-foreground">
                <BnNumber value={frameCount} />{" "}
                {locale === "bn" ? "টি ফ্রেম পাওয়া যাবে।" : "frames will be saved."}
              </p>
            )}
          </div>
        </div>
      )}

      {processing && mode !== "current" && (
        <p role="status" className="text-xs text-muted-foreground">
          {locale === "bn" ? "ফ্রেম নেওয়া হচ্ছে" : "Extracting frames"} <BnNumber value={`${progress}%`} />
        </p>
      )}
      <ErrorNote>{error}</ErrorNote>

      {frames.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">
              {locale === "bn" ? "সংগৃহীত ফ্রেমসমূহ" : "Extracted Frames"} (
              <BnNumber value={frames.length} />)
            </h3>
            <button
              type="button"
              onClick={() => confirm(locale === "bn" ? "সব ফ্রেম মুছবেন?" : "Delete all frames?", clearFrames)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
            >
              <Trash2 className="size-3" />
              {locale === "bn" ? "সব মুছুন" : "Clear frames"}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {frames.map((frame, i) => (
              <div
                key={frame.id}
                className="flex flex-col rounded-xl border border-border bg-card p-2.5 shadow-xs"
              >
                <div className="relative overflow-hidden rounded-lg border border-border/60 bg-black aspect-video">
                  <PreviewImage items={frames.map((f) => ({ name: f.filename, url: f.url }))} index={i} className="size-full" cover />
                  <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-medium text-white">
                    <BnNumber value={frame.label} />
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-muted-foreground">
                    <BnNumber value={formatBytes(frame.blob.size)} />
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => saveAs(frame.blob, frame.filename)}
                    className="h-7 gap-1 px-2.5 text-xs"
                  >
                    <Download className="size-3" />
                    JPG
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <BatchDownloadBar
        items={zipItems}
        zipFilename={`${baseName}-frames.zip`}
      />
    </div>
  );
}
