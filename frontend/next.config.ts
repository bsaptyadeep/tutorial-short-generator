import type { NextConfig } from "next";

const djangoApiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  transpilePackages: ["remotion", "@remotion/player"],
  serverExternalPackages: ["@remotion/renderer"],
  async rewrites() {
    const api = djangoApiUrl.replace(/\/$/, "");
    return [
      {
        source: "/api/storyboard",
        destination: `${api}/api/storyboard/`,
      },
      {
        source: "/api/storyboard/",
        destination: `${api}/api/storyboard/`,
      },
      {
        source: "/api/:path*",
        destination: `${api}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
