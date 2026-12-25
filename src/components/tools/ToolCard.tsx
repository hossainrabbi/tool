"use client";

import React from "react";
import { Star } from "lucide-react";
import { Link } from "@/components/shared/LocaleLink";
import { useL } from "@/components/tools/ui";
import type { ToolDefinition } from "@/config/tools";
import { catStyle } from "@/lib/cat-style";
import { useI18n } from "@/lib/i18n/context";
import { usePreferences } from "@/lib/preferences";
import { cn } from "@/lib/utils";

export function ToolIcon({ tool, className }: { tool: ToolDefinition; className?: string }) {
  const Icon = tool.icon;
  return (
    <span
      style={catStyle(tool.category)}
      className={cn("grid size-12 shrink-0 place-items-center rounded-xl bg-cat-solid text-white [&_svg]:size-1/2", className)}
    >
      <Icon strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

export function FavoriteButton({ toolId, className }: { toolId: string; className?: string }) {
  const L = useL();
  const { isFavorite, toggleFavorite } = usePreferences();
  const on = isFavorite(toolId);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={L("Favorite", "পছন্দের তালিকায় রাখুন")}
      onClick={() => toggleFavorite(toolId)}
      className={cn("grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-accent", on ? "text-amber-500" : "text-muted-foreground/60 hover:text-foreground", className)}
    >
      <Star className={cn("size-4", on && "fill-current")} />
    </button>
  );
}

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const { locale } = useI18n();
  const L = useL();
  return (
    <article style={catStyle(tool.category)} className="group relative flex gap-4 rounded-2xl border border-border bg-card p-5 transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-cat hover:shadow-lift">
      <ToolIcon tool={tool} />
      <div className="min-w-0 flex-1 pr-7">
        <h3 className="text-[1.0625rem] font-bold leading-snug">
          {/* The link covers the whole card; the star sits above it. */}
          <Link href={`/tools/${tool.id}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary">
            {tool.title[locale]}
          </Link>
          {tool.isNew && <span className="ml-2 rounded-full bg-spark px-2 py-0.5 align-middle text-[11px] font-bold text-ink">{L("New", "নতুন")}</span>}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{tool.description[locale]}</p>
      </div>
      <FavoriteButton toolId={tool.id} className="absolute right-1.5 top-1.5 z-10" />
    </article>
  );
}

export function ToolGrid({ tools }: { tools: readonly ToolDefinition[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((t) => (
        <ToolCard key={t.id} tool={t} />
      ))}
    </div>
  );
}
