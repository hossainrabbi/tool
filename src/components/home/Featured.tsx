"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/components/shared/LocaleLink";
import { InvoiceDoc, LetterDoc } from "@/components/art/Documents";
import { QrArt } from "@/components/art/QrArt";
import { useL } from "@/components/tools/ui";
import { getTool } from "@/config/tools";
import { catStyle } from "@/lib/cat-style";
import { useI18n } from "@/lib/i18n/context";
import { trackSpotlight } from "@/lib/spotlight";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const WAVE = [18, 34, 52, 30, 64, 88, 58, 40, 72, 96, 66, 44, 80, 54, 28, 46, 70, 38, 24, 42, 60, 32, 48, 74, 36, 22];
const AMOUNTS = [
  ["1,50,000", "One lakh fifty thousand", "১,৫০,০০০", "এক লক্ষ পঞ্চাশ হাজার"],
  ["25,500", "Twenty-five thousand five hundred", "২৫,৫০০", "পঁচিশ হাজার পাঁচশত"],
  ["12,00,000", "Twelve lakh", "১২,০০,০০০", "বারো লক্ষ"],
];

function Tile({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  const { locale } = useI18n();
  const tool = getTool(id);
  if (!tool) return null;
  return (
    <article data-rise style={catStyle(tool.category)} className={cn("spot group flex min-h-76 flex-col overflow-hidden rounded-3xl border border-border bg-card transition-colors duration-300 hover:border-cat/50", className)}>
      <div className="flex items-start justify-between gap-4 p-6 sm:p-7">
        <div>
          <h3 className="font-display text-xl font-bold leading-tight sm:text-2xl">
            <Link href={`/tools/${id}`} className="after:absolute after:inset-0 after:z-10 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary">{tool.title[locale]}</Link>
          </h3>
          <p className="mt-2 max-w-xs text-pretty text-muted-foreground">{tool.description[locale]}</p>
        </div>
        <ArrowUpRight className="size-6 shrink-0 text-muted-foreground transition duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cat" strokeWidth={1.8} />
      </div>
      <div className="relative flex-1" aria-hidden="true">{children}</div>
    </article>
  );
}

function Amount() {
  const { locale } = useI18n();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setI((n) => (n + 1) % AMOUNTS.length), 2800);
    return () => clearInterval(timer);
  }, []);
  const [en, enWords, bn, bnWords] = AMOUNTS[i];
  return (
    <div key={i} className="px-6 pb-7 animate-in fade-in slide-in-from-bottom-3 duration-500 sm:px-7">
      <p className="font-display text-5xl font-bold tabular-nums">{locale === "bn" ? bn : en}</p>
      <p className="mt-3 text-lg font-semibold leading-snug text-cat">{locale === "bn" ? `${bnWords} টাকা` : `${enWords} taka`}</p>
    </div>
  );
}

const page = "absolute top-0 inset-x-8 overflow-hidden rounded-t-lg transition-transform duration-500 ease-out group-hover:-translate-y-4 sm:left-1/2 sm:right-auto sm:w-84 sm:-translate-x-1/2 shadow-[0_0_90px_-10px_var(--cat-solid)]";

export function Featured() {
  const L = useL();
  const root = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // The highlighter runs over the line, then the page is signed.
      gsap.timeline({ scrollTrigger: { trigger: "[data-sign]", start: "top 85%", toggleActions: "play none none reset" } })
        .from("[data-mark]", { scaleX: 0, transformOrigin: "left center", duration: 0.8, ease: "power2.inOut" }, 0.4)
        .fromTo("[data-sign]", { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 1.4, ease: "power1.inOut" }, 1.2);
    },
    { scope: root }
  );

  return (
    <div ref={root} onPointerMove={trackSpotlight} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5">
      <Tile id="pdf-editor" className="min-h-112 lg:col-span-3 lg:min-h-128"><div className={page}><LetterDoc marked className="w-full" /></div></Tile>
      <Tile id="invoice-generator" className="min-h-112 lg:col-span-3 lg:min-h-128"><div className={page}><InvoiceDoc className="w-full" /></div></Tile>
      <Tile id="qr-generator" className="lg:col-span-2">
        <div className="mx-6 mb-7 w-36 rounded-xl bg-white p-3 shadow-[0_0_70px_-6px_var(--cat-solid)] transition-transform duration-300 group-hover:scale-105 sm:mx-7"><QrArt className="w-full" /></div>
      </Tile>
      <Tile id="video-to-audio" className="lg:col-span-2">
        <div className="flex h-32 items-center justify-between gap-1 px-6 sm:px-7">
          {WAVE.map((h, i) => <span key={i} data-loop className="w-1.5 rounded-full bg-cat" style={{ height: `${h}%`, animation: `beat ${1.1 + (i % 5) * 0.17}s ease-in-out ${-i * 0.13}s infinite` }} />)}
        </div>
      </Tile>
      <Tile id="bangla-number-converter" className="sm:col-span-2 lg:col-span-2"><Amount /></Tile>
      <span className="sr-only">{L("Examples of what the tools make.", "টুলগুলো কী বানায় তার উদাহরণ।")}</span>
    </div>
  );
}
