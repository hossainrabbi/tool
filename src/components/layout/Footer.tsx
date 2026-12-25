"use client";

import React from "react";
import { Link } from "@/components/shared/LocaleLink";
import { LogoMark } from "@/components/shared/Logo";
import { useL } from "@/components/tools/ui";
import { TOOL_CATEGORIES, TOOLS } from "@/config/tools";
import { useI18n } from "@/lib/i18n/context";
import { SITE } from "@/lib/site";
import { PreferencesBackupDialog } from "./PreferencesBackupDialog";

export function Footer() {
  const L = useL();
  const { locale } = useI18n();
  const link = "inline-block py-1 hover:text-white hover:underline";
  const heading = "mb-3 font-display text-lg font-bold text-white";
  return (
    <footer data-print-hide className="border-t border-white/10 bg-ink text-white/75">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-16 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <span className="flex items-center gap-3"><LogoMark className="size-11" /><span className="font-display text-2xl font-extrabold text-white">{SITE.name}</span></span>
          <p className="mt-4 max-w-xs">{L("Free tools that work inside your browser.", "আপনার ব্রাউজারের ভেতরেই চলে, এমন ফ্রি টুল।")}</p>
        </div>
        <div>
          <h2 className={heading}>{L("Categories", "ক্যাটাগরি")}</h2>
          <ul>{TOOL_CATEGORIES.map((c) => <li key={c.id}><Link href={`/category/${c.id}`} className={link}>{c.label[locale]}</Link></li>)}</ul>
        </div>
        <div>
          <h2 className={heading}>{L("Popular", "জনপ্রিয়")}</h2>
          <ul>{TOOLS.filter((t) => t.popular).slice(0, 7).map((t) => <li key={t.id}><Link href={`/tools/${t.id}`} className={link}>{t.title[locale]}</Link></li>)}</ul>
        </div>
        <div>
          <h2 className={heading}>{SITE.name}</h2>
          <ul>
            <li><Link href="/about" className={link}>{L("About", "আমাদের সম্পর্কে")}</Link></li>
            <li><Link href="/privacy" className={link}>{L("Privacy policy", "গোপনীয়তা নীতি")}</Link></li>
            <li><Link href="/terms" className={link}>{L("Terms of use", "ব্যবহারের শর্ত")}</Link></li>
            <li><Link href="/contact" className={link}>{L("Contact", "যোগাযোগ")}</Link></li>
            <li className="py-1"><PreferencesBackupDialog /></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
