type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };

export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
/** Conversion label for "a visitor finished using a tool". */
const DOWNLOAD_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_DOWNLOAD_LABEL ?? "";

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  (window as GtagWindow).gtag?.("event", name, params);
}

/** Never send file names: they can contain personal data. */
export function trackToolUse(action: "download" | "copy") {
  if (typeof window === "undefined") return;
  const tool = window.location.pathname.split("/").pop() ?? "";
  trackEvent("tool_complete", { tool, action });
  if (GOOGLE_ADS_ID && DOWNLOAD_LABEL) {
    trackEvent("conversion", { send_to: `${GOOGLE_ADS_ID}/${DOWNLOAD_LABEL}` });
  }
}
