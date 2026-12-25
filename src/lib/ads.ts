/** Looks like ca-pub-1234567890123456 */
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "";

export const AD_SLOTS = {
  home: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME ?? "",
  category: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CATEGORY ?? "",
  tool: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOOL ?? "",
};
