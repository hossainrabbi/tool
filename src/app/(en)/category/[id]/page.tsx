import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryPage } from "@/components/category/CategoryPage";
import { getCategory, getToolsByCategory, TOOL_CATEGORIES } from "@/config/tools";
import { jsonLd, SITE } from "@/lib/site";

export function generateStaticParams() {
  return TOOL_CATEGORIES.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/category/[id]">): Promise<Metadata> {
  const category = getCategory((await params).id);
  if (!category) return {};
  return {
    title: `${category.label.en} tools (${category.label.bn})`,
    description: `${category.description.en} ${category.description.bn}`,
    alternates: { canonical: `/category/${category.id}` },
  };
}

export default async function Page({ params }: PageProps<"/category/[id]">) {
  const category = getCategory((await params).id);
  if (!category) notFound();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${category.label.en} tools`,
          itemListElement: getToolsByCategory(category.id).map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.title.en, url: `${SITE.url}/tools/${t.id}` })),
        })}
      />
      <CategoryPage id={category.id} />
    </>
  );
}
