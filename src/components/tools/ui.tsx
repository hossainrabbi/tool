"use client";

import React, { useState } from "react";
import { AlertCircle, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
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

export function Field({
  label,
  children,
  className,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="block text-xs font-semibold text-foreground/80">{label}</span>
      {children}
    </label>
  );
}

export function TextArea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "w-full resize-y rounded-xl border border-input bg-card p-3.5 text-sm leading-relaxed outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/15",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-xl border border-input bg-card px-3 text-sm outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-ring/15",
        className
      )}
      {...props}
    />
  );
}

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
    <div
      role="group"
      aria-label={label}
      className="flex gap-1 overflow-x-auto rounded-xl bg-muted p-1 no-scrollbar"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "h-9 flex-1 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors",
            value === o.id
              ? "bg-cat-solid text-white"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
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
