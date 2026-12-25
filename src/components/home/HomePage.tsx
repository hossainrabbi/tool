"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Link } from "@/components/shared/LocaleLink";
import { useConfirm } from "@/components/shared/Confirm";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolIcon } from "@/components/tools/ToolCard";
import { useL } from "@/components/tools/ui";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { HOME_FAQ } from "@/config/home-faq";
import { getTool, type ToolDefinition } from "@/config/tools";
import { useI18n } from "@/lib/i18n/context";
import { usePreferences } from "@/lib/preferences";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { DemoStage } from "./DemoStage";
import { Featured } from "./Featured";
import { OnDevice } from "./OnDevice";
import { ToolGrid } from "./ToolGrid";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const heading = "text-balance font-display text-4xl font-bold leading-[1.08] sm:text-5xl [[lang=bn]_&]:leading-[1.25]";
const enter = "animate-in fade-in slide-in-from-bottom-6 fill-mode-both duration-700 ease-out";
const isTool = (t: ToolDefinition | undefined): t is ToolDefinition => Boolean(t);

function SavedTools() {
  const L = useL();
  const { locale } = useI18n();
  const { favorites, recents, clearRecents } = usePreferences();
  const confirm = useConfirm();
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
      {row(L("Used recently", "সম্প্রতি ব্যবহার করেছেন"), recent, <button type="button" onClick={() => confirm(L("Clear the list of recent tools?", "সম্প্রতি ব্যবহৃত টুলের তালিকা মুছবেন?"), clearRecents)} className="cursor-pointer text-sm text-muted-foreground hover:text-foreground hover:underline">{L("Clear", "মুছুন")}</button>)}
    </section>
  );
}

function Faq() {
  const L = useL();
  const { locale } = useI18n();
  return (
    <section className={`${wrap} grid gap-x-16 gap-y-6 py-20 lg:grid-cols-[1fr_1.7fr] lg:py-28`}>
      <h2 className={heading}>{L("Questions people ask", "যা অনেকেই জানতে চান")}</h2>
      <Accordion type="single" collapsible defaultValue="0">
        {HOME_FAQ.map((f, i) => (
          <AccordionItem key={f.q.en} value={String(i)}>
            <AccordionTrigger className="py-5 text-lg font-bold">{f.q[locale]}</AccordionTrigger>
            <AccordionContent className="max-w-2xl pb-6 text-base leading-relaxed text-muted-foreground">{f.a[locale]}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export function HomePage() {
  useSmoothScroll();
  const L = useL();
  const main = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // The window lies back at first and stands up as the page scrolls.
      gsap.fromTo("[data-window]", { rotationX: 16, scale: 0.95 }, { rotationX: 0, scale: 1, ease: "none", scrollTrigger: { start: 0, end: 380, scrub: 0.6 } });
      const below = gsap.utils.toArray<HTMLElement>("[data-rise]").filter((el) => !el.dataset.risen && el.getBoundingClientRect().top > window.innerHeight);
      if (below.length === 0) return;
      gsap.set(below, { y: 36, opacity: 0 });
      ScrollTrigger.batch(below, {
        start: "top 92%",
        once: true,
        onEnter: (els) => {
          els.forEach((el) => ((el as HTMLElement).dataset.risen = "1"));
          gsap.to(els, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity" });
        },
      });
    },
    { scope: main }
  );

  return (
    <div ref={main} className="overflow-x-clip">
      <section className="relative -mt-20 pb-8 pt-32 sm:pt-40">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
          <div className="grid-lines absolute inset-0" />
          <div data-loop className="absolute -top-72 left-1/2 h-[44rem] w-[80rem] -ml-[46rem] bg-[radial-gradient(closest-side,rgb(38_56_255/0.55),transparent)]" style={{ animation: "drift 14s ease-in-out infinite alternate" }} />
          <div data-loop className="absolute -top-60 left-1/2 h-[38rem] w-[60rem] -ml-[10rem] bg-[radial-gradient(closest-side,rgb(109_50_224/0.42),transparent)]" style={{ animation: "drift 18s ease-in-out infinite alternate-reverse" }} />
        </div>
        <div className={wrap}>
        <div className="mx-auto max-w-4xl text-center">
          <h1 className={`text-balance font-display text-[2.7rem] font-bold leading-[1.04] sm:text-6xl lg:text-[5rem] [[lang=bn]_&]:leading-[1.25] lg:[[lang=bn]_&]:text-6xl ${enter}`}>
            {L("Free tools for photos, PDFs and daily work", "ছবি, PDF আর রোজকার কাজের ফ্রি টুল")}
          </h1>
          <p className={`mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground delay-100 ${enter}`}>
            {L("Shrink a photo, merge PDFs, work out an age. It all happens in your browser, so your files stay on your device.", "ছবির সাইজ কমান, PDF জোড়া দিন, বয়স হিসাব করুন। সব কাজ ব্রাউজারেই হয়, ফাইল থাকে আপনার ডিভাইসেই।")}
          </p>
        </div>
        <div className="mx-auto mt-14 max-w-6xl [perspective:1600px] sm:mt-16">
          <div data-window className="origin-top"><DemoStage /></div>
        </div>
        </div>
      </section>

      <SavedTools />
      <section id="all-tools" className={`${wrap} scroll-mt-8 pt-20 lg:pt-28`}>
        <h2 className={`${heading} mb-7`}>{L("Pick a tool and start", "টুল বেছে নিয়ে শুরু করুন")}</h2>
        <ToolGrid />
      </section>
      <div className={wrap}><AdSlot slot="home" className="mb-0 mt-16" /></div>
      <section className={`${wrap} pt-24 lg:pt-36`}>
        <h2 className={`${heading} mb-9`}>{L("Made for everyday paperwork", "রোজকার কাগজপত্রের কাজে")}</h2>
        <Featured />
      </section>
      <OnDevice />
      <Faq />
      <section className="relative overflow-clip border-t border-border">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-full bg-[radial-gradient(50%_90%_at_50%_100%,rgb(38_56_255/0.7),transparent)]" />
        <div className={`${wrap} relative py-24 text-center lg:py-32`}>
          <h2 className="mx-auto max-w-3xl text-balance font-display text-4xl font-bold leading-[1.06] sm:text-6xl [[lang=bn]_&]:leading-[1.25]">{L("What do you need to get done?", "আজ কোন কাজটা সারবেন?")}</h2>
          <Button asChild size="lg" className="mt-9 bg-white text-[#07080e] shadow-none hover:bg-white/85"><a href="#all-tools">{L("See the tools", "টুলগুলো দেখুন")}</a></Button>
        </div>
      </section>
    </div>
  );
}
