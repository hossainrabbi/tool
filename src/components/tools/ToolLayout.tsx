"use client";

import React, { useEffect } from "react";
import { ChevronRight, Globe } from "lucide-react";
import { Link } from "@/components/shared/LocaleLink";
import { AdSlot } from "@/components/ads/AdSlot";
import { BnNumber } from "@/components/shared/BnNumber";
import { FavoriteButton, ToolGrid, ToolIcon } from "@/components/tools/ToolCard";
import { useL } from "@/components/tools/ui";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { ToolContent } from "@/config/tool-content";
import { getCategory, getTool, getToolsByCategory } from "@/config/tools";
import { catStyle } from "@/lib/cat-style";
import { useI18n } from "@/lib/i18n/context";
import { usePreferences } from "@/lib/preferences";

export function ToolLayout({ id, content, children }: { id: string; content: ToolContent; children: React.ReactNode }) {
  const L = useL();
  const { locale } = useI18n();
  const { recordRecent } = usePreferences();
  useEffect(() => recordRecent(id), [id, recordRecent]);

  const tool = getTool(id);
  if (!tool) return null;
  const category = getCategory(tool.category)!;
  const siblings = getToolsByCategory(tool.category);
  const at = siblings.findIndex((t) => t.id === id);
  const related = [...siblings.slice(at + 1), ...siblings.slice(0, at)].slice(0, 6);

  return (
    <div style={catStyle(tool.category)}>
      <header data-print-hide className="cat-tint -mt-20 border-b border-cat/15">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
          <nav aria-label={L("Breadcrumb", "অবস্থান")} className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground hover:underline">{L("Home", "হোম")}</Link>
            <ChevronRight className="size-4" />
            <Link href={`/category/${category.id}`} className="hover:text-foreground hover:underline">{category.label[locale]}</Link>
            <ChevronRight className="size-4" />
            <span aria-current="page">{tool.title[locale]}</span>
          </nav>
          <div className="mt-7 flex items-start gap-5">
            <ToolIcon tool={tool} className="hidden size-20 rounded-3xl sm:grid" />
            <div className="min-w-0 flex-1">
              <h1 className="text-balance font-display text-3xl font-extrabold leading-tight sm:text-5xl">{tool.title[locale]}</h1>
              <p className="mt-2 text-lg text-muted-foreground">{tool.description[locale]}</p>
              {/* Only the tools that do send something say so. */}
              {tool.data && (
                <p className="mt-3 flex items-start gap-2 text-sm font-medium">
                  <Globe className="mt-0.5 size-[18px] shrink-0 text-cat" />
                  {tool.data === "server"
                    ? L("The link you enter is sent to our server.", "আপনার দেওয়া লিংক আমাদের সার্ভারে যায়।")
                    : L("Images are loaded from YouTube.", "ছবিগুলো ইউটিউব থেকে আসে।")}
                </p>
              )}
            </div>
            <FavoriteButton toolId={id} className="size-12 rounded-2xl bg-card shadow-lift" />
          </div>
        </div>
      </header>

      {/* The tool overlaps the tinted header, so the eye lands on it first. */}
      <div className="mx-auto -mt-14 max-w-6xl px-4 pb-24 sm:px-6 lg:px-8 print:mt-0">
        {children}

        <AdSlot slot="tool" className="mt-16" />

        {content.steps.length > 0 && (
          <section data-print-hide className="mt-20">
            <h2 className="font-display text-3xl font-extrabold">{L("How to use it", "যেভাবে ব্যবহার করবেন")}</h2>
            <ol className="mt-6 grid gap-4 md:auto-cols-fr md:grid-flow-col">
              {content.steps.map((s, i) => (
                <li key={s.en} className="cat-tint flex items-center gap-4 rounded-2xl p-5 md:flex-col md:items-start md:p-6">
                  <span className="font-display text-4xl font-extrabold leading-none text-cat md:text-5xl"><BnNumber value={i + 1} /></span>
                  <span className="font-semibold leading-snug md:text-lg">{s[locale]}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {content.about && (
          <section data-print-hide className="mt-16 grid gap-x-12 gap-y-4 lg:grid-cols-[1fr_2fr]">
            <h2 className="font-display text-3xl font-extrabold">{L("About this tool", "টুলটি সম্পর্কে")}</h2>
            <div className="max-w-2xl space-y-3 text-lg leading-relaxed text-foreground/85">
              <p>{content.about[locale]}</p>
              {content.aka.length > 0 && <p className="text-base text-muted-foreground">{L("Also known as", "অন্য যে নামে খোঁজা হয়")}: <span lang={locale === "bn" ? "en" : "bn"}>{tool.title[locale === "bn" ? "en" : "bn"]}</span>, {content.aka.join(", ")}</p>}
            </div>
          </section>
        )}

        {content.faq.length > 0 && (
          <section data-print-hide className="mt-16 grid gap-x-12 gap-y-5 lg:grid-cols-[1fr_2fr]">
            <h2 className="font-display text-3xl font-extrabold">{L("Questions", "প্রশ্ন ও উত্তর")}</h2>
            <Accordion type="single" collapsible defaultValue="0" className="border-y border-border">
              {content.faq.map((f, i) => (
                <AccordionItem key={f.q.en} value={String(i)}>
                  <AccordionTrigger className="py-5 text-lg font-bold">{f.q[locale]}</AccordionTrigger>
                  <AccordionContent className="max-w-2xl pb-6 text-base leading-relaxed text-muted-foreground">{f.a[locale]}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        )}

        <section data-print-hide className="mt-20">
          <h2 className="mb-6 font-display text-3xl font-extrabold">{L("Related tools", "একই ধরনের টুল")}</h2>
          <ToolGrid tools={related} />
        </section>
      </div>
    </div>
  );
}
