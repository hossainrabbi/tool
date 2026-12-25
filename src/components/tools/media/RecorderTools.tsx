"use client";

import React, { useState } from "react";
import { Download, Mic, MonitorUp, Square } from "lucide-react";
import { ErrorNote, Panel, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { formatTime } from "@/hooks/useFFmpeg";
import { useRecorder } from "@/hooks/useRecorder";
import { blobUrl } from "@/lib/blob-url";
import { saveAs } from "@/lib/download";
import { cn } from "@/lib/utils";

/** Adds microphone audio to a screen stream, mixing it with system audio when both exist. */
async function screenStream(withMic: boolean): Promise<MediaStream> {
  const screen = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
  if (!withMic) return screen;
  let mic: MediaStream;
  try {
    mic = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    screen.getTracks().forEach((t) => t.stop());
    throw err;
  }
  const ctx = new AudioContext();
  const out = ctx.createMediaStreamDestination();
  ctx.createMediaStreamSource(mic).connect(out);
  if (screen.getAudioTracks().length > 0) ctx.createMediaStreamSource(screen).connect(out);
  const video = screen.getVideoTracks()[0];
  const release = () => {
    [...screen.getTracks(), ...mic.getTracks()].forEach((t) => t.stop());
    void ctx.close();
  };
  const mixed = new MediaStream([video, out.stream.getAudioTracks()[0]]);
  // The recorder stops only the mixed tracks, so the sources are released with them.
  const originalStop = video.stop.bind(video);
  video.stop = () => {
    originalStop();
    if (ctx.state !== "closed") release();
  };
  return mixed;
}

function Recorder({ kind }: { kind: "audio" | "video" }) {
  const L = useL();
  const rec = useRecorder(kind);
  const [withMic, setWithMic] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const Icon = kind === "audio" ? Mic : MonitorUp;
  const url = blobUrl(rec.blob);

  const handleStart = async () => {
    setError(null);
    const supported =
      kind === "audio" ? navigator.mediaDevices?.getUserMedia : navigator.mediaDevices?.getDisplayMedia;
    if (!supported || typeof MediaRecorder === "undefined") {
      setError(
        L(
          "This browser cannot record here. Use Chrome, Edge or Firefox on a computer.",
          "এই ব্রাউজারে রেকর্ড করা যায় না। কম্পিউটারে Chrome, Edge বা Firefox ব্যবহার করুন।"
        )
      );
      return;
    }
    try {
      await rec.start(() =>
        kind === "audio"
          ? navigator.mediaDevices.getUserMedia({ audio: true })
          : screenStream(withMic)
      );
    } catch {
      setError(
        L(
          "Permission was not given. Press start again and choose Allow.",
          "অনুমতি পাওয়া যায়নি। আবার শুরু করে Allow চাপুন।"
        )
      );
    }
  };

  return (
    <Panel className="p-6 text-center">
      <div
        className={cn(
          "mx-auto flex size-16 items-center justify-center rounded-full",
          rec.recording ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
        )}
      >
        <Icon className={cn("size-7", rec.recording && "animate-pulse")} />
      </div>
      <div className="font-display text-4xl font-bold tabular-nums" role="timer">
        <BnNumber value={formatTime(rec.elapsed)} />
      </div>
      <ErrorNote>{error ?? (rec.empty ? L("Nothing was recorded. Record for a little longer and try again.", "কিছু রেকর্ড হয়নি। একটু বেশি সময় রেকর্ড করে আবার চেষ্টা করুন।") : null)}</ErrorNote>
      {kind === "video" && !rec.recording && (
        <label className="flex cursor-pointer items-center justify-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={withMic}
            onChange={(e) => setWithMic(e.target.checked)}
            className="accent-primary"
          />
          {L("Also record my microphone", "আমার মাইক্রোফোনও রেকর্ড করুন")}
        </label>
      )}
      <div>
        {rec.recording ? (
          <Button type="button" variant="destructive" size="lg" onClick={rec.stop} className="gap-2">
            <Square className="size-4" />
            {L("Stop recording", "রেকর্ড বন্ধ করুন")}
          </Button>
        ) : (
          <Button type="button" size="lg" onClick={handleStart} className="gap-2">
            <Icon className="size-4" />
            {L("Start recording", "রেকর্ড শুরু করুন")}
          </Button>
        )}
      </div>
      {rec.blob && url && (
        <div className="space-y-3 border-t border-border pt-5 text-left">
          {kind === "audio" ? (
            <audio controls src={url} className="h-10 w-full" />
          ) : (
            <video controls playsInline src={url} className="max-h-96 w-full rounded-lg bg-black" />
          )}
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() => rec.blob && saveAs(rec.blob, `${kind === "audio" ? "voice" : "screen"}-recording.${rec.extension}`)}
              className="gap-1.5"
            >
              <Download className="size-3.5" />
              {L("Download", "ডাউনলোড")} (.{rec.extension})
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
}

export function AudioRecorderTool() {
  return <Recorder kind="audio" />;
}

export function ScreenRecorderTool() {
  return <Recorder kind="video" />;
}
