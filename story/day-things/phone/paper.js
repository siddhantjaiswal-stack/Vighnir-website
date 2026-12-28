// Things with ink on them: the dial, the notebook, the note on the cooler, a newspaper. Handwriting is drawn stroke by stroke with Mansi’s own letters.
import * as T from 'three';
import { rng, lerp } from '../gfx/util.js';

export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export function texOf(c, { srgb = true, repeat = false } = {}) { const t = new T.CanvasTexture(c); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }

const L = {
  a: '.8,.8 .5,1 .14,.72 .12,.25 .4,0 .72,.28 .82,.92 .8,.3 1,.03;1.04', c: '.78,.8 .45,1 .12,.6 .2,.1 .55,0 .82,.2;.86', d: '.76,.78 .48,1 .13,.7 .13,.22 .42,0 .74,.3 .82,1.9 .8,.35 .98,.02;1.02', e: '.12,.5 .5,.56 .76,.78 .5,1 .15,.72 .16,.2 .5,0 .86,.2;.9',
  f: '.62,1.72 .42,1.9 .3,1.5 .3,0|.04,.98 .6,1.02;.6', g: '.78,.8 .48,1 .13,.7 .16,.25 .45,.05 .76,.4 .82,.95 .78,-.4 .45,-.8 .12,-.55;.96', h: '.14,1.9 .12,0 .14,.55 .45,1 .74,.75 .74,.2 .9,.02;.96', i: '.14,.96 .14,.2 .3,.02|.15,1.42 .17,1.36;.4',
  k: '.14,1.9 .12,0|.7,.95 .14,.42 .36,.5 .78,.02;.84', l: '.16,1.9 .14,.25 .32,.02;.42', m: '.1,.95 .1,0 .12,.6 .38,1 .56,.75 .55,.02 .6,.62 .86,1 1.04,.72 1.04,.15 1.2,.02;1.26', n: '.12,.95 .12,0 .14,.6 .45,1 .72,.74 .72,.18 .9,.02;.94',
  o: '.5,1 .14,.72 .16,.2 .5,0 .84,.3 .8,.8 .48,1;.96', r: '.12,.95 .12,0 .14,.55 .38,.96 .62,.92;.66', s: '.68,.84 .4,1 .16,.78 .42,.52 .68,.28 .4,0 .1,.16;.78', t: '.3,1.5 .28,.25 .46,0 .64,.1|.04,1 .6,1.04;.64', u: '.12,.96 .12,.3 .36,0 .66,.3 .72,.96 .72,.2 .88,.02;.92',
  w: '.08,.96 .26,.02 .48,.7 .68,.02 .94,.96;1', y: '.1,.96 .16,.4 .42,.25 .68,.5|.74,.98 .66,.1 .42,-.7 .14,-.6;.86', I: '.3,1.85 .28,0|.08,1.85 .54,1.86|.04,0 .54,.02;.66', M: '.1,0 .16,1.85 .58,.6 1,1.85 1.1,0;1.26', W: '.06,1.85 .32,0 .6,1.3 .88,0 1.16,1.85;1.24',
  O: '.6,1.85 .14,1.3 .16,.4 .6,0 1.04,.5 1,1.4 .56,1.86;1.18', R: '.14,0 .16,1.84 .74,1.7 .72,1.1 .18,.95 .8,0;.95', K: '.14,1.85 .14,0|.84,1.85 .18,.85 .36,1 .88,0;1', S: '.84,1.6 .5,1.86 .14,1.5 .46,.98 .84,.5 .46,0 .08,.28;.98', D: '.16,1.84 .14,0 .6,.06 1,.6 .9,1.5 .16,1.84;1.12',
  2: '.1,1.4 .4,1.85 .74,1.4 .1,0 .84,.04;.94', 1: '.1,1.5 .36,1.85 .36,0;.56', 4: '.62,1.85 .08,.6 .86,.62|.64,1.1 .62,0;.96', '.': '.08,.07 .13,.02;.34', '-': '.08,.55 .5,.56;.62', ' ': ';.6',
};
/** Text to pen strokes: [[ [x,y], … ], …] in pixels, y down. */
export function hand(text, x, y, size, seed = 1, slant = .1, loose = 1) {
  const R = rng(seed), out = []; let cx = x;
  for (const ch of text) {
    const [body, w] = (L[ch] ?? L['.']).split(';'); const dy = (R() - .5) * .1 * loose + (loose > 1 ? .10 * Math.sin(cx * .011 + seed * 2.3) + .05 * Math.sin(cx * .031 + seed) : 0), s = size * (1 + (R() - .5) * .07 * loose), sl = slant + (R() - .5) * .05 * loose + (loose > 1 ? .07 * Math.sin(cx * .008 + seed) : 0);
    if (body) for (const st of body.split('|')) { const p = st.split(' ').map((q) => { const [a, b] = q.split(',').map(Number); return new T.Vector3(cx + (a + b * sl + (R() - .5) * .035 * loose) * s, y - (b + dy + (R() - .5) * .035 * loose) * s, 0); }); const c = new T.CatmullRomCurve3(p, false, 'centripetal'); out.push(c.getPoints(p.length * 6).map((v) => [v.x, v.y])); }
    cx += (+w + .1) * s;
  }
  out.end = cx; return out;
}
export function ink(ctx, strokes, { width = 3, color = '#1f2f8f', R = rng(9), time, press } = {}) {
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = color; let total = 0; strokes.forEach((s) => (total += s.length)); let n = 0;
  for (const s of strokes) { let w = width; for (let i = 1; i < s.length; i++) { n++; const run = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]) || 1, down = (s[i][1] - s[i - 1][1]) / run, near = Math.min(i, s.length - i) / 5; w = lerp(w, width * (press ? (.62 + .34 * Math.max(0, down) - .12 * Math.max(0, -down) + .30 * R()) * Math.min(1, .62 + .38 * near) : .72 + .5 * R()), .25); ctx.lineWidth = w; if (time) { const t = lerp(time[0], time[1], n / total); ctx.strokeStyle = `rgb(255,${Math.round(t * 255)},0)`; } ctx.beginPath(); ctx.moveTo(...s[i - 1]); ctx.lineTo(...s[i]); ctx.stroke(); } n++; }
}
const speckle = (ctx, w, h, n, col, R, a = .1, r = 1.4) => { ctx.fillStyle = col; for (let i = 0; i < n; i++) { ctx.globalAlpha = a * R(); ctx.beginPath(); ctx.arc(R() * w, R() * h, r * (.3 + R()), 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };
function blot(ctx, x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }

export function drawDial() {
  const [c, x] = canvas(2048, 874), R = rng(5), W = 2048, H = 874;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d9c08a'); g.addColorStop(.5, '#e6d3a2'); g.addColorStop(1, '#cdb079'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 22; i++) blot(x, R() * W, R() * H, 120 + R() * 300, 'rgba(120,76,26,A)', .05 + .1 * R()); blot(x, 0, H, 520, 'rgba(90,50,14,A)', .3); blot(x, W, 0, 420, 'rgba(90,50,14,A)', .22); speckle(x, W, H, 900, '#5a3310', R, .35, 2);
  const inkC = '#2a1a10', L0 = 150, L1 = W - 150, at = (t) => L0 + (L1 - L0) * t;
  x.strokeStyle = inkC; x.fillStyle = inkC; x.lineWidth = 4; x.strokeRect(46, 46, W - 92, H - 92); x.lineWidth = 1.5; x.strokeRect(60, 60, W - 120, H - 120);
  x.textBaseline = 'alphabetic'; x.textAlign = 'center';
  // medium wave: numbers along the top, short wave along the foot
  const rule = (y, up, n, big) => { x.lineWidth = 3; x.beginPath(); x.moveTo(L0, y); x.lineTo(L1, y); x.stroke(); for (let i = 0; i <= n; i++) { const X = at(i / n), l = i % big ? 14 : 30; x.lineWidth = i % big ? 1.6 : 3; x.beginPath(); x.moveTo(X, y); x.lineTo(X, y + (up ? -l : l)); x.stroke(); } };
  rule(206, true, 100, 10); rule(690, false, 80, 10);
  x.font = '600 44px "Fraunces Variable"'; ['550', '600', '650', '700', '800', '900', '1000', '1200', '1400', '1600'].forEach((s, i) => x.fillText(s, at((i + .5) / 10), 152));
  ['60', '49', '41', '31', '25', '19', '16', '13'].forEach((s, i) => x.fillText(s, at((i + .5) / 8), 778));
  // the cities, on three lines, each with its mark
  const city = [['Nagpur', .11, 0, 1], ['Delhi', .405, 0, 1], ['Hyderabad', .53, 1.94], ['Colombo', .70, 0, 1], ['Calcutta', .85, 1], ['Bombay', .12, 1.94, 1], ['Madras', .315, 1.02]];
  city.forEach(([n, t, l, big]) => { if (t < 0) return; const y = 330 + l * 128; x.font = `${big ? 600 : 500} ${big ? 86 : 60}px "Fraunces Variable"`; x.fillText(n, at(t) + 20, y); x.beginPath(); x.arc(at(t) - x.measureText(n).width / 2 - 8, y - (big ? 26 : 18), big ? 9 : 6, 0, 7); x.fill(); });
  x.globalAlpha = .35; x.lineWidth = 1.5; for (const y of [382, 510]) { x.beginPath(); x.moveTo(L0, y); x.lineTo(L1, y); x.stroke(); } x.globalAlpha = 1;
  // wear on the print
  x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(222,200,150,${.25 * R()})`; x.fillRect(R() * W, R() * H, 2 + R() * 26, 1 + R() * 2); }
  return texOf(c);
}

// The last page of the notebook. The ink map keeps, for every point, when it was written; the shader shows what is already there.
export const PAGE = { w: 1.75, h: 2.35, px: 1408, py: 1890 };
export function drawPage() {
  const { px: W, py: H } = PAGE, [c, x] = canvas(W, H), R = rng(21);
  x.fillStyle = '#e9e4d3'; x.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) blot(x, R() * W, R() * H, 200 + 300 * R(), 'rgba(150,120,70,A)', .05 + .05 * R()); blot(x, W, H, 420, 'rgba(120,90,50,A)', .2);
  x.strokeStyle = 'rgba(70,98,160,.8)'; x.lineWidth = 2; for (let y = 250; y < H - 40; y += 100) { x.beginPath(); x.moveTo(0, y + R() * 1.5); x.lineTo(W, y + R() * 1.5); x.stroke(); }
  x.strokeStyle = 'rgba(178,52,62,.6)'; x.beginPath(); x.moveTo(186, 0); x.lineTo(186, H); x.stroke(); x.beginPath(); x.moveTo(194, 0); x.lineTo(194, H); x.stroke();
  // old doodles in pencil: a small circuit, a tally
  x.strokeStyle = 'rgba(60,60,66,.5)'; x.lineWidth = 3; const z = [[250, 1560], [420, 1560], [440, 1530], [470, 1590], [500, 1530], [530, 1590], [550, 1560], [760, 1560], [760, 1700]]; x.beginPath(); z.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); x.beginPath(); x.moveTo(715, 1700); x.lineTo(805, 1700); x.moveTo(715, 1726); x.lineTo(805, 1726); x.moveTo(760, 1726); x.lineTo(760, 1810); x.lineTo(250, 1810); x.lineTo(250, 1560); x.stroke();
  x.beginPath(); x.arc(250, 1690, 44, 0, 7); x.stroke(); speckle(x, W, H, 500, '#7a6440', R, .3, 1.6);
  const paper = texOf(c);
  const [c2, y] = canvas(W, H); const s = 51;
  const one = hand('I am Mansi and I am', 224, 350 - 5, s, 3, .1, 1.7), two = hand('Myself Mansi', 236, 550 - 5, s, 8, .13, 1.7), three = hand('I am hard-working.', 218, 750 - 5, s, 12, .09, 1.7), four = hand('I work hard.', 230, 950 - 5, s, 17, .15, 1.8);
  const strike = (x0, x1, yy, sd) => { const q = rng(sd), a = [], n = 14; for (let i = 0; i <= n; i++) a.push([lerp(x0, x1, i / n), yy + (q() - .5) * 9 - i * .6]); return a; };
  ink(y, one, { width: 10, press: 1, time: [0, .02] }); ink(y, [strike(214, one.end - 10, 318, 4), strike(one.end - 40, 226, 332, 5)], { width: 8, time: [.02, .03] });
  ink(y, two, { width: 10, press: 1, time: [.03, .05] }); ink(y, [strike(214, two.end - 10, 518, 6), strike(two.end - 30, 230, 532, 7)], { width: 8, time: [.05, .06] });
  // the last strokes go down first: where they cross the words, the words were there before
  ink(y, [strike(214, three.end - 6, 720, 14), strike(three.end - 30, 226, 733, 15), strike(214, four.end - 6, 921, 16)], { width: 8, time: [.75, 1] });
  const live = [...three, ...four]; ink(y, live, { width: 10, press: 1, time: [.1, .7] });
  const inkT = texOf(c2, { srgb: false }); inkT.premultiplyAlpha = true;
  const path = []; live.forEach((q) => { q.forEach((p) => path.push([...p, 0])); path.at(-1)[2] = 1; });
  return { paper, ink: inkT, path, tip: (t) => { const f = Math.min(.9999, Math.max(0, t)) * (path.length - 1), i = Math.floor(f), a = path[i], b = path[Math.min(path.length - 1, i + 1)]; return { x: lerp(a[0], b[0], f - i) / W, y: lerp(a[1], b[1], f - i) / H, up: a[2] }; } };
}

export function drawNote(c0) { // what Shirin stuck on the cooler
  const [c, x] = c0 ?? canvas(900, 640), R = rng(33), W = 900, H = 640;
  x.fillStyle = '#efece2'; x.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) blot(x, R() * W, R() * H, 260, 'rgba(120,110,90,A)', .06); x.strokeStyle = 'rgba(0,0,0,.06)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, H / 2 + 4); x.lineTo(W, H / 2 - 5); x.stroke();
  const m = { width: 15, color: '#15161c' }; ink(x, hand('WORKS.', 74, 196, 74, 2, .03, .9), { ...m, width: 19 }); ink(x, hand('Do not thank.', 76, 330, 47, 5, .06), m); ink(x, hand('Do not touch.', 76, 450, 47, 6, .06), m); ink(x, hand('214', 560, 570, 47, 7, .06), m);
  return c;
}

export function drawNews() {
  const [c, x] = canvas(1400, 1000), R = rng(71), W = 1400, H = 1000; x.fillStyle = '#cfc7b2'; x.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) blot(x, R() * W, R() * H, 260, 'rgba(110,96,64,A)', .1);
  x.fillStyle = 'rgba(28,26,24,.82)'; const words = 'water supply timings changed in five wards from Monday morning says the office after a long meeting about pipes roads and the new bus stop near the market where the old one stood until last year'.split(' ');
  const col = (X, Y, w, h, s) => { x.font = `400 ${s}px "Fraunces Variable"`; let cx = X, cy = Y; while (cy < Y + h) { const t = words[Math.floor(R() * words.length)] + ' ', q = x.measureText(t).width; if (cx + q > X + w) { cx = X; cy += s * 1.22; if (cy > Y + h) break; } x.fillText(t, cx, cy); cx += q; } };
  x.font = '700 74px "Fraunces Variable"'; x.fillText('Rain by Thursday, says everyone', 60, 118); x.fillRect(60, 146, W - 120, 3); [0, 1, 2, 3].forEach((i) => col(60 + i * 326, 190, 300, i === 1 ? 250 : 760, 17)); x.font = '700 38px "Fraunces Variable"'; x.fillText('Lift repaired', 388, 498); col(386, 540, 300, 420, 17);
  x.fillStyle = 'rgba(60,56,50,.55)'; x.fillRect(712, 190, 626, 330); for (let i = 0; i < 40; i++) blot(x, 712 + R() * 626, 190 + R() * 330, 90, 'rgba(20,18,16,A)', .25); speckle(x, W, H, 1400, '#4a4030', R, .2, 1.5); return texOf(c);
}
