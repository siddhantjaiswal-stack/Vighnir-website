import { NextResponse, type NextRequest } from "next/server";
import DESIGNS from "./story/which.mjs";

/**
 * "/" is one of several designs (story/which.mjs), chosen here at every visit with the same chance for each. The address
 * stays "/": the chosen design's page, /home/<design>, is rendered at build time and only taken from the cache.
 *
 * The answer for "/" itself is never kept, by a browser or by anything in between, or one design would come again and
 * again. What is kept is /home/<design> inside Vercel, and the story's files (next.config.ts).
 *
 * "/?design=<name>" shows that design, for us; the page marks such a visit as a test (lib/measure). Search engines are
 * treated as everybody else: one address, one title, one canonical.
 *
 * Why not a page that is rendered at every visit, story/README.md, "One of four".
 */
export const config = { matcher: ["/", "/home/:path*"] };

const CHOSEN = "x-home-design";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const known = (name: string | null | undefined) => (name && DESIGNS.includes(name) ? name : null);

  /* A server that asks here again after the rewrite below must not be sent back to "/": that would go round for ever. */
  if (request.headers.has(CHOSEN)) return NextResponse.next();

  /* The inner addresses are not for visitors, and not for search engines. */
  if (url.pathname !== "/") {
    const design = known(url.pathname.split("/")[2]);
    url.pathname = "/";
    url.search = design ? `?design=${design}` : "";
    return NextResponse.redirect(url, { status: 307, headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } });
  }

  const design = known(url.searchParams.get("design")) ?? DESIGNS[crypto.getRandomValues(new Uint32Array(1))[0] % DESIGNS.length];
  url.pathname = `/home/${design}`;
  url.search = "";
  const headers = new Headers(request.headers);
  headers.set(CHOSEN, design);
  return NextResponse.rewrite(url, { request: { headers }, headers: { "Cache-Control": "private, no-store" } });
}
