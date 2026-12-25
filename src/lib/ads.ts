/** The AdSense publisher id. It is public: every page and ads.txt show it. */
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-7906453878002613";

export const AD_SLOTS = {
  home: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME ?? "",
  category: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CATEGORY ?? "",
  tool: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL ?? "",
};
