"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ToolIcon } from "@/components/tools/ToolCard";
import { useL } from "@/components/tools/ui";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { getTool, searchTools, TOOLS, type ToolDefinition } from "@/config/tools";
import { useI18n } from "@/lib/i18n/context";
import { usePreferences } from "@/lib/preferences";

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const L = useL();
  const router = useRouter();
  const { locale, to } = useI18n();
  const { recents } = usePreferences();
  const [query, setQuery] = useState("");
  const close = () => {
    onOpenChange(false);
    setQuery("");
  };
  const recent = recents.map(getTool).filter((t): t is ToolDefinition => Boolean(t)).slice(0, 4);

  const group = (heading: string, tools: readonly ToolDefinition[]) =>
    tools.length > 0 && (
      <CommandGroup heading={heading}>
        {tools.map((t) => (
          <CommandItem key={t.id} value={`${heading}-${t.id}`} onSelect={() => { close(); router.push(to(`/tools/${t.id}`)); }}>
            <ToolIcon tool={t} className="size-9 rounded-lg" />
            <span className="min-w-0"><span className="block truncate font-medium">{t.title[locale]}</span><span className="block truncate text-xs text-muted-foreground">{t.description[locale]}</span></span>
          </CommandItem>
        ))}
      </CommandGroup>
    );

  return (
    <CommandDialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : close())} shouldFilter={false} title={L("Search tools", "টুল খুঁজুন")} description={L("Type a word, then press Enter to open a tool.", "শব্দ লিখে Enter চেপে টুল খুলুন।")}>
      <CommandInput value={query} onValueChange={setQuery} placeholder={L("Search tools...", "টুল খুঁজুন...")} />
      <CommandList>
        <CommandEmpty>{L("Nothing matches. Try a shorter word.", "কিছু মেলেনি। ছোট শব্দ দিয়ে খুঁজুন।")}</CommandEmpty>
        {query.trim() ? group(L("Tools", "টুল"), searchTools(query)) : (
          <>
            {group(L("Used recently", "সম্প্রতি ব্যবহৃত"), recent)}
            {group(L("Popular", "জনপ্রিয়"), TOOLS.filter((t) => t.popular && !recent.includes(t)))}
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
