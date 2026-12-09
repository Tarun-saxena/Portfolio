import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/notes",
        destination: "/blog",
        permanent: false,
      },
      {
        source: "/notes/:slug",
        destination: "/blog/:slug",
        permanent: false,
      },
      {
        source: "/experiments",
        destination: "/",
        permanent: false,
      },
      {
        source: "/work",
        destination: "/projects",
        permanent: false,
      },
      {
        source: "/work/:slug",
        destination: "/projects/:slug",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
