import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Room above the 1 MB default for long form answers. Resumes don't come
    // through here: the browser uploads them straight to Supabase storage
    // (lib/resume-upload.ts), so they can be bigger than Vercel's 4.5 MB
    // limit on requests.
    serverActions: {
      bodySizeLimit: "3mb",
    },
  },
  cacheComponents: true,
  // Keep old links working: the account page became the hacker dashboard, and
  // our code of conduct is now MLH's.
  async redirects() {
    return [
      { source: "/account", destination: "/dashboard", permanent: true },
      {
        source: "/code-of-conduct",
        destination: "https://github.com/MLH/mlh-policies/blob/main/code-of-conduct.md",
        permanent: false,
      },
    ]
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
