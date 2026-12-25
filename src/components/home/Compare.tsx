"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ChevronsLeftRight } from "lucide-react";
import { Slider } from "radix-ui";
import { useL } from "@/components/tools/ui";

gsap.registerPlugin(useGSAP);

const SIZES = "(max-width: 1023px) 100vw, 56rem";

/** A photo and what the site's own background remover made of it, with a divider to drag between them. */
export function Compare({ playing, onUse }: { playing: boolean; onUse: () => void }) {
  const L = useL();
  const [split, setSplit] = useState(50);
  const sweep = useRef<gsap.core.Animation | null>(null);

  useGSAP(
    (_, contextSafe) => {
      if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !contextSafe) return;
      const at = { x: 50 };
      sweep.current = gsap.to(at, { keyframes: [{ x: 82, duration: 1.3 }, { x: 18, duration: 2 }, { x: 50, duration: 1.4 }], delay: 0.5, ease: "power2.inOut", onUpdate: contextSafe(() => setSplit(at.x)) });
    },
    { dependencies: [playing] }
  );

  const tag = "pointer-events-none absolute top-4 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-opacity duration-200 sm:text-sm";
  return (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(circle_at_50%_60%,#3b4cff,#1422b8)]">
      <Image src="/home/pineapple-cut.webp" alt={L("The same pineapple with its background removed", "ব্যাকগ্রাউন্ড ছাড়া একই আনারস")} fill sizes={SIZES} loading="eager" className="object-cover object-[50%_35%]" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
        <Image src="/home/pineapple.webp" alt={L("A pineapple on a lawn under a blue sky", "নীল আকাশের নিচে ঘাসের উপর একটি আনারস")} fill sizes={SIZES} loading="eager" className="object-cover object-[50%_35%]" />
      </div>
      <span className={`${tag} left-4 bg-white text-[#0c0f1d]`} style={{ opacity: split > 22 ? 1 : 0 }}>{L("Original", "আসল ছবি")}</span>
      <span className={`${tag} right-4 bg-[#07080e] text-white`} style={{ opacity: split < 70 ? 1 : 0 }}>{L("Background removed", "ব্যাকগ্রাউন্ড ছাড়া")}</span>
      <Slider.Root
        value={[split]}
        onValueChange={([v]) => { sweep.current?.kill(); setSplit(v); onUse(); }}
        min={0}
        max={100}
        step={0.5}
        className="absolute inset-0 flex cursor-ew-resize touch-pan-y select-none [&>span]:h-full"
      >
        <Slider.Track className="size-full" />
        {/* No width of its own, so Radix does not nudge it off the edge of the photo. */}
        <Slider.Thumb aria-label={L("Compare before and after", "আগে ও পরে তুলনা করুন")} className="group block h-full w-0 outline-none">
          <span className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-white" />
          <span className="absolute left-0 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#0c0f1d] shadow-[0_6px_20px_rgb(4_8_60/0.35)] transition-transform duration-200 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-spark"><ChevronsLeftRight className="size-5" /></span>
        </Slider.Thumb>
      </Slider.Root>
    </div>
  );
}
