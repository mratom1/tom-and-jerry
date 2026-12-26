import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGitHubPages ? "/tom-and-jerry" : "";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },

  ...(isGitHubPages && {
    output: "export",
    basePath,
    assetPrefix: basePath,
  }),
};

export default nextConfig;