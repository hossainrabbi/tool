"use client";

import React from "react";
import { ThemeProvider } from "next-themes";
import { I18nProvider } from "@/lib/i18n/context";
import { PreferencesProvider } from "@/lib/preferences";
import { ToolHandoffProvider } from "@/lib/tool-handoff";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <I18nProvider>
        <PreferencesProvider>
          <ToolHandoffProvider>{children}</ToolHandoffProvider>
        </PreferencesProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
