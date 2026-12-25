"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/components/shared/LocaleLink";
import { BnNumber } from "@/components/shared/BnNumber";
import { useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { getCategory, getToolsByCategory, TOOL_CATEGORIES, TOOLS, type ToolCategoryId } from "@/config/tools";
import { catStyle } from "@/lib/cat-style";
import { useI18n } from "@/lib/i18n/context";
import { trackSpotlight } from "@/lib/spotlight";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

type Filter = "popular" | "all" | ToolCategoryId;

/** Every tool is in the page for search engines; the filter only hides cards. */
export function ToolGrid() {
  const L = useL();
  const { locale } = useI18n();
  const root = useRef<HTMLDivElement | null>(null);
  const first = useRef(true);
  const [filter, setFilter] = useState<Filter>("popular");
  const category = getCategory(filter);
  const shown = (t: (typeof TOOLS)[number]) => filter === "all" || (filter === "popular" ? Boolean(t.popular) : t.category === filter);

  useGSAP(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-tool]").filter((el) => el.offsetParent);
      gsap.from(cards, { y: 18, opacity: 0, duration: 0.4, ease: "power3.out", stagger: { amount: 0.25 }, clearProps: "transform,opacity" });
    },
    { scope: root, dependencies: [filter], revertOnUpdate: true }
  );

  const tabs: Array<{ id: Filter; label: string; count: number }> = [
    { id: "popular", label: L("Popular", "জনপ্রিয়"), count: TOOLS.filter((t) => t.popular).length },
    ...TOOL_CATEGORIES.map((c) => ({ id: c.id, label: c.label[locale], count: getToolsByCategory(c.id).length })),
    { id: "all", label: L("All", "সব"), count: TOOLS.length },
  ];

  return (
    <div ref={root}>
      <div role="group" aria-label={L("Show tools from", "কোন টুল দেখবেন")} className="no-scrollbar -mx-4 mb-7 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {tabs.map((t) => (
          <button key={t.id} type="button" onClick={() => setFilter(t.id)} aria-pressed={filter === t.id} className={cn("flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4.5 text-sm font-semibold transition-colors duration-200", filter === t.id ? "border-white bg-white text-[#07080e]" : "border-border text-muted-foreground hover:border-white/40 hover:text-foreground")}>
            {t.label}<BnNumber value={t.count} className="opacity-65" />
          </button>
        ))}
      </div>
      <ul onPointerMove={trackSpotlight} className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
        {TOOLS.map((t) => (
          <li key={t.id} data-tool style={catStyle(t.category)} className={shown(t) ? "" : "hidden"}>
            <Link href={`/tools/${t.id}`} className="spot group flex h-full flex-col rounded-2xl border border-border bg-card p-4 transition-[border-color,translate] duration-300 hover:-translate-y-1 hover:border-cat/60 sm:p-5">
              <span className="grid size-12 place-items-center rounded-xl bg-cat-solid text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_10px_24px_-10px_var(--cat-solid)] transition-transform duration-300 group-hover:scale-110 sm:size-14"><t.icon className="size-6 sm:size-7" strokeWidth={1.8} aria-hidden="true" /></span>
              <span className="mt-4 font-display text-base font-bold leading-snug sm:mt-6 sm:text-lg">{t.title[locale]}</span>
              <span className="mt-1.5 text-sm leading-relaxed text-muted-foreground max-sm:hidden">{t.description[locale]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex justify-center">
        {filter === "popular" && <Button type="button" variant="outline" size="lg" onClick={() => setFilter("all")}>{locale === "bn" ? <span>সব <BnNumber value={TOOLS.length} />টি টুল দেখুন</span> : `Show all ${TOOLS.length} tools`}</Button>}
        {category && <Button asChild variant="outline" size="lg"><Link href={`/category/${category.id}`}>{locale === "bn" ? `${category.label.bn} পেজ খুলুন` : `Open the ${category.label.en} page`}<ArrowRight className="size-4" /></Link></Button>}
      </div>
    </div>
  );
}
