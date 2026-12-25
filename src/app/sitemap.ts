import type { MetadataRoute } from "next";
import { TOOL_CATEGORIES, TOOLS } from "@/config/tools";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, priority: 1 },
    ...TOOL_CATEGORIES.map((c) => ({ url: `${SITE.url}/category/${c.id}`, priority: 0.7 })),
    ...TOOLS.map((t) => ({ url: `${SITE.url}/tools/${t.id}`, priority: t.popular ? 0.9 : 0.8 })),
    ...["about", "contact", "privacy", "terms"].map((p) => ({ url: `${SITE.url}/${p}`, priority: 0.3 })),
  ];
}
