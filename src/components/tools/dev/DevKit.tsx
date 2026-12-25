"use client";

import React, { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Field, Range } from "@/components/tools/form";
import { CopyButton, ErrorNote, Panel, Segmented, TextArea, useL } from "@/components/tools/ui";
import { PreviewImage } from "@/components/preview/Preview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber } from "@/components/shared/BnNumber";
import { diffLines } from "@/lib/diff";
import { formatBytes } from "@/lib/image-utils";
import { decodeBase64 } from "@/lib/text";
import { cn } from "@/lib/utils";

const mono = "font-mono text-xs";

export function JwtDecoderTool() {
  const L = useL();
  const [token, setToken] = useState("");
  const decoded = useMemo(() => {
    const clean = token.trim().replace(/^Bearer\s+/i, "");
    if (!clean) return null;
    const parts = clean.split(".");
    if (parts.length !== 3) return "invalid" as const;
    try {
      return { header: JSON.parse(decodeBase64(parts[0])), payload: JSON.parse(decodeBase64(parts[1])) as Record<string, unknown> };
    } catch {
      return "invalid" as const;
    }
  }, [token]);
  const times = decoded && decoded !== "invalid"
    ? ([["iat", L("Issued", "ইস্যু")], ["nbf", L("Valid from", "শুরু")], ["exp", L("Expires", "মেয়াদ শেষ")]] as const).filter(([k]) => typeof decoded.payload?.[k] === "number")
    : [];
  return (
    <Panel>
      <Field label={L("Token", "টোকেন")}><TextArea rows={5} spellCheck={false} value={token} onChange={(e) => setToken(e.target.value)} placeholder="eyJhbGciOi..." className={cn(mono, "break-all")} /></Field>
      {decoded === "invalid" && <ErrorNote>{L("This is not a valid JWT. It needs three parts separated by dots.", "এটি সঠিক JWT নয়। ডট দিয়ে আলাদা তিনটি অংশ লাগবে।")}</ErrorNote>}
      {decoded && decoded !== "invalid" && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {(["header", "payload"] as const).map((k) => {
              const text = JSON.stringify(decoded[k], null, 2);
              return (
                <div key={k} className="min-w-0 space-y-2">
                  <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">{k === "header" ? L("Header", "হেডার") : L("Payload", "পেলোড")}</h2><CopyButton text={text} /></div>
                  <pre className="overflow-auto rounded-lg bg-muted/60 p-3 font-mono text-xs">{text}</pre>
                </div>
              );
            })}
          </div>
          {times.length > 0 && <ul className="space-y-1 text-sm">{times.map(([k, label]) => <li key={k}><span className="text-muted-foreground">{label}:</span> {new Date((decoded.payload[k] as number) * 1000).toLocaleString()}</li>)}</ul>}
        </>
      )}
      <p className="text-xs text-muted-foreground">{L("Decoded in your browser. The signature is not checked.", "আপনার ব্রাউজারেই ডিকোড হয়। স্বাক্ষর যাচাই করা হয় না।")}</p>
    </Panel>
  );
}

export function TextDiffTool() {
  const L = useL();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const lines = useMemo(() => (a || b ? diffLines(a, b) : []), [a, b]);
  const added = lines?.filter((l) => l.status === "added").length ?? 0;
  const removed = lines?.filter((l) => l.status === "removed").length ?? 0;
  return (
    <Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={L("Original", "আগের লেখা")}><TextArea rows={9} value={a} onChange={(e) => setA(e.target.value)} className={mono} /></Field>
        <Field label={L("Changed", "পরের লেখা")}><TextArea rows={9} value={b} onChange={(e) => setB(e.target.value)} className={mono} /></Field>
      </div>
      {lines === null && <ErrorNote>{L("These texts are too long to compare here.", "এত বড় লেখা এখানে তুলনা করা যাবে না।")}</ErrorNote>}
      {lines && lines.length > 0 && (
        <>
          <p className="text-sm">{added + removed === 0 ? L("Both texts are the same.", "দুটি লেখা একই।") : <><span className="text-success">+<BnNumber value={added} /> {L("added", "যোগ")}</span>, <span className="text-rose-700 dark:text-rose-400">-<BnNumber value={removed} /> {L("removed", "বাদ")}</span></>}</p>
          <div className="max-h-[480px] overflow-auto rounded-xl border border-border font-mono text-xs">
            {lines.map((l, i) => (
              <div key={i} className={cn("flex gap-3 whitespace-pre-wrap break-words px-3 py-1", l.status === "added" && "bg-success/15", l.status === "removed" && "bg-rose-500/15")}>
                <span aria-hidden="true" className="select-none text-muted-foreground">{l.status === "added" ? "+" : l.status === "removed" ? "-" : " "}</span>
                <span className="min-w-0">{l.text || " "}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Panel>
  );
}

export function UuidHashTool() {
  const L = useL();
  const [tab, setTab] = useState<"uuid" | "hash">("uuid");
  const [count, setCount] = useState(5);
  const [uuids, setUuids] = useState("");
  const [input, setInput] = useState("");
  const [hashes, setHashes] = useState<Array<[string, string]>>([]);
  const hash = async (data: BufferSource) => {
    const out: Array<[string, string]> = [];
    for (const algo of ["SHA-256", "SHA-1", "SHA-512"]) {
      const digest = new Uint8Array(await crypto.subtle.digest(algo, data));
      out.push([algo, Array.from(digest, (x) => x.toString(16).padStart(2, "0")).join("")]);
    }
    setHashes(out);
  };
  return (
    <div className="space-y-5">
      <Segmented value={tab} onChange={setTab} options={[{ id: "uuid", label: "UUID" }, { id: "hash", label: L("SHA hash", "SHA হ্যাশ") }]} />
      {tab === "uuid" ? (
        <Panel>
          <Field label={<>{L("How many", "কয়টি")}: <BnNumber value={count} /></>}><Range min={1} max={50} value={count} onChange={setCount} /></Field>
          <div className="flex gap-2">
            <Button type="button" className="gap-2" onClick={() => setUuids(Array.from({ length: count }, () => crypto.randomUUID()).join("\n"))}><RefreshCw className="size-4" />{L("Generate", "তৈরি করুন")}</Button>
            <CopyButton text={uuids} className="h-9.5 px-4" />
          </div>
          <TextArea rows={8} readOnly value={uuids} aria-label="UUID v4" className={mono} />
        </Panel>
      ) : (
        <Panel>
          <Field label={L("Text", "লেখা")}><TextArea rows={4} value={input} onChange={(e) => { setInput(e.target.value); void hash(new TextEncoder().encode(e.target.value)); }} /></Field>
          <Field label={L("Or a file (to check a download)", "অথবা একটি ফাইল (ডাউনলোড যাচাই করতে)")}><Input type="file" className="cursor-pointer" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setInput(""); await hash(await f.arrayBuffer()); } }} /></Field>
          <ul className="space-y-3">{hashes.map(([algo, value]) => <li key={algo} className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-xs text-muted-foreground">{algo}</p><code className="break-all text-xs">{value}</code></div><CopyButton text={value} /></li>)}</ul>
        </Panel>
      )}
    </div>
  );
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function OgPreviewTool() {
  const L = useL();
  const [v, setV] = useState({ title: "My page title", description: "A short description that makes people want to click.", url: "https://example.com", image: "" });
  const field = (k: keyof typeof v, label: string, max?: number) => (
    <Field label={<>{label} {max && <span className={v[k].length > max ? "text-destructive" : ""}>(<BnNumber value={`${v[k].length}/${max}`} />)</span>}</>}><Input value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></Field>
  );
  const image = /^https?:\/\//.test(v.image) ? v.image : "";
  const code = [
    `<title>${escapeHtml(v.title)}</title>`,
    `<meta name="description" content="${escapeHtml(v.description)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${escapeHtml(v.title)}">`,
    `<meta property="og:description" content="${escapeHtml(v.description)}">`,
    `<meta property="og:url" content="${escapeHtml(v.url)}">`,
    ...(image ? [`<meta property="og:image" content="${escapeHtml(image)}">`] : []),
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">`,
  ].join("\n");
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel>
        {field("title", L("Title", "শিরোনাম"), 60)}
        {field("description", L("Description", "বিবরণ"), 160)}
        {field("url", L("Page link", "পেজের লিংক"))}
        {field("image", L("Image link (1200×630)", "ছবির লিংক (১২০০×৬৩০)"))}
      </Panel>
      <Panel>
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="grid aspect-[1200/630] place-items-center bg-muted text-xs text-muted-foreground">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {image ? <img src={image} alt="" className="size-full object-cover" /> : L("Your image appears here", "আপনার ছবি এখানে দেখাবে")}
          </div>
          <div className="space-y-0.5 p-3">
            <p className="truncate text-xs text-muted-foreground">{v.url.replace(/^https?:\/\//, "").split("/")[0]}</p>
            <p className="line-clamp-2 font-semibold">{v.title}</p>
            <p className="line-clamp-2 text-sm text-muted-foreground">{v.description}</p>
          </div>
        </div>
        <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">{L("Code for your page", "পেজে বসানোর কোড")}</h2><CopyButton text={code} /></div>
        <pre className="overflow-auto rounded-lg bg-muted/60 p-3 font-mono text-xs">{code}</pre>
      </Panel>
    </div>
  );
}

function cleanSvg(source: string): string | null {
  const doc = new DOMParser().parseFromString(source.trim(), "image/svg+xml");
  const root = doc.documentElement;
  if (doc.querySelector("parsererror") || root.nodeName.toLowerCase() !== "svg") return null;
  const drop: Node[] = [];
  const walk = (node: Node) => {
    node.childNodes.forEach((c) => {
      const el = c as Element;
      if (c.nodeType === Node.COMMENT_NODE) drop.push(c);
      else if (c.nodeType === Node.TEXT_NODE && !c.textContent?.trim() && !["text", "tspan"].includes(node.nodeName)) drop.push(c);
      else if (c.nodeType === Node.ELEMENT_NODE) {
        if (/^(metadata|sodipodi:|inkscape:)/.test(el.nodeName)) drop.push(c);
        else walk(c);
      }
    });
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      for (const { name } of Array.from(el.attributes)) if (/^(inkscape:|sodipodi:|sketch:|xmlns:(inkscape|sodipodi|sketch|rdf|cc|dc)$|data-name$)/.test(name)) el.removeAttribute(name);
    }
  };
  walk(root);
  drop.forEach((n) => n.parentNode?.removeChild(n));
  return new XMLSerializer().serializeToString(root);
}

export function SvgCleanerTool() {
  const L = useL();
  const [source, setSource] = useState("");
  const output = useMemo(() => (source.trim() ? cleanSvg(source) : ""), [source]);
  const picture = useMemo(() => (output ? [{ name: "cleaned.svg", blob: new Blob([output], { type: "image/svg+xml" }) }] : null), [output]);
  const size = (s: string) => new TextEncoder().encode(s).length;
  return (
    <Panel>
      <Field label={L("Open an .svg file, or paste its code below", ".svg ফাইল খুলুন, অথবা নিচে কোড পেস্ট করুন")}><Input type="file" accept=".svg,image/svg+xml" className="cursor-pointer" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setSource(await f.text()); }} /></Field>
      <TextArea rows={8} spellCheck={false} value={source} onChange={(e) => setSource(e.target.value)} aria-label="SVG" placeholder="<svg ...>" className={mono} />
      {output === null && <ErrorNote>{L("This is not valid SVG code.", "এটি সঠিক SVG কোড নয়।")}</ErrorNote>}
      {output && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm"><BnNumber value={formatBytes(size(source))} /> → <strong><BnNumber value={formatBytes(size(output))} /></strong></p>
            <CopyButton text={output} variant="default" />
          </div>
          {picture && <PreviewImage items={picture} className="checker h-56 w-full rounded-xl border border-border p-4" />}
          <TextArea rows={8} readOnly value={output} aria-label={L("Cleaned SVG", "পরিষ্কার SVG")} className={cn(mono, "bg-muted/40")} />
        </>
      )}
    </Panel>
  );
}
