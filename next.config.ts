import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Stops Next treating a lockfile further up the disk as the project root
  turbopack: { root: process.cwd() },
  // Dev server only: lets a phone or another PC on the home network open it.
  // Without this Next blocks the page's scripts there and buttons do nothing.
  allowedDevOrigins: ["192.168.*.*"],
};

export default nextConfig;
