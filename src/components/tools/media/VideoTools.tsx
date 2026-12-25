"use client";

import React, { useState } from "react";
import { Download, Film, ImagePlay, Loader2, Minimize2, Scissors, VolumeX } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import { FFmpegStatusBanner } from "@/components/tools/media/FFmpegStatusBanner";
import { TrimRange, durationHandlers } from "@/components/tools/media/TrimRange";
import { Field, Panel, Select, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { formatTime, useFFmpeg } from "@/hooks/useFFmpeg";
import { blobUrl } from "@/lib/blob-url";
import { saveAs } from "@/lib/download";
import { formatBytes, stripExtension } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

export type VideoMode = "compress" | "trim" | "mute" | "gif";
type PresetId = "small" | "balanced" | "high";

/** Limits the shorter side, so portrait phone videos are not shrunk to a strip. */
function shortSide(px: number) {
  return `scale=w='if(gt(iw,ih),-2,trunc(min(${px},iw)/2)*2)':h='if(gt(iw,ih),trunc(min(${px},ih)/2)*2,-2)'`;
}

const EVEN = "scale=trunc(iw/2)*2:trunc(ih/2)*2";

const PRESETS: Record<PresetId, { en: string; bn: string; crf: string; scale: string }> = {
  small: { en: "Smallest file (480p, WhatsApp)", bn: "সবচেয়ে ছোট (480p, হোয়াটসঅ্যাপ)", crf: "32", scale: shortSide(480) },
  balanced: { en: "Balanced (720p)", bn: "ব্যালেন্সড (720p)", crf: "28", scale: shortSide(720) },
  high: { en: "High quality (original size)", bn: "উচ্চ মান (মূল সাইজ)", crf: "24", scale: EVEN },
};

const X264 = ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];

const ICONS = { compress: Minimize2, trim: Scissors, mute: VolumeX, gif: ImagePlay };

export function VideoTools({ mode }: { mode: VideoMode }) {
  const L = useL();
  const engine = useFFmpeg();
  const [files, setFiles] = useState<File[]>([]);
  const [preset, setPreset] = useState<PresetId>("balanced");
  const [precise, setPrecise] = useState(true);
  const [gifWidth, setGifWidth] = useState(480);
  const [gifFps, setGifFps] = useState(12);
  const [duration, setDuration] = useState(0);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);

  const file = files[0];
  const sourceUrl = blobUrl(file);
  const outputUrl = blobUrl(output?.blob);
  const [start, end] = range;
  const needsRange = mode === "trim" || mode === "gif";
  const Icon = ICONS[mode];

  const onDuration = (d: number) => {
    setDuration(d);
    setRange([0, mode === "gif" ? Math.min(d, 6) : d]);
  };

  const buildJob = (): { args: (i: string, o: string) => string[]; ext: string; mime: string; suffix: string } => {
    // MP4 can only stream-copy MP4-family codecs; anything else is re-encoded.
    const isMp4 = /\.(mp4|m4v|mov)$/i.test(file.name);
    const clip = ["-ss", start.toFixed(2), "-t", Math.max(0.2, end - start).toFixed(2)];
    if (mode === "compress") {
      const p = PRESETS[preset];
      return {
        args: (i, o) => ["-i", i, "-vf", p.scale, ...X264, "-crf", p.crf, "-c:a", "aac", "-b:a", "96k", o],
        ext: "mp4", mime: "video/mp4", suffix: "compressed",
      };
    }
    if (mode === "trim") {
      const codec =
        !precise && isMp4
          ? ["-c", "copy", "-avoid_negative_ts", "make_zero"]
          : ["-vf", EVEN, ...X264, "-crf", "21", "-c:a", "aac", "-b:a", "160k"];
      return { args: (i, o) => [...clip, "-i", i, ...codec, o], ext: "mp4", mime: "video/mp4", suffix: "trimmed" };
    }
    if (mode === "mute") {
      const codec = isMp4 ? ["-c:v", "copy"] : ["-vf", EVEN, ...X264, "-crf", "21"];
      return { args: (i, o) => ["-i", i, "-an", ...codec, o], ext: "mp4", mime: "video/mp4", suffix: "muted" };
    }
    const vf = `fps=${gifFps},scale='min(${gifWidth},iw)':-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer`;
    return { args: (i, o) => [...clip, "-i", i, "-vf", vf, "-loop", "0", o], ext: "gif", mime: "image/gif", suffix: "clip" };
  };

  const handleRun = async () => {
    if (!file) return;
    setOutput(null);
    const { args, ext, mime, suffix } = buildJob();
    const blob = await engine.run((exec) => exec({ file, args, outputExt: ext, mime }));
    if (blob) setOutput({ blob, name: `${stripExtension(file.name)}-${suffix}.${ext}` });
  };

  const actionLabel = {
    compress: L("Compress video", "ভিডিও কম্প্রেস করুন"),
    trim: L("Trim video", "ভিডিও ট্রিম করুন"),
    mute: L("Remove audio", "অডিও মুছে ফেলুন"),
    gif: L("Create GIF", "GIF তৈরি করুন"),
  }[mode];

  const savedPct = output && file ? Math.round((1 - output.blob.size / file.size) * 100) : 0;

  return (
    <div className="space-y-6">
      <Dropzone
        files={files}
        onFilesChange={(next) => {
          setFiles(next);
          setOutput(null);
          setDuration(0);
          setRange([0, 0]);
          engine.clearError();
        }}
        accept="video/*,.mkv,.mov"
        multiple={false}
        maxSizeMB={300}
        showPreviews={false}
        disabled={engine.running}
      />

      {file && sourceUrl && (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Panel className="space-y-2.5 p-4">
            <video
              key={sourceUrl}
              src={sourceUrl}
              controls
              playsInline
              {...durationHandlers(onDuration)}
              className="max-h-[360px] w-full rounded-lg bg-black"
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Film className="size-3.5" />
                <BnNumber value={formatTime(duration)} />
              </span>
              <BnNumber value={formatBytes(file.size)} />
            </div>
          </Panel>

          <Panel className="h-fit">
            {mode === "compress" && (
              <div className="grid gap-2" role="group" aria-label={L("Quality", "কোয়ালিটি")}>
                {(Object.keys(PRESETS) as PresetId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={preset === id}
                    onClick={() => setPreset(id)}
                    className={cn(
                      "cursor-pointer rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors",
                      preset === id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-muted/30 hover:bg-accent"
                    )}
                  >
                    {L(PRESETS[id].en, PRESETS[id].bn)}
                  </button>
                ))}
              </div>
            )}

            {needsRange && duration > 0 && (
              <TrimRange
                duration={duration}
                start={start}
                end={end}
                onChange={(s, e) => setRange([s, e])}
              />
            )}

            {mode === "trim" && (
              <label className="flex cursor-pointer items-start gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={precise}
                  onChange={(e) => setPrecise(e.target.checked)}
                  className="mt-0.5 accent-primary"
                />
                {L(
                  "Exact cut (slower). Turn off for an instant cut that may start slightly earlier.",
                  "নিখুঁত কাট (একটু ধীর)। বন্ধ করলে সাথে সাথে কাটবে, তবে শুরুটা একটু আগে হতে পারে।"
                )}
              </label>
            )}

            {mode === "gif" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label={L("Width", "প্রস্থ")}>
                  <Select value={gifWidth} onChange={(e) => setGifWidth(Number(e.target.value))}>
                    {[240, 320, 480, 640].map((w) => (
                      <option key={w} value={w}>{w}px</option>
                    ))}
                  </Select>
                </Field>
                <Field label={L("Frames per second", "প্রতি সেকেন্ডে ফ্রেম")}>
                  <Select value={gifFps} onChange={(e) => setGifFps(Number(e.target.value))}>
                    {[8, 12, 15, 20].map((f) => (
                      <option key={f} value={f}>{f} fps</option>
                    ))}
                  </Select>
                </Field>
              </div>
            )}

            {mode === "mute" && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {L(
                  "Removes every audio track. MP4 and MOV files keep their original picture quality.",
                  "সব অডিও ট্র্যাক মুছে যাবে। MP4 ও MOV ফাইলের ছবির মান একই থাকবে।"
                )}
              </p>
            )}

            <Button
              type="button"
              onClick={handleRun}
              disabled={engine.busy || (needsRange && duration === 0)}
              className="w-full gap-2"
            >
              {engine.busy ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
              {engine.busy ? L("Processing...", "প্রসেস হচ্ছে...") : actionLabel}
            </Button>
          </Panel>
        </div>
      )}

      <FFmpegStatusBanner engine={engine} />

      {output && outputUrl && file && (
        <Panel className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold">{output.name}</h3>
              <p className="text-xs text-muted-foreground">
                <BnNumber value={formatBytes(file.size)} /> →{" "}
                <strong className="text-foreground">
                  <BnNumber value={formatBytes(output.blob.size)} />
                </strong>
                {mode === "compress" && savedPct > 0 && (
                  <span className="ml-1.5 font-medium text-primary">
                    (-<BnNumber value={`${savedPct}%`} />)
                  </span>
                )}
              </p>
              {mode === "compress" && savedPct <= 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {L(
                    "This video was already well compressed. Try a smaller preset.",
                    "ভিডিওটি আগে থেকেই কম্প্রেস করা। আরও ছোট প্রিসেট ব্যবহার করে দেখুন।"
                  )}
                </p>
              )}
            </div>
            <Button type="button" onClick={() => saveAs(output.blob, output.name)} className="gap-2">
              <Download className="size-4" />
              {L("Download", "ডাউনলোড")}
            </Button>
          </div>
          {mode === "gif" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={outputUrl} alt={output.name} className="mx-auto max-h-[380px] rounded-lg" />
          ) : (
            <video src={outputUrl} controls playsInline className="max-h-[380px] w-full rounded-lg bg-black" />
          )}
        </Panel>
      )}
    </div>
  );
}
