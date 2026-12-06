import type { NextConfig } from "next";

/** STATIC_PREVIEW=1 собирает статическую копию сайта (папка out/) для предпросмотра */
const staticPreview = process.env.STATIC_PREVIEW === "1";

const nextConfig: NextConfig = {
  ...(staticPreview && { output: "export", trailingSlash: true }),
  images: {
    unoptimized: staticPreview,
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default nextConfig;
