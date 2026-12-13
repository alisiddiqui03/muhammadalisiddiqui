import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /**
     * Next 16 only generates the qualities listed here; anything else warns in
     * dev and falls back in production. These are the values actually passed
     * to `<Image quality>` across the site — keep the two in sync.
     */
    qualities: [58, 62, 70, 72, 74, 75, 80, 82, 84, 86, 88, 92],
  },
  /* Short case study URLs people type or link to. */
  async redirects() {
    return [
      { source: "/work/atcare", destination: "/work/atcare-telemedicine", permanent: true },
      { source: "/work/teztar", destination: "/work/teztar-delivery", permanent: true },
      { source: "/work/alix", destination: "/work/alix-ai-agent", permanent: true },
      /* TezTar is React Native, so its note's slug does not say Flutter. */
      {
        source: "/notes/three-role-delivery-app-architecture-flutter",
        destination: "/notes/three-role-delivery-app-architecture",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
