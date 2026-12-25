"use client";

import React, { useRef, useState } from "react";
import { Loader2, ScanText } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import { CopyButton, ErrorNote, Panel, Segmented, TextArea, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { saveAs } from "@/lib/download";

type Lang = "ben+eng" | "ben" | "eng";

export function OcrTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [lang, setLang] = useState<Lang>("ben+eng");
  const [text, setText] = useState("");
  const [status, setStatus] = useState<{ reading: boolean; pct: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const runId = useRef(0);

  const handleRead = async () => {
    const run = ++runId.current;
    setError(null);
    setText("");
    setStatus({ reading: false, pct: 0 });
    let worker: Awaited<ReturnType<(typeof import("tesseract.js"))["createWorker"]>> | null = null;
    try {
      const { createWorker } = await import("tesseract.js");
      let page = 0;
      worker = await createWorker(lang, undefined, {
        logger: (m) => {
          if (run !== runId.current) return;
          const reading = m.status === "recognizing text";
          setStatus({ reading, pct: Math.round((reading ? (page + m.progress) / files.length : m.progress) * 100) });
        },
      });
      const parts: string[] = [];
      for (; page < files.length; page++) {
        const { data } = await worker.recognize(files[page]);
        parts.push(data.text.trim());
        if (run === runId.current) setText(parts.join("\n\n"));
      }
      if (run === runId.current && !parts.join("").trim()) setError(L("No text was found in this image.", "এই ছবিতে কোনো লেখা পাওয়া যায়নি।"));
    } catch {
      if (run === runId.current) setError(L("The text reader could not start. Check your connection and try again.", "লেখা পড়া শুরু করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।"));
    } finally {
      await worker?.terminate();
      if (run === runId.current) setStatus(null);
    }
  };

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={(n) => { setFiles(n); setError(null); }} accept="image/*" multiple maxSizeMB={20} disabled={status !== null} />
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented value={lang} onChange={setLang} options={[{ id: "ben+eng", label: L("Bangla + English", "বাংলা + ইংরেজি") }, { id: "ben", label: L("Bangla", "বাংলা") }, { id: "eng", label: L("English", "ইংরেজি") }]} />
          <Button type="button" onClick={handleRead} disabled={files.length === 0 || status !== null} className="gap-2">
            {status ? <Loader2 className="size-4 animate-spin" /> : <ScanText className="size-4" />}
            {L("Read text", "লেখা বের করুন")}
          </Button>
        </div>
        {status && (
          <p role="status" className="text-xs text-muted-foreground">
            {status.reading ? L("Reading the image", "ছবি পড়া হচ্ছে") : L("Loading language data (first time only)", "ভাষার ডেটা লোড হচ্ছে (শুধু প্রথমবার)")}{" "}
            <BnNumber value={`${status.pct}%`} />
          </p>
        )}
        <ErrorNote>{error}</ErrorNote>
        {text && (
          <>
            <TextArea rows={12} value={text} onChange={(e) => setText(e.target.value)} aria-label={L("Text from the image", "ছবির লেখা")} />
            <div className="flex justify-end gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => saveAs(new Blob([text], { type: "text/plain;charset=utf-8" }), "text.txt")}>.TXT</Button>
              <CopyButton text={text} variant="default" />
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
