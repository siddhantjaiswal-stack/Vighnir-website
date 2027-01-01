import { always, load, track, whenIdle } from "./index";
import { CHANGED, visited } from "./choice";
import type { Common, Events } from "./events";

/**
 * What happens on the home page, told to PostHog (the names: events.ts). It works the same for every design, now and
 * after a new take: it only looks at what all have in common, and scripts/story-edits.mjs and story-build.mjs stop when
 * that changes.
 *   html[data-design]          which one
 *   #veil                      the loading screen; .open, or gone, when the person is in (it opens by itself)
 *   html.club-world            the 3D world, or the page of still pictures, is there (story/veil/boot.js)
 *   .club-sound                the sound button
 *   [data-scene]               the scenes, in order; the last two are "answers" and "end"
 *   form.waitlist              sends "waitlist" with its state (story/shared/waitlist.ts)
 */
export function home(design: string): void {
  const screen = (): Common["screen"] => (!matchMedia("(pointer: coarse)").matches ? "laptop" : Math.min(innerWidth, innerHeight) < 600 ? "phone" : "tablet");
  const seconds = () => Math.round(performance.now() / 1000);

  const settle = () => always({ design, screen: screen(), ...(new URLSearchParams(location.search).has("design") ? { test: true as const } : {}), ...visited(design) });
  settle();
  addEventListener(CHANGED, settle);
  track("home_opened", {});

  /* 1. Going in: the loading screen opens by itself, and the page is silent. */
  const veil = document.getElementById("veil");
  const closed = () => Boolean(veil?.isConnected && !veil.classList.contains("open"));
  let entered = false;
  const enter = () => {
    if (entered || closed()) return;
    entered = true;
    track("home_entered", { auto: true, seconds: seconds() });
    look();
    timer = window.setInterval(look, 500);
  };
  const watch = new MutationObserver(() => {
    enter();
    if (entered) watch.disconnect();
  });
  if (veil) {
    watch.observe(veil, { attributes: true, attributeFilter: ["class"] });
    watch.observe(veil.parentNode!, { childList: true });
  }

  /* 2. The library is loaded when the world stands, so that it is not in the way while that is built; 10 seconds at most. */
  let loading = false;
  const ready = (late = false) => {
    if (loading || !(late || document.documentElement.classList.contains("club-world"))) return;
    loading = true;
    whenIdle(load);
  };
  new MutationObserver((_, me) => {
    ready();
    if (loading) me.disconnect();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  setTimeout(() => ready(true), 10_000);

  /* 3. Where the reader is. A place counts when it is still there half a second later. */
  const scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
  const field = document.querySelector<HTMLInputElement>("form.waitlist[data-sitekey] input[type=email]");
  const seen = (el: Element) => el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true } as CheckVisibilityOptions) ?? true;
  const done = new Set<HTMLElement>();
  let deepest = 0;
  let last: HTMLElement | undefined;
  let fieldLast = false;
  let timer = 0;
  const look = () => {
    if (document.hidden) return;
    /*
     * A page in flow is read at the middle of the screen. On a phone or a tablet, where a story has one screen per scene,
     * a scene's picture is up when its section has reached the top: it is read there, until the answers have the top.
     */
    const touch = matchMedia("(pointer: coarse) and (hover: none) and (prefers-reduced-motion: no-preference)").matches && !document.documentElement.matches(".flat,.nogl");
    const middle = touch && (scenes.at(-2)?.getBoundingClientRect().top ?? 0) > 4 ? 4 : innerHeight / 2;
    const here = scenes.findLast((el) => {
      /* Some designs lay their scenes over each other and show one at a time; in the others they follow each other. */
      if (/absolute|fixed/.test(getComputedStyle(el).position)) return seen(el);
      const r = el.getBoundingClientRect();
      return r.top <= middle && r.bottom > middle;
    });
    if (here && here === last && !done.has(here)) {
      done.add(here);
      const number = scenes.indexOf(here) + 1;
      const name = here.dataset.scene!;
      deepest = Math.max(deepest, number);
      if (name === "answers") track("home_answers", { number });
      else if (name !== "end") track("home_scene", { number, name });
    }
    last = here;
    if (field && !done.has(field)) {
      const r = field.getBoundingClientRect();
      const there = r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && seen(field);
      if (there && fieldLast) {
        done.add(field);
        track("home_form_seen", {});
      }
      fieldLast = there;
    }
    if (done.size === scenes.length + (field ? 1 : 0)) clearInterval(timer);
  };

  /* 4. The form. Only that something happened, never what stands in it. */
  field?.addEventListener("input", () => track("home_form_started", {}), { once: true });
  let joined = false;
  let told = false;
  document.addEventListener("waitlist", (e) => {
    const state = (e as CustomEvent<string>).detail;
    told = true;
    if (state === "joined" && !joined) {
      joined = true;
      track("home_joined", {}, "now");
    } else if (state === "wrong") track("home_form_error", { kind: "address" });
    else if (["check", "limited", "unreachable", "unsure"].includes(state)) track("home_form_error", { kind: state as Events["home_form_error"]["kind"] });
  });
  /* The design looks at the address first and may not ask the waitlist at all. Its own listener has run by now. */
  document.addEventListener("submit", () => {
    if (!told && field?.getAttribute("aria-invalid") === "true") track("home_form_error", { kind: "address" });
    told = false;
  });

  /* 5. Links and the sound button. */
  document.addEventListener(
    "click",
    (e) => {
      const at = e.composedPath().find((n): n is HTMLElement => n instanceof HTMLElement && n.matches("a[href],button"));
      if (!at) return;
      if (at.matches(".club-sound")) {
        setTimeout(() => track("home_sound", { on: at.getAttribute("aria-pressed") === "true" }));
      }
      const href = at.getAttribute("href");
      if (href === null || at.matches("[data-cookie-choice]")) return;
      const to = href.startsWith("mailto:") ? "mail" : href.startsWith("#") ? (/^#(answers|top)$/.test(href) ? href.slice(1) : "waitlist") : new URL(href, location.href).pathname;
      const place = at.getRootNode() !== document ? "question" : at.closest("footer") ? "foot" : at.closest("header") ? "bar" : "page";
      track("home_link", { to, place });
    },
    true,
  );

  /* 6. Leaving. */
  let left = false;
  const leave = () => {
    if (left) return;
    left = true;
    track("home_left", { seconds: seconds(), deepest, of: scenes.length }, "leaving");
  };
  document.addEventListener("visibilitychange", () => document.hidden && leave());
  addEventListener("pagehide", leave);

  enter();
  ready();
}
