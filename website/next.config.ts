import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // The registration form can carry a résumé PDF (up to 2 MB, checked in
    // app/actions/registration.ts), so forms may be bigger than the 1 MB
    // default. Kept under Vercel's 4.5 MB limit on requests.
    serverActions: {
      bodySizeLimit: "3mb",
    },
  },
  cacheComponents: true,
  // The account page became the hacker dashboard; keep old links working.
  async redirects() {
    return [{ source: "/account", destination: "/dashboard", permanent: true }]
  },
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
