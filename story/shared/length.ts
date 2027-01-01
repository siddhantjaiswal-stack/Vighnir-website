/**
 * How long a story is, on which device.
 *
 * A phone or a tablet (the finger is the main pointer, and nothing can hover) keeps a story of one screen or so per scene.
 * A computer's story is longer, so that the same flick of a trackpad moves less of it. On a phone the scenes are a little
 * closer together than on a tablet. Only the scenes are stretched or shortened; questions, form and foot are not.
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
export const stretch = () => (calm.matches ? 1 : phone.matches ? SHORTER : touch.matches ? 1 : LONGER);
/** A keyboard or a mouse is added or taken away while the page is open. */
export const onDevice = (then: () => void) => {
  touch.addEventListener("change", then);
  phone.addEventListener("change", then);
};

/**
 * The height of the window for everything that decides how long the story is. On a phone the browser's bar folds away while
 * one scrolls and the window grows: the story must not grow with it, or the reader is at another place. So the height is
 * kept until the screen is turned.
 */
let wide = 0, high = 0;
export function windowHeight(): number {
  if (!touch.matches || innerWidth !== wide || Math.abs(innerHeight - high) > 0.3 * high) {
    wide = innerWidth;
    high = innerHeight;
  }
  return high;
}
