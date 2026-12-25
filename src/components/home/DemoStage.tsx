"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { Link } from "@/components/shared/LocaleLink";
import { InvoiceDoc, LetterDoc, ReportDoc } from "@/components/art/Documents";
import { BnNumber } from "@/components/shared/BnNumber";
import { useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { getTool } from "@/config/tools";
import { useI18n } from "@/lib/i18n/context";
import { catStyle } from "@/lib/cat-style";
import { cn } from "@/lib/utils";
import { Compare } from "./Compare";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SCENES = ["remove-bg", "image-compressor", "pdf-merge", "image-to-text", "bijoy-unicode"] as const;
const BIJOY = "Avgvi †mvbvi evsjv";
const UNICODE = "আমার সোনার বাংলা";
const NOTE = ["Office supplies", "Printer paper, 5 reams", "Blue pens, 2 boxes", "Stapler, 1", "Needed by Sunday"];

/** The markup of each scene is its finished state; the timelines play up to it. */
function scenes(tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, scene: number) {
  if (scene === 0) {
    // The comparison sweeps by itself; this only gives it time.
    tl.to({}, { duration: 5 });
  } else if (scene === 1) {
    tl.from(q("[data-photo]"), { scale: 1.08, duration: 2.4, ease: "power2.out" }, 0)
      .fromTo(q("[data-bar-fill]"), { scaleX: 1 }, { scaleX: 0.217, duration: 1.5, ease: "power3.inOut" }, 0.5)
      .from(q("[data-after]"), { opacity: 0, y: 12, duration: 0.5, ease: "power2.out" }, 1.5);
  } else if (scene === 2) {
    tl.from(q("[data-sheet]"), { x: (i: number) => [-140, 0, 140][i], y: (i: number) => [20, -40, 20][i], opacity: 0, duration: 1.1, stagger: 0.14, ease: "power3.out" });
  } else if (scene === 3) {
    tl.fromTo(q("[data-scan]"), { top: "0%", opacity: 1 }, { top: "100%", duration: 2, ease: "none" }, 0.3)
      .to(q("[data-scan]"), { opacity: 0, duration: 0.2 })
      .from(q("[data-line]"), { opacity: 0, x: -10, duration: 0.35, stagger: 0.36, ease: "power2.out" }, 0.6);
  } else {
    tl.from(q("[data-old] span"), { opacity: 0, duration: 0.2, stagger: 0.03 }).from(q("[data-new] span"), { opacity: 0, y: 20, stagger: 0.14, duration: 0.5, ease: "power3.out" });
  }
}

/** The site's tools at work, inside one window. */
export function DemoStage() {
  const L = useL();
  const { locale } = useI18n();
  const root = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const list = useRef<HTMLUListElement | null>(null);
  useEffect(() => {
    // On phones the list scrolls sideways; only the list may move, never the page.
    const item = list.current?.children[active] as HTMLElement | undefined;
    if (item) list.current?.scrollTo({ left: item.offsetLeft - 8, behavior: "smooth" });
  }, [active]);

  useGSAP(
    (_, contextSafe) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const panel = root.current?.querySelector(`[data-scene="${active}"]`);
      if (!panel || !contextSafe) return;
      // Runs only while it is on screen.
      const inView = { start: "top 85%", end: "bottom 10%", toggleActions: "play pause resume pause" };
      const tl = gsap.timeline({ scrollTrigger: { ...inView, trigger: root.current } });
      tl.from(panel, { opacity: 0, duration: 0.35 });
      const inner = gsap.timeline();
      scenes(inner, gsap.utils.selector(panel), active);
      tl.add(inner, 0.1);
      if (auto) {
        tl.to({}, { duration: 2.8 });
        gsap.fromTo(`[data-progress="${active}"]`, { scaleX: 0 }, { scaleX: 1, duration: tl.duration(), ease: "none", scrollTrigger: { ...inView, trigger: root.current } });
        tl.call(contextSafe(() => setActive((a) => (a + 1) % SCENES.length)));
      }
    },
    { scope: root, dependencies: [active, auto], revertOnUpdate: true }
  );

  const box = (i: number) => cn("absolute inset-0 transition-none", active === i ? "visible" : "invisible");
  const tool = getTool(SCENES[active])!;
  const small = "text-sm font-medium text-white/65";

  return (
    <div ref={root} className="overflow-hidden rounded-3xl border border-white/12 bg-[#0b0d15] text-white shadow-[0_0_0_6px_rgb(255_255_255/0.03),0_50px_120px_-30px_rgb(38_56_255/0.65)] lg:grid lg:grid-cols-[16.5rem_1fr]">
      <ul ref={list} className="no-scrollbar relative flex gap-1 overflow-x-auto border-b border-white/10 p-2 lg:flex-col lg:border-b-0 lg:border-r lg:p-3">
        {SCENES.map((id, i) => {
          const t = getTool(id)!;
          const on = active === i;
          return (
            <li key={id} style={catStyle(t.category)} className="shrink-0">
              <button type="button" onClick={() => { setAuto(false); setActive(i); }} aria-pressed={on} className={cn("relative flex min-h-12 w-full cursor-pointer items-center gap-3 overflow-hidden whitespace-nowrap rounded-xl px-3 text-left text-sm font-semibold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-white/60 lg:min-h-14 lg:whitespace-normal lg:leading-snug", on ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white")}>
                <t.icon className={cn("size-5 shrink-0 transition-colors", on && "text-cat")} strokeWidth={1.8} aria-hidden="true" />{t.title[locale]}
                <span className="absolute inset-x-3 bottom-0 h-0.5 overflow-hidden rounded-full" hidden={!on}><span data-progress={i} className={cn("block h-full origin-left bg-cat", !auto && "scale-x-100!")} /></span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="min-w-0">
      <div className="relative h-[24rem] overflow-hidden bg-[#0f111a] sm:h-[29rem] lg:h-[32rem]">
        <div data-scene={0} className={box(0)}><Compare playing={active === 0} onUse={() => setAuto(false)} /></div>
        <div data-scene={1} className={box(1)}>
          <div data-photo className="absolute inset-0"><Image src="/home/fjord.webp" alt={L("A blue fjord between cliffs", "পাহাড়ের মাঝে নীল ফিয়র্ড")} fill sizes="(max-width: 1280px) 100vw, 1216px" className="object-cover" /></div>
          <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-[#07080e]/90 p-5 ring-1 ring-white/15 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-96 sm:p-6">
            <dl className="flex items-end justify-between gap-4 tabular-nums">
              <div><dt className={small}>{L("Before", "আগে")}</dt><dd className="mt-1 text-xl font-semibold text-white/65"><BnNumber value="1.75 MB" /></dd></div>
              <div data-after className="text-right"><dt className={small}>{L("After", "পরে")}</dt><dd className="font-display text-4xl font-bold leading-none"><BnNumber value="388 KB" /></dd></div>
            </dl>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div data-bar-fill className="h-full origin-left scale-x-[.217] bg-[#8b98ff]" /></div>
            <p className="mt-3 text-sm text-white/65">{L("This photo, saved as WebP at 1920 px wide.", "এই ছবিটিই, ১৯২০ px চওড়া WebP হিসেবে সেভ করা।")}</p>
          </div>
        </div>

        <div data-scene={2} className={cn(box(2), "bg-[radial-gradient(60%_70%_at_50%_45%,rgb(38_56_255/0.55),transparent)]")}>
          <div className="absolute inset-0 flex items-center justify-center pb-20 sm:pb-16">
            {[InvoiceDoc, LetterDoc, ReportDoc].map((Doc, i) => <div key={i} data-sheet className={cn("h-[72%] shrink-0 overflow-hidden rounded-md shadow-[0_18px_40px_-14px_rgb(12_15_29/0.35)] sm:h-[82%]", i > 0 && "-ml-28 sm:-ml-20 lg:-ml-14 xl:-ml-6")}><Doc className="h-full" /></div>)}
          </div>
          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 rounded-2xl bg-[#07080e]/90 px-5 py-4 ring-1 ring-white/15 sm:inset-x-6 sm:bottom-6 sm:px-6"><span className="font-semibold">merged.pdf</span><span className={small}>{L("3 files joined, page quality unchanged", "৩টি ফাইল এক হলো, মান একই আছে")}</span></div>
        </div>

        <div data-scene={3} className={cn(box(3), "grid grid-rows-2 sm:grid-cols-2 sm:grid-rows-1")}>
          <div className="relative grid place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#23294a,#0f111a)]">
            <div className="relative w-56 -rotate-3 bg-[#fffdf6] p-6 font-serif text-[#0c0f1d] leading-loose shadow-[0_18px_40px_-14px_rgb(12_15_29/0.4)] sm:w-72 sm:p-9 sm:text-lg sm:leading-[2.4]">
              {NOTE.map((l, i) => <p key={l} className={i === 0 ? "font-bold" : ""}>{l}</p>)}
              <span data-scan className="absolute inset-x-0 h-0.5 bg-[#2638ff] opacity-0 shadow-[0_-24px_30px_6px_rgb(38_56_255/0.18)]" />
            </div>
          </div>
          <div className="flex flex-col justify-center border-white/10 px-6 max-sm:border-t sm:border-l sm:px-10">
            <span className={small}>{L("Text you can copy and edit", "কপি ও এডিট করার মতো লেখা")}</span>
            <div className="mt-3 text-lg leading-relaxed sm:text-2xl sm:leading-relaxed">{NOTE.map((l) => <p key={l} data-line>{l}</p>)}</div>
          </div>
        </div>

        <div data-scene={4} className={cn(box(4), "grid grid-rows-[2fr_3fr]")}>
          <div className="flex flex-col justify-center px-6 sm:px-12">
            <span className={small}>{L("Before: Bijoy text without its font looks scrambled", "আগে: ফন্ট না থাকলে বিজয়ের লেখা এমন এলোমেলো দেখায়")}</span>
            <p data-old className="mt-2 whitespace-nowrap font-mono text-2xl text-white/70 sm:text-4xl">{Array.from(BIJOY, (c, i) => <span key={i} className="inline-block whitespace-pre">{c}</span>)}</p>
          </div>
          <div className="flex flex-col justify-center bg-[linear-gradient(120deg,#2638ff,#4a22d6)] px-6 text-white sm:px-12">
            <span className="text-sm font-medium text-white/85">{L("After: the same text in Unicode, readable everywhere", "পরে: একই লেখা ইউনিকোডে, সবখানে ঠিক দেখায়")}</span>
            <p data-new lang="bn" className="mt-2 flex flex-wrap gap-x-[.3em] font-[family-name:var(--font-anek)] text-4xl font-bold leading-tight sm:text-6xl sm:leading-tight xl:text-7xl xl:leading-tight">{UNICODE.split(" ").map((w) => <span key={w} className="inline-block">{w}</span>)}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-white/10 p-3 sm:pl-5">
        <p className="min-w-0 truncate text-sm text-white/65 max-sm:hidden">{tool.description[locale]}</p>
        <div className="flex shrink-0 items-center gap-2 max-sm:w-full max-sm:justify-between">
          <Button type="button" variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white" onClick={() => setAuto((v) => !v)} aria-label={auto ? L("Pause the demo", "ডেমো থামান") : L("Play the demo", "ডেমো চালান")}>{auto ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}</Button>
          <Button asChild className="bg-white text-[#07080e] shadow-none hover:bg-white/85"><Link href={`/tools/${tool.id}`}>{L("Open this tool", "টুলটি খুলুন")}<ArrowRight className="size-4" /></Link></Button>
        </div>
      </div>
      </div>
    </div>
  );
}
