"use client";

import React from "react";
import { Download } from "lucide-react";
import { PreviewImage } from "@/components/preview/Preview";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { useL } from "@/components/tools/ui";
import { BatchDownloadBar } from "@/components/tools/BatchDownloadBar";
import { saveAs } from "@/lib/download";
import { formatBytes } from "@/lib/image-utils";

export interface ImageResult {
  id: string;
  filename: string;
  blob: Blob;
  w: number;
  h: number;
}

export function ImageResultGrid({ results, zipName }: { results: ImageResult[]; zipName: string }) {
  const L = useL();
  if (results.length === 0) return null;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((r, i) => (
          <div key={r.id} className="space-y-2.5 rounded-xl border border-border bg-card p-3">
            <PreviewImage items={results.map((x) => ({ name: x.filename, blob: x.blob }))} index={i} className="h-44 w-full rounded-lg bg-muted" />
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{r.filename}</p>
                <p className="text-xs text-muted-foreground">
                  <BnNumber value={`${r.w}×${r.h}`} /> · <BnNumber value={formatBytes(r.blob.size)} />
                </p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => saveAs(r.blob, r.filename)} className="gap-1.5">
                <Download className="size-3.5" />
                {L("Download", "ডাউনলোড")}
              </Button>
            </div>
          </div>
        ))}
      </div>
      <BatchDownloadBar items={results} zipFilename={zipName} />
    </>
  );
}
