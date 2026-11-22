import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;
const supabaseProtocol: "http" | "https" | null =
  supabaseUrl?.protocol === "http:"
    ? "http"
    : supabaseUrl?.protocol === "https:"
      ? "https"
      : null;

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "placehold.co" },
      ...(supabaseUrl && supabaseProtocol
        ? [
            {
              protocol: supabaseProtocol,
              hostname: supabaseUrl.hostname,
              pathname: "/storage/v1/object/public/products/**",
            },
          ]
        : []),
    ],
  },
  experimental: {
    agentFeedback: true,
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
