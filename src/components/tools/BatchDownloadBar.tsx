"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { saveAs } from "@/lib/download";
import { Archive, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { useI18n } from "@/lib/i18n/context";
import { formatBytes } from "@/lib/image-utils";

export interface BatchDownloadItem {
  filename: string;
  blob: Blob;
}

interface BatchDownloadBarProps {
  items: BatchDownloadItem[];
  zipFilename?: string;
  summaryText?: React.ReactNode;
  extraActions?: React.ReactNode;
}

export function BatchDownloadBar({
  items,
  zipFilename = "utilbox-images.zip",
  summaryText,
  extraActions,
}: BatchDownloadBarProps) {
  const { locale } = useI18n();
  const [zipping, setZipping] = useState(false);

  if (items.length === 0) return null;

  const totalBytes = items.reduce((sum, item) => sum + item.blob.size, 0);

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();
      const usedNames = new Map<string, number>();

      for (const item of items) {
        const count = usedNames.get(item.filename) ?? 0;
        let finalName = item.filename;
        if (count > 0) {
          const dot = item.filename.lastIndexOf(".");
          finalName =
            dot > 0
              ? `${item.filename.slice(0, dot)}-${count}${item.filename.slice(dot)}`
              : `${item.filename}-${count}`;
        }
        usedNames.set(item.filename, count + 1);
        zip.file(finalName, item.blob);
      }

      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, zipFilename);
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="mt-6 animate-fade-up">
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <div className="flex size-7 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="size-4 shrink-0" />
          </div>
          <span className="font-semibold text-foreground">
            <BnNumber value={items.length} />{" "}
            {locale === "bn" ? "টি ফাইল প্রস্তুত" : items.length === 1 ? "file ready" : "files ready"}
          </span>
          <span className="text-muted-foreground text-xs">
            (<BnNumber value={formatBytes(totalBytes)} />)
          </span>
          {summaryText && (
            <span className="rounded-full border border-success/20 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
              {summaryText}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {extraActions}
          <Button
            type="button"
            size="sm"
            onClick={handleDownloadZip}
            disabled={zipping}
            className="gap-2"
          >
            {zipping ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Archive className="size-3.5" />
            )}
            {zipping
              ? locale === "bn"
                ? "ZIP তৈরি হচ্ছে..."
                : "Creating ZIP..."
              : locale === "bn"
              ? "সবগুলো ZIP হিসেবে ডাউনলোড"
              : "Download all as ZIP"}
          </Button>
        </div>
      </div>
    </div>
  );
}
