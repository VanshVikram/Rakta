import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
  },
  experimental: {},
};

// Only wrap with Sentry if the DSN is configured — avoids startup errors during dev
const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
const sentryOrg = process.env.SENTRY_ORG;

let exportedConfig = nextConfig;

if (sentryDsn && sentryOrg) {
  exportedConfig = withSentryConfig(nextConfig, {
    org: sentryOrg,
    project: process.env.SENTRY_PROJECT ?? "rakta-frontend",
    silent: true,
    sourcemaps: { disable: true },
  });
}

export default exportedConfig;
