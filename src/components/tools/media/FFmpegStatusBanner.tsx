"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { BnNumber } from "@/components/shared/BnNumber";
import { ErrorNote, useL } from "@/components/tools/ui";
import type { useFFmpeg } from "@/hooks/useFFmpeg";

export function FFmpegStatusBanner({ engine }: { engine: ReturnType<typeof useFFmpeg> }) {
  const L = useL();
  if (engine.error) return <ErrorNote>{engine.error}</ErrorNote>;
  if (!engine.busy) return null;

  return (
    <div role="status" className="space-y-2.5 rounded-2xl border border-border bg-card shadow-lift p-4">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-2 font-medium text-foreground">
          <Loader2 className="size-4 shrink-0 animate-spin text-primary" />
          {engine.loading
            ? L(
                "Downloading the video engine (about 31 MB, first time only)...",
                "ভিডিও ইঞ্জিন ডাউনলোড হচ্ছে (প্রায় ৩১ MB, শুধু প্রথমবার)..."
              )
            : L("Processing on your device...", "আপনার ডিভাইসে প্রসেস হচ্ছে...")}
        </span>
        {!engine.loading && (
          <span className="shrink-0 font-semibold tabular-nums">
            <BnNumber value={`${engine.progress}%`} />
          </span>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={
            engine.loading
              ? "h-full w-1/3 animate-pulse rounded-full bg-primary"
              : "h-full rounded-full bg-primary transition-[width] duration-200"
          }
          style={engine.loading ? undefined : { width: `${Math.max(3, engine.progress)}%` }}
        />
      </div>
    </div>
  );
}
