import { ImageResponse } from "next/og";
import { TOOLS } from "@/config/tools";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: free online tools`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: 90, background: "#2638ff", color: "#ffffff" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 680 }}>
          <div style={{ fontSize: 96, fontWeight: 700 }}>{SITE.name}</div>
          <div style={{ fontSize: 42, marginTop: 20, lineHeight: 1.35, color: "#dfe2ff" }}>{`${TOOLS.length} free tools for photos, PDFs, Bangla text and more`}</div>
        </div>
        <svg width="300" height="300" viewBox="4 3 24 24">
          <path d="M8 13v5.5a5.5 5.5 0 0 0 5.5 5.5h5a5.5 5.5 0 0 0 5.5-5.5V13" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <rect x="12.2" y="6.6" width="7.6" height="7.6" rx="2" fill="#ffc53a" transform="rotate(14 16 10.4)" />
        </svg>
      </div>
    ),
    size
  );
}
