"use client";

import React, { createContext, useContext, useMemo } from "react";
import { usePathname } from "next/navigation";
import { barePath, localePath, type Locale } from "./paths";

export type { Locale };

const STORAGE_KEY = "utilbox-locale";
const LocaleContext = createContext<Locale | null>(null);

/** The address decides the language, so search engines and visitors see the same page. */
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const locale = useContext(LocaleContext);
  if (!locale) throw new Error("useI18n must be used within an I18nProvider");
  return useMemo(() => ({ locale, to: (path: string) => localePath(locale, path) }), [locale]);
}

/** Current address without /bn, for comparing with routes. */
export function useBarePath() {
  return barePath(usePathname());
}

/** Remembers the choice, so the next visit to an English address opens in Bangla. See REMEMBER_LOCALE. */
export function saveLocale(locale: Locale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Private browsing can refuse storage.
  }
}
