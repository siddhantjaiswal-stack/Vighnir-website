/**
 * How long a story is, and on which device the page has resting places (rests.ts).
 *
 * A phone or a tablet (the finger is the main pointer, and nothing can hover) keeps a story of one screen or so per scene,
 * with resting places. A computer has none: it scrolls as the browser scrolls, and its story is longer instead, so that
 * the same flick of a trackpad moves less of it. On a phone the way is shorter than on a tablet: the scenes are closer
 * together, and where two resting places showed the same words there is one (rests.ts). Only the scenes are stretched or
 * shortened; questions, form and foot are not.
 */

/** How many times longer the scenes are on a computer. A flick of 4000 pixels then passes about a quarter of them. */
const LONGER = 2.15;
/** The same for a phone: this part of a tablet's length. */
const SHORTER = 0.9;
/** A phone, held either way. story/veil/veil.mjs asks with the same words. */
export const PHONE = '(pointer: coarse) and (hover: none) and (max-width: 599px), (pointer: coarse) and (hover: none) and (max-height: 599px)';

const phone = matchMedia(PHONE);
const touch = matchMedia("(pointer: coarse) and (hover: none)");
/* With "reduce motion" the page shows still pictures, one screen each, on every device. */
const calm = matchMedia("(prefers-reduced-motion: reduce)");

export const touchOnly = () => touch.matches;
export const onPhone = () => phone.matches;
export const stretch = () => (calm.matches ? 1 : phone.matches ? SHORTER : touch.matches ? 1 : LONGER);
/** A keyboard or a mouse is added or taken away while the page is open. */
export const onDevice = (then: () => void) => {
  touch.addEventListener("change", then);
  phone.addEventListener("change", then);
};
