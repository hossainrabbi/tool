"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { PaperArt, PersonArt, WaveArt } from "@/components/art/Scenes";
import { useL } from "@/components/tools/ui";
import { getTool } from "@/config/tools";
import { catStyle } from "@/lib/cat-style";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

/** A real code that reads "UtilBox". */
const QR = ["111111100101101111111", "100000100111001000001", "101110101101101011101", "101110100101001011101", "101110100010101011101", "100000100000101000001", "111111101010101111111", "000000001101100000000", "111011111111011000100", "000101001100001100001", "001111111100100010111", "110000010010001100000", "110101100110101000011", "000000001011010011100", "111111101111011111111", "100000101001110010001", "101110101001011100011", "101110100010001110110", "101110101000100110101", "100000101100001110010", "111111101100101010111"];

function Tile({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  const { locale } = useI18n();
  const tool = getTool(id);
  if (!tool) return null;
  return (
    <article data-rise style={catStyle(tool.category)} className={cn("cat-tint group relative flex min-h-80 w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-3xl sm:w-auto", className)}>
      <div className="p-6 pb-0">
        <h3 className="font-display text-xl font-bold leading-tight">
          <Link href={`/tools/${id}`} className="after:absolute after:inset-0 after:z-10 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary">{tool.title[locale]}</Link>
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{tool.description[locale]}</p>
      </div>
      <div className="relative mt-5 flex-1" aria-hidden="true">{children}</div>
      <span className="absolute bottom-5 right-5 grid size-11 place-items-center rounded-full bg-cat-solid text-white transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" /></span>
    </article>
  );
}

export function Featured() {
  const L = useL();
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-12 lg:gap-5">
      <Tile id="passport-photo" className="sm:col-span-2 lg:col-span-5">
        <div className="absolute left-6 right-20 top-0 grid grid-cols-4 gap-2 rounded-t-xl bg-white p-3 pb-10 shadow-lift transition-transform duration-300 group-hover:-translate-y-2">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className="flex aspect-[35/45] items-end justify-center overflow-hidden rounded-[3px] bg-[#bcdcff]"><PersonArt className="h-[92%]" /></div>)}
        </div>
      </Tile>
      <Tile id="pdf-editor" className="lg:col-span-4">
        <div className="absolute left-6 top-0 w-44 drop-shadow-[0_12px_24px_rgb(80_10_30/0.22)] transition-transform duration-300 group-hover:-translate-y-2 group-hover:-rotate-2">
          <PaperArt className="w-full"><path d="M16 118c10-20 16-18 14-4s8 6 14-4 8 12 16 0 10 8 20-2" fill="none" stroke="#2638ff" strokeWidth="3" strokeLinecap="round" /><path fill="#ffe08a" opacity=".7" d="M14 60h84v10H14z" /></PaperArt>
        </div>
      </Tile>
      <Tile id="qr-generator" className="lg:col-span-3">
        <svg viewBox="-2 -2 25 25" shapeRendering="crispEdges" className="absolute left-6 top-1 w-36 rounded-2xl bg-white shadow-lift transition-transform duration-300 group-hover:scale-105"><path fill="#0c0f1d" d={QR.flatMap((r, y) => Array.from(r, (c, x) => (c === "1" ? `M${x} ${y}h1v1h-1z` : ""))).join("")} /></svg>
      </Tile>
      <Tile id="video-to-audio" className="lg:col-span-4">
        <div className="absolute inset-x-6 top-2 flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-cat-solid text-white"><Play className="ml-0.5 size-6 fill-current" /></span>
          <WaveArt className="min-w-0 flex-1 text-cat transition-transform duration-300 group-hover:scale-y-125" />
        </div>
      </Tile>
      <Tile id="bangla-number-converter" className="lg:col-span-4">
        <div className="px-6 pr-20">
          <p className="font-display text-4xl font-extrabold tabular-nums text-cat">{L("1,50,000", "১,৫০,০০০")}</p>
          <p className="mt-3 inline-block rounded-2xl rounded-tl-sm bg-cat-solid px-4 py-2.5 font-semibold text-white">{L("One lakh fifty thousand taka", "এক লক্ষ পঞ্চাশ হাজার টাকা")}</p>
        </div>
      </Tile>
      <Tile id="unit-converter" className="sm:col-span-2 lg:col-span-4">
        <div className="px-6 pr-20">
          <p className="font-display text-2xl font-extrabold">{L("1 bigha is 20 katha", "১ বিঘা মানে ২০ কাঠা")}</p>
          <div className="mt-4 grid max-w-60 grid-cols-10 gap-1">{Array.from({ length: 20 }, (_, i) => <span key={i} className={cn("aspect-square rounded-[4px] bg-cat-solid transition-opacity duration-300", i > 12 && "opacity-35 group-hover:opacity-100")} />)}</div>
        </div>
      </Tile>
    </div>
  );
}
