"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/context";

/** Shows one of two texts. Lets server components stay bilingual. */
export function T({ en, bn }: { en: React.ReactNode; bn: React.ReactNode }) {
  const { locale } = useI18n();
  return <>{locale === "bn" ? bn : en}</>;
}
