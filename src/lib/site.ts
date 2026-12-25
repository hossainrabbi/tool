import type { Metadata } from "next";
import { localePath, type Locale } from "./i18n/paths";

const fromEnv =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const SITE = {
  name: "UtilBox",
  url: fromEnv.replace(/\/$/, ""),
  description:
    "Free online tools for images, PDFs, video, Bangla text, calculators and developers. Your files are processed in your browser and never uploaded.",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
};

export function jsonLd(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** Metadata for one page: search result, address, share card and the link to the other language all agree. */
export function pageMeta(locale: Locale, path: string, title: string, description: string, image = "/opengraph-image"): Metadata {
  const url = localePath(locale, path);
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: path, bn: localePath("bn", path), "x-default": path } },
    openGraph: { type: "website", siteName: SITE.name, url, title, description, locale: locale === "bn" ? "bn_BD" : "en_US", alternateLocale: locale === "bn" ? "en_US" : "bn_BD", images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
