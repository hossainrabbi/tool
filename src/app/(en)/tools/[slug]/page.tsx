import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { ToolRenderer } from "@/components/tools/ToolRenderer";
import { getToolContent } from "@/config/tool-content";
import { getCategory, TOOLS } from "@/config/tools";
import { jsonLd, SITE } from "@/lib/site";

const findTool = (slug: string) => TOOLS.find((t) => t.id === slug);

export function generateStaticParams() {
  return TOOLS.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: PageProps<"/tools/[slug]">): Promise<Metadata> {
  const tool = findTool((await params).slug);
  if (!tool) return {};
  return {
    title: `${tool.title.en} (${tool.title.bn})`,
    description: `${tool.description.en} ${tool.description.bn}`,
    alternates: { canonical: `/tools/${tool.id}` },
  };
}

export default async function Page({ params }: PageProps<"/tools/[slug]">) {
  const tool = findTool((await params).slug);
  if (!tool) notFound();
  const content = getToolContent(tool.id);
  const category = getCategory(tool.category)!;
  const url = `${SITE.url}/tools/${tool.id}`;
  const graph: object[] = [
    { "@type": "WebApplication", name: tool.title.en, alternateName: tool.title.bn, url, description: tool.description.en, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" } },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
        { "@type": "ListItem", position: 2, name: category.label.en, item: `${SITE.url}/category/${category.id}` },
        { "@type": "ListItem", position: 3, name: tool.title.en, item: url },
      ],
    },
  ];
  if (content.faq.length > 0) {
    graph.push({ "@type": "FAQPage", mainEntity: content.faq.map((f) => ({ "@type": "Question", name: f.q.en, acceptedAnswer: { "@type": "Answer", text: f.a.en } })) });
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@graph": graph })} />
      <ToolLayout id={tool.id} content={content}>
        <ToolRenderer id={tool.id} />
      </ToolLayout>
    </>
  );
}
