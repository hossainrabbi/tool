"use client";

import React, { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, RefreshCw } from "lucide-react";
import { CopyButton, ErrorNote, Field, Panel, Segmented, Select, TextArea, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber } from "@/components/shared/BnNumber";
import { contrastRatio, parseColor, rgbToHsl, toHex } from "@/lib/color";
import { decodeBase64, encodeBase64, generatePassword } from "@/lib/text";
import { cn } from "@/lib/utils";

const mono = "font-mono text-xs";

export function JsonFormatterTool() {
  const L = useL();
  const [input, setInput] = useState('{"name":"UtilBox","tools":["pdf","image"],"free":true}');
  const [indent, setIndent] = useState("2");
  const parsed = useMemo((): { ok: true; value: unknown } | { ok: false; error: string } | null => {
    if (!input.trim()) return null;
    try {
      return { ok: true, value: JSON.parse(input) };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Invalid JSON" };
    }
  }, [input]);
  const write = (space?: number | string) => {
    if (parsed?.ok) setInput(JSON.stringify(parsed.value, null, space));
  };
  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" disabled={!parsed?.ok} onClick={() => write(indent === "tab" ? "\t" : Number(indent))}>{L("Format", "সাজান")}</Button>
        <Button type="button" size="sm" variant="outline" disabled={!parsed?.ok} onClick={() => write()}>{L("Minify", "মিনিফাই")}</Button>
        <Select value={indent} onChange={(e) => setIndent(e.target.value)} aria-label={L("Indent", "ইনডেন্ট")} className="h-8.5 w-auto text-xs">
          <option value="2">{L("2 spaces", "২ স্পেস")}</option>
          <option value="4">{L("4 spaces", "৪ স্পেস")}</option>
          <option value="tab">{L("Tab", "ট্যাব")}</option>
        </Select>
        <span className="ml-auto flex items-center gap-3">
          {parsed?.ok && <span className="text-xs font-medium text-primary">{L("Valid JSON", "সঠিক JSON")}</span>}
          <CopyButton text={input} />
        </span>
      </div>
      {parsed && !parsed.ok && <ErrorNote>{parsed.error}</ErrorNote>}
      <TextArea rows={16} spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} aria-label="JSON" className={mono} />
    </Panel>
  );
}

/** Two-way text converter used by the Base64 and URL tools. */
function Codec({
  encode,
  decode,
  invalid,
  children,
}: {
  encode: (s: string) => string;
  decode: (s: string) => string;
  invalid: string;
  children?: React.ReactNode;
}) {
  const L = useL();
  const [dir, setDir] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  let output = "";
  let bad = false;
  if (input) {
    try {
      output = dir === "encode" ? encode(input) : decode(input);
    } catch {
      bad = true;
    }
  }
  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={dir} onChange={setDir} options={[{ id: "encode", label: L("Encode", "এনকোড") }, { id: "decode", label: L("Decode", "ডিকোড") }]} />
        {dir === "encode" && children}
      </div>
      <TextArea rows={6} value={input} onChange={(e) => setInput(e.target.value)} aria-label={L("Input", "ইনপুট")} placeholder={L("Type or paste here...", "এখানে লিখুন বা পেস্ট করুন...")} className={mono} />
      {bad && <ErrorNote>{invalid}</ErrorNote>}
      <TextArea rows={6} readOnly value={output} aria-label={L("Result", "ফলাফল")} placeholder={L("The result appears here", "ফলাফল এখানে দেখাবে")} className={cn(mono, "bg-muted/40")} />
      <div className="flex justify-end gap-2">
        <Button type="button" size="sm" variant="ghost" disabled={!output} className="gap-1.5" onClick={() => { setInput(output); setDir(dir === "encode" ? "decode" : "encode"); }}>
          <ArrowLeftRight className="size-3.5" />{L("Swap", "অদলবদল")}
        </Button>
        <CopyButton text={output} variant="default" />
      </div>
    </Panel>
  );
}

const checkbox = "flex cursor-pointer items-center gap-2 text-xs text-muted-foreground";

export function Base64Tool() {
  const L = useL();
  const [urlSafe, setUrlSafe] = useState(false);
  return (
    <Codec encode={(s) => encodeBase64(s, urlSafe)} decode={decodeBase64} invalid={L("This is not Base64 text.", "এটি সঠিক Base64 লেখা নয়।")}>
      <label className={checkbox}><input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} className="accent-primary" />{L("URL-safe", "URL-safe")}</label>
    </Codec>
  );
}

export function UrlEncoderTool() {
  const L = useL();
  const [whole, setWhole] = useState(false);
  return (
    <Codec encode={whole ? encodeURI : encodeURIComponent} decode={(s) => decodeURIComponent(s.replace(/\+/g, " "))} invalid={L("This text has a broken % code.", "লেখায় ভুল % কোড আছে।")}>
      <label className={checkbox}><input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} className="accent-primary" />{L("Keep a full link working (do not encode : / ? &)", "পুরো লিংক ঠিক রাখুন (: / ? & বদলাবে না)")}</label>
    </Codec>
  );
}

export function PasswordGeneratorTool() {
  const L = useL();
  const [length, setLength] = useState(16);
  const [opts, setOpts] = useState({ upper: true, lower: true, digits: true, symbols: true, clear: false });
  const [password, setPassword] = useState("");
  const make = (len: number, o: typeof opts) => setPassword(generatePassword(len, o));
  const pool = (opts.upper ? 26 : 0) + (opts.lower ? 26 : 0) + (opts.digits ? 10 : 0) + (opts.symbols ? 23 : 0);
  const bits = pool ? Math.round(length * Math.log2(pool)) : 0;
  const strength = bits >= 100 ? 4 : bits >= 75 ? 3 : bits >= 50 ? 2 : 1;
  const toggles: Array<[keyof typeof opts, string]> = [
    ["upper", "A-Z"], ["lower", "a-z"], ["digits", "0-9"], ["symbols", "!@#$"], ["clear", L("Skip look-alikes (0, O, l)", "একই রকম দেখতে অক্ষর বাদ (0, O, l)")],
  ];
  return (
    <Panel>
      <output className="block min-h-16 break-all rounded-xl border border-border bg-muted/40 p-4 text-center font-mono text-xl">
        {password || <span className="font-sans text-sm text-muted-foreground">{L("Press Generate to create a password", "পাসওয়ার্ড পেতে নিচের বাটন চাপুন")}</span>}
      </output>
      <div className="flex justify-center gap-2">
        <Button type="button" disabled={!pool} onClick={() => make(length, opts)} className="gap-2"><RefreshCw className="size-4" />{L("Generate", "তৈরি করুন")}</Button>
        <CopyButton text={password} className="h-9.5 px-4" />
      </div>
      <Field label={<>{L("Length", "দৈর্ঘ্য")}: <BnNumber value={length} /></>}>
        <input type="range" min={8} max={64} value={length} onChange={(e) => { const n = Number(e.target.value); setLength(n); if (password) make(n, opts); }} className="w-full cursor-pointer accent-primary" />
      </Field>
      <div className="flex flex-wrap gap-2">
        {toggles.map(([key, label]) => (
          <label key={key} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium">
            <input type="checkbox" checked={opts[key]} className="accent-primary" onChange={(e) => { const o = { ...opts, [key]: e.target.checked }; setOpts(o); if (password) make(length, o); }} />
            {label}
          </label>
        ))}
      </div>
      <div className="flex items-center gap-3 text-xs">
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => <span key={n} className={cn("h-1.5 flex-1 rounded-full", n <= strength ? "bg-primary" : "bg-muted")} />)}
        </div>
        <span className="font-medium">{[L("Weak", "দুর্বল"), L("Fair", "মোটামুটি"), L("Strong", "শক্তিশালী"), L("Very strong", "খুব শক্তিশালী")][strength - 1]}</span>
      </div>
    </Panel>
  );
}

export function TimestampConverterTool() {
  const L = useL();
  const [now, setNow] = useState<number | null>(null);
  const [stamp, setStamp] = useState("");
  const [local, setLocal] = useState("");
  useEffect(() => {
    const tick = () => setNow(Math.floor(Date.now() / 1000));
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const n = Number(stamp.trim());
  // 12 or more digits means milliseconds
  const date = stamp.trim() && Number.isFinite(n) ? new Date(Math.abs(n) >= 1e11 ? n : n * 1000) : null;
  const valid = date && !Number.isNaN(date.getTime()) ? date : null;
  const picked = local ? new Date(local) : null;
  const rows = valid
    ? [
        [L("Your time", "আপনার সময়"), valid.toLocaleString(undefined, { dateStyle: "full", timeStyle: "long" })],
        [L("Bangladesh time", "বাংলাদেশ সময়"), valid.toLocaleString("en-GB", { dateStyle: "full", timeStyle: "medium", timeZone: "Asia/Dhaka" })],
        ["ISO 8601 (UTC)", valid.toISOString()],
      ]
    : [];
  return (
    <div className="space-y-5">
      <Panel className="flex flex-wrap items-center justify-between gap-4 space-y-0">
        <div>
          <p className="text-xs text-muted-foreground">{L("Current Unix time", "বর্তমান Unix সময়")}</p>
          <p className="font-mono text-2xl font-semibold tabular-nums">{now ?? "..."}</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" disabled={!now} onClick={() => setStamp(String(now))}>{L("Use this", "এটি ব্যবহার করুন")}</Button>
          <CopyButton text={now ? String(now) : ""} />
        </div>
      </Panel>
      <Panel>
        <Field label={L("Timestamp (seconds or milliseconds)", "টাইমস্ট্যাম্প (সেকেন্ড বা মিলিসেকেন্ড)")}>
          <Input value={stamp} inputMode="numeric" onChange={(e) => setStamp(e.target.value)} placeholder="1766534400" className="font-mono" />
        </Field>
        {stamp.trim() && !valid && <ErrorNote>{L("Enter a number.", "একটি সংখ্যা লিখুন।")}</ErrorNote>}
        {rows.length > 0 && (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {rows.map(([label, value]) => (
              <li key={label} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span><span className="block text-xs text-muted-foreground">{label}</span>{value}</span>
                <CopyButton text={value} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel>
        <Field label={L("Date and time to timestamp (your timezone)", "তারিখ ও সময় থেকে টাইমস্ট্যাম্প (আপনার টাইমজোন)")}>
          <Input type="datetime-local" step={1} value={local} onChange={(e) => setLocal(e.target.value)} />
        </Field>
        {picked && !Number.isNaN(picked.getTime()) && (
          <div className="flex items-center justify-between gap-3">
            <code className="text-lg font-semibold">{Math.floor(picked.getTime() / 1000)}</code>
            <CopyButton text={String(Math.floor(picked.getTime() / 1000))} />
          </div>
        )}
      </Panel>
    </div>
  );
}

export function ColorConverterTool() {
  const L = useL();
  const [input, setInput] = useState("#0b6b4a");
  const [other, setOther] = useState("#ffffff");
  const rgb = parseColor(input);
  const rgb2 = parseColor(other);
  const [h, s, l] = rgb ? rgbToHsl(...rgb) : [0, 0, 0];
  const values = rgb ? [toHex(...rgb).toUpperCase(), `rgb(${rgb.join(", ")})`, `hsl(${h}, ${s}%, ${l}%)`] : [];
  const ratio = rgb && rgb2 ? contrastRatio(rgb, rgb2) : 0;
  const picker = (value: string, onChange: (v: string) => void, label: string) => {
    const c = parseColor(value);
    return (
      <Field label={label}>
        <span className="flex gap-2">
          <input type="color" aria-label={label} value={c ? toHex(...c) : "#000000"} onChange={(e) => onChange(e.target.value)} className="size-10 shrink-0 cursor-pointer rounded-lg border border-border bg-transparent p-0.5" />
          <Input value={value} onChange={(e) => onChange(e.target.value)} className="font-mono" />
        </span>
      </Field>
    );
  };
  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        {picker(input, setInput, L("Color (HEX, RGB or HSL)", "রঙ (HEX, RGB বা HSL)"))}
        {picker(other, setOther, L("Compare with (background)", "তুলনা করুন (ব্যাকগ্রাউন্ড)"))}
      </div>
      {!rgb && <ErrorNote>{L("Write a color such as #0b6b4a, rgb(11, 107, 74) or hsl(159, 81%, 23%).", "এভাবে লিখুন: #0b6b4a, rgb(11, 107, 74) বা hsl(159, 81%, 23%)")}</ErrorNote>}
      {rgb && (
        <>
          <ul className="grid gap-3 sm:grid-cols-3">
            {values.map((v) => (
              <li key={v} className="flex items-center justify-between gap-2 rounded-xl border border-border p-3">
                <code className="text-xs font-semibold">{v}</code>
                <CopyButton text={v} />
              </li>
            ))}
          </ul>
          <div className="flex h-14 overflow-hidden rounded-xl border border-border">
            {[90, 75, 60, 45, 30, 15].map((x) => (
              <button key={x} type="button" title={`hsl(${h}, ${s}%, ${x}%)`} aria-label={`hsl(${h}, ${s}%, ${x}%)`} onClick={() => setInput(`hsl(${h}, ${s}%, ${x}%)`)} className="flex-1 cursor-pointer" style={{ backgroundColor: `hsl(${h} ${s}% ${x}%)` }} />
            ))}
          </div>
        </>
      )}
      {rgb && rgb2 && (
        <div className="grid items-center gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border p-6 text-center text-lg font-semibold" style={{ color: toHex(...rgb), backgroundColor: toHex(...rgb2) }}>
            {L("Can you read this text?", "এই লেখা কি পড়া যায়?")}
          </div>
          <div>
            <p className="font-display text-3xl font-bold"><BnNumber value={`${ratio.toFixed(2)}:1`} /></p>
            <p className="text-sm text-muted-foreground">
              {ratio >= 7 ? L("Excellent (AAA)", "চমৎকার (AAA)") : ratio >= 4.5 ? L("Good for all text (AA)", "সব লেখার জন্য ভালো (AA)") : ratio >= 3 ? L("Only for large text", "শুধু বড় লেখার জন্য") : L("Too hard to read", "পড়া কঠিন")}
            </p>
          </div>
        </div>
      )}
    </Panel>
  );
}

export function MarkdownPreviewTool() {
  const L = useL();
  const [source, setSource] = useState("## UtilBox\n\nWrite **Markdown** on the left.\n\n- Fast\n- Private\n\n| Tool | Free |\n| --- | --- |\n| PDF | Yes |\n");
  const deferred = useDeferredValue(source);
  const [html, setHtml] = useState("");
  useEffect(() => {
    let stale = false;
    // Loaded on demand: only this tool needs them.
    Promise.all([import("marked"), import("dompurify")]).then(async ([{ marked }, { default: DOMPurify }]) => {
      const out = DOMPurify.sanitize(await marked.parse(deferred, { gfm: true, breaks: true }));
      if (!stale) setHtml(out);
    });
    return () => {
      stale = true;
    };
  }, [deferred]);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel className="space-y-3">
        <div className="flex h-8.5 items-center justify-between"><span className="text-xs font-semibold">Markdown</span><CopyButton text={source} /></div>
        <TextArea rows={18} value={source} onChange={(e) => setSource(e.target.value)} aria-label="Markdown" className={mono} />
      </Panel>
      <Panel className="space-y-3">
        <div className="flex h-8.5 items-center justify-between"><span className="text-xs font-semibold">{L("Preview", "প্রিভিউ")}</span><CopyButton text={html} label={L("Copy HTML", "HTML কপি")} /></div>
        <div className="prose-basic min-h-60 break-words text-sm" dangerouslySetInnerHTML={{ __html: html }} />
      </Panel>
    </div>
  );
}

const LOREM = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur".split(" ");
const LOREM_BN = "আকাশ নদী বাতাস সকাল মানুষ পথ আলো গ্রাম শহর স্বপ্ন গল্প সময় বন্ধু বই কাজ নতুন সুন্দর ছোট বড় সবুজ মাঠ ফুল পাখি গান দিন রাত হাসি ভাবনা জীবন দেশ ভাষা শব্দ রঙ ছবি আশা".split(" ");

export function LoremIpsumTool() {
  const L = useL();
  const [lang, setLang] = useState<"la" | "bn">("la");
  const [count, setCount] = useState(3);
  const text = useMemo(() => {
    const bank = lang === "la" ? LOREM : LOREM_BN;
    const seed = { n: 7 };
    const next = (max: number) => (seed.n = (seed.n * 16807) % 2147483647) % max;
    const sentence = (first: boolean) => {
      const w = Array.from({ length: 7 + next(8) }, (_, i) => (first && lang === "la" && i < 5 ? LOREM[i] : bank[next(bank.length)]));
      return w[0][0].toUpperCase() + w[0].slice(1) + " " + w.slice(1).join(" ") + (lang === "la" ? "." : "।");
    };
    return Array.from({ length: count }, (_, p) => Array.from({ length: 4 + next(3) }, (_, i) => sentence(p === 0 && i === 0)).join(" ")).join("\n\n");
  }, [lang, count]);
  return (
    <Panel>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Segmented value={lang} onChange={setLang} options={[{ id: "la", label: "Lorem ipsum" }, { id: "bn", label: "বাংলা" }]} />
        <Field label={<>{L("Paragraphs", "অনুচ্ছেদ")}: <BnNumber value={count} /></>}>
          <input type="range" min={1} max={12} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-48 cursor-pointer accent-primary" />
        </Field>
        <CopyButton text={text} variant="default" />
      </div>
      <TextArea rows={14} readOnly value={text} aria-label={L("Placeholder text", "নমুনা লেখা")} />
    </Panel>
  );
}

const CHEATS: Array<[string, string, string]> = [
  ["\\d", "a digit", "একটি সংখ্যা"], ["\\w", "letter, digit or _", "অক্ষর, সংখ্যা বা _"], ["\\s", "a space", "স্পেস"], [".", "any character", "যেকোনো অক্ষর"],
  ["a+", "one or more", "এক বা বেশি"], ["a*", "zero or more", "শূন্য বা বেশি"], ["a?", "optional", "থাকতেও পারে"], ["a{2,4}", "2 to 4 times", "২ থেকে ৪ বার"],
  ["^ $", "start and end", "শুরু ও শেষ"], ["(abc)", "capture group", "গ্রুপ"], ["a|b", "a or b", "a অথবা b"], ["\\p{L}", "any letter (u flag)", "যেকোনো ভাষার অক্ষর (u ফ্ল্যাগ)"],
];

interface RegexResult {
  matches: { index: number; groups: (string | null)[] }[];
  error: string | null;
  /** The text these matches belong to, so highlights never land on newer text. */
  sample?: string;
}

// Runs off the main thread: a pattern such as (a+)+$ can take forever, and only a worker can be stopped.
const REGEX_WORKER = `onmessage = (e) => {
  const { pattern, flags, sample } = e.data;
  try {
    const all = flags.includes("g");
    const re = new RegExp(pattern, all ? flags : flags + "g");
    const matches = [];
    if (pattern) for (const m of sample.matchAll(re)) {
      matches.push({ index: m.index, groups: Array.from(m, (g) => g ?? null) });
      if (!all || matches.length >= 1000) break;
    }
    postMessage({ matches, error: null });
  } catch (err) {
    postMessage({ matches: [], error: err.message });
  }
};`;

export function RegexTesterTool() {
  const L = useL();
  const [pattern, setPattern] = useState("(\\w+)@([\\w.-]+)\\.com");
  const [flags, setFlags] = useState("gi");
  const [sample, setSample] = useState("Contact hello@example.com or support@example.com for help.");
  const [result, setResult] = useState<RegexResult>({ matches: [], error: null });

  useEffect(() => {
    let timer = 0;
    const url = URL.createObjectURL(new Blob([REGEX_WORKER], { type: "text/javascript" }));
    const worker = new Worker(url);
    const finish = (next: RegexResult) => {
      window.clearTimeout(timer);
      worker.terminate();
      setResult({ ...next, sample });
    };
    worker.onmessage = (e: MessageEvent<RegexResult>) => finish(e.data);
    worker.onerror = () => finish({ matches: [], error: "worker" });
    worker.postMessage({ pattern, flags, sample });
    timer = window.setTimeout(() => finish({ matches: [], error: "timeout" }), 1500);
    return () => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
    };
  }, [pattern, flags, sample]);

  const pieces: React.ReactNode[] = [];
  const tested = result.sample ?? sample;
  let at = 0;
  result.matches.forEach((m, i) => {
    pieces.push(tested.slice(at, m.index));
    if (m.groups[0]) pieces.push(<mark key={i} className="rounded bg-primary/25 px-0.5 text-foreground">{m.groups[0]}</mark>);
    at = m.index + (m.groups[0]?.length ?? 0);
  });
  pieces.push(tested.slice(at));

  return (
    <div className="space-y-5">
      <Panel>
        <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
          <Field label={L("Pattern", "প্যাটার্ন")}><Input value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} className="font-mono" /></Field>
          <Field label={L("Flags", "ফ্ল্যাগ")}><Input value={flags} onChange={(e) => setFlags(e.target.value)} spellCheck={false} className="font-mono" /></Field>
        </div>
        {result.error && <ErrorNote>{result.error === "timeout" ? L("This pattern takes too long on this text, so it was stopped. Nested repeats such as (a+)+ often cause this.", "এই প্যাটার্নে অনেক বেশি সময় লাগছে, তাই থামানো হয়েছে। (a+)+ এর মতো দ্বিগুণ পুনরাবৃত্তিতে এমন হয়।") : result.error === "worker" ? L("The pattern could not be tested in this browser.", "এই ব্রাউজারে প্যাটার্নটি পরীক্ষা করা যায়নি।") : result.error}</ErrorNote>}
        <Field label={L("Test text", "পরীক্ষার লেখা")}><TextArea rows={5} value={sample} onChange={(e) => setSample(e.target.value)} className="font-mono" /></Field>
        <div className="space-y-2">
          <p className="text-xs font-semibold">{L("Matches", "মিল পাওয়া গেছে")}: <BnNumber value={result.matches.length} /></p>
          <pre className="whitespace-pre-wrap break-words rounded-lg bg-muted/50 p-3 font-mono text-sm">{pieces}</pre>
        </div>
        {result.matches.some((m) => m.groups.length > 1) && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead><tr className="border-b border-border text-muted-foreground"><th className="py-2 pr-4">#</th><th className="pr-4">{L("Match", "মিল")}</th>{result.matches[0].groups.slice(1).map((_, i) => <th key={i} className="pr-4">{L("Group", "গ্রুপ")} {i + 1}</th>)}</tr></thead>
              <tbody className="font-mono">
                {result.matches.slice(0, 50).map((m, i) => <tr key={i} className="border-b border-border/60"><td className="py-2 pr-4">{i + 1}</td>{m.groups.map((g, j) => <td key={j} className="pr-4">{g ?? "-"}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Panel className="space-y-3">
        <h2 className="text-sm font-semibold">{L("Cheat sheet", "চিটশিট")}</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-3 lg:grid-cols-4">
          {CHEATS.map(([code, en, bn]) => <div key={code} className="flex items-baseline gap-2"><dt className="font-mono font-semibold text-primary">{code}</dt><dd className="text-muted-foreground">{L(en, bn)}</dd></div>)}
        </dl>
      </Panel>
    </div>
  );
}
