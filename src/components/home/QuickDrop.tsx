"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, X } from "lucide-react";
import { ToolIcon } from "@/components/tools/ToolCard";
import { useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { getTool, type ToolDefinition } from "@/config/tools";
import { useI18n } from "@/lib/i18n/context";
import { formatBytes } from "@/lib/image-utils";
import { useToolHandoff } from "@/lib/tool-handoff";
import { cn } from "@/lib/utils";

const SUGGESTIONS: Array<[test: RegExp, ids: string[]]> = [
  [/^image\/|\.(jpe?g|png|webp|avif|gif|bmp)$/i, ["image-compressor", "remove-bg", "image-converter", "image-resizer", "passport-photo", "bd-job-photo", "image-to-pdf", "image-to-text"]],
  [/pdf$/i, ["pdf-editor", "pdf-compress", "pdf-merge", "pdf-split", "pdf-to-jpg", "pdf-stamp"]],
  [/^video\/|\.(mp4|mov|mkv|webm|avi)$/i, ["video-compressor", "video-to-audio", "video-trimmer", "video-to-gif", "video-to-jpg", "mute-video"]],
  [/^audio\/|\.(mp3|wav|ogg|m4a)$/i, ["audio-cutter", "audio-toolkit"]],
  [/\.(srt|vtt)$/i, ["srt-converter"]],
  [/\.(csv|json|xlsx?)$/i, ["data-converter"]],
];

/** Every file must suit a tool for it to be offered, so mixed drops still make sense. */
function toolsFor(files: File[]): ToolDefinition[] {
  const lists = files.map((f) => SUGGESTIONS.find(([re]) => re.test(f.type) || re.test(f.name))?.[1] ?? []);
  return (lists[0] ?? []).filter((id) => lists.every((l) => l.includes(id))).map(getTool).filter((t): t is ToolDefinition => Boolean(t));
}

/** Drop any file first, pick what to do with it second. */
export function QuickDrop() {
  const L = useL();
  const router = useRouter();
  const { locale } = useI18n();
  const { sendFiles } = useToolHandoff();
  const input = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  const tools = toolsFor(files);

  useEffect(() => {
    // The whole page accepts the file, so nobody has to aim.
    let depth = 0;
    const hasFiles = (e: DragEvent) => Boolean(e.dataTransfer?.types.includes("Files"));
    const enter = (e: DragEvent) => { if (hasFiles(e)) { depth++; setOver(true); } };
    const leave = (e: DragEvent) => { if (hasFiles(e) && --depth <= 0) { depth = 0; setOver(false); } };
    const hover = (e: DragEvent) => { if (hasFiles(e)) e.preventDefault(); };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setOver(false);
      setFiles(Array.from(e.dataTransfer!.files));
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", hover);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", hover);
      window.removeEventListener("drop", drop);
    };
  }, []);

  const open = (id: string) => {
    sendFiles(files);
    setFiles([]);
    router.push(`/tools/${id}`);
  };

  return (
    <div className={cn("rounded-3xl border bg-card p-5 shadow-lift transition-colors sm:p-7", over ? "border-primary bg-accent" : "border-border")}>
      <input ref={input} type="file" multiple hidden data-quick-drop onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      {files.length === 0 ? (
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <span className="hidden size-16 shrink-0 place-items-center rounded-2xl bg-spark text-ink sm:grid"><FileUp className="size-8" strokeWidth={1.8} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold sm:text-2xl">{over ? L("Let go to add it", "ছেড়ে দিন") : L("Have a file? Start with it.", "ফাইল আছে? সেটা দিয়েই শুরু করুন।")}</h2>
            <p className="mt-1 text-muted-foreground">{L("Drop a photo, PDF, video or audio file anywhere on this page and choose what to do next.", "ছবি, PDF, ভিডিও বা অডিও এই পেজের যেকোনো জায়গায় ছাড়ুন, তারপর কী করবেন বেছে নিন।")}</p>
          </div>
          <Button type="button" size="lg" onClick={() => input.current?.click()} className="w-full sm:w-auto">{L("Choose a file", "ফাইল বেছে নিন")}</Button>
        </div>
      ) : (
        <div aria-live="polite">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-bold sm:text-2xl">{tools.length > 0 ? L("What should we do with it?", "এটা দিয়ে কী করবেন?") : L("No tool here opens this file", "এই ফাইলের জন্য কোনো টুল নেই")}</h2>
              <p className="mt-1 truncate text-muted-foreground">{files.length === 1 ? files[0].name : locale === "bn" ? `${files.length}টি ফাইল` : `${files.length} files`}, {formatBytes(files.reduce((n, f) => n + f.size, 0))}</p>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => setFiles([])} aria-label={L("Remove the file", "ফাইল সরান")}><X /></Button>
          </div>
          {tools.length > 0 ? (
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {tools.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => open(t.id)} className="flex h-full w-full cursor-pointer items-center gap-3 rounded-2xl border border-border p-3 text-left text-sm font-semibold transition-colors hover:border-primary hover:bg-accent"><ToolIcon tool={t} className="size-10" />{t.title[locale]}</button>
                </li>
              ))}
            </ul>
          ) : (
            <Button type="button" variant="outline" onClick={() => input.current?.click()} className="mt-4">{L("Choose another file", "অন্য ফাইল বেছে নিন")}</Button>
          )}
        </div>
      )}
    </div>
  );
}
