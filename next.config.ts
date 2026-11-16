import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  async redirects() {
    return [
      // A malformed link (URL pasted into the slug field) was shared before the slug was fixed
      {
        source:
          "/blog/the-conversation-we-all-seem-to-be-having-right-nowhttps\\:/www.i4replication.org/blog/the-conversation-we-all-seem-to-be-having-right-now",
        destination: "/blog/the-conversation-we-all-seem-to-be-having-right-now",
        permanent: true,
      },
    ]
  },
}

export default nextConfig
