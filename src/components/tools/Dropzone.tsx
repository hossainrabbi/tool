"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Plus, Trash2, X } from "lucide-react";
import { useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { blobUrl } from "@/lib/blob-url";
import { useI18n } from "@/lib/i18n/context";
import { formatBytes } from "@/lib/image-utils";
import { useIncomingFiles } from "@/lib/tool-handoff";
import { cn } from "@/lib/utils";

export interface DropzoneProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  showPreviews?: boolean;
  className?: string;
  title?: string;
  subtitle?: string;
  disabled?: boolean;
}

const MIME_BY_EXT: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
};

function fileMatchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const rules = accept
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;

  const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
  // Some systems report no MIME type at all, so fall back to the extension.
  const mime = file.type.toLowerCase() || MIME_BY_EXT[ext] || "";

  return rules.some((rule) => {
    if (rule.endsWith("/*")) {
      return mime.startsWith(rule.replace("/*", "/"));
    }
    if (rule.startsWith(".")) {
      return ext === rule;
    }
    return mime === rule;
  });
}

export function Dropzone({
  files,
  onFilesChange,
  accept = "image/*",
  multiple = true,
  maxSizeMB = 50,
  showPreviews = true,
  className,
  title,
  subtitle,
  disabled = false,
}: DropzoneProps) {
  const L = useL();
  const { locale } = useI18n();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previews = files.map((file) =>
    showPreviews && file.type.startsWith("image/") ? blobUrl(file) : null
  );

  const totalSize = useMemo(
    () => files.reduce((acc, f) => acc + f.size, 0),
    [files]
  );

  const handleIncoming = (incoming: FileList | File[] | null) => {
    if (disabled || !incoming || incoming.length === 0) return;
    setError(null);

    const maxBytes = maxSizeMB * 1024 * 1024;
    const valid: File[] = [];
    const invalidTypeNames: string[] = [];
    const oversizedNames: string[] = [];

    for (const file of Array.from(incoming)) {
      if (!fileMatchesAccept(file, accept)) {
        invalidTypeNames.push(file.name);
        continue;
      }
      if (file.size > maxBytes) {
        oversizedNames.push(file.name);
        continue;
      }
      valid.push(file);
    }

    if (invalidTypeNames.length > 0) {
      setError(
        locale === "bn"
          ? `অসমর্থিত ফাইল ফরম্যাট: ${invalidTypeNames.join(", ")}`
          : `Unsupported file format: ${invalidTypeNames.join(", ")}`
      );
    } else if (oversizedNames.length > 0) {
      setError(
        locale === "bn"
          ? `ফাইল সাইজ সীমা (${maxSizeMB} MB) অতিক্রম করেছে: ${oversizedNames.join(", ")}`
          : `File exceeds ${maxSizeMB} MB limit: ${oversizedNames.join(", ")}`
      );
    }

    if (valid.length > 0) {
      onFilesChange(multiple ? [...files, ...valid] : [valid[0]]);
    }
  };

  // Paste an image straight from the clipboard (screenshots).
  const pasteRef = useRef(handleIncoming);
  useEffect(() => {
    pasteRef.current = handleIncoming;
  });
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (e.clipboardData && e.clipboardData.files.length > 0) {
        e.preventDefault();
        pasteRef.current(e.clipboardData.files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const removeAt = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
    setError(null);
  };

  useIncomingFiles(handleIncoming);

  const compact = files.length > 0;

  return (
    <div className={cn("space-y-4", className)}>
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleIncoming(e.dataTransfer.files);
        }}
        className={cn(
          "group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed text-center transition-colors duration-200",
          compact ? "px-4 py-4" : "px-6 py-12 sm:py-16",
          disabled && "cursor-not-allowed opacity-60",
          isDragging
            ? "border-cat bg-cat/15"
            : "border-cat/45 bg-card hover:border-cat hover:bg-cat/5"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="hidden"
          data-dropzone-input
          onChange={(e) => {
            handleIncoming(e.target.files);
            e.target.value = "";
          }}
        />

        {!compact && (
          <div aria-hidden="true" className="relative h-24 w-32">
            <span className={cn("absolute left-3 top-3 h-20 w-16 rounded-xl bg-cat/25 transition-transform duration-300", isDragging ? "-translate-x-3 -rotate-[20deg]" : "-rotate-12 group-hover:-rotate-[18deg]")} />
            <span className={cn("absolute right-3 top-3 h-20 w-16 rounded-xl bg-cat/45 transition-transform duration-300", isDragging ? "translate-x-3 rotate-[20deg]" : "rotate-12 group-hover:rotate-[18deg]")} />
            <span className={cn("absolute left-1/2 top-0 grid h-24 w-20 -translate-x-1/2 place-items-center rounded-xl bg-cat-solid text-white shadow-lift transition-transform duration-300", isDragging ? "-translate-y-2" : "group-hover:-translate-y-1")}><Plus className="size-9" strokeWidth={2.4} /></span>
          </div>
        )}

        <h2 className={cn("text-sm font-semibold text-foreground", !compact && "mt-6 font-display text-xl! font-bold! sm:text-2xl!")}>
          {isDragging
            ? L("Drop to add", "ছেড়ে দিন")
            : compact
              ? multiple
                ? L("Drop more files here", "আরও ফাইল এখানে টেনে আনুন")
                : L("Drop another file to replace this one", "বদলাতে আরেকটি ফাইল টেনে আনুন")
              : title ?? L("Drop your file here", "ফাইল এখানে টেনে আনুন")}
        </h2>
        {!compact && <p className="mt-1.5 text-muted-foreground">
          {subtitle ?? L("or choose it from your device", "অথবা ডিভাইস থেকে বেছে নিন")}
        </p>}

        <div className={cn("flex flex-wrap items-center justify-center gap-2.5", compact ? "mt-3" : "mt-5")}>
          <Button
            type="button"
            size={compact ? "sm" : "lg"}
            variant={compact ? "outline" : "default"}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            {!compact ? L("Choose file", "ফাইল বেছে নিন") : multiple ? L("Add files", "ফাইল যোগ করুন") : L("Change file", "ফাইল বদলান")}
          </Button>
          {!compact && <span className="text-xs text-muted-foreground">
            {locale === "bn" ? <>প্রতিটি সর্বোচ্চ <BnNumber value={`${maxSizeMB} MB`} /></> : <>Up to {maxSizeMB} MB{multiple ? " each" : ""}</>}
          </span>}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
            aria-label={L("Dismiss", "বন্ধ করুন")}
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {files.length > 0 && (
        <div className="rounded-2xl border border-border/80 bg-card/90 p-4 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-foreground">
                {L("Your files", "আপনার ফাইল")} (
                <BnNumber value={files.length} />)
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">
                {locale === "bn" ? "মোট:" : "Total:"}{" "}
                <BnNumber value={formatBytes(totalSize)} />
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                onFilesChange([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
            >
              <Trash2 className="size-3" />
              {L("Clear all", "সব মুছুন")}
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {files.map((file, idx) => (
              <div
                key={`${file.name}-${file.size}-${idx}`}
                className="group relative flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-2.5 transition-all hover:border-foreground/20 hover:bg-muted/50"
              >
                {showPreviews && previews[idx] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previews[idx] ?? ""}
                    alt={file.name}
                    className="size-11 shrink-0 rounded-lg object-cover border border-border/60 bg-background"
                  />
                ) : (
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background text-[11px] font-mono uppercase text-muted-foreground">
                    {file.name.split(".").pop()?.slice(0, 4) ?? "FILE"}
                  </div>
                )}

                <div className="min-w-0 flex-1 pr-6">
                  <p className="truncate text-xs font-medium text-foreground">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <BnNumber value={formatBytes(file.size)} />
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  aria-label={L("Remove", "সরান")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-background hover:text-destructive cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
