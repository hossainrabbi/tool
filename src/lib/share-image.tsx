import { ImageResponse } from "next/og";
import type { ToolCategoryId } from "@/config/tools";
import { SITE } from "./site";

export const SHARE_SIZE = { width: 1200, height: 630 };

/** Same fills as --solid-* in globals.css. Image generation cannot read CSS variables. */
const COLORS: Record<ToolCategoryId, string> = { image: "#d1480e", pdf: "#cf1d3b", media: "#6d32e0", text: "#0b7a5c", calc: "#2638ff", social: "#b81c82", dev: "#3c465e" };

/** The picture shown when a tool or category link is shared. English only: the generator cannot shape Bangla letters. */
export function shareImage(category: ToolCategoryId, title: string, line: string) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: COLORS[category], color: "#ffffff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 44, fontWeight: 700 }}>
          <svg width="84" height="84" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="9" fill="#ffffff" />
            <path d="M8 13v5.5a5.5 5.5 0 0 0 5.5 5.5h5a5.5 5.5 0 0 0 5.5-5.5V13" fill="none" stroke="#2638ff" strokeWidth="4" strokeLinecap="round" />
            <rect x="12.2" y="6.6" width="7.6" height="7.6" rx="2" fill="#ffc53a" transform="rotate(14 16 10.4)" />
          </svg>
          {SITE.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: title.length > 24 ? 84 : 104, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
          <div style={{ fontSize: 38, marginTop: 28, lineHeight: 1.35 }}>{line}</div>
        </div>
      </div>
    ),
    SHARE_SIZE
  );
}
