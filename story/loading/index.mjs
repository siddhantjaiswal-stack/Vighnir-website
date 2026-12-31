/**
 * The loading screens. One is drawn at every visit, all with the same chance, and nothing is kept: no cookie, no storage.
 * "?loading=<name>" shows one to us.
 */
export const NAMES = ['dark-u', 'shutter', 'lamp', 'room'];

export function pick() {
  const asked = new URLSearchParams(location.search).get('loading');
  return NAMES.includes(asked) ? asked : NAMES[Math.floor(Math.random() * NAMES.length)];
}

/* A stand-in for all four, until each has its own file. */
export const load = () => import('./stand-in.mjs');
