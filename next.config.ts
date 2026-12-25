import type { NextConfig } from "next";
import { MOVED_TOOLS } from "./src/config/moved-tools";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      ...Object.entries(MOVED_TOOLS).map(([from, to]) => ({ source: `/tools/${from}`, destination: `/tools/${to}`, permanent: true })),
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
