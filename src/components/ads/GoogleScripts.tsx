import React from "react";
import Script from "next/script";
import { ADSENSE_CLIENT } from "@/lib/ads";
import { GA_ID, GOOGLE_ADS_ID } from "@/lib/analytics";

/** EEA, UK and Switzerland: Google requires consent before ad cookies there. */
const CONSENT_REGIONS = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" ");

export function GoogleScripts() {
  const tagId = GA_ID || GOOGLE_ADS_ID;
  if (!tagId && !ADSENSE_CLIENT) return null;
  const setup = [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}",
    `gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)},wait_for_update:500});`,
    "gtag('js',new Date());",
    ...[GA_ID, GOOGLE_ADS_ID].filter(Boolean).map((id) => `gtag('config',${JSON.stringify(id)});`),
    // Ads follow the page, not what the visitor looked at on other sites. Must be set before adsbygoogle.js loads.
    ADSENSE_CLIENT && "(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1;",
  ].join("");
  return (
    <>
      <Script id="google-setup" strategy="afterInteractive">{setup}</Script>
      {tagId && <Script src={`https://www.googletagmanager.com/gtag/js?id=${tagId}`} strategy="afterInteractive" />}
      {ADSENSE_CLIENT && <Script src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} strategy="afterInteractive" crossOrigin="anonymous" />}
    </>
  );
}
