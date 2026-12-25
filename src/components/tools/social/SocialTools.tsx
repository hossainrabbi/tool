"use client";

import React, { useState } from "react";
import { Download, Link2, Loader2 } from "lucide-react";
import { Field } from "@/components/tools/form";
import { CopyButton, ErrorNote, Panel, TextArea, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber } from "@/components/shared/BnNumber";
import { saveAs } from "@/lib/download";

function youtubeId(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  return s.match(/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/|\/v\/)([\w-]{11})(?![\w-])/)?.[1] ?? null;
}

const QUALITIES = [
  { id: "maxresdefault", label: "HD", size: "1280×720" },
  { id: "sddefault", label: "SD", size: "640×480" },
  { id: "hqdefault", label: "HQ", size: "480×360" },
  { id: "mqdefault", label: "MQ", size: "320×180" },
];

export function YoutubeThumbnailTool() {
  const L = useL();
  const [url, setUrl] = useState("");
  const [missing, setMissing] = useState<Record<string, boolean>>({});
  const [error, setError] = useState(false);
  const id = youtubeId(url);

  const save = async (quality: string) => {
    setError(false);
    try {
      // YouTube does not allow cross-site reads, so our own server passes the image through.
      const res = await fetch(`/api/thumbnail?id=${id}&q=${quality}`);
      if (!res.ok) throw new Error(String(res.status));
      saveAs(await res.blob(), `youtube-${id}-${quality}.jpg`);
    } catch {
      setError(true);
    }
  };

  return (
    <div className="space-y-6">
      <Panel>
        <Field label={L("YouTube video, Shorts or live link", "ইউটিউব ভিডিও, শর্টস বা লাইভ লিংক")}>
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." inputMode="url" />
        </Field>
        {url.trim() && !id && <ErrorNote>{L("This does not look like a YouTube video link.", "এটি ইউটিউব ভিডিওর লিংক মনে হচ্ছে না।")}</ErrorNote>}
        {error && <ErrorNote>{L("The image could not be downloaded. Try another size.", "ছবিটি ডাউনলোড হয়নি। অন্য সাইজ চেষ্টা করুন।")}</ErrorNote>}
      </Panel>
      {id && (
        <div className="grid gap-4 sm:grid-cols-2">
          {QUALITIES.filter((q) => !missing[`${id}/${q.id}`]).map((q) => (
            <Panel key={q.id} className="space-y-3 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.ytimg.com/vi/${id}/${q.id}.jpg`}
                alt={`${L("Thumbnail", "থাম্বনেইল")} ${q.size}`}
                className="aspect-video w-full rounded-lg bg-muted object-cover"
                onError={() => setMissing((m) => ({ ...m, [`${id}/${q.id}`]: true }))}
                onLoad={(e) => {
                  // YouTube answers with a 120px grey placeholder when a size does not exist.
                  if (e.currentTarget.naturalWidth <= 120) setMissing((m) => ({ ...m, [`${id}/${q.id}`]: true }));
                }}
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{q.label} <span className="font-normal text-muted-foreground"><BnNumber value={q.size} /></span></span>
                <Button type="button" size="sm" onClick={() => save(q.id)} className="gap-1.5"><Download className="size-3.5" />{L("Download", "ডাউনলোড")}</Button>
              </div>
            </Panel>
          ))}
        </div>
      )}
      <p className="text-xs text-muted-foreground">{L("Thumbnails belong to the video owner. Ask before you reuse them.", "থাম্বনেইলের মালিক ভিডিওর নির্মাতা। ব্যবহারের আগে অনুমতি নিন।")}</p>
    </div>
  );
}

const TRACKING = /^(utm_\w+|fbclid|gclid|gbraid|wbraid|igshid|igsh|msclkid|mc_eid|mc_cid|ttclid|twclid|yclid|si|_ga|_gl)$/i;

function parseUrl(input: string): URL | null {
  const s = input.trim();
  if (!s) return null;
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(s) ? s : `https://${s}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".") ? url : null;
  } catch {
    return null;
  }
}

export function UtmLinkBuilderTool() {
  const L = useL();
  const [base, setBase] = useState("https://example.com/offer");
  const [utm, setUtm] = useState({ source: "facebook", medium: "social", campaign: "", term: "", content: "" });
  const url = parseUrl(base);
  let built = "";
  let cleaned = "";
  let removed = 0;
  if (url) {
    const clean = new URL(url);
    for (const key of [...clean.searchParams.keys()]) {
      if (TRACKING.test(key)) {
        clean.searchParams.delete(key);
        removed++;
      }
    }
    cleaned = clean.toString();
    const out = new URL(clean);
    for (const [k, v] of Object.entries(utm)) if (v.trim()) out.searchParams.set(`utm_${k}`, v.trim());
    built = out.toString();
  }
  const field = (k: keyof typeof utm, label: string, placeholder: string) => (
    <Field label={label}><Input value={utm[k]} placeholder={placeholder} onChange={(e) => setUtm({ ...utm, [k]: e.target.value })} /></Field>
  );
  return (
    <Panel>
      <Field label={L("Link", "লিংক")}><Input value={base} onChange={(e) => setBase(e.target.value)} inputMode="url" /></Field>
      {base.trim() && !url && <ErrorNote>{L("Enter a full web address, such as example.com/page.", "সম্পূর্ণ ওয়েব ঠিকানা লিখুন, যেমন example.com/page")}</ErrorNote>}
      <div className="grid gap-3 sm:grid-cols-3">
        {field("source", L("Source", "সোর্স"), "facebook")}
        {field("medium", L("Medium", "মিডিয়াম"), "cpc")}
        {field("campaign", L("Campaign", "ক্যাম্পেইন"), "eid_sale")}
        {field("term", L("Term", "টার্ম"), "")}
        {field("content", L("Content", "কনটেন্ট"), "")}
      </div>
      {built && (
        <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4">
          <p className="break-all font-mono text-sm">{built}</p>
          <div className="flex flex-wrap justify-end gap-2">
            {removed > 0 && <Button type="button" size="sm" variant="ghost" onClick={() => setBase(cleaned)} className="gap-1.5"><Link2 className="size-3.5" />{L("Clean the original link", "মূল লিংক পরিষ্কার করুন")} (<BnNumber value={removed} />)</Button>}
            <CopyButton text={built} variant="default" label={L("Copy link", "লিংক কপি")} />
          </div>
        </div>
      )}
      {removed > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">{L("Link without tracking", "ট্র্যাকিং ছাড়া লিংক")}</p>
          <div className="flex items-center justify-between gap-3"><code className="break-all text-xs">{cleaned}</code><CopyButton text={cleaned} /></div>
        </div>
      )}
    </Panel>
  );
}

const LIMITS = [["Instagram", 2200], ["LinkedIn", 3000], ["X", 280], ["YouTube", 5000]] as const;

export function HashtagFormatterTool() {
  const L = useL();
  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState("bangladesh small business, handmade");
  // Commas or new lines separate phrases; without them each word is one tag.
  const parts = /[,\n]/.test(tags) ? tags.split(/[,\n]+/) : tags.split(/\s+/);
  const hashtags = [...new Set(parts.map((p) => p.replace(/[^\p{L}\p{M}\p{N}_]+/gu, "")).filter(Boolean))].map((t) => `#${t}`);
  // Instagram drops empty lines; an invisible braille blank keeps them.
  const spaced = caption.trim().replace(/\n[ \t]*(?=\n)/g, "\n\u2800");
  const result = [spaced, hashtags.join(" ")].filter(Boolean).join("\n\u2800\n");
  const length = Array.from(result).length;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel>
        <Field label={L("Caption or bio", "ক্যাপশন বা বায়ো")}><TextArea rows={8} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder={L("Write your caption...", "আপনার ক্যাপশন লিখুন...")} /></Field>
        <Field label={L("Hashtags (separate phrases with commas)", "হ্যাশট্যাগ (একাধিক শব্দ হলে কমা দিন)")}><Input value={tags} onChange={(e) => setTags(e.target.value)} /></Field>
      </Panel>
      <Panel>
        <pre className="min-h-52 whitespace-pre-wrap break-words rounded-lg bg-muted/50 p-4 font-sans text-sm">{result}</pre>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {LIMITS.map(([name, max]) => <li key={name} className={length > max ? "font-semibold text-destructive" : "text-muted-foreground"}>{name}: <BnNumber value={`${length}/${max}`} /></li>)}
          <li className={hashtags.length > 30 ? "font-semibold text-destructive" : "text-muted-foreground"}>{L("Hashtags", "হ্যাশট্যাগ")}: <BnNumber value={`${hashtags.length}/30`} /></li>
        </ul>
        <CopyButton text={result} variant="default" />
      </Panel>
    </div>
  );
}

/** Listed only when NEXT_PUBLIC_ENABLE_DOWNLOADER=1 and a backend is configured. */
export function SocialDownloaderTool() {
  const L = useL();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const check = async () => {
    setLoading(true);
    setFailed(false);
    setLink(null);
    try {
      const res = await fetch(`/api/download?url=${encodeURIComponent(url.trim())}`);
      const data = await res.json();
      if (!res.ok || !/^https?:\/\//.test(data.downloadUrl ?? "")) throw new Error();
      setLink(data.downloadUrl);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Panel>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." aria-label={L("Video link", "ভিডিও লিংক")} />
        <Button type="button" onClick={check} disabled={loading || !parseUrl(url)} className="gap-2">{loading && <Loader2 className="size-4 animate-spin" />}{L("Check link", "লিংক পরীক্ষা করুন")}</Button>
      </div>
      {failed && <ErrorNote>{L("This video could not be prepared.", "ভিডিওটি প্রস্তুত করা যায়নি।")}</ErrorNote>}
      {link && <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-primary underline"><Download className="size-4" />{L("Open the download", "ডাউনলোড খুলুন")}</a>}
      <p className="text-xs text-muted-foreground">{L("Only download videos you own or have permission to use.", "শুধু নিজের বা অনুমতি আছে এমন ভিডিও ডাউনলোড করুন।")}</p>
    </Panel>
  );
}
