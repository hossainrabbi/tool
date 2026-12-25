"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Field } from "@/components/tools/form";
import { Panel, Segmented, TextArea, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveAs } from "@/lib/download";
import { canvasToBlob } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

const THEMES = [
  { id: "forest", c1: "#06281c", c2: "#0f6b4a", text: "#f3fbf7" },
  { id: "night", c1: "#0f172a", c2: "#334155", text: "#f8fafc" },
  { id: "sunset", c1: "#7c2d12", c2: "#be123c", text: "#fff7ed" },
  { id: "river", c1: "#0c4a6e", c2: "#0891b2", text: "#f0f9ff" },
  { id: "marigold", c1: "#fde68a", c2: "#fbbf24", text: "#3b2503" },
  { id: "paper", c1: "#fafaf9", c2: "#e7e5e4", text: "#1c1917" },
];
const SHAPES = { square: 1080, portrait: 1350, story: 1920 } as const;
type Shape = keyof typeof SHAPES;

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  return text.split("\n").flatMap((para) => {
    const lines: string[] = [];
    let line = "";
    for (const word of para.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > max) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    return [...lines, line];
  });
}

export function QuoteCardTool() {
  const L = useL();
  const [quote, setQuote] = useState("জ্ঞানই শক্তি। প্রতিদিন নতুন কিছু শিখুন।");
  const [author, setAuthor] = useState("");
  const [themeId, setThemeId] = useState("forest");
  const [shape, setShape] = useState<Shape>("square");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // The preview is the exported canvas itself, so both always look the same.
  useEffect(() => {
    let stale = false;
    const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
    const family = getComputedStyle(document.body).getPropertyValue("--font-anek").trim() || "sans-serif";
    const draw = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (stale || !canvas || !ctx) return;
      const w = 1080;
      const h = SHAPES[shape];
      canvas.width = w;
      canvas.height = h;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, theme.c1);
      g.addColorStop(1, theme.c2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = theme.text;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      let size = 88;
      let lines: string[] = [];
      for (; size >= 26; size -= 4) {
        ctx.font = `600 ${size}px ${family}`;
        lines = wrap(ctx, quote.trim(), w - 200);
        const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
        if (lines.length * size * 1.45 <= h - 380 && widest <= w - 160) break;
      }
      const step = size * 1.45;
      const top = h / 2 - ((lines.length - 1) * step) / 2 - (author.trim() ? 40 : 0);
      lines.forEach((line, i) => ctx.fillText(line, w / 2, top + i * step));
      if (author.trim()) {
        ctx.globalAlpha = 0.8;
        ctx.font = `500 38px ${family}`;
        ctx.fillText(author.trim(), w / 2, top + lines.length * step + 36, w - 200);
        ctx.globalAlpha = 1;
      }
    };
    Promise.all([document.fonts.load(`600 60px ${family}`, quote || " "), document.fonts.load(`500 38px ${family}`, author || " ")]).then(draw, draw);
    return () => {
      stale = true;
    };
  }, [quote, author, themeId, shape]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <Panel className="h-fit">
        <Field label={L("Quote", "উক্তি")}><TextArea rows={5} value={quote} onChange={(e) => setQuote(e.target.value)} /></Field>
        <Field label={L("Name", "নাম")}><Input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder={L("Who said it", "কার উক্তি")} /></Field>
        <Segmented value={shape} onChange={setShape} options={[{ id: "square", label: L("Square", "স্কয়ার") }, { id: "portrait", label: L("Portrait 4:5", "পোর্ট্রেট ৪:৫") }, { id: "story", label: L("Story 9:16", "স্টোরি ৯:১৬") }]} />
        <div className="flex gap-2.5" role="group" aria-label={L("Color", "রঙ")}>
          {THEMES.map((t) => (
            <button key={t.id} type="button" aria-label={t.id} aria-pressed={themeId === t.id} onClick={() => setThemeId(t.id)} className={cn("size-10 cursor-pointer rounded-full border border-border ring-offset-2 ring-offset-card", themeId === t.id && "ring-2 ring-primary")} style={{ background: `linear-gradient(135deg, ${t.c1}, ${t.c2})` }} />
          ))}
        </div>
        <Button type="button" className="gap-2" disabled={!quote.trim()} onClick={async () => { if (canvasRef.current) saveAs(await canvasToBlob(canvasRef.current, "image/png"), "quote-card.png"); }}>
          <Download className="size-4" />{L("Download PNG", "PNG ডাউনলোড")}
        </Button>
      </Panel>
      <canvas ref={canvasRef} width={1080} height={1080} role="img" aria-label={L("Card preview", "কার্ডের প্রিভিউ")} className="mx-auto h-auto max-h-[560px] w-auto max-w-full rounded-2xl shadow-lg" />
    </div>
  );
}
