"use client";

import React, { useState } from "react";
import { saveAs } from "@/lib/download";
import { Download, Eye, Loader2, MapPin, ShieldCheck } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import {
  BatchDownloadBar,
  type BatchDownloadItem,
} from "@/components/tools/BatchDownloadBar";
import { FailedFiles, mapFiles } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BnNumber } from "@/components/shared/BnNumber";
import { parseExif, type ExifSummary } from "@/lib/exif";
import { useI18n } from "@/lib/i18n/context";
import {
  extensionFromMime,
  formatBytes,
  inspectImageMetadata,
  reencodeCleanImage,
  stripExtension,
  type ImageMetadataReport,
} from "@/lib/image-utils";

interface InspectedItem {
  id: string;
  file: File;
  report: ImageMetadataReport;
  exif: ExifSummary | null;
  cleanedBlob?: Blob;
  outputName?: string;
}

export function ExifInspectorTool() {
  const { locale } = useI18n();
  const [files, setFiles] = useState<File[]>([]);
  const [items, setItems] = useState<InspectedItem[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);

  const handleFilesChange = async (next: File[]) => {
    setFiles(next);
    if (next.length === 0) {
      setItems([]);
      return;
    }

    const batch = await mapFiles(next, async (file, i): Promise<InspectedItem> => ({
      id: `${file.name}-${i}-${Date.now()}`,
      file,
      report: await inspectImageMetadata(file),
      exif: parseExif(await file.arrayBuffer()),
    }));
    setItems(batch.results);
    setFailed(batch.failed);
  };

  const handleStripAll = async () => {
    if (items.length === 0) return;
    setProcessing(true);
    const broken: string[] = [];
    try {
      const updated: InspectedItem[] = [];
      for (const item of items) {
        try {
          const cleaned = await reencodeCleanImage(item.file, { quality: 0.94 });
          const ext = extensionFromMime(cleaned.mime);
          updated.push({
            ...item,
            cleanedBlob: cleaned.blob,
            outputName: `${stripExtension(item.file.name)}-private.${ext}`,
          });
        } catch {
          broken.push(item.file.name);
          updated.push(item);
        }
      }
      setItems(updated);
      setFailed(broken);
    } finally {
      setProcessing(false);
    }
  };

  const zipItems: BatchDownloadItem[] = items
    .filter((i): i is InspectedItem & { cleanedBlob: Blob; outputName: string } =>
      Boolean(i.cleanedBlob && i.outputName)
    )
    .map((i) => ({ filename: i.outputName, blob: i.cleanedBlob }));

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={handleFilesChange} accept="image/jpeg,image/png,image/webp" multiple />

      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card shadow-lift p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Eye className="size-4 text-sky-500" />
            <span>
              <BnNumber value={items.length} />{" "}
              {locale === "bn" ? "টি ছবি স্ক্যান করা হয়েছে" : "images scanned locally"}
            </span>
          </div>
          <Button type="button" onClick={handleStripAll} disabled={processing} className="gap-2">
            {processing ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
            {locale === "bn" ? "সব EXIF ও GPS মুছে ফেলুন" : "Strip All EXIF & GPS Data"}
          </Button>
        </div>
      )}

      {items.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-border bg-card shadow-lift p-4 space-y-3 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{item.file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.report.format} · <BnNumber value={formatBytes(item.file.size)} />
                  </p>
                </div>
                {item.exif?.gps && (
                  <Badge variant="warning">
                    <MapPin className="size-2.5" />
                    {locale === "bn" ? "GPS তথ্য পাওয়া গেছে" : "GPS detected"}
                  </Badge>
                )}
              </div>

              {item.exif && (
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                  {(
                    [
                      [locale === "bn" ? "ডিভাইস" : "Device", [item.exif.make, item.exif.model].filter(Boolean).join(" ")],
                      [locale === "bn" ? "তোলার সময়" : "Taken", item.exif.dateTaken],
                      [locale === "bn" ? "সফটওয়্যার" : "Software", item.exif.software],
                    ] as const
                  )
                    .filter(([, value]) => value)
                    .map(([label, value]) => (
                      <React.Fragment key={label}>
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="truncate font-medium">{value}</dd>
                      </React.Fragment>
                    ))}
                  {item.exif.gps && (
                    <>
                      <dt className="text-muted-foreground">{locale === "bn" ? "অবস্থান" : "Location"}</dt>
                      <dd>
                        <a
                          href={`https://www.google.com/maps?q=${item.exif.gps.lat.toFixed(6)},${item.exif.gps.lng.toFixed(6)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-primary underline underline-offset-2"
                        >
                          {item.exif.gps.lat.toFixed(5)}, {item.exif.gps.lng.toFixed(5)}
                        </a>
                      </dd>
                    </>
                  )}
                </dl>
              )}

              <div className="rounded-lg border border-border/70 bg-muted/30 p-3 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{locale === "bn" ? "মেটাডেটা সেগমেন্ট:" : "Metadata segments:"}</span>
                  <span className="font-semibold"><BnNumber value={item.report.totalTags} /></span>
                </div>
                {item.report.tags.length > 0 ? (
                  item.report.tags.map((t, idx) => (
                    <div key={idx} className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{t.type}:</span> {t.label}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {locale === "bn" ? "কোনো অতিরিক্ত EXIF/GPS হেডার নেই।" : "No sensitive EXIF/GPS headers detected."}
                  </p>
                )}
              </div>

              {item.cleanedBlob && item.outputName && (
                <div className="flex items-center justify-between pt-2 border-t border-border/60">
                  <Badge variant="instant">
                    <ShieldCheck className="size-2.5" />
                    {locale === "bn" ? "পরিষ্কার করা হয়েছে" : "Stripped"} · <BnNumber value={formatBytes(item.cleanedBlob.size)} />
                  </Badge>
                  <Button type="button" size="sm" variant="outline" onClick={() => saveAs(item.cleanedBlob!, item.outputName!)} className="gap-1.5">
                    <Download className="size-3.5" />
                    {locale === "bn" ? "ডাউনলোড" : "Download"}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <FailedFiles names={failed} />
      <BatchDownloadBar items={zipItems} zipFilename="utilbox-exif-stripped.zip" />
    </div>
  );
}
