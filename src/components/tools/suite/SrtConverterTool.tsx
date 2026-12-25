"use client";

import React, { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import { ErrorNote, Field, Panel, Segmented, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber } from "@/components/shared/BnNumber";
import { saveAs } from "@/lib/download";
import { stripExtension } from "@/lib/image-utils";
import { parseSubtitles, processCues, toPlainText, toSrt, toVtt } from "@/lib/subtitles";

export function SrtConverterTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [raw, setRaw] = useState("");
  const [shift, setShift] = useState("0");
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [deduplicate, setDeduplicate] = useState(false);
  const [view, setView] = useState<"srt" | "vtt" | "txt">("srt");

  const shiftMs = Math.round((Number(shift) || 0) * 1000);
  const cues = useMemo(() => processCues(parseSubtitles(raw), { shiftMs, removeEmpty, deduplicate }), [raw, shiftMs, removeEmpty, deduplicate]);
  const output = view === "srt" ? toSrt(cues) : view === "vtt" ? toVtt(cues) : toPlainText(cues);
  const nudge = (by: number) => setShift(String(Number(((Number(shift) || 0) + by).toFixed(2))));

  return (
    <div className="space-y-6">
      <Dropzone
        files={files}
        onFilesChange={async (next) => {
          setFiles(next);
          setShift("0");
          setRaw(next[0] ? await next[0].text() : "");
        }}
        accept=".srt,.vtt,.txt"
        multiple={false}
        showPreviews={false}
        title={L("Drop a .srt or .vtt subtitle file", ".srt বা .vtt সাবটাইটেল ফাইল দিন")}
      />
      {raw && parseSubtitles(raw).length === 0 && <ErrorNote>{L("No subtitles were found in this file.", "এই ফাইলে কোনো সাবটাইটেল পাওয়া যায়নি।")}</ErrorNote>}
      {cues.length > 0 && (
        <Panel>
          <div className="flex flex-wrap items-end gap-3">
            <Field label={L("Move subtitles (seconds, minus = earlier)", "সাবটাইটেল সরান (সেকেন্ড, মাইনাস = আগে)")}>
              <Input type="number" step={0.1} value={shift} onChange={(e) => setShift(e.target.value)} className="w-40" />
            </Field>
            {[-1, -0.25, 0.25, 1].map((s) => <Button key={s} type="button" variant="outline" className="h-10" onClick={() => nudge(s)}><BnNumber value={`${s > 0 ? "+" : ""}${s}s`} /></Button>)}
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-muted-foreground">
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={removeEmpty} onChange={(e) => setRemoveEmpty(e.target.checked)} className="accent-primary" />{L("Remove empty lines", "খালি লাইন মুছুন")}</label>
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={deduplicate} onChange={(e) => setDeduplicate(e.target.checked)} className="accent-primary" />{L("Remove repeated lines in a row", "পরপর একই লাইন মুছুন")}</label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Segmented value={view} onChange={setView} options={[{ id: "srt", label: ".SRT" }, { id: "vtt", label: ".VTT" }, { id: "txt", label: L("Plain text", "সাধারণ লেখা") }]} />
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground"><BnNumber value={cues.length} /> {L("subtitles", "টি সাবটাইটেল")}</span>
              <Button type="button" className="gap-1.5" onClick={() => saveAs(new Blob([output], { type: "text/plain;charset=utf-8" }), `${files[0] ? stripExtension(files[0].name) : "subtitle"}${shiftMs ? "-synced" : ""}.${view}`)}>
                <Download className="size-4" />{L("Download", "ডাউনলোড")}
              </Button>
            </div>
          </div>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-muted/50 p-4 font-mono text-xs leading-relaxed">{output}</pre>
        </Panel>
      )}
    </div>
  );
}
