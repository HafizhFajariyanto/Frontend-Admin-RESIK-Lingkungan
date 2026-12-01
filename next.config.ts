import type { NextConfig } from "next";

const API = process.env.BACKEND_URL ?? "https://be-admin-nasabah-resik-4922d.containers.snapdeploy.app";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/backend/:path*", destination: `${API}/api/:path*` },
      { source: "/uploads/:path*", destination: `${API}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
