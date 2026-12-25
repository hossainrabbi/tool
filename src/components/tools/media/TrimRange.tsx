"use client";

import React from "react";
import { BnNumber } from "@/components/shared/BnNumber";
import { useL } from "@/components/tools/ui";
import { formatTime } from "@/hooks/useFFmpeg";

const MIN_CLIP = 0.2;

export function TrimRange({
  duration,
  start,
  end,
  onChange,
}: {
  duration: number;
  start: number;
  end: number;
  onChange: (start: number, end: number) => void;
}) {
  const L = useL();
  const row = (
    label: string,
    value: number,
    update: (v: number) => void
  ) => (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="flex items-center gap-2 font-semibold tabular-nums">
          <BnNumber value={formatTime(value)} />
          <input
            type="number"
            min={0}
            max={duration}
            step={0.1}
            value={Number(value.toFixed(1))}
            onChange={(e) => update(Number(e.target.value) || 0)}
            aria-label={`${label} (s)`}
            className="h-7 w-20 rounded-md border border-input bg-background px-2 text-right"
          />
        </span>
      </span>
      <input
        type="range"
        min={0}
        max={duration || 1}
        step={0.1}
        value={value}
        onChange={(e) => update(Number(e.target.value))}
        aria-label={label}
        className="w-full cursor-pointer accent-primary"
      />
    </label>
  );

  return (
    <div className="space-y-4">
      {row(L("Start", "শুরু"), start, (v) =>
        onChange(Math.max(0, Math.min(v, end - MIN_CLIP)), end)
      )}
      {row(L("End", "শেষ"), end, (v) =>
        onChange(start, Math.min(duration, Math.max(v, start + MIN_CLIP)))
      )}
      <p className="text-xs text-muted-foreground">
        {L("Clip length:", "ক্লিপের দৈর্ঘ্য:")}{" "}
        <strong className="text-foreground">
          <BnNumber value={`${(end - start).toFixed(1)} s`} />
        </strong>
      </p>
    </div>
  );
}

/**
 * Media events that report a usable duration. Browser recordings (WebM) report
 * Infinity until the element has been seeked to the end once.
 */
export function durationHandlers(onDuration: (seconds: number) => void) {
  return {
    onLoadedMetadata: (e: React.SyntheticEvent<HTMLMediaElement>) => {
      const el = e.currentTarget;
      if (Number.isFinite(el.duration)) onDuration(el.duration);
      else el.currentTime = 1e7;
    },
    onDurationChange: (e: React.SyntheticEvent<HTMLMediaElement>) => {
      const el = e.currentTarget;
      if (Number.isFinite(el.duration) && el.duration > 0) {
        if (el.currentTime > 1e6 || el.ended) el.currentTime = 0;
        onDuration(el.duration);
      }
    },
  };
}
