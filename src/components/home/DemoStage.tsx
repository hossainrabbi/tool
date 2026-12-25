"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Check, Pause, Play } from "lucide-react";
import { PaperArt, PersonArt, RiverArt } from "@/components/art/Scenes";
import { useL } from "@/components/tools/ui";
import { getTool } from "@/config/tools";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const SCENES = ["remove-bg", "image-compressor", "bijoy-unicode", "pdf-merge"] as const;
const BIJOY = "Avgvi †mvbvi evsjv";
const UNICODE = "আমার সোনার বাংলা";

/** The markup of each scene is its finished state; the timelines play up to it. */
function scenes(tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc, scene: number) {
  if (scene === 0) {
    const wipe = { x: 0 };
    const draw = () => {
      gsap.set(q("[data-photo-bg]"), { clipPath: `inset(0 0 0 ${wipe.x}%)` });
      gsap.set(q("[data-handle]"), { left: `${wipe.x}%` });
    };
    tl.set(q("[data-handle]"), { opacity: 1 })
      .call(draw)
      .from(q("[data-person]"), { yPercent: 6, duration: 0.6, ease: "power2.out" })
      .to(wipe, { x: 100, duration: 2, ease: "power2.inOut", onUpdate: draw }, 0.7)
      .set(q("[data-handle]"), { opacity: 0 })
      .from(q("[data-done]"), { scale: 0, duration: 0.45, ease: "back.out(2)" });
  } else if (scene === 1) {
    const size = { kb: 4200 };
    const out = q("[data-size]")[0];
    const write = () => {
      out.textContent = size.kb >= 1000 ? `${(size.kb / 1000).toFixed(1)} MB` : `${Math.round(size.kb)} KB`;
    };
    write();
    tl.from(q("[data-photo]"), { scale: 1.12, duration: 2.6, ease: "power2.inOut" }, 0)
      .fromTo(q("[data-bar-fill]"), { scaleX: 1 }, { scaleX: 0.075, duration: 1.9, ease: "power3.inOut" }, 0.6)
      .to(size, { kb: 310, duration: 1.9, ease: "power3.inOut", onUpdate: write }, 0.6)
      .from(q("[data-saved]"), { y: 10, opacity: 0, duration: 0.4 });
  } else if (scene === 2) {
    tl.from(q("[data-old] span"), { opacity: 0, y: 8, stagger: 0.03, duration: 0.25 })
      .from(q("[data-arrow]"), { scale: 0, rotation: -90, duration: 0.5, ease: "back.out(2)" })
      .from(q("[data-new] span"), { opacity: 0, y: 22, rotationX: -70, stagger: 0.12, duration: 0.5, ease: "back.out(1.6)" });
  } else {
    tl.from(q("[data-sheet]"), {
      x: (i: number) => [-150, 0, 150][i],
      y: (i: number) => [40, -70, 40][i],
      rotation: (i: number) => [-24, 6, 24][i],
      opacity: 0,
      duration: 1.1,
      stagger: 0.18,
      ease: "power3.inOut",
    }).from(q("[data-merged]"), { y: 14, opacity: 0, duration: 0.45, ease: "power2.out" });
  }
}

export function DemoStage() {
  const L = useL();
  const { locale } = useI18n();
  const root = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useGSAP(
    (_, contextSafe) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const panel = root.current?.querySelector(`[data-scene="${active}"]`);
      if (!panel || !contextSafe) return;
      const tl = gsap.timeline();
      tl.from(panel, { opacity: 0, duration: 0.35 });
      const inner = gsap.timeline();
      scenes(inner, gsap.utils.selector(panel), active);
      tl.add(inner, 0.1);
      if (auto) tl.to({}, { duration: 2.4 }).call(contextSafe(() => setActive((a) => (a + 1) % SCENES.length)));
    },
    { scope: root, dependencies: [active, auto], revertOnUpdate: true }
  );

  const box = (i: number) =>
    cn("absolute inset-0 transition-none", active === i ? "visible" : "invisible");
  const tool = getTool(SCENES[active])!;

  return (
    <div ref={root}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-white text-[#0c0f1d] shadow-[0_40px_80px_-30px_rgb(4_8_60/0.75)] sm:aspect-[16/11]">
        <div data-scene={0} className={box(0)}>
          <div className="checker absolute inset-0" />
          <div data-photo-bg className="absolute inset-0 [clip-path:inset(0_0_0_100%)]"><RiverArt className="size-full" /></div>
          <div data-person className="absolute inset-x-0 bottom-0 flex h-[88%] justify-center"><PersonArt className="h-full" /></div>
          <div data-handle className="absolute inset-y-0 w-1 -translate-x-1/2 bg-white opacity-0 shadow-[0_0_0_1px_rgb(12_15_29/0.15)]">
            <span className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-white bg-[#2638ff] shadow-lg" />
          </div>
          <span data-done className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-[#0c0f1d] py-1.5 pl-2 pr-3.5 text-xs font-semibold text-white"><Check className="size-4 text-[#ffc53a]" />{L("Background gone", "ব্যাকগ্রাউন্ড শেষ")}</span>
        </div>

        <div data-scene={1} className={cn(box(1), "flex flex-col")}>
          <div className="min-h-0 flex-1 overflow-hidden"><div data-photo className="size-full"><RiverArt className="size-full" /></div></div>
          <div className="p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <span data-size className="font-display text-4xl font-extrabold tabular-nums leading-none sm:text-5xl">310 KB</span>
              <span data-saved className="text-right text-sm font-semibold text-[#0b7a4b]">{L("93% smaller than 4.2 MB", "4.2 MB থেকে ৯৩% ছোট")}</span>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#e8eaf3]"><div data-bar-fill className="h-full origin-left scale-x-[.075] bg-[#d1480e]" /></div>
          </div>
        </div>

        <div data-scene={2} className={cn(box(2), "grid grid-rows-2")}>
          <div className="flex flex-col justify-center bg-[#eef0f7] px-6 sm:px-9">
            <span className="text-xs font-semibold text-[#565c70]">{L("Bijoy (SutonnyMJ)", "বিজয় (SutonnyMJ)")}</span>
            <p data-old className="mt-1 whitespace-nowrap font-mono text-xl text-[#565c70] sm:text-3xl">{Array.from(BIJOY, (c, i) => <span key={i} className="inline-block whitespace-pre">{c}</span>)}</p>
          </div>
          <div className="flex flex-col justify-center bg-[#0b7a5c] px-6 text-white sm:px-9">
            <span className="text-xs font-semibold">{L("Unicode", "ইউনিকোড")}</span>
            <p data-new className="mt-1 flex gap-[.3em] whitespace-nowrap font-[family-name:var(--font-anek)] text-3xl font-bold sm:text-5xl sm:leading-tight">{UNICODE.split(" ").map((w) => <span key={w} className="inline-block">{w}</span>)}</p>
          </div>
          <span data-arrow className="absolute right-8 top-1/2 grid size-14 -translate-y-1/2 place-items-center rounded-full bg-[#ffc53a] shadow-lg"><ArrowRight className="size-6 rotate-90" /></span>
        </div>

        <div data-scene={3} className={cn(box(3), "bg-[#fde4e6]")}>
          <div className="absolute inset-0 grid place-items-center pb-[8%]">
            {["#6d32e0", "#2638ff", "#cf1d3b"].map((c, i) => (
              <div key={c} data-sheet className="col-start-1 row-start-1 h-[68%] drop-shadow-[0_10px_18px_rgb(80_10_30/0.25)]" style={{ translate: `${(i - 1) * 26}px ${(i - 1) * 12}px` }}><PaperArt accent={c} className="h-full" /></div>
            ))}
          </div>
          <span data-merged className="absolute inset-x-5 bottom-5 flex items-center justify-between rounded-2xl bg-[#cf1d3b] px-5 py-3.5 font-semibold text-white"><span>{L("merged.pdf", "merged.pdf")}</span><span className="text-sm">{L("3 files, 1 PDF", "৩টি ফাইল, ১টি PDF")}</span></span>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3 text-white">
        <Link href={`/tools/${tool.id}`} className="group inline-flex min-w-0 items-center gap-2 rounded-lg font-semibold">
          <span className="truncate underline decoration-white/40 underline-offset-4 group-hover:decoration-white">{tool.title[locale]}</span>
          <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>
        <div className="ml-auto flex items-center">
          {SCENES.map((id, i) => (
            <button key={id} type="button" onClick={() => { setAuto(false); setActive(i); }} aria-pressed={active === i} aria-label={getTool(id)!.title[locale]} className="group grid h-10 cursor-pointer place-items-center px-1">
              <span className={cn("h-2 rounded-full transition-[width,background-color] duration-300", active === i ? "w-8 bg-spark" : "w-2 bg-white/45 group-hover:bg-white")} />
            </button>
          ))}
          <button type="button" onClick={() => setAuto((a) => !a)} aria-label={auto ? L("Pause the demo", "ডেমো থামান") : L("Play the demo", "ডেমো চালান")} className="ml-1 grid size-10 cursor-pointer place-items-center rounded-full hover:bg-white/15">
            {auto ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
          </button>
        </div>
      </div>
    </div>
  );
}
