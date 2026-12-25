import React from "react";
import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Figtree, Hind_Siliguri } from "next/font/google";
import localFont from "next/font/local";
import { GoogleScripts } from "@/components/ads/GoogleScripts";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Providers } from "@/components/providers";
import { ADSENSE_CLIENT } from "@/lib/ads";
import type { Locale } from "@/lib/i18n/paths";
import { SITE } from "@/lib/site";
import "@/app/globals.css";

// `subsets` only decides what is preloaded. Bangla letters load when a page shows them.
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const hind = Hind_Siliguri({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-hind", display: "swap" });
const anek = Anek_Bangla({ subsets: ["latin"], variable: "--font-anek", display: "swap" });
// Anek Bangla cut down to ০-৯ and ৳. It comes first in every font stack, so all Bangla numbers use it, form fields included.
const digits = localFont({
  src: "../../fonts/anek-bangla-digits.woff2",
  weight: "100 800",
  variable: "--font-digits",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+09E6-09EF, U+09F3" }],
});

export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: free online tools for photos, PDFs and Bangla text`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { type: "website", siteName: SITE.name },
  twitter: { card: "summary_large_image" },
  // Lets Google show the large share image and a full snippet.
  robots: { googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  // Proves to Google Search Console that the site is ours. Public, like the file public/google95ca93e81d56f719.html.
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "YQIRUDOtBTLM938u92Mz-7ocjjViePZWu9ZzagtVGRk" },
  ...(ADSENSE_CLIENT ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
};

export const baseViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#07080e" },
  ],
};

/** Someone who picked Bangla before, and opens an English address, gets the Bangla page. Search engines have nothing saved. */
const REMEMBER_LOCALE = `try{if(localStorage.getItem("utilbox-locale")==="bn")location.replace("/bn"+(location.pathname==="/"?"":location.pathname)+location.search+location.hash)}catch(e){}`;

/** <html> and everything around a page. English and Bangla each have a root layout, so that lang is right in the HTML itself. */
export function RootShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning className={`${figtree.variable} ${hind.variable} ${anek.variable} ${digits.variable}`}>
      <body className="flex min-h-screen flex-col">
        {locale === "en" && <script dangerouslySetInnerHTML={{ __html: REMEMBER_LOCALE }} />}
        <Providers locale={locale}>
          <Navbar />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </Providers>
        <GoogleScripts />
      </body>
    </html>
  );
}
