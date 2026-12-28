// The held pictures (stills/): taken from the world itself by `node story/day-street/plates.mjs`.
import { PLATES } from './plates.list.js';
export function plates(tall) {
  const img = [...document.querySelectorAll('.plates img')]; let now = '', top = 0; const src = (p) => { const e = PLATES.find((x) => x.p === p) ?? PLATES[0]; return e && (tall() ? e.t : e.w); };
  return { show(p) { const s = src(p); if (!s || s === now) return; now = s; top = 1 - top; img[top].src = s; const cur = img[top], old = img[1 - top]; const on = () => { cur.classList.add('on'); old.classList.remove('on'); cur.style.zIndex = 1; old.style.zIndex = 0; }; cur.decode ? cur.decode().then(on, on) : on(); } };
}
