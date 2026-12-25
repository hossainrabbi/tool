import type { MetadataRoute } from "next";
import { TOOL_CATEGORIES, TOOLS } from "@/config/tools";
import { localePath } from "@/lib/i18n/paths";
import { SITE } from "@/lib/site";

/** Every page in both languages, each pointing at the other. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Array<[path: string, priority: number]> = [
    ["/", 1],
    ...TOOL_CATEGORIES.map((c): [string, number] => [`/category/${c.id}`, 0.7]),
    ...TOOLS.map((t): [string, number] => [`/tools/${t.id}`, t.popular ? 0.9 : 0.8]),
    ...["about", "contact", "privacy", "terms"].map((p): [string, number] => [`/${p}`, 0.3]),
  ];
  return pages.flatMap(([path, priority]) => {
    const en = SITE.url + (path === "/" ? "" : path);
    const bn = SITE.url + localePath("bn", path);
    return [en, bn].map((url) => ({ url, priority, alternates: { languages: { en, bn, "x-default": en } } }));
  });
}
