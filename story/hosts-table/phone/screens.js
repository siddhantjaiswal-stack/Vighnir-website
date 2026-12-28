import * as THREE from 'three';
import messages from './real/messages.webp'; import hostPage from './real/host-page.webp'; import hostBar from './real/host-bar.webp'; import book from './real/book.webp'; import review0 from './real/review-0.webp'; import review1 from './real/review-1.webp'; import review2 from './real/review-2.webp'; import waiting from './real/waiting.webp'; import nandini from './real/nandini.webp';
import call900 from './real/call-900.webp'; import call905 from './real/call-905.webp'; import call920 from './real/call-920.webp'; import explore from './real/explore.webp'; import floor from './real/floor.webp'; import tenFifty from './real/ten-fifty.webp'; import zoya from './real/zoya.webp'; import miniOver from './real/mini-over.webp'; import comments from './real/comments.webp'; import locked from './real/moments-locked.webp'; import open from './real/moments-open.webp'; import idcheck from './real/idcheck.webp';
import f00 from './real/film-00.webp'; import f01 from './real/film-01.webp'; import f02 from './real/film-02.webp'; import f03 from './real/film-03.webp'; import f04 from './real/film-04.webp'; import f05 from './real/film-05.webp'; import f06 from './real/film-06.webp'; import f07 from './real/film-07.webp'; import f08 from './real/film-08.webp'; import f09 from './real/film-09.webp'; import f10 from './real/film-10.webp';
import f11 from './real/film-11.webp'; import f12 from './real/film-12.webp'; import f13 from './real/film-13.webp'; import f14 from './real/film-14.webp'; import f15 from './real/film-15.webp'; import f16 from './real/film-16.webp'; import f17 from './real/film-17.webp'; import f18 from './real/film-18.webp'; import f19 from './real/film-19.webp'; import f20 from './real/film-20.webp'; import f21 from './real/film-21.webp';

const W = 390, H = 844, ROWS = 2622, y_ = (r) => (r * H) / ROWS, FILM = [f00, f01, f02, f03, f04, f05, f06, f07, f08, f09, f10, f11, f12, f13, f14, f15, f16, f17, f18, f19, f20, f21];
const PIC = {}, FILES = { messages, hostPage, hostBar, book, review0, review1, review2, waiting, nandini, call900, call905, call920, explore, floor, tenFifty, zoya, miniOver, comments, locked, open, idcheck, ...Object.fromEntries(FILM.map((f, i) => [`film${i}`, f])) };
/** all pictures, read and unpacked before the page shows itself */
export const loadPics = () => Promise.all(Object.entries(FILES).map(async ([k, u]) => { const i = new Image(); i.src = u; await i.decode(); PIC[k] = i; }));

const full = (g, n) => g.drawImage(PIC[n], 0, 0, W, H), black = (g, a = 0, b = ROWS) => { g.fillStyle = '#000'; g.fillRect(0, y_(a), W, y_(b - a)); };
/** the rows a to b of a picture, moved down by d */
const rows = (g, n, a, b, d = 0) => { const i = PIC[n], k = i.naturalWidth / 1206; g.drawImage(i, 0, a * k, i.naturalWidth, (b - a) * k, 0, y_(a + d), W, y_(b - a)); };
/** a chat whose lines stand under its top: the empty part between is left out */
const chat = (g, n, top, foot, parts, d) => { full(g, n); black(g, top, foot); for (const [a, b] of parts) rows(g, n, a, b, d); };

const DRAW = {
  // 6:10 pm Messages; came: Zoya's line is there
  messages(g, { came = 1 }) { full(g, 'messages'); if (!came) { black(g, 1459, 2197); rows(g, 'messages', 1705, 2197, -246); } },
  // 6:15 pm her page; up: 0 the top, 1 as far as her name can still be read. Past the cover the bar stands on black, as in the app
  hostpage(g, { up = 0 }) { const i = PIC.hostPage, h = (i.naturalHeight * W) / i.naturalWidth, u = up * (h - H) * 0.72, k = Math.min(1, u / 4); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.drawImage(i, 0, -u, W, h); if (k > 0) { g.globalAlpha = k; g.fillRect(0, 0, W, y_(328)); g.drawImage(PIC.hostBar, 0, 0, W, y_(330)); g.globalAlpha = 1; } },
  // 6:21 pm the booking: way and time, the note, sent. 6:25 pm her answer
  book: (g) => full(g, 'book'), review: (g, { n = 2 }) => full(g, `review${n}`), waiting: (g) => full(g, 'waiting'),
  yes: (g) => chat(g, 'nandini', 330, 2335, [[1775, 2325]], -1395),
  // nine o'clock
  call: (g, { at = 905 }) => full(g, `call${at}`),
  // 9:30 pm other hosts. on: whose table lies under the lamp; the lines of the two others stand back
  explore(g, { on = 0 }) { full(g, 'explore'); g.globalAlpha = 0.45; for (let i = 0; i < 3; i++) if (i !== on) black(g, 1170 + i * 240, 1410 + i * 240); g.globalAlpha = 1; },
  // 10:50 pm The Floor; n: how many have written, the fourth is you, six minutes later
  floor(g, { n = 4 }) { chat(g, 'floor', 482, 2335, [[1218, 1490], [1490, 1698], [1698, 1970], [1978, 2322]].slice(0, n), -690); if (n < 4) { const i = PIC.tenFifty; g.drawImage(i, (100 * W) / 1206, y_(60), (260 * W) / 1206, y_(76)); } },
  // 6:52 am
  zoya: (g, { n = 5 }) => chat(g, 'zoya', 330, 2335, [[1360, 1588], [1588, 1862], [1862, 2325]].slice(0, n > 3 ? 3 : n > 1 ? 2 : 1), -980),
  // 7:05 am the Mini: the film (f: which of its pictures), what the app writes over it, and the comments that come up from below (c: 0 to 1)
  mini(g, { f = 0, c = 0 }) {
    const s = 1 - 0.65 * c, w = W * s; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.drawImage(PIC[`film${f}`], (W - w) / 2, 0, w, H * s); g.globalAlpha = Math.max(0, 1 - c * 1.8); g.drawImage(PIC.miniOver, 0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.42)'; g.fillRect(15.5, 805.6, 359, 1.7); g.fillStyle = '#7F6BF6'; g.fillRect(15.5, 805.6, (359 * (1 + f * 0.8)) / 24, 1.7); g.globalAlpha = 1;
    if (c > 0) { g.save(); g.beginPath(); g.rect(0, 0, W, y_(150)); g.clip(); g.globalAlpha = Math.min(1, c * 1.8); g.drawImage(PIC.miniOver, 0, 0, W, H); g.restore(); const y = H + (y_(915) - H) * c; g.save(); g.beginPath(); g.roundRect(0, y, W, H, 20); g.clip(); g.drawImage(PIC.comments, 0, y, W, y_(ROWS - 915)); g.restore(); }
  },
  // 7:40 am Moments: first under frosted glass, then clear
  moments: (g, { open = 0 }) => full(g, open ? 'open' : 'locked'),
  // her phone, while a person on our team checks who she is
  idcheck: (g) => full(g, 'idcheck'),
  // other people's phones along the dark table: the same room, each a little further on, and the light such a phone throws when one looks at it from the side
  other(g, { v = 0 }) { chat(g, 'floor', 482, 2335, [[[1218, 1970]], [[1490, 2322]], [[1218, 2322]]][v % 3], [-690, -962, -690][v % 3]); g.globalCompositeOperation = 'lighter'; g.fillStyle = ['rgba(84,66,190,.40)', 'rgba(62,72,190,.40)', 'rgba(104,64,190,.40)'][v % 3]; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; },
  // a friend's phone beside the plate: their own Moment of this morning
  mine(g, { n = 0 }) { const [x, y] = [[52, 736], [52, 1560], [618, 736]][n], k = PIC.open.naturalWidth / 1206; black(g); g.drawImage(PIC.open, x * k, y * k, 534 * k, 790 * k, 0, 120, W, (790 * W) / 534); },
  dark: (g) => black(g),
};

export class Screen {
  constructor(scale = 2, aniso = 8) { this.c = document.createElement('canvas'); this.c.width = W * scale; this.c.height = H * scale; this.g = this.c.getContext('2d'); this.scale = scale; this.key = ''; const t = (this.tex = new THREE.CanvasTexture(this.c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  /** true if the picture changed */
  show(name, state = {}) { const key = name + JSON.stringify(state); if (key === this.key) return false; this.key = key; const g = this.g; g.setTransform(this.scale, 0, 0, this.scale, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; DRAW[name](g, state); this.tex.needsUpdate = true; return true; }
}
