"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Menu, Search } from "lucide-react";
import { Link } from "@/components/shared/LocaleLink";
import { BnNumber } from "@/components/shared/BnNumber";
import { LogoMark } from "@/components/shared/Logo";
import { useL } from "@/components/tools/ui";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { getTool, getToolsByCategory, TOOL_CATEGORIES, type ToolCategory } from "@/config/tools";
import { catStyle } from "@/lib/cat-style";
import { useBarePath, useI18n } from "@/lib/i18n/context";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CommandPalette } from "./CommandPalette";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

const DIRECT = ["image", "pdf", "media", "text", "calc"];
const trigger = "h-11 cursor-pointer rounded-xl bg-transparent px-3 text-sm font-semibold hover:bg-muted focus:bg-transparent focus-visible:ring-2 data-[state=open]:bg-muted data-[state=open]:hover:bg-muted data-[state=open]:focus:bg-muted lg:px-2.5 xl:px-3.5";

function SeeAll({ category }: { category: ToolCategory }) {
  const { locale } = useI18n();
  const n = getToolsByCategory(category.id).length;
  return locale === "bn" ? <span>সব <BnNumber value={n} />টি দেখুন</span> : <span>See all {n}</span>;
}

/** One category: a colored card on the left, its tools on the right. */
function CategoryPanel({ category }: { category: ToolCategory }) {
  const { locale } = useI18n();
  return (
    <div style={catStyle(category.id)} className="flex w-[43rem] gap-2 p-2.5">
      <NavigationMenuLink asChild className="hover:bg-cat-solid focus:bg-cat-solid hover:text-white focus:text-white">
        <Link href={`/category/${category.id}`} className="group/all flex w-52 shrink-0 flex-col rounded-2xl! bg-cat-solid p-5! text-white">
          <category.icon className="size-9! text-white" strokeWidth={1.6} />
          <span className="mt-auto pt-10 font-display text-xl font-bold leading-tight">{category.label[locale]}</span>
          <span className="mt-1 text-sm leading-snug">{category.description[locale]}</span>
          <span className="mt-4 flex items-center gap-1.5 text-sm font-bold"><SeeAll category={category} /><ArrowRight className="size-4 text-white transition-transform group-hover/all:translate-x-1" /></span>
        </Link>
      </NavigationMenuLink>
      <ul className="grid flex-1 grid-cols-2 content-start gap-0.5">
        {getToolsByCategory(category.id).slice(0, 12).map((t) => (
          <li key={t.id}>
            <NavigationMenuLink asChild className="hover:bg-cat/10 focus:bg-cat/10">
              <Link href={`/tools/${t.id}`} className="flex min-h-11 flex-row! items-center gap-2.5! rounded-xl! px-2.5! font-medium leading-snug"><t.icon className="size-[18px] shrink-0 text-cat" strokeWidth={1.9} />{t.title[locale]}</Link>
            </NavigationMenuLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AllPanel() {
  const { locale } = useI18n();
  return (
    <ul className="grid w-[56rem] grid-cols-4 gap-x-2 gap-y-4 p-4">
      {TOOL_CATEGORIES.map((c) => (
        <li key={c.id} style={catStyle(c.id)}>
          <NavigationMenuLink asChild className="hover:bg-cat/10 focus:bg-cat/10">
            <Link href={`/category/${c.id}`} className="flex flex-row! items-center gap-2.5! rounded-xl! font-bold"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-cat-solid"><c.icon className="size-[18px] text-white" /></span>{c.label[locale]}</Link>
          </NavigationMenuLink>
          <ul className="mt-1">
            {getToolsByCategory(c.id).slice(0, 4).map((t) => (
              <li key={t.id}><NavigationMenuLink asChild className="hover:bg-transparent focus:bg-transparent hover:text-cat"><Link href={`/tools/${t.id}`} className="py-1.5! pl-[3.35rem]! leading-snug text-muted-foreground">{t.title[locale]}</Link></NavigationMenuLink></li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function MobileMenu({ open, onClose, current, home }: { open: boolean; onClose: () => void; current?: string; home: boolean }) {
  const L = useL();
  const { locale } = useI18n();
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent id="mobile-menu" className="w-full gap-0 border-0 sm:max-w-md [&>button]:right-4 [&>button]:top-5 [&>button]:grid [&>button]:size-10 [&>button]:place-items-center [&>button]:rounded-xl [&>button]:opacity-100 [&>button_svg]:size-5">
        <SheetHeader className="flex-row items-center gap-2.5 border-b px-5 py-4">
          <LogoMark className="size-10" />
          <SheetTitle className="font-display text-xl font-extrabold">{SITE.name}</SheetTitle>
          <SheetDescription className="sr-only">{L("All tools by category", "ক্যাটাগরি অনুযায়ী সব টুল")}</SheetDescription>
          {!home && <span className="ml-auto mr-10 min-[380px]:hidden"><ThemeToggle /></span>}
        </SheetHeader>
        <nav aria-label={L("All tools", "সব টুল")} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
          <Accordion type="single" collapsible defaultValue={current}>
            {TOOL_CATEGORIES.map((c) => (
              <AccordionItem key={c.id} value={c.id} style={catStyle(c.id)}>
                <AccordionTrigger className="items-center py-3 text-base font-bold [&>svg]:translate-y-0">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cat-solid text-white"><c.icon className="size-5" /></span>
                  <span className="flex-1">{c.label[locale]}</span>
                </AccordionTrigger>
                <AccordionContent className="pb-3">
                  <ul>
                    {getToolsByCategory(c.id).map((t) => (
                      <li key={t.id}><Link href={`/tools/${t.id}`} onClick={onClose} className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium active:bg-cat/10"><t.icon className="size-[18px] shrink-0 text-cat" />{t.title[locale]}</Link></li>
                    ))}
                    <li><Link href={`/category/${c.id}`} onClick={onClose} className="flex min-h-11 items-center gap-1.5 px-3 font-bold text-cat"><SeeAll category={c} /><ArrowRight className="size-4" /></Link></li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </nav>
      </SheetContent>
    </Sheet>
  );
}

export function Navbar() {
  const L = useL();
  const { locale } = useI18n();
  const pathname = useBarePath();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const current = pathname.startsWith("/category/") ? pathname.slice(10) : getTool(pathname.split("/")[2] ?? "")?.category;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header data-print-hide className="pointer-events-none sticky top-0 z-40 h-20 px-3 pt-3 sm:px-5">
      <a href="#main" className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">{L("Skip to content", "মূল অংশে যান")}</a>
      <div className={cn("pointer-events-auto mx-auto flex h-16 max-w-7xl items-center gap-1 rounded-2xl border border-border bg-card pl-3 pr-2 dark:bg-card/85 dark:backdrop-blur-xl transition-shadow duration-300 sm:pl-4 sm:pr-2.5", scrolled ? "shadow-[0_16px_40px_-16px_rgb(12_15_29/0.35)]" : "shadow-[0_6px_20px_-14px_rgb(12_15_29/0.3)]")}>
        <Link href="/" className="group mr-auto flex items-center gap-2.5 rounded-lg lg:mr-2 xl:mr-5">
          <LogoMark className="size-9 transition-transform duration-300 group-hover:-rotate-6" />
          <span className="font-display text-xl font-extrabold tracking-tight max-[349px]:sr-only">{SITE.name}</span>
        </Link>
        <NavigationMenu aria-label={L("Categories", "ক্যাটাগরি")} delayDuration={80} className="mr-auto hidden flex-none lg:flex [&_[data-slot=navigation-menu-viewport]]:mt-5 [&_[data-slot=navigation-menu-viewport]]:rounded-3xl [&_[data-slot=navigation-menu-viewport]]:shadow-[0_30px_70px_-24px_rgb(12_15_29/0.45)] [&_[data-slot=navigation-menu-viewport]]:transition-[width,height] [&_[data-slot=navigation-menu-viewport]]:duration-300 [&_[data-slot=navigation-menu-viewport]]:ease-[cubic-bezier(.22,1,.36,1)]">
          <NavigationMenuList className="gap-0 xl:gap-0.5">
            {TOOL_CATEGORIES.filter((c) => DIRECT.includes(c.id)).map((c) => (
              <NavigationMenuItem key={c.id} value={c.id} style={catStyle(c.id)} className="static">
                <NavigationMenuTrigger className={cn(trigger, "data-[state=open]:text-cat lg:[&>svg]:hidden xl:[&>svg]:block", current === c.id && "text-cat")}>{c.label[locale]}</NavigationMenuTrigger>
                <NavigationMenuContent className="p-0"><CategoryPanel category={c} /></NavigationMenuContent>
              </NavigationMenuItem>
            ))}
            <NavigationMenuItem value="all" className="static">
              <NavigationMenuTrigger className={trigger}>{L("All tools", "সব টুল")}</NavigationMenuTrigger>
              <NavigationMenuContent className="p-0"><AllPanel /></NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <button type="button" onClick={() => setSearchOpen(true)} aria-label={L("Search tools", "টুল খুঁজুন")} className="flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-muted px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground xl:w-44 xl:justify-start xl:px-3.5">
          <Search className="size-[18px]" /><span className="hidden xl:inline">{L("Search", "খুঁজুন")}</span>
          <kbd className="ml-auto hidden font-sans text-xs xl:inline">Ctrl K</kbd>
        </button>
        <LanguageToggle />
        {/* Narrow phones have it in the menu instead. */}
        {pathname !== "/" && <span className="max-[379px]:hidden"><ThemeToggle /></span>}
        <Button type="button" variant="ghost" size="icon" aria-expanded={menuOpen} aria-label={L("Open menu", "মেনু খুলুন")} onClick={() => setMenuOpen(true)} className="lg:hidden"><Menu className="size-5" /></Button>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} current={current} home={pathname === "/"} />
      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
