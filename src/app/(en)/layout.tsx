import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Figtree, Hind_Siliguri } from "next/font/google";
import { GoogleScripts } from "@/components/ads/GoogleScripts";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Providers } from "@/components/providers";
import { ADSENSE_CLIENT } from "@/lib/ads";
import { SITE } from "@/lib/site";
import "./globals.css";

// `subsets` only decides what is preloaded. Bangla letters load when a page shows them.
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const hind = Hind_Siliguri({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-hind", display: "swap" });
const anek = Anek_Bangla({ subsets: ["latin"], variable: "--font-anek", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: free online tools for photos, PDFs and Bangla text`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { type: "website", siteName: SITE.name },
  twitter: { card: "summary_large_image" },
  ...(ADSENSE_CLIENT ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d16" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-lang="en" suppressHydrationWarning className={`${figtree.variable} ${hind.variable} ${anek.variable}`}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Navbar />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </Providers>
        <GoogleScripts />
      </body>
    </html>
  );
}
