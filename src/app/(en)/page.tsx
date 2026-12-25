import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";
import { jsonLd, SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: SITE.url, description: SITE.description, inLanguage: ["en", "bn"] })} />
      <HomePage />
    </>
  );
}
