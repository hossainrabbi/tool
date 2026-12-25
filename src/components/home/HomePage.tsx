"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Check, FileText, Search, X } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { BnNumber } from "@/components/shared/BnNumber";
import { ToolGrid, ToolIcon } from "@/components/tools/ToolCard";
import { useL } from "@/components/tools/ui";
import { getCategory, getTool, getToolsByCategory, searchTools, TOOLS, type ToolDefinition } from "@/config/tools";
import { catStyle } from "@/lib/cat-style";
import { useI18n } from "@/lib/i18n/context";
import { usePreferences } from "@/lib/preferences";
import { DemoStage } from "./DemoStage";
import { Featured } from "./Featured";
import { QuickDrop } from "./QuickDrop";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
/** Three columns of similar height on wide screens. */
const COLUMNS = [["image", "media"], ["pdf", "text", "social"], ["calc", "dev"]] as const;
const PHONE_ROWS = 5;
const QUICK = ["image-compressor", "bijoy-unicode", "pdf-merge", "age-calculator"];
const isTool = (t: ToolDefinition | undefined): t is ToolDefinition => Boolean(t);

function SavedTools() {
  const L = useL();
  const { locale } = useI18n();
  const { favorites, recents, clearRecents } = usePreferences();
  const unique = (ids: string[]) => [...new Set(ids.map(getTool).filter(isTool))];
  const fav = unique(favorites);
  const recent = unique(recents).filter((t) => !fav.includes(t)).slice(0, 6);
  if (fav.length + recent.length === 0) return null;
  const row = (title: string, tools: ToolDefinition[], action?: React.ReactNode) =>
    tools.length > 0 && (
      <div>
        <div className="mb-3 flex items-center gap-3"><h2 className="font-display text-lg font-bold">{title}</h2>{action}</div>
        <ul className="flex flex-wrap gap-2">
          {tools.map((t) => (
            <li key={t.id}>
              <Link href={`/tools/${t.id}`} className="flex items-center gap-2.5 rounded-xl border border-border bg-card py-1.5 pl-1.5 pr-4 text-sm font-semibold transition-colors hover:border-primary hover:bg-accent"><ToolIcon tool={t} className="size-9 rounded-lg" />{t.title[locale]}</Link>
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <section className={`${wrap} space-y-7 pt-12`}>
      {row(L("Your favorites", "আপনার পছন্দের টুল"), fav)}
      {row(L("Used recently", "সম্প্রতি ব্যবহার করেছেন"), recent, <button type="button" onClick={clearRecents} className="cursor-pointer text-sm text-muted-foreground hover:text-foreground hover:underline">{L("Clear", "মুছুন")}</button>)}
    </section>
  );
}

/** Every tool on one screen or two, grouped by colour. */
function Directory() {
  const { locale } = useI18n();
  return (
    <div className="gap-5 sm:columns-2 lg:grid lg:columns-auto lg:grid-cols-3">
      {COLUMNS.map((ids) => <div key={ids[0]} className="contents lg:block">{ids.map((id) => {
        const c = getCategory(id)!;
        const tools = getToolsByCategory(c.id);
        return (
          <section key={c.id} id={c.id} data-rise style={catStyle(c.id)} className="mb-5 break-inside-avoid overflow-hidden rounded-3xl border border-border bg-card">
            <h3>
              <Link href={`/category/${c.id}`} className="group flex items-center gap-3 bg-cat-solid px-5 py-4 text-white">
                <c.icon className="size-6" strokeWidth={1.8} />
                <span className="flex-1 font-display text-lg font-bold">{c.label[locale]}</span>
                <span className="text-sm font-semibold"><BnNumber value={tools.length} /></span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </h3>
            <ul className="p-2">
              {tools.map((t, i) => (
                <li key={t.id} className={i >= PHONE_ROWS ? "max-sm:hidden" : ""}>
                  <Link href={`/tools/${t.id}`} title={t.description[locale]} className="group flex min-h-11 items-center gap-3 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors hover:bg-cat/10">
                    <t.icon className="size-[18px] shrink-0 text-cat" strokeWidth={1.9} aria-hidden="true" />
                    <span className="flex-1">{t.title[locale]}</span>
                    <ArrowRight className="size-4 -translate-x-1 text-cat opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
              <li className="sm:hidden"><Link href={`/category/${c.id}`} className="flex min-h-11 items-center px-3 text-sm font-bold text-cat"><span>{locale === "bn" ? <>সব <BnNumber value={tools.length} />টি দেখুন</> : <>See all {tools.length}</>}</span></Link></li>
            </ul>
          </section>
        );
      })}</div>)}
    </div>
  );
}

/** A file goes in, is worked on and comes out, all inside the laptop. */
function OnDevice() {
  const L = useL();
  const scope = useRef<HTMLDivElement | null>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.timeline({ repeat: -1, repeatDelay: 1.2, scrollTrigger: { trigger: scope.current, start: "top 85%", end: "bottom top", toggleActions: "play pause resume pause" } })
        .fromTo("[data-in]", { x: 0, opacity: 1 }, { x: 92, opacity: 0, duration: 1, ease: "power2.in" })
        .fromTo("[data-gear]", { rotation: 0 }, { rotation: 360, duration: 1.4, ease: "power2.inOut" }, 0.7)
        .fromTo("[data-out]", { x: -92, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: "power2.out" }, 1.6)
        .to({}, { duration: 1.4 });
    },
    { scope }
  );
  const points: Array<[string, string]> = [
    ["Photos, PDFs and videos are processed by your own browser.", "ছবি, PDF ও ভিডিওর কাজ হয় আপনার নিজের ব্রাউজারে।"],
    ["No account, no watermark on your results.", "অ্যাকাউন্ট লাগে না, ফলাফলে জলছাপও বসে না।"],
    ["Every tool works in English and Bangla.", "সব টুল বাংলা ও ইংরেজি দুই ভাষাতেই চলে।"],
  ];
  return (
    <section ref={scope} className="overflow-hidden bg-ink text-white">
      <div className={`${wrap} grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24`}>
        <div>
          <h2 className="text-balance font-display text-3xl font-extrabold leading-tight sm:text-5xl">{L("Your files stay on your device", "আপনার ফাইল আপনার ডিভাইসেই থাকে")}</h2>
          <ul className="mt-7 space-y-4 text-lg">
            {points.map(([en, bn]) => <li key={en} className="flex gap-3.5"><span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-spark text-ink"><Check className="size-4" strokeWidth={3} /></span><span className="text-white/85">{L(en, bn)}</span></li>)}
          </ul>
        </div>
        <div aria-hidden="true" className="mx-auto w-full max-w-xl">
          <div className="rounded-t-3xl border-[10px] border-b-0 border-[#2b3150] bg-[#2638ff] px-4 py-12 sm:px-8 sm:py-16">
            <div className="flex items-center justify-between">
              <span data-in className="grid h-24 w-20 place-items-center rounded-xl bg-white text-[#cf1d3b] shadow-xl sm:h-28 sm:w-24"><FileText className="size-9" /></span>
              <span data-gear className="grid size-24 place-items-center rounded-[30%] bg-spark sm:size-28"><span className="size-10 rounded-full bg-[#2638ff]" /></span>
              <span data-out className="grid h-24 w-20 place-items-center rounded-xl bg-white text-[#0b7a4b] shadow-xl sm:h-28 sm:w-24"><Check className="size-10" strokeWidth={3} /></span>
            </div>
          </div>
          <div className="-mx-4 h-5 rounded-b-3xl bg-[#454d75] sm:-mx-8" />
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const L = useL();
  const { locale } = useI18n();
  const [query, setQuery] = useState("");
  const main = useRef<HTMLDivElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const searching = query.trim() !== "";
  const results = searching ? searchTools(query) : [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      input.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useGSAP(
    () => {
      if (searching || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const below = gsap.utils.toArray<HTMLElement>("[data-rise]").filter((el) => !el.dataset.risen && el.getBoundingClientRect().top > window.innerHeight);
      if (below.length === 0) return;
      gsap.set(below, { y: 44, opacity: 0 });
      ScrollTrigger.batch(below, {
        start: "top 92%",
        once: true,
        onEnter: (els) => {
          els.forEach((el) => ((el as HTMLElement).dataset.risen = "1"));
          gsap.to(els, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity" });
        },
      });
    },
    { scope: main, dependencies: [searching], revertOnUpdate: true }
  );

  return (
    <div ref={main} className="overflow-x-clip">
      <section className="bg-hero text-white">
        <div className={`${wrap} grid items-center gap-10 pb-32 pt-10 lg:grid-cols-[1.08fr_1fr] lg:gap-16 lg:pb-36 lg:pt-16`}>
          <div>
            <h1 className="text-balance font-display text-[2.6rem] font-extrabold leading-[1.06] sm:text-6xl xl:text-7xl [[lang=bn]_&]:leading-[1.25] xl:[[lang=bn]_&]:text-[3.6rem]">
              {L("Get the small jobs done, right here", "ছোট ছোট সব কাজ এখানেই সেরে ফেলুন")}
            </h1>
            <p className="mt-5 max-w-lg text-pretty text-lg leading-relaxed text-white/85">
              {locale === "bn" ? (
                <>ছবি, PDF, ভিডিও, বাংলা লেখা আর দৈনন্দিন হিসাবের <BnNumber value={TOOLS.length} />টি ফ্রি টুল।</>
              ) : (
                <>{TOOLS.length} free tools for photos, PDFs, video, Bangla text and everyday sums.</>
              )}
            </p>
            <div className="relative mt-8 max-w-xl text-[#0c0f1d]" role="search">
              <Search className="pointer-events-none absolute left-5 top-1/2 size-6 -translate-y-1/2 text-[#2638ff]" />
              <input
                ref={input}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setQuery("")}
                aria-label={L("Search tools", "টুল খুঁজুন")}
                placeholder={L("What do you need to do?", "কী করতে চান লিখুন...")}
                className="h-16 w-full rounded-2xl bg-white pl-14 pr-14 text-lg shadow-[0_24px_50px_-20px_rgb(4_8_60/0.7)] outline-none placeholder:text-[#565c70] focus-visible:ring-4 focus-visible:ring-spark [&::-webkit-search-cancel-button]:hidden"
              />
              {query && <button type="button" onClick={() => { setQuery(""); input.current?.focus(); }} aria-label={L("Clear search", "সার্চ মুছুন")} className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-xl text-[#565c70] hover:bg-[#eceefa]"><X className="size-5" /></button>}
            </div>
            <ul className="mt-5 flex flex-wrap gap-2">
              {QUICK.map(getTool).filter(isTool).map((t) => <li key={t.id}><Link href={`/tools/${t.id}`} className="block rounded-full border border-white/35 px-4 py-2 text-sm font-semibold transition-colors hover:border-white hover:bg-white hover:text-[#2638ff]">{t.title[locale]}</Link></li>)}
            </ul>
          </div>
          <div className={searching ? "hidden lg:block" : ""}><DemoStage /></div>
        </div>
      </section>

      {searching ? (
        <section aria-live="polite" className={`${wrap} pb-24 pt-12`}>
          <h2 className="mb-6 font-display text-2xl font-bold">
            <BnNumber value={results.length} /> {L(results.length === 1 ? "tool found" : "tools found", "টি টুল পাওয়া গেছে")}
          </h2>
          {results.length > 0 ? <ToolGrid tools={results} /> : (
            <div className="rounded-3xl bg-muted p-12 text-center">
              <p className="text-muted-foreground">{L("Nothing matches. Try a shorter word such as PDF, photo or age.", "কিছু মেলেনি। ছোট শব্দ দিয়ে খুঁজুন, যেমন PDF, ছবি বা বয়স।")}</p>
              <button type="button" onClick={() => setQuery("")} className="mt-3 cursor-pointer font-semibold text-primary hover:underline">{L("Show all tools", "সব টুল দেখুন")}</button>
            </div>
          )}
        </section>
      ) : (
        <>
          <div className={`${wrap} relative -mt-16`}><QuickDrop /></div>
          <SavedTools />
          <section className={`${wrap} pt-20`}>
            <h2 className="mb-7 font-display text-3xl font-extrabold sm:text-4xl">{L("Good places to start", "যেগুলো দিয়ে শুরু করতে পারেন")}</h2>
            <Featured />
          </section>
          <div className={wrap}><AdSlot slot="home" className="mb-0 mt-16" /></div>
          <section id="all-tools" className={`${wrap} pb-20 pt-20`}>
            <h2 className="mb-7 font-display text-3xl font-extrabold sm:text-4xl">{locale === "bn" ? <>সব <BnNumber value={TOOLS.length} />টি টুল</> : <>All {TOOLS.length} tools</>}</h2>
            <Directory />
          </section>
          <OnDevice />
        </>
      )}
    </div>
  );
}
