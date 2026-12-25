"use client";

import React, { useState } from "react";
import { Download, Loader2, Music, Scissors, Waves } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import { FFmpegStatusBanner } from "@/components/tools/media/FFmpegStatusBanner";
import { TrimRange, durationHandlers } from "@/components/tools/media/TrimRange";
import { Panel, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { useFFmpeg } from "@/hooks/useFFmpeg";
import { blobUrl } from "@/lib/blob-url";
import { saveAs } from "@/lib/download";
import { canvasToBlob, stripExtension } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

const SPEEDS = [0.5, 0.75, 1.25, 1.5, 2];
const MP3 = ["-vn", "-codec:a", "libmp3lame", "-b:a", "192k"];

async function drawWaveform(file: File): Promise<Blob | null> {
  const ctx = new AudioContext();
  try {
    const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
    const data = buffer.getChannelData(0);
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 300;
    const c = canvas.getContext("2d");
    if (!c) return null;
    c.fillStyle = "#0d1f18";
    c.fillRect(0, 0, 1200, 300);

    const bars = 96;
    const step = Math.max(1, Math.floor(data.length / bars));
    const levels = Array.from({ length: bars }, (_, i) => {
      let sum = 0;
      for (let j = 0; j < step; j++) sum += Math.abs(data[i * step + j] ?? 0);
      return sum / step;
    });
    const peak = Math.max(...levels, 0.0001);
    const gap = 1080 / bars;
    c.fillStyle = "#5fd3a5";
    levels.forEach((level, i) => {
      const h = Math.max(6, (level / peak) * 220);
      c.beginPath();
      c.roundRect(60 + i * gap, (300 - h) / 2, 7, h, 4);
      c.fill();
    });
    return await canvasToBlob(canvas, "image/png");
  } catch {
    return null;
  } finally {
    await ctx.close();
  }
}

export function AudioToolkitTool({ mode = "speed" }: { mode?: "speed" | "cut" }) {
  const L = useL();
  const engine = useFFmpeg();
  const [files, setFiles] = useState<File[]>([]);
  const [speed, setSpeed] = useState(1.25);
  const [duration, setDuration] = useState(0);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  const [output, setOutput] = useState<{ blob: Blob; name: string } | null>(null);
  const [wave, setWave] = useState<Blob | null>(null);

  const file = files[0];
  const base = file ? stripExtension(file.name) : "audio";
  const sourceUrl = blobUrl(file);
  const waveUrl = blobUrl(wave);
  const outputUrl = blobUrl(output?.blob);

  const handleRun = async () => {
    if (!file) return;
    setOutput(null);
    const [start, end] = range;
    const args =
      mode === "cut"
        ? (i: string, o: string) => ["-ss", start.toFixed(2), "-t", (end - start).toFixed(2), "-i", i, ...MP3, o]
        : (i: string, o: string) => ["-i", i, "-filter:a", `atempo=${speed}`, ...MP3, o];
    const blob = await engine.run((exec) => exec({ file, args, outputExt: "mp3", mime: "audio/mpeg" }));
    if (blob) setOutput({ blob, name: mode === "cut" ? `${base}-cut.mp3` : `${base}-${speed}x.mp3` });
  };

  return (
    <div className="space-y-6">
      <Dropzone
        files={files}
        onFilesChange={async (next) => {
          setFiles(next);
          setOutput(null);
          setWave(null);
          setDuration(0);
          engine.clearError();
          if (next[0]) setWave(await drawWaveform(next[0]));
        }}
        accept="audio/*,video/*,.m4a,.opus"
        multiple={false}
        showPreviews={false}
        maxSizeMB={150}
        disabled={engine.running}
      />

      {file && sourceUrl && (
        <Panel>
          <audio
            key={sourceUrl}
            controls
            src={sourceUrl}
            className="h-10 w-full"
            {...durationHandlers((d) => {
              setDuration(d);
              setRange([0, d]);
            })}
          />
          {mode === "cut" ? (
            duration > 0 && (
              <TrimRange
                duration={duration}
                start={range[0]}
                end={range[1]}
                onChange={(s, e) => setRange([s, e])}
              />
            )
          ) : (
            <div className="flex flex-wrap gap-2" role="group" aria-label={L("Speed", "গতি")}>
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={speed === s}
                  onClick={() => setSpeed(s)}
                  className={cn(
                    "h-9 cursor-pointer rounded-lg border px-3.5 text-xs font-semibold",
                    speed === s
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted/40 hover:bg-accent"
                  )}
                >
                  <BnNumber value={`${s}×`} />
                </button>
              ))}
            </div>
          )}
          <Button
            type="button"
            onClick={handleRun}
            disabled={engine.busy || (mode === "cut" && duration === 0)}
            className="w-full gap-2 sm:w-auto"
          >
            {engine.busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : mode === "cut" ? (
              <Scissors className="size-4" />
            ) : (
              <Music className="size-4" />
            )}
            {mode === "cut" ? L("Cut audio", "অডিও কাটুন") : L("Change speed", "গতি পরিবর্তন করুন")}
          </Button>
        </Panel>
      )}

      <FFmpegStatusBanner engine={engine} />

      {output && outputUrl && (
        <Panel className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate text-sm font-semibold">{output.name}</span>
            <Button type="button" size="sm" onClick={() => saveAs(output.blob, output.name)} className="gap-1.5">
              <Download className="size-3.5" />
              {L("Download MP3", "MP3 ডাউনলোড")}
            </Button>
          </div>
          <audio controls src={outputUrl} className="h-10 w-full" />
        </Panel>
      )}

      {mode === "speed" && wave && waveUrl && (
        <Panel className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <Waves className="size-4 text-primary" />
              {L("Waveform image", "ওয়েভফর্ম ছবি")}
            </span>
            <Button type="button" size="sm" variant="outline" onClick={() => saveAs(wave, `${base}-waveform.png`)} className="gap-1.5">
              <Download className="size-3.5" />
              PNG
            </Button>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={waveUrl} alt={L("Audio waveform", "অডিও ওয়েভফর্ম")} className="w-full rounded-lg" />
        </Panel>
      )}
    </div>
  );
}
