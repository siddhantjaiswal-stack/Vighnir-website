/**
 * Keeps the reader's place. When the screen changes its shape (a phone is turned, a window is made narrower) the story is
 * laid out anew and every scene moves to another position, but the browser keeps the old number of pixels, which is then
 * another moment of the story. So the place is kept in the story's own terms, and the page is taken back to it once the
 * story stands again. That is the only time the page is ever moved: the scroll itself is the browser's own on every
 * device, with its own glide. Nothing snaps, and no wheel or touch event is held back.
 */
import { touchOnly } from "./length";

/** How long the page has to hold still after a change of its size before the scenes are measured again, in ms. */
const CALM = 250;

/**
 * Safari finishes turning a phone some hundred ms after the page has its new size, and then puts its own position back.
 * So the reader's place is set a second time this much later; for a moment after that, a scroll is still the browser's
 * doing; in ms.
 */
const TURN = 600;
const AFTER = 300;

/** So near to where we took the page, in pixels, the reader has not moved, and the place we know stays exact. */
const NEAR = 24;

/**
 * measure: positions of the scroll in pixels, rising, between which the story runs evenly in every shape of the screen;
 * the last one is where the questions begin. From there on the place is counted in pixels. It is asked again whenever
 * the page changes its height.
 */
export function keepPlace(measure: () => number[]): void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  /* The page of still pictures is an ordinary page. */
  const still = () => root.matches(".flat,.nogl");
  /* The page as it was when it was last measured: the positions, its size. */
  let marks = [0, 0];
  let width = 0, height = 0, full = 0;
  /* The reader: [the mark passed, the part of the way to the next one], or [the last mark, pixels past it]. */
  let place = [0, 0];
  /* Where we ourselves last took the page. */
  let taken = -Infinity;
  /* Set while a turned phone settles: a scroll is the browser's doing then. */
  let turning = 0;
  const read = () => {
    const y = Math.max(0, scrollY);
    const i = marks.findLastIndex((m) => m <= y);
    return [i, i === marks.length - 1 ? y - marks[i] : (y - marks[i]) / (marks[i + 1] - marks[i])];
  };
  const back = () => {
    const [i, part] = place;
    scrollTo({ top: marks[i] + part * (i === marks.length - 1 ? 1 : marks[i + 1] - marks[i]), behavior: "instant" });
    taken = scrollY;
  };
  const settled = () => {
    clearTimeout(turning);
    turning = 0;
  };
  const look = () => {
    if (still()) return;
    const next = [0, ...measure()];
    const moved = width > 0 && (innerWidth !== width || next.some((y, i) => Math.abs(y - marks[i]) > 1));
    marks = next;
    if (moved) {
      back();
      if (touchOnly()) {
        clearTimeout(turning);
        turning = window.setTimeout(() => {
          back();
          turning = window.setTimeout(settled, AFTER);
        }, TURN);
      }
    } else if (!turning) place = read();
    width = innerWidth;
    height = innerHeight;
    full = root.scrollHeight;
  };
  look();
  /* The story lays itself out after the same events we hear, so wait until it is done. */
  let soon = 0;
  const later = () => {
    clearTimeout(soon);
    soon = window.setTimeout(look, CALM);
  };
  new ResizeObserver(later).observe(document.body);
  addEventListener("resize", later);
  /* Whoever touches the page has it: we do not move it any more. */
  for (const touched of ["touchstart", "pointerdown", "keydown", "wheel"]) addEventListener(touched, () => turning && settled(), { passive: true });
  addEventListener("scroll", () => {
    /* On a page whose size has just changed, a scroll is the browser's doing, not the reader's. */
    if (innerWidth !== width || innerHeight !== height || root.scrollHeight !== full) return;
    if (turning || Math.abs(scrollY - taken) <= NEAR) return;
    taken = -Infinity;
    place = read();
  }, { passive: true });
}
