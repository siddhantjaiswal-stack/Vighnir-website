/**
 * How the picture and the words follow the scroll on a phone or a tablet (length.ts). On a computer each design follows
 * as it always did: every function here then gives back what the design brought.
 *
 * The scroll is the browser's own, and it glides out by itself. What we add is that the story goes with it: a little
 * behind and without a hard step (follow, leaps), and never quite still while the page moves (sways, rise). Without that
 * a scene stood like a photograph for half a screen of scrolling and then changed within a third of one, which felt like
 * turning pages. Everything depends on the place in the story alone, so a page at rest is at rest. Nothing of this for
 * somebody who has asked for less motion.
 *
 * One value is eased, the story's own time, and picture, words and sound all read it. Easing the camera alone would be
 * less to change, but then the words are ahead of their picture in every swipe; easing the pixels of the scroll would
 * keep the corners where a story goes from reading slowly to travelling fast.
 */
import { touchOnly } from "./length";

const calm = matchMedia("(prefers-reduced-motion: reduce)");
export const goesAlong = (): boolean => touchOnly() && !calm.matches;

/** After this time the story has made up two thirds of what it is behind, in ms. More feels late, less feels hard. */
const BEHIND = 150;

/** The part of the way the story makes up in a frame of `ms`. own: the design's own, for a computer. */
export const follow = (own: number, ms: number): number => (goesAlong() ? 1 - Math.exp(-ms / BEHIND) : own);

/**
 * Has the page been taken somewhere else (a link, a turned phone)? Then the story cuts and does not race there. A
 * design asks how far the story is behind, but a hard swipe gets as far ahead as a link does. So on a phone it is a
 * leap only if the page has moved by more than a screen within one frame. Ask once per frame. own: the design's answer.
 */
export function leaps(): (own: boolean) => boolean {
  let was = scrollY;
  return (own) => {
    const far = Math.abs(scrollY - was) > innerHeight;
    was = scrollY;
    return goesAlong() ? far : own;
  };
}

/**
 * The camera's swing round what it looks at: to one side through one scene, back through the next, from -1 to 1. It is
 * fastest in the middle of a scene, where the camera used to stand, and turns round where the scenes change.
 * turns: the moments in the story's own time at which one scene goes over into the next. end: from there on it is 0.
 */
export function sways(turns: number[], end: number): (t: number) => number {
  const points = [[0, 0.5], ...turns.map((t, i) => [t, i + 1]), [end, turns.length + 0.5]];
  return (t) => {
    if (!goesAlong() || t <= 0 || t >= end) return 0;
    let i = 1;
    while (t > points[i][0]) i++;
    const [a, A] = points[i - 1], [b, B] = points[i];
    return -Math.cos(Math.PI * (A + ((B - A) * (t - a)) / (b - a)));
  };
}

/** How far the camera goes round at 1, in radians: three degrees. */
export const ROUND = 0.055;

/** A camera at p that looks at l, swung by `sway` round the upright line through l. */
export function swing<P extends { x: number; z: number }>(p: P, l: { x: number; z: number }, sway: number): P {
  const s = Math.sin(ROUND * sway), c = Math.cos(ROUND * sway), x = p.x - l.x, z = p.z - l.z;
  p.x = l.x + x * c + z * s;
  p.z = l.z + z * c - x * s;
  return p;
}

/**
 * Shows words by v, from 0 to 1, as the design reckons it from the place in the story. On a phone or a tablet the page can
 * come to rest anywhere, so words are all there or not there, and the change is a short fade in its own time: what goes,
 * goes first, then the new comes. Without this one could stop with two texts over each other, or a line half there.
 */
export function showWords(e: HTMLElement, v: number): void {
  if (goesAlong()) {
    v = v > 0.5 ? 1 : 0;
    e.style.transition = v ? "opacity .16s linear .1s" : "opacity .1s linear";
  }
  e.style.opacity = String(v);
}

/**
 * How much lower (+) or higher (-) than their place words stand that are there from a to b, in pixels: they come up into
 * it, go on rising very slowly while one reads, and leave upwards. Words that are there from the start begin in their place.
 */
export function rise(t: number, from: number, to: number): number {
  if (!goesAlong()) return 0;
  const a = Math.max(from, -to);
  const u = Math.min(1, Math.max(0, (t - a) / (to - a)));
  const edge = (x: number) => Math.max(0, 1 - x / 0.22) ** 2;
  return Math.round((6 - 12 * u + 12 * edge(u) * (from < 0 ? 0 : 1) - 10 * edge(1 - u)) * 10) / 10;
}
