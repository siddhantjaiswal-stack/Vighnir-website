import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The story on the home page, as scripts/story-build.mjs has left it in .story/page.json. Read once, while the page is
 * built: the home page is static.
 */
type Page = { html: string; title: string; description: string };
type Built = {
  id: string;
  themeColor: string;
  withWaitlist: Page;
  without: Page;
  css: string;
  script: string;
  fonts: string[];
  light: string[];
};

function read(): Built {
  try {
    return JSON.parse(readFileSync(join(process.cwd(), ".story/page.json"), "utf8")) as Built;
  } catch {
    throw new Error("The story is not built. Use npm run build or npm run dev, or run: node scripts/story-build.mjs");
  }
}

const attribute = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/* The waitlist is shown only when its Turnstile site key is set (as the words about it on /privacy are). */
const siteKey = (process.env.NEXT_PUBLIC_WAITLIST_TURNSTILE_SITE_KEY ?? "").trim();
const endpoint = process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT || "https://api.vighnir.com/v1/waitlist";

const { withWaitlist, without, ...shared } = read();
const page = siteKey ? withWaitlist : without;

export const STORY = {
  ...shared,
  ...page,
  html: page.html.replace(
    "data-waitlist",
    siteKey ? `data-sitekey="${attribute(siteKey)}" data-endpoint="${attribute(endpoint)}"` : "",
  ),
};
