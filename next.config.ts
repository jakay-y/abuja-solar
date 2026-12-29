import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site has no server work, so it builds to plain files in out/ (cache headers live in netlify.toml)
  output: "export",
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
