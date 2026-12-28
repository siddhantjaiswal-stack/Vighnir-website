import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

/**
 * Friendly aliases for pages people (and store reviewers) guess. Each is a
 * permanent redirect to the one canonical path. The canonical paths the app and
 * the store listings use (/privacy, /terms, /account-deletion, /support,
 * /community-rules, /how-ranking-works, /host-terms, /get) are never redirected.
 * Nothing under /.well-known is touched: app links live on link.vighnir.com.
 */

/**
 * The story's files with a fingerprint in the name, as scripts/story-build.mjs has just left them (headers() is run
 * once, by "next build", after it).
 */
function storyFiles(): string[] {
  try {
    return readdirSync(join(process.cwd(), "public/story/a")).filter((name) => /-[A-Z0-9]{8}\.\w+$/.test(name));
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  /* app/global-not-found.tsx */
  experimental: { globalNotFound: true },
  /*
   * A story file is kept for good: a changed file has a new name. The files are named one by one, because a rule for
   * the whole folder would also tell a browser to keep the answer for a file that is missing.
   */
  async headers() {
    return storyFiles().map((name) => ({
      source: `/story/a/${name}`,
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }));
  },
  async redirects() {
    return [
      { source: "/the-club", destination: "/", permanent: true },
      { source: "/delete-account", destination: "/account-deletion", permanent: true },
      { source: "/community-guidelines", destination: "/community-rules", permanent: true },
      { source: "/guidelines", destination: "/community-rules", permanent: true },
      { source: "/refund", destination: "/refund-policy", permanent: true },
      { source: "/refunds", destination: "/refund-policy", permanent: true },
      { source: "/cancellation-policy", destination: "/refund-policy", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/terms-of-service", destination: "/terms", permanent: true },
      { source: "/grievance-officer", destination: "/grievance", permanent: true },
      { source: "/help", destination: "/support", permanent: true },
      { source: "/host", destination: "/hosts", permanent: true },
      // Temporary (307): the content Worker's "Report" link on public share
      // pages points at /complaint (ground-site §3a). The form is on the
      // grievance page and is built only when its site key is set.
      {
        source: "/complaint",
        destination: process.env.NEXT_PUBLIC_COMPLAINT_TURNSTILE_SITE_KEY?.trim()
          ? "/grievance#complaint"
          : "/grievance",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
