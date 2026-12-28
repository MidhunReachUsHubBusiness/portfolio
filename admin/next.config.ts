import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ["@portfolio/cms"],
  experimental: {
    cpus: 2,
  },
};

export default nextConfig;
