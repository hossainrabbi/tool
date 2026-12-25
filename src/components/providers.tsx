"use client";

import React from "react";
import { ThemeProvider } from "next-themes";
import { ConfirmProvider } from "@/components/shared/Confirm";
import { PreviewProvider } from "@/components/preview/Preview";
import { I18nProvider, useBarePath, type Locale } from "@/lib/i18n/context";
import { PreferencesProvider } from "@/lib/preferences";
import { ToolHandoffProvider } from "@/lib/tool-handoff";

export function Providers({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const home = useBarePath() === "/";
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      // The home page is designed dark only; other pages follow the visitor.
      forcedTheme={home ? "dark" : undefined}
      enableSystem
      disableTransitionOnChange
    >
      <I18nProvider locale={locale}>
        <PreferencesProvider>
          <ConfirmProvider><ToolHandoffProvider><PreviewProvider>{children}</PreviewProvider></ToolHandoffProvider></ConfirmProvider>
        </PreferencesProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
