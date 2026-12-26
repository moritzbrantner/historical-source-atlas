import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: "/historical-source-atlas",
  images: { unoptimized: true },
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
