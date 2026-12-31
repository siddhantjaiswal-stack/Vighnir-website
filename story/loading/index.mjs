// The loading animations take turns: one is chosen at random at every visit, all with the same chance, and nothing
// is remembered. ?loading=dark-u|shutter|lamp|room shows a particular one.
const FILES = {
  'dark-u': () => import('./dark-u.mjs'),
  shutter: () => import('./shutter.mjs'),
  lamp: () => import('./lamp.mjs'),
  room: () => import('./room.mjs'),
};
export const NAMES = Object.keys(FILES);

export const pick = (search = location.search) => {
  const asked = new URLSearchParams(search).get('loading');
  if (NAMES.includes(asked)) return asked;
  /* Four divides the range of one byte, so every one of them has the same chance. */
  return NAMES[crypto.getRandomValues(new Uint8Array(1))[0] % NAMES.length];
};

/* Fetches only the file of the one chosen. */
export const load = (name) => FILES[NAMES.includes(name) ? name : NAMES[0]]();
