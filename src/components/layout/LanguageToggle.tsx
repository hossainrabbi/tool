"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

export function LanguageToggle() {
  const { locale, setLocale } = useI18n();

  return (
    <div
      role="group"
      aria-label="Language / ভাষা"
      className="inline-flex h-10 items-center rounded-xl bg-muted p-1 text-sm font-semibold"
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        className={cn(
          "h-full rounded-md px-2.5 transition-all duration-150 cursor-pointer",
          locale === "en"
            ? "bg-card text-foreground shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("bn")}
        aria-pressed={locale === "bn"}
        className={cn(
          "h-full rounded-md px-2.5 transition-all duration-150 cursor-pointer",
          locale === "bn"
            ? "bg-card text-foreground shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        বাংলা
      </button>
    </div>
  );
}
