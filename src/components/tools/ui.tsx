"use client";

import React, { useState } from "react";
import { AlertCircle, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/lib/i18n/context";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

/** Picks the string for the active language: `const L = useL(); L("Save", "সেভ")`. */
export function useL() {
  const { locale } = useI18n();
  return (en: string, bn: string) => (locale === "bn" ? bn : en);
}

export function Panel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("min-w-0 rounded-2xl border border-border bg-card p-5 space-y-5 shadow-lift sm:p-6", className)}
      {...props}
    />
  );
}

export { Textarea as TextArea } from "@/components/ui/textarea";

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ id: T; label: React.ReactNode }>;
  label?: string;
}) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      // Pressing the active choice again must not clear it.
      onValueChange={(v) => v && onChange(v as T)}
      aria-label={label}
      spacing={1}
      className="no-scrollbar w-full gap-1 overflow-x-auto rounded-xl bg-muted p-1 sm:w-auto"
    >
      {options.map((o) => (
        <ToggleGroupItem key={o.id} value={o.id} className="h-9 min-w-max flex-auto shrink-0 cursor-pointer rounded-lg px-3 text-xs font-semibold text-muted-foreground transition-colors duration-200 hover:bg-card hover:text-foreground data-[state=on]:bg-cat-solid data-[state=on]:text-white">
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function CopyButton({
  text,
  label,
  className,
  variant = "outline",
}: {
  text: string;
  label?: string;
  className?: string;
  variant?: "outline" | "ghost" | "default";
}) {
  const L = useL();
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      size="sm"
      variant={variant}
      disabled={!text}
      className={cn("gap-1.5", className)}
      onClick={async () => {
        if (await copyToClipboard(text)) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }
      }}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      <span aria-live="polite">
        {copied ? L("Copied", "কপি হয়েছে") : (label ?? L("Copy", "কপি"))}
      </span>
    </Button>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

export function Stat({ value, label }: { value: React.ReactNode; label: React.ReactNode }) {
  return (
    <div className="cat-tint rounded-xl p-4 text-center">
      <div className="font-display text-3xl font-extrabold tabular-nums text-cat">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

/** Runs `fn` over files one by one; a broken file is reported instead of aborting the batch. */
export async function mapFiles<T>(
  files: File[],
  fn: (file: File, index: number) => Promise<T>
): Promise<{ results: T[]; failed: string[] }> {
  const results: T[] = [];
  const failed: string[] = [];
  for (let i = 0; i < files.length; i++) {
    try {
      results.push(await fn(files[i], i));
    } catch {
      failed.push(files[i].name);
    }
  }
  return { results, failed };
}

export function FailedFiles({ names }: { names: string[] }) {
  const L = useL();
  if (names.length === 0) return null;
  return (
    <ErrorNote>
      {L("Could not read these files:", "এই ফাইলগুলো পড়া যায়নি:")} {names.join(", ")}
    </ErrorNote>
  );
}
