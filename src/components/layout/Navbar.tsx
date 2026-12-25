"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { LogoMark } from "@/components/shared/Logo";
import { useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { getTool, getToolsByCategory, TOOL_CATEGORIES } from "@/config/tools";
import { catStyle } from "@/lib/cat-style";
import { useI18n } from "@/lib/i18n/context";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CommandPalette } from "./CommandPalette";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

const DIRECT = ["image", "pdf", "media", "text", "calc"];

export function Navbar() {
  const L = useL();
  const { locale } = useI18n();
  const pathname = usePathname();
  const header = useRef<HTMLElement | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  /** The path the menu was opened on, so moving to another page closes it. */
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const current = pathname.startsWith("/category/") ? pathname.slice(10) : getTool(pathname.split("/")[2] ?? "")?.category;
  const toggle = () => setMenuPath(menuOpen ? null : pathname);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (e.key === "Escape") setMenuPath(null);
    };
    const onDown = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setMenuPath(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <header ref={header} data-print-hide className="sticky top-0 z-40 border-b border-border bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">{L("Skip to content", "মূল অংশে যান")}</a>
      <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-1.5 px-4 sm:gap-2 sm:px-6 lg:px-8">
        <Link href="/" className="mr-auto flex items-center gap-2.5 rounded-lg lg:mr-5">
          <LogoMark className="size-9" />
          <span className="font-display text-xl font-extrabold tracking-tight">{SITE.name}</span>
        </Link>
        <nav aria-label={L("Categories", "ক্যাটাগরি")} className="mr-auto hidden lg:block">
          <ul className="flex items-center">
            {TOOL_CATEGORIES.filter((c) => DIRECT.includes(c.id)).map((c) => (
              <li key={c.id} style={catStyle(c.id)}><Link href={`/category/${c.id}`} aria-current={pathname === `/category/${c.id}` ? "page" : undefined} className={cn("block whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-muted", current === c.id ? "text-cat" : "text-foreground/80 hover:text-foreground")}>{c.label[locale]}</Link></li>
            ))}
            <li><button type="button" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={toggle} className={cn("flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-muted", menuOpen && "bg-muted")}>{L("All tools", "সব টুল")}<ChevronDown className={cn("size-4 transition-transform", menuOpen && "rotate-180")} /></button></li>
          </ul>
        </nav>
        <button type="button" onClick={() => setSearchOpen(true)} aria-label={L("Search tools", "টুল খুঁজুন")} className="flex h-10 min-w-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-muted px-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground xl:w-52 xl:justify-start xl:px-3.5">
          <Search className="size-[18px]" /><span className="hidden xl:inline">{L("Search", "খুঁজুন")}</span>
          <kbd className="ml-auto hidden font-sans text-xs xl:inline">Ctrl K</kbd>
        </button>
        <LanguageToggle />
        <ThemeToggle />
        <Button type="button" variant="ghost" size="icon" aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? L("Close menu", "মেনু বন্ধ") : L("Open menu", "মেনু খুলুন")} onClick={toggle} className="-mr-2 lg:hidden">
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>
      {menuOpen && (
        <nav id="mobile-menu" aria-label={L("All tools", "সব টুল")} className="absolute inset-x-0 top-full max-h-[calc(100dvh-68px)] overflow-y-auto border-b border-border bg-background shadow-lift animate-in fade-in slide-in-from-top-2 duration-200">
          <ul className="mx-auto grid max-w-7xl gap-x-6 gap-y-1 p-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:gap-y-7 lg:px-8 lg:py-8">
            {TOOL_CATEGORIES.map((c) => (
              <li key={c.id} style={catStyle(c.id)}>
                <Link href={`/category/${c.id}`} onClick={() => setMenuPath(null)} className="flex items-center gap-3 rounded-xl p-2 font-bold hover:bg-cat/10">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cat-solid text-white"><c.icon className="size-5" /></span>{c.label[locale]}
                </Link>
                <ul className="hidden pl-[3.25rem] pt-1 lg:block">
                  {getToolsByCategory(c.id).slice(0, 4).map((t) => <li key={t.id}><Link href={`/tools/${t.id}`} onClick={() => setMenuPath(null)} className="block rounded-lg px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:underline">{t.title[locale]}</Link></li>)}
                </ul>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
