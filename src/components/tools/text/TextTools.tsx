"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Pause, Play, Square } from "lucide-react";
import { useConfirm } from "@/components/shared/Confirm";
import { Field, Range, Select } from "@/components/tools/form";
import { CopyButton, ErrorNote, Panel, Stat, TextArea, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber, toBengaliDigits } from "@/components/shared/BnNumber";
import { numberToBanglaWords, numberToEnglishWords } from "@/lib/number-to-bangla-words";
import { camelCase, cleanSpaces, kebabCase, pascalCase, sentenceCase, snakeCase, textStats, titleCase } from "@/lib/text";

export function WordCounterTool() {
  const L = useL();
  const confirm = useConfirm();
  const [text, setText] = useState("");
  const s = useMemo(() => textStats(text), [text]);
  return (
    <Panel>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat value={<BnNumber value={s.words} />} label={L("Words", "শব্দ")} />
        <Stat value={<BnNumber value={s.chars} />} label={L("Characters", "অক্ষর")} />
        <Stat value={<BnNumber value={s.charsNoSpace} />} label={L("Without spaces", "স্পেস ছাড়া")} />
        <Stat value={<BnNumber value={s.sentences} />} label={L("Sentences", "বাক্য")} />
        <Stat value={<BnNumber value={s.paragraphs} />} label={L("Paragraphs", "অনুচ্ছেদ")} />
        <Stat value={<BnNumber value={s.readMin} />} label={L("Minutes to read", "পড়ার সময় (মিনিট)")} />
      </div>
      <TextArea rows={12} value={text} onChange={(e) => setText(e.target.value)} aria-label={L("Your text", "আপনার লেখা")} placeholder={L("Type or paste English or Bangla text here...", "ইংরেজি বা বাংলা লেখা এখানে লিখুন বা পেস্ট করুন...")} />
      <div className="flex justify-end gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={() => confirm(L("Clear all the text?", "সব লেখা মুছবেন?"), () => setText(""))} disabled={!text}>{L("Clear", "মুছুন")}</Button>
        <CopyButton text={text} />
      </div>
    </Panel>
  );
}

const CASES: Array<[string, (s: string) => string]> = [
  ["UPPERCASE", (s) => s.toUpperCase()],
  ["lowercase", (s) => s.toLowerCase()],
  ["Title Case", titleCase],
  ["Sentence case", sentenceCase],
  ["camelCase", camelCase],
  ["PascalCase", pascalCase],
  ["snake_case", snakeCase],
  ["kebab-case", kebabCase],
];

export function CaseConverterTool() {
  const L = useL();
  const [text, setText] = useState("");
  const [previous, setPrevious] = useState<string | null>(null);
  const apply = (fn: (s: string) => string) => {
    setPrevious(text);
    setText(fn(text));
  };
  return (
    <Panel>
      <TextArea rows={8} value={text} onChange={(e) => { setText(e.target.value); setPrevious(null); }} aria-label={L("Your text", "আপনার লেখা")} placeholder={L("Type or paste text here...", "এখানে লেখা দিন...")} />
      <div className="flex flex-wrap gap-2">
        {CASES.map(([label, fn]) => (
          <Button key={label} type="button" size="sm" variant="outline" disabled={!text} onClick={() => apply(fn)}>{label}</Button>
        ))}
        <Button type="button" size="sm" variant="secondary" disabled={!text} onClick={() => apply(cleanSpaces)}>{L("Remove extra spaces", "বাড়তি স্পেস মুছুন")}</Button>
      </div>
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" size="sm" variant="ghost" disabled={previous === null} onClick={() => { if (previous !== null) { setText(previous); setPrevious(null); } }}>{L("Undo", "আগেরটা ফেরান")}</Button>
        <CopyButton text={text} variant="default" />
      </div>
    </Panel>
  );
}

const LINE_OPS: Array<{ en: string; bn: string; fn: (l: string[]) => string[] }> = [
  { en: "Remove duplicates", bn: "ডুপ্লিকেট মুছুন", fn: (l) => [...new Set(l)] },
  { en: "Remove empty lines", bn: "খালি লাইন মুছুন", fn: (l) => l.filter((x) => x.trim()) },
  { en: "Sort A to Z", bn: "ক্রমানুসারে সাজান", fn: (l) => [...l].sort((a, b) => a.localeCompare(b, ["bn", "en"], { numeric: true })) },
  { en: "Sort Z to A", bn: "উল্টো ক্রমে সাজান", fn: (l) => [...l].sort((a, b) => b.localeCompare(a, ["bn", "en"], { numeric: true })) },
  { en: "Reverse order", bn: "উল্টে দিন", fn: (l) => [...l].reverse() },
  { en: "Shuffle", bn: "এলোমেলো করুন", fn: (l) => l.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x) },
  { en: "Add line numbers", bn: "লাইন নম্বর দিন", fn: (l) => l.map((x, i) => `${i + 1}. ${x}`) },
  { en: "Trim each line", bn: "দুই পাশের স্পেস মুছুন", fn: (l) => l.map((x) => x.trim()) },
];

export function LineToolsTool() {
  const L = useL();
  const [text, setText] = useState("");
  const [find, setFind] = useState("");
  const [replace, setReplace] = useState("");
  const lines = text ? text.split("\n") : [];
  const found = find ? text.split(find).length - 1 : 0;
  return (
    <Panel>
      <TextArea rows={10} value={text} onChange={(e) => setText(e.target.value)} aria-label={L("Your list", "আপনার তালিকা")} placeholder={L("Paste a list, one item per line...", "তালিকা পেস্ট করুন, প্রতি লাইনে একটি...")} />
      <p className="text-xs text-muted-foreground"><BnNumber value={lines.length} /> {L("lines", "টি লাইন")}, <BnNumber value={new Set(lines).size} /> {L("unique", "টি আলাদা")}</p>
      <div className="flex flex-wrap gap-2">
        {LINE_OPS.map((op) => (
          <Button key={op.en} type="button" size="sm" variant="outline" disabled={!text} onClick={() => setText(op.fn(lines).join("\n"))}>{L(op.en, op.bn)}</Button>
        ))}
      </div>
      <div className="grid items-end gap-3 border-t border-border pt-4 sm:grid-cols-[1fr_1fr_auto]">
        <Field label={L("Find", "খুঁজুন")}><Input value={find} onChange={(e) => setFind(e.target.value)} /></Field>
        <Field label={L("Replace with", "বদলে দিন")}><Input value={replace} onChange={(e) => setReplace(e.target.value)} /></Field>
        <Button type="button" variant="outline" disabled={!found} onClick={() => setText(text.split(find).join(replace))}>
          {L("Replace all", "সব বদলান")} (<BnNumber value={found} />)
        </Button>
      </div>
      <div className="flex justify-end"><CopyButton text={text} variant="default" /></div>
    </Panel>
  );
}

const NO_VOICES: SpeechSynthesisVoice[] = [];
let voiceCache = NO_VOICES;
function subscribeVoices(cb: () => void) {
  if (!("speechSynthesis" in window)) return () => {};
  const update = () => {
    voiceCache = window.speechSynthesis.getVoices();
    cb();
  };
  update();
  window.speechSynthesis.addEventListener("voiceschanged", update);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", update);
}

export function TextToSpeechTool() {
  const L = useL();
  const voices = useSyncExternalStore(subscribeVoices, () => voiceCache, () => NO_VOICES);
  const [text, setText] = useState("");
  const [voiceUri, setVoiceUri] = useState("");
  const [rate, setRate] = useState(1);
  const [status, setStatus] = useState<"idle" | "speaking" | "paused">("idle");
  const [error, setError] = useState(false);
  const isBangla = /[\u0980-\u09FF]/.test(text);
  const sorted = [...voices].sort((a, b) => Number(b.lang.startsWith("bn")) - Number(a.lang.startsWith("bn")) || a.lang.localeCompare(b.lang));
  const voice = voices.find((v) => v.voiceURI === voiceUri) ?? voices.find((v) => v.lang.startsWith(isBangla ? "bn" : "en"));

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const speak = () => {
    const synth = window.speechSynthesis;
    if (!synth) return setError(true);
    setError(false);
    synth.cancel();
    // Long texts are cut off by some browsers, so speak sentence by sentence.
    const parts = text.match(/[^.!?।\n]+[.!?।\n]*/g)?.filter((p) => p.trim()) ?? [];
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? (isBangla ? "bn-BD" : "en-US");
      u.rate = rate;
      if (i === parts.length - 1) u.onend = () => setStatus("idle");
      u.onerror = (e) => {
        if (e.error !== "canceled" && e.error !== "interrupted") setError(true);
        setStatus("idle");
      };
      synth.speak(u);
    });
    setStatus("speaking");
  };

  return (
    <Panel>
      <TextArea rows={8} value={text} onChange={(e) => setText(e.target.value)} aria-label={L("Text to read", "যে লেখা পড়ে শোনাবে")} placeholder={L("Type the text you want to hear...", "যে লেখা শুনতে চান তা লিখুন...")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={L("Voice", "কণ্ঠ")}>
          <Select value={voice?.voiceURI ?? ""} onChange={setVoiceUri} disabled={voices.length === 0} placeholder={L("No voice on this device", "এই ডিভাইসে কণ্ঠ নেই")} options={sorted.map((v) => ({ value: v.voiceURI, label: `${v.name} (${v.lang})` }))} />
        </Field>
        <Field label={<>{L("Speed", "গতি")}: <BnNumber value={`${rate}×`} /></>}>
          <Range min={0.5} max={2} step={0.1} value={rate} onChange={setRate} />
        </Field>
      </div>
      {isBangla && voices.length > 0 && !voices.some((v) => v.lang.startsWith("bn")) && (
        <p className="rounded-lg bg-muted p-3 text-xs">
          {L("This device has no Bangla voice. Add one in your system language settings, or open this page in Microsoft Edge.", "এই ডিভাইসে বাংলা কণ্ঠ নেই। সিস্টেমের ভাষা সেটিংস থেকে যোগ করুন, অথবা Microsoft Edge-এ খুলুন।")}
        </p>
      )}
      {error && <ErrorNote>{L("Speech did not work with this voice. Try another one.", "এই কণ্ঠে কাজ হয়নি। অন্য কণ্ঠ বেছে নিন।")}</ErrorNote>}
      <div className="flex gap-2">
        {status === "idle" ? (
          <Button type="button" onClick={speak} disabled={!text.trim()} className="gap-2"><Play className="size-4" />{L("Read aloud", "পড়ে শোনান")}</Button>
        ) : (
          <>
            <Button type="button" variant="outline" className="gap-2" onClick={() => {
              if (status === "speaking") { window.speechSynthesis.pause(); setStatus("paused"); }
              else { window.speechSynthesis.resume(); setStatus("speaking"); }
            }}>
              {status === "speaking" ? <Pause className="size-4" /> : <Play className="size-4" />}
              {status === "speaking" ? L("Pause", "থামান") : L("Continue", "চালিয়ে যান")}
            </Button>
            <Button type="button" variant="ghost" className="gap-2" onClick={() => { window.speechSynthesis.cancel(); setStatus("idle"); }}><Square className="size-4" />{L("Stop", "বন্ধ করুন")}</Button>
          </>
        )}
      </div>
    </Panel>
  );
}

export function BanglaNumberConverterTool() {
  const L = useL();
  const [input, setInput] = useState("12500.50");
  const en = input.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  const value = Number(en.replace(/,/g, "").trim());
  // Words only make sense for a single plain amount that a number can hold exactly.
  const speakable = /^[\d,\s]*\.?\d*$/.test(en) && /\d/.test(en) && value < 1e13;
  const rows = [
    { label: L("English digits", "ইংরেজি সংখ্যা"), value: en },
    { label: L("Bangla digits", "বাংলা সংখ্যা"), value: toBengaliDigits(en) },
    ...(speakable
      ? [
          { label: L("In Bangla words", "বাংলা কথায়"), value: numberToBanglaWords(value) },
          { label: L("In English words", "ইংরেজি কথায়"), value: numberToEnglishWords(value) },
        ]
      : []),
  ];
  return (
    <Panel>
      <Field label={L("Type a number, or any text with numbers", "সংখ্যা বা সংখ্যাসহ যেকোনো লেখা দিন")}>
        <TextArea rows={2} value={input} onChange={(e) => setInput(e.target.value)} className="text-lg font-semibold" />
      </Field>
      <ul className="divide-y divide-border rounded-xl border border-border">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{r.label}</p>
              <p className="whitespace-pre-wrap break-words font-semibold">{r.value}</p>
            </div>
            <CopyButton text={r.value} className="shrink-0" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
