import { readFileSync } from "node:fs";
import { join } from "node:path";
import DESIGNS from "@/story/which.mjs";

/**
 * The designs of the home page, as scripts/story-build.mjs has left them in .story/<design>.json. Read while the pages
 * are built: each design's page is static, and middleware.ts chooses one of them at every visit.
 */
export { DESIGNS };

type Built = {
  themeColor: string;
  withWaitlist: string;
  without: string;
  /** The cookie question (lib/measure/ask.ts): stands right after the loading screen, where the words say <!--ASK-->. */
  ask: string;
  css: string;
  script: string;
  fonts: string[];
  /** The pictures of the first view (story/veil), for a wide and for an upright window. */
  still: { href: string; media: string }[];
  light: string[];
};

const attribute = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/* The waitlist is shown only when its Turnstile site key is set (as the words about it on /privacy are). */
const siteKey = (process.env.NEXT_PUBLIC_WAITLIST_TURNSTILE_SITE_KEY ?? "").trim();
const endpoint = process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT || "https://api.vighnir.com/v1/waitlist";
/* Without PostHog's key nothing is measured, so there is nothing to ask. */
const measured = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);

export function story(design: string) {
  let built: Built;
  try {
    built = JSON.parse(readFileSync(join(process.cwd(), ".story", `${design}.json`), "utf8")) as Built;
  } catch {
    throw new Error("The home page is not built. Use npm run build or npm run dev, or run: node scripts/story-build.mjs");
  }
  const { withWaitlist, without, ask, ...rest } = built;
  const html = (siteKey ? withWaitlist : without)
    .replace("<!--ASK-->", () => (measured ? `<script>${ask}</script>` : ""))
    .replace("data-waitlist", () => (siteKey ? `data-sitekey="${attribute(siteKey)}" data-endpoint="${attribute(endpoint)}"` : ""));
  return { ...rest, html };
}
