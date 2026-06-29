import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "backend.reachdigital.dev",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
