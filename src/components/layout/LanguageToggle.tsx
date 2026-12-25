"use client";

import React from "react";
import Link from "next/link";
import { saveLocale, useBarePath, useI18n } from "@/lib/i18n/context";
import { localePath } from "@/lib/i18n/paths";
import { cn } from "@/lib/utils";

/** Real links to the same page in the other language, so search engines can follow them too. */
export function LanguageToggle() {
  const { locale } = useI18n();
  const path = useBarePath();
  return (
    <div role="group" aria-label="Language / ভাষা" className="inline-flex h-10 items-center rounded-xl bg-muted p-1 text-sm font-semibold">
      {(["en", "bn"] as const).map((l) => (
        <Link
          key={l}
          href={localePath(l, path)}
          hrefLang={l}
          lang={l}
          aria-current={locale === l ? "true" : undefined}
          onClick={() => saveLocale(l)}
          className={cn("flex h-full items-center rounded-md px-2.5 transition-all duration-150", locale === l ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}
        >
          {l === "en" ? "EN" : "বাংলা"}
        </Link>
      ))}
    </div>
  );
}
