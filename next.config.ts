import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    // pdfjs-dist optionally references node canvas in non-browser bundles
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
