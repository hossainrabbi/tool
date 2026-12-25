"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, X } from "lucide-react";
import { PreviewThumb, usePreview } from "@/components/preview/Preview";
import { BnNumber } from "@/components/shared/BnNumber";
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
export function QuickDrop({ className }: { className?: string }) {
  const L = useL();
  const router = useRouter();
  const { locale, to } = useI18n();
  const { sendFiles } = useToolHandoff();
  const openPreview = usePreview();
  const input = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  const tools = toolsFor(files);
  const card = useRef<HTMLDivElement | null>(null);
  const chosen = files.length > 0;
  useEffect(() => {
    // The choices would otherwise open below the edge of the screen.
    if (chosen) card.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [chosen]);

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
    router.push(to(`/tools/${id}`));
  };

  return (
    <div ref={card} className={cn("rounded-2xl border transition-colors duration-200", files.length > 0 ? "bg-card p-5 shadow-[0_30px_80px_-20px_rgb(38_56_255/0.6)]" : "border-dashed p-2 pl-5", over ? "border-primary bg-primary/15" : "border-input", className)}>
      <input ref={input} type="file" multiple hidden data-quick-drop onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      {files.length === 0 ? (
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">{over ? L("Let go to add it", "ছেড়ে দিন") : L("Or drop a file here", "অথবা এখানে ফাইল ছাড়ুন")}</h2>
            <p className="text-sm text-muted-foreground max-sm:hidden">{L("Photo, PDF, video or audio. Preview it, then pick a tool.", "ছবি, PDF, ভিডিও বা অডিও। প্রিভিউ দেখে টুল বেছে নিন।")}</p>
          </div>
          <Button type="button" variant="secondary" onClick={() => input.current?.click()}><FileUp className="size-4" />{L("Choose a file", "ফাইল বেছে নিন")}</Button>
        </div>
      ) : (
        <div aria-live="polite">
          <div className="flex items-start gap-4">
            <div className="flex shrink-0">
              {files.slice(0, 3).map((f, i) => <PreviewThumb key={`${f.name}-${i}`} item={{ name: f.name, blob: f }} cover onOpen={() => openPreview(files.map((x) => ({ name: x.name, blob: x })), i)} className={cn("size-18 rounded-2xl border-2 border-card sm:size-20", i > 0 && "-ml-10 max-sm:hidden")} />)}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl font-bold">{tools.length > 0 ? L("What should we do with it?", "এটা দিয়ে কী করবেন?") : L("No tool here opens this file", "এই ফাইলের জন্য কোনো টুল নেই")}</h2>
              <p className="mt-1 truncate text-muted-foreground">{files.length === 1 ? files[0].name : <><BnNumber value={files.length} />{L(" files", "টি ফাইল")}</>}, <BnNumber value={formatBytes(files.reduce((n, f) => n + f.size, 0))} /></p>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => setFiles([])} aria-label={L("Remove the file", "ফাইল সরান")}><X /></Button>
          </div>
          {tools.length > 0 ? (
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {tools.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => open(t.id)} className="flex h-full w-full cursor-pointer items-center gap-3 rounded-xl border border-border p-2.5 text-left text-sm font-semibold transition-colors hover:border-primary hover:bg-accent"><ToolIcon tool={t} className="size-10" />{t.title[locale]}</button>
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
