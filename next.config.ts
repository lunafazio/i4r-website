import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i4replication.org",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
}

export default nextConfig
