"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "@/components/shared/LocaleLink";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolGrid } from "@/components/tools/ToolCard";
import { useL } from "@/components/tools/ui";
import { getCategory, getToolsByCategory, TOOL_CATEGORIES } from "@/config/tools";
import { catStyle } from "@/lib/cat-style";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

export function CategoryPage({ id }: { id: string }) {
  const L = useL();
  const { locale } = useI18n();
  const category = getCategory(id);
  if (!category) return null;
  const tools = getToolsByCategory(category.id);
  return (
    <div style={catStyle(category.id)}>
      <header className="relative -mt-20 overflow-hidden bg-cat-solid text-white">
        <div aria-hidden="true" className="absolute -right-6 top-1/2 hidden -translate-y-1/2 rotate-[-8deg] grid-cols-4 gap-4 md:grid">
          {tools.slice(0, 8).map((t) => <span key={t.id} className="grid size-24 place-items-center rounded-3xl bg-white/14"><t.icon className="size-11" strokeWidth={1.5} /></span>)}
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pb-20">
          <nav aria-label={L("Breadcrumb", "অবস্থান")} className="flex items-center gap-1.5 text-sm">
            <Link href="/" className="hover:underline">{L("Home", "হোম")}</Link>
            <ChevronRight className="size-4" /><span aria-current="page">{category.label[locale]}</span>
          </nav>
          <div className="md:max-w-[52%]">
            <h1 className="mt-8 text-balance font-display text-4xl font-extrabold leading-tight sm:text-6xl">{L(`${category.label.en} tools`, `${category.label.bn} টুল`)}</h1>
            <p className="mt-3 text-lg">{category.description[locale]}</p>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <ul className="no-scrollbar -mx-4 mb-8 flex gap-1 overflow-x-auto border-b border-border px-4 sm:mx-0 sm:px-0">
          {TOOL_CATEGORIES.map((c) => (
            <li key={c.id} className="shrink-0" style={catStyle(c.id)}>
              <Link href={`/category/${c.id}`} aria-current={c.id === id ? "page" : undefined} className={cn("flex h-16 items-center gap-2 border-b-[3px] px-3.5 text-sm font-semibold transition-colors", c.id === id ? "border-cat text-cat" : "border-transparent text-muted-foreground hover:text-foreground")}>
                <c.icon className="size-[18px]" />{c.label[locale]}
              </Link>
            </li>
          ))}
        </ul>
        <ToolGrid tools={tools} />
        <AdSlot slot="category" />
      </div>
    </div>
  );
}
