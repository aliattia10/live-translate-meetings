import type { NextConfig } from "next";

const pages = process.env.GITHUB_PAGES === "1";
const basePath = pages ? "/live-translate-meetings" : "";

const nextConfig: NextConfig = {
  transpilePackages: ["@live-translate/brand"],
  serverExternalPackages: ["@huggingface/transformers", "onnxruntime-node"],
  images: { unoptimized: true },
  ...(pages
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
