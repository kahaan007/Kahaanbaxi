import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    // Netlify sets CONTEXT during its builds (production, deploy-preview, branch-deploy).
    // Analytics tags non-production traffic with it (src/lib/analytics/config.ts).
    NEXT_PUBLIC_DEPLOY_CONTEXT: process.env.CONTEXT ?? (process.env.NODE_ENV === "production" ? "local-build" : "development"),
  },
};

export default nextConfig;
