/**
 * How long a story is, and on which device the page has resting places (rests.ts).
 *
 * A phone or a tablet (the finger is the main pointer, and nothing can hover) keeps a story of one screen or so per scene,
 * with resting places. A computer has none: it scrolls as the browser scrolls, and its story is longer instead, so that
 * the same flick of a trackpad moves less of it. Only the scenes are stretched; questions, form and foot are not.
 */

/** How many times longer the scenes are on a computer. A flick of 4000 pixels then passes about a quarter of them. */
const LONGER = 2.15;

const touch = matchMedia("(pointer: coarse) and (hover: none)");
/* With "reduce motion" the page shows still pictures, one screen each, on every device. */
const calm = matchMedia("(prefers-reduced-motion: reduce)");

export const touchOnly = () => touch.matches;
export const stretch = () => (touch.matches || calm.matches ? 1 : LONGER);
/** A keyboard or a mouse is added or taken away while the page is open. */
export const onDevice = (then: () => void) => touch.addEventListener("change", then);
