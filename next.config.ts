import type { NextConfig } from "next";

// Keep the proxy target explicit so an old BACKEND_URL deployment setting
// cannot silently route requests to a different backend.
const API = "https://be-admin-nasabah-resik-4922d.containers.snapdeploy.app";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/backend/:path*", destination: `${API}/api/:path*` },
      { source: "/uploads/:path*", destination: `${API}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
