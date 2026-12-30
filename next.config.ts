import type { NextConfig } from "next";

const pagesExport = process.env.GITHUB_PAGES === "1";
const staticExport = process.env.STATIC_EXPORT === "1" || pagesExport;
const pagesBasePath = "/android-course";

const nextConfig: NextConfig = {
  // Cache Components are not supported with `output: "export"`.
  // The website build keeps them; the APK and GitHub Pages use static HTML.
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  ...(staticExport
    ? {
        output: "export" as const,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
  ...(pagesExport
    ? {
        basePath: pagesBasePath,
        assetPrefix: pagesBasePath,
      }
    : {}),
  outputFileTracingIncludes: {
    "/*": ["./content/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
