import type { NextConfig } from "next";
import { MOVED_TOOLS } from "./src/config/moved-tools";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // English and Bangla have their own root layouts, so 404s need a page outside both.
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Unknown /bn addresses get the Bangla 404 page (through a tool that does not exist), not the English one.
  async rewrites() {
    return { beforeFiles: [], afterFiles: [], fallback: [{ source: "/bn/:rest*", destination: "/bn/tools/404" }] };
  },
  async redirects() {
    return [
      ...["", "/bn"].flatMap((lang) => Object.entries(MOVED_TOOLS).map(([from, to]) => ({ source: `${lang}/tools/${from}`, destination: `${lang}/tools/${to}`, permanent: true }))),
      // Old category links: /?category=pdf
      ...["image", "pdf", "media", "text", "social", "dev"].map((id) => ({
        source: "/",
        has: [{ type: "query" as const, key: "category", value: id }],
        destination: `/category/${id}`,
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
