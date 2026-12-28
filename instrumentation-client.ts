/**
 * Measuring on vighnir.com, on every page: PostHog, page views and on the home page a few named events. What it sends and
 * what it keeps is written down in lib/measure (events.ts, choice.ts, index.ts) and, for visitors, in the privacy page §16.
 *
 * Next.js 15.3+ runs this file in the browser before the app hydrates. Without NEXT_PUBLIC_POSTHOG_KEY (a preview or a
 * local build) it does nothing: nothing is sent, nothing is asked, and "Cookie choice" is a link to the privacy page.
 */
import { read } from "./lib/measure/choice";
import { load, measured, whenIdle } from "./lib/measure";

if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
  if (measured()) {
    const start = async () => {
      const { design } = document.documentElement.dataset;
      if (design) (await import("./lib/measure/home")).home(design);
      else whenIdle(load);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
  } else {
    read(); // the browser does not want it: an old yes goes
  }

  /* "Cookie choice" in the foot of every page. */
  document.addEventListener("click", (e) => {
    const link = (e.target as Element | null)?.closest?.<HTMLElement>("[data-cookie-choice]");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    import("./lib/measure/card").then(({ openCard }) => openCard(link));
  });
}
