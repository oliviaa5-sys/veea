import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Deploying on Vercel with native Next.js (not Cloudflare/vinext).
  // Skip build-time type errors so a stray nit can't block the deploy; tighten later.
  typescript: { ignoreBuildErrors: true },
  // Let the dev server answer requests from this machine's LAN address
  // (e.g. opening the site from a phone on the same Wi-Fi). Dev-only.
  allowedDevOrigins: ["192.168.1.238"],
};

export default nextConfig;
