import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js blocks dev-server requests from origins other than localhost by
  // default — needed here so testing through an ngrok tunnel (required for
  // Mercado Pago's webhook to reach us) doesn't break client interactivity.
  allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok-free.dev"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      // Kept for any product photo uploaded before the move to Vercel Blob
      // (see README) — not used for new uploads.
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        pathname: "/v0/b/**",
      },
    ],
  },
};

export default nextConfig;
