"use client";

import React from "react";
import { AudioLines, Clapperboard, FileText, Image as ImageIcon, Laptop, type LucideIcon } from "lucide-react";
import { useL } from "@/components/tools/ui";
import { cn } from "@/lib/utils";

const RINGS: Array<{ size: string; seconds: number; items: Array<{ icon: LucideIcon; color: string; at: number }> }> = [
  { size: "size-[58%]", seconds: 26, items: [{ icon: ImageIcon, color: "#d1480e", at: 20 }, { icon: FileText, color: "#cf1d3b", at: 200 }] },
  { size: "size-[92%]", seconds: 44, items: [{ icon: Clapperboard, color: "#6d32e0", at: 100 }, { icon: AudioLines, color: "#0b7a5c", at: 220 }, { icon: FileText, color: "#b81c82", at: 340 }] },
];

/** The files circle the device and never leave it. */
function Orbit() {
  return (
    <div aria-hidden="true" className="relative mx-auto grid aspect-square w-full max-w-md place-items-center">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgb(38_56_255/0.5),transparent_65%)]" />
      {RINGS.map((ring) => (
        <div key={ring.size} data-loop className={cn("absolute rounded-full border border-white/20", ring.size)} style={{ animation: `orbit ${ring.seconds}s linear infinite` }}>
          {ring.items.map(({ icon: Icon, color, at }) => (
            <span key={at} className="absolute size-14 -translate-x-1/2 -translate-y-1/2 sm:size-16" style={{ left: `${(50 + 50 * Math.cos((at * Math.PI) / 180)).toFixed(2)}%`, top: `${(50 + 50 * Math.sin((at * Math.PI) / 180)).toFixed(2)}%` }}>
              <span data-loop className="grid size-full place-items-center rounded-2xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_12px_30px_-8px_rgb(0_0_0/0.8)]" style={{ background: color, animation: `orbit-back ${ring.seconds}s linear infinite` }}><Icon className="size-7" strokeWidth={1.7} /></span>
            </span>
          ))}
        </div>
      ))}
      <span className="relative grid size-28 place-items-center rounded-[2rem] bg-white text-[#2638ff] shadow-[0_0_90px_rgb(139_152_255/0.8)] sm:size-32"><Laptop className="size-14 sm:size-16" strokeWidth={1.5} /></span>
    </div>
  );
}

export function OnDevice() {
  const L = useL();
  const points: Array<[title: string, text: string]> = [
    [L("Your browser does the work", "কাজ করে আপনার ব্রাউজার"), L("Photos, PDFs, video and audio are opened, changed and saved without being uploaded.", "ছবি, PDF, ভিডিও ও অডিও আপলোড ছাড়াই খোলে, বদলায় ও সেভ হয়।")],
    [L("No account, no watermark", "অ্যাকাউন্ট নেই, জলছাপ নেই"), L("Open a tool and use it. The file you save is yours, with nothing added to it.", "টুল খুলে সরাসরি ব্যবহার করুন। সেভ করা ফাইলে বাড়তি কিছু বসে না।")],
    [L("English and Bangla", "বাংলা ও ইংরেজি"), L("Every tool works in both languages. Switch at the top of any page.", "সব টুল দুই ভাষাতেই চলে। যেকোনো পেজের উপর থেকে বদলে নিন।")],
  ];
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-12 px-4 pt-24 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-36">
      <div className="lg:order-2"><Orbit /></div>
      <div>
        <h2 className="text-balance font-display text-4xl font-bold leading-[1.08] sm:text-5xl [[lang=bn]_&]:leading-[1.25]">{L("Your files stay on your device", "আপনার ফাইল আপনার ডিভাইসেই থাকে")}</h2>
        <dl className="mt-10">
          {points.map(([title, text]) => <div key={title} data-rise className="border-t border-border py-5"><dt className="font-display text-xl font-bold">{title}</dt><dd className="mt-1.5 max-w-lg text-pretty leading-relaxed text-muted-foreground">{text}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
