import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryPage } from "@/components/category/CategoryPage";
import { HomePage } from "@/components/home/HomePage";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { ToolRenderer } from "@/components/tools/ToolRenderer";
import { HOME_FAQ } from "@/config/home-faq";
import { TOOL_AKA } from "@/config/tool-aka";
import { getToolContent } from "@/config/tool-content";
import { CATEGORY_SEO, TOOL_SEO } from "@/config/tool-seo";
import { CATEGORY_SEO_BN, TOOL_SEO_BN } from "@/config/tool-seo-bn";
import { getCategory, getToolsByCategory, TOOLS, type Localized } from "@/config/tools";
import { localePath, type Locale } from "@/lib/i18n/paths";
import { jsonLd, pageMeta, SITE } from "@/lib/site";
import { toBanglaDigits } from "@/lib/digits";

/** The pages and their metadata. The files in src/app/(en) and src/app/bn only choose the language. */

const absolute = (locale: Locale, path: string) => SITE.url + (path === "/" && locale === "en" ? "" : localePath(locale, path));
const findTool = (slug: string) => TOOLS.find((t) => t.id === slug);
const website = (locale: Locale) => ({ "@type": "WebSite", name: SITE.name, url: absolute(locale, "/"), inLanguage: locale });
const faqLd = (locale: Locale, faq: Array<{ q: Localized; a: Localized }>) => ({ "@type": "FAQPage", inLanguage: locale, mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q[locale], acceptedAnswer: { "@type": "Answer", text: f.a[locale] } })) });
const crumbs = (locale: Locale, items: Array<[name: string, path: string]>) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(locale, path) })),
});
const homeName: Localized = { en: "Home", bn: "হোম" };
const LdJson = ({ graph }: { graph: object[] }) => <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@graph": graph })} />;

const HOME: Record<Locale, { title: string; description: string }> = {
  en: { title: `${SITE.name}: Free Online Tools for PDF, Photos & Bangla`, description: `${TOOLS.length} free online tools: compress photos, edit and merge PDF, convert Bijoy to Unicode, calculate age and more. Files stay in your browser.` },
  bn: { title: `${SITE.name}: ছবি, PDF ও বাংলা লেখার ফ্রি অনলাইন টুল`, description: `${toBanglaDigits(TOOLS.length)}টি ফ্রি অনলাইন টুল: ছবির সাইজ কমান, PDF এডিট ও জোড়া দিন, বিজয় থেকে ইউনিকোড করুন, বয়স হিসাব করুন। ফাইল থাকে আপনার ব্রাউজারেই।` },
};

export function homeMeta(locale: Locale): Metadata {
  const { title, description } = HOME[locale];
  return { ...pageMeta(locale, "/", title, description), title: { absolute: title } };
}

export function HomeRoute({ locale }: { locale: Locale }) {
  return (
    <>
      <LdJson graph={[{ ...website(locale), description: HOME[locale].description, publisher: { "@type": "Organization", name: SITE.name, url: SITE.url, logo: `${SITE.url}/icon-512.png` } }, faqLd(locale, HOME_FAQ)]} />
      <HomePage />
    </>
  );
}

const toolSeo = (locale: Locale, id: string) => (locale === "bn" ? TOOL_SEO_BN : TOOL_SEO)[id];

export function toolMeta(locale: Locale, slug: string): Metadata {
  const tool = findTool(slug);
  if (!tool) return {};
  const [title, description] = toolSeo(locale, tool.id) ?? [tool.title[locale], tool.description[locale]];
  return { ...pageMeta(locale, `/tools/${tool.id}`, title, description, `/tools/${tool.id}/opengraph-image`), keywords: [tool.title.en, tool.title.bn, ...(TOOL_AKA[tool.id] ?? [])] };
}

export function ToolRoute({ locale, slug }: { locale: Locale; slug: string }) {
  const tool = findTool(slug);
  if (!tool) notFound();
  const content = getToolContent(tool.id);
  const category = getCategory(tool.category)!;
  const path = `/tools/${tool.id}`;
  const other = locale === "bn" ? "en" : "bn";
  const graph: object[] = [
    { "@type": "WebApplication", name: tool.title[locale], alternateName: [tool.title[other], ...content.aka], url: absolute(locale, path), description: toolSeo(locale, tool.id)?.[1] ?? tool.description[locale], inLanguage: locale, browserRequirements: "Requires JavaScript", isPartOf: website(locale), applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" } },
    crumbs(locale, [[homeName[locale], "/"], [category.label[locale], `/category/${category.id}`], [tool.title[locale], path]]),
  ];
  if (content.faq.length > 0) graph.push(faqLd(locale, content.faq));
  return (
    <>
      <LdJson graph={graph} />
      <ToolLayout id={tool.id} content={content}>
        <ToolRenderer id={tool.id} />
      </ToolLayout>
    </>
  );
}

export function categoryMeta(locale: Locale, id: string): Metadata {
  const category = getCategory(id);
  if (!category) return {};
  const [title, description] = (locale === "bn" ? CATEGORY_SEO_BN : CATEGORY_SEO)[category.id];
  return pageMeta(locale, `/category/${category.id}`, title, description, `/category/${category.id}/opengraph-image`);
}

export function CategoryRoute({ locale, id }: { locale: Locale; id: string }) {
  const category = getCategory(id);
  if (!category) notFound();
  const path = `/category/${category.id}`;
  const [name, description] = (locale === "bn" ? CATEGORY_SEO_BN : CATEGORY_SEO)[category.id];
  return (
    <>
      <LdJson
        graph={[
          { "@type": "CollectionPage", name, description, url: absolute(locale, path), inLanguage: locale, mainEntity: { "@type": "ItemList", itemListElement: getToolsByCategory(category.id).map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.title[locale], url: absolute(locale, `/tools/${t.id}`) })) } },
          crumbs(locale, [[homeName[locale], "/"], [category.label[locale], path]]),
        ]}
      />
      <CategoryPage id={category.id} />
    </>
  );
}

const INFO = {
  about: {
    en: ["About Us: Who Makes These Free Tools", "What UtilBox is, how the tools work inside your own browser, and how a free site pays its costs."],
    bn: ["আমাদের সম্পর্কে: কারা বানায় এই ফ্রি টুল", "UtilBox কী, টুলগুলো কীভাবে আপনার নিজের ব্রাউজারেই কাজ করে এবং একটি ফ্রি সাইটের খরচ কীভাবে চলে তা জানুন।"],
  },
  contact: {
    en: ["Contact Us", "Report a problem, ask a question or suggest a new tool for UtilBox, the free online tools for photos, PDFs and Bangla text."],
    bn: ["যোগাযোগ করুন", "সমস্যা জানান, প্রশ্ন করুন বা নতুন টুলের পরামর্শ দিন। UtilBox হলো ছবি, PDF ও বাংলা লেখার ফ্রি অনলাইন টুলের সাইট।"],
  },
  privacy: {
    en: ["Privacy Policy", "What UtilBox stores on your device, what ads and analytics collect, and why your files are not uploaded."],
    bn: ["গোপনীয়তা নীতি", "UtilBox আপনার ডিভাইসে কী রাখে, বিজ্ঞাপন ও পরিসংখ্যান কী তথ্য নেয় এবং আপনার ফাইল কেন আপলোড হয় না তা জানুন।"],
  },
  terms: {
    en: ["Terms of Use", "The rules for using the free tools on UtilBox, and what we do and do not promise."],
    bn: ["ব্যবহারের শর্ত", "UtilBox-এর ফ্রি টুল ব্যবহারের নিয়ম এবং আমরা কোন বিষয়ের নিশ্চয়তা দিই আর কোনটির দিই না তা এখানে পড়ুন।"],
  },
} satisfies Record<string, Record<Locale, [title: string, description: string]>>;

export function infoMeta(locale: Locale, page: keyof typeof INFO): Metadata {
  const [title, description] = INFO[page][locale];
  return pageMeta(locale, `/${page}`, title, description);
}
