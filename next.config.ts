import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Transpile the local nightfall-ai-arena package
  transpilePackages: ["nightfall-ai-arena"],

  // Empty turbopack config to silence warnings
  turbopack: {},
};

export default nextConfig;
