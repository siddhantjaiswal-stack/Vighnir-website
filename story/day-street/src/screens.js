import messages from '../real/messages.webp'; import booking from '../real/booking.webp'; import shirin from '../real/shirin.webp'; import floor from '../real/floor.webp'; import night from '../real/night.webp'; import moments from '../real/moments.webp';
import home from '../real/home.webp'; import barHome from '../real/bar-home.webp'; import dockDark from '../real/dock-dark.webp'; import dockLight from '../real/dock-light.webp';
import miniUi from '../real/mini-ui.webp'; import barMini from '../real/bar-mini.webp'; import comments from '../real/comments.webp'; import commentGone from '../real/comment-gone.webp'; import commentOne from '../real/comment-one.webp';
import storyHead from '../real/story-head.webp'; import storyFoot from '../real/story-foot.webp'; import storyWords from '../real/story-words.webp'; import banner from '../real/banner.webp'; import wall from '../real/wall.webp';
export const LW = 360, LH = 780;
let g, S = 2; const R = {};
/** The captures, ready to be drawn; and the three friends' pictures as the app blurs them until hers is posted. */
export async function loadReal() {
  await Promise.all(Object.entries({ messages, booking, shirin, floor, night, moments, home, barHome, dockDark, dockLight, miniUi, barMini, comments, commentGone, commentOne, storyHead, storyFoot, storyWords, banner, wall }).map(async ([k, src]) => { const i = new Image(); i.src = src; await i.decode(); R[k] = i; }));
  R.blurred = CARDS.map(([x, y, w, h]) => { const s = document.createElement('canvas'); s.width = 5; s.height = 8; const c = s.getContext('2d'); c.imageSmoothingQuality = 'high'; const m = document.createElement('canvas'); m.width = 40; m.height = 60; const q = m.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(R.moments, x * K, y * K, w * K, h * K, 0, 0, 40, 60); c.drawImage(m, 0, 0, 5, 8); return s; });
}

// ---- the captures: all measures below are dots of the capture (1206 x 2622)
const K = 1080 / 1206, U = 1206 / LW, OFF = (2622 / U - LH) / 2; const X = (x) => x / U, Y = (y) => y / U - OFF; const k01 = (v) => Math.min(1, Math.max(0, v)), soft = (v) => v * v * (3 - 2 * v);
/** Rows y0 to y1 of a whole capture, moved by dy. */
const rows = (name, y0, y1, dy = 0, a = 1) => { if (a <= 0) return; const o = g.globalAlpha; g.globalAlpha = o * a; g.drawImage(R[name], 0, y0 * K, 1206 * K, (y1 - y0) * K, 0, Y(y0 + dy), LW, (y1 - y0) / U); g.globalAlpha = o; };
/** A cut piece at its place. */
const piece = (name, x, y, w, h, a = 1) => { if (a <= 0) return; const o = g.globalAlpha; g.globalAlpha = o * a; g.drawImage(R[name], X(x), Y(y), w / U, h / U); g.globalAlpha = o; };
const box = (x, y, w, h, r) => { g.beginPath(); g.roundRect(X(x), Y(y), w / U, h / U, r / U); };
const fall = (y0, y1, stops) => { const l = g.createLinearGradient(0, Y(y0), 0, Y(y1)); stops.forEach(([p, a]) => l.addColorStop(p, `rgba(0,0,0,${a})`)); g.fillStyle = l; g.fillRect(0, Y(y0), LW, (y1 - y0) / U); };
const light = (name, y, h) => { g.globalCompositeOperation = 'lighter'; piece(name, 0, y, 1206, h); g.globalCompositeOperation = 'source-over'; };
const ground = () => { g.fillStyle = '#000'; g.fillRect(0, 0, LW, LH); };
const island = () => { g.fillStyle = '#000'; box(416, 43, 374, 108, 54); g.fill(); };
/** A chat hangs on its foot, as in the app: each new line pushes the ones before it up. lines: rows of the capture; from the foot of the last on the field to write in. st.seen: how many rows the window shows of the phone (on the phone page its foot lies under the edge); as much of the empty part above the lines is left out. */
function chat(name, head, lines, n, seen = 2622) {
  ground(); rows(name, 0, head); const lift = -hidden(2570, seen, lines[0][0] - head), came = lines.map((_, i) => soft(k01(n - i))); let push = 0;
  for (let i = lines.length - 1; i >= 0; i--) { const [y0, y1] = lines[i]; g.globalCompositeOperation = 'lighter'; rows(name, y0, y1, push + lift, k01(came[i] * 2 - 1)); g.globalCompositeOperation = 'source-over'; push += (y1 - y0) * (1 - came[i]); } rows(name, lines.at(-1)[1], 2622, lift);
}
/** By how much something whose foot is at row y has to come up to be seen, and at most. */
const hidden = (y, seen = 2622, most) => Math.round(Math.min(most, Math.max(0, y - seen)));
/** The friends' three pictures on the Moments screen: x, y, width, height, and where the name lies on it. */
const CARDS = [[53, 735, 534, 791, 1311], [618, 735, 534, 791, 1361], [53, 1560, 534, 791, 2186]];

// ---- what is drawn: in the app's own points (402 x 874)
const PT = LW / 402; const DIM = '#A6A5AF', LIT = '#D9CEFF';
const text = (s, x, y, size, { w = 400, c = '#fff', a = 'left', ls = 0, lift = 0 } = {}) => { g.save(); g.font = `${w} ${size}px "Inter Variable", Inter, sans-serif`; g.fontVariantCaps = 'normal'; g.fillStyle = c; g.textAlign = a; g.letterSpacing = ls + 'px'; if (lift) { g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = lift * S; g.shadowOffsetY = 1 * S; } g.fillText(s, x, y); const m = g.measureText(s).width; g.restore(); return m; };
const width = (s, size, w) => { g.font = `${w} ${size}px "Inter Variable", Inter, sans-serif`; return g.measureText(s).width; };
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
/** The app's clear glass (CALL_CLEAR, MOMENT_LIQUID): lit from above, a breath of lilac at the foot, a white rim that fades. */
function glass(x, y, w, h, r, { rim = 0.78, k = 1 } = {}) {
  g.save(); rr(x, y, w, h, r); g.clip(); const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, `rgba(255,255,255,${0.2 * k})`); f.addColorStop(0.45, `rgba(255,255,255,${0.05 * k})`); f.addColorStop(0.7, 'rgba(255,255,255,.035)'); f.addColorStop(1, `rgba(185,166,255,${0.24 * k})`); g.fillStyle = f; g.fillRect(x, y, w, h); g.restore();
  const e = g.createLinearGradient(0, y, 0, y + h); e.addColorStop(0, `rgba(255,255,255,${rim})`); e.addColorStop(0.28, 'rgba(255,255,255,.22)'); e.addColorStop(1, 'rgba(255,255,255,.1)'); g.strokeStyle = e; g.lineWidth = 1; rr(x + 0.5, y + 0.5, w - 1, h - 1, r - 0.5); g.stroke();
}
const ICON = { close: 'M18 6L6 18M6 6l12 12', down: 'm6 9l6 6l6-6', clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18ZM12 7.500V12l3 2', mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM19 10v2a7 7 0 0 1-14 0v-2M12 19v3', speaker: 'M11 4.700a.7.7 0 0 0-1.2-.5L6.4 7.600A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.400a1.4 1.4 0 0 1 1 .4l3.4 3.400a.7.7 0 0 0 1.2-.5ZM16 9a5 5 0 0 1 0 6M19.4 18.400a9 9 0 0 0 0-12.8', flag: 'M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.3 2q2 0 3.1-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.5', phone: 'M13.8 16.600a1 1 0 0 0 1.2-.3l.4-.5a2 2 0 0 1 1.6-.8h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.600l-.5.400a1 1 0 0 0-.3 1.200a14 14 0 0 0 6.4 6.4' };
const icon = (n, x, y, s, { c = '#fff', w = 1.8, glow } = {}) => { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 24, s / 24); if (glow) { g.shadowColor = glow; g.shadowBlur = 6 * S; } g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(ICON[n])); g.restore(); };
/** The time and the real signs beside it. */
const status = (time) => { text(time, 73, 38.5, 17, { w: 600, a: 'center' }); g.save(); g.scale(1 / PT, 1 / PT); g.translate(0, OFF); g.beginPath(); g.rect(X(800), 0, X(406), 40); g.clip(); light('barHome', 60, 74); g.restore(); };
const points = (draw) => { g.save(); g.translate(0, -OFF); g.scale(PT, PT); draw(); g.restore(); };

export const SCREENS = {
  /** 7:36, Messages. st.n: how far Shirin's new message has come in; on the phone page it is scrolled a little, or past the row of rings where the window is short. */
  messages(st) {
    const off = st.seen < 2600 ? (2170 - st.seen > 260 ? -480 : -180) : 0, e = soft(st.n ?? 1), up = off - 246 * (1 - e); ground(); g.save(); g.beginPath(); g.rect(0, Y(335), LW, LH); g.clip(); rows('messages', 335, 1482, off); g.globalCompositeOperation = 'lighter'; rows('messages', 1728, 2200, up); rows('messages', 1482, 1728, off - 60 * (1 - e), k01(e * 2 - 1)); g.restore(); rows('messages', 0, 335); rows('messages', 2270, 2622);
  },
  /** 7:40, the chat that belongs to the booking. st.n: how many of the two lines have come, together with their sound. */
  booking(st) { chat('booking', 600, [[1950, 2153], [2153, 2340]], st.n ?? 2, st.seen); },
  /** 8:12: the notification on the locked phone. The notification is the capture; under it only the colours of the wallpaper it lay on. */
  momentPush(st) {
    g.imageSmoothingEnabled = true; g.drawImage(R.wall, 0, 0, LW, LH); g.fillStyle = 'rgba(8,6,20,.5)'; g.fillRect(0, 0, LW, LH); island(); points(() => { text('Monday, 28 December', 201, 116, 20, { w: 500, a: 'center', c: 'rgba(255,255,255,.8)' }); text('8:12', 201, 206, 98, { w: 600, a: 'center', ls: -3, c: 'rgba(255,255,255,.86)' }); });
    const a = st.n ?? 1, y = 1981 - hidden(2300, st.seen, 1000) + (1 - a) * 90; g.save(); g.globalAlpha = a; box(59, y, 1088, 228, 74); g.clip(); piece('banner', 59, y, 1088, 228); g.restore();
  },
  /** The camera of the Moment, from MomentCameraView.tsx. st.photo: what the back camera sees; st.front: the front camera, which shoots by itself. */
  momentCam(st) {
    ground(); cover(st.front ? st.selfie : st.photo, 0, 0, LW, LH);
    points(() => {
      const t = g.createLinearGradient(0, 0, 0, 140); t.addColorStop(0, 'rgba(0,0,0,.4)'); t.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = t; g.fillRect(0, 0, 402, 140); const f = g.createLinearGradient(0, 614, 0, 874); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = f; g.fillRect(0, 614, 402, 266); status('8:12');
      icon('close', 28, 90, 22, { c: 'rgba(0,0,0,.8)', w: 5 }); icon('close', 28, 90, 22, { w: 2 }); const left = st.front ? '4:31' : '4:38', w = width(left, 14, 600) + 44; g.fillStyle = 'rgba(12,10,20,.42)'; rr(386 - w, 74, w, 32, 16); g.fill(); glass(386 - w, 74, w, 32, 16); icon('clock', 386 - w + 18, 90, 16, { c: LIT, w: 2 }); text(left, 386 - w + 32, 95, 14, { w: 600, c: LIT });
      text(st.front ? 'Now smile' : 'Take your Moment', 201, 686, 15, { w: 500, a: 'center', lift: 3 }); g.fillStyle = 'rgba(20,18,28,.28)'; g.beginPath(); g.arc(201, 748, 40, 0, 7); g.fill(); glass(161, 708, 80, 80, 40); g.save(); if (!st.front) { g.shadowColor = 'rgba(255,255,255,.35)'; g.shadowBlur = 18 * S; } g.fillStyle = st.front ? 'rgba(255,255,255,.42)' : '#fff'; g.beginPath(); g.arc(201, 748, 30, 0, 7); g.fill(); g.restore();
      if (st.front) { g.lineWidth = 3; g.strokeStyle = 'rgba(185,166,255,.18)'; g.beginPath(); g.arc(201, 748, 42, 0, 7); g.stroke(); g.strokeStyle = '#B9A6FF'; g.lineCap = 'round'; g.beginPath(); g.arc(201, 748, 42, -1.2, 0.47); g.stroke(); }
    }); island(); if (st.flash) { g.fillStyle = `rgba(255,255,255,${st.flash})`; g.fillRect(0, 0, LW, LH); }
  },
  /** Friends' Moments: blurred until hers is posted. st.clear 0 to 1. */
  momentGrid(st) {
    ground(); rows('moments', 0, 2622); const c = 1 - (st.clear ?? 1); if (c <= 0) return; g.save(); g.globalAlpha = c; g.imageSmoothingQuality = 'high'; CARDS.forEach(([x, y, w, h, name], i) => { g.save(); g.beginPath(); g.roundRect(X(x + 3), Y(y + 3), (w - 6) / U, (h - 6) / U, 40 / U); g.roundRect(X(x + 21), Y(name), (w - 42) / U, (y + h - 22 - name) / U, 34 / U); g.clip('evenodd'); g.drawImage(R.blurred[i], 0.5, 0.5, 4, 7, X(x), Y(y), w / U, h / U); g.restore(); }); g.restore();
  },
  /** 11:20, Home. st.y 0 to 1: scrolled from the top of the page to her friend's words under the picture and the first suggested post. */
  home(st) {
    const y = soft(k01(st.y ?? 0)), s = 800 * y; ground(); g.drawImage(R.home, 0, s * K, 1206 * K, 2622 * K, 0, Y(0), LW, 2622 / U); if (y > 0) { g.save(); g.globalAlpha = k01(y * 2); fall(0, 260, [[0, 0.55], [0.5, 0.32], [1, 0]]); g.globalAlpha = y; fall(2170, 2622, [[0, 0], [1, 0.5]]); g.restore(); island(); } light('barHome', 60, 74);
    const q = [36, 2304, 1133, 180].map((v, i) => v + ([70, 2329, 1066, 166][i] - v) * y); g.save(); box(...q, q[3] / 2); g.clip(); g.drawImage(R.dockDark, 12 * K, 12 * K, 1133 * K, 180 * K, X(q[0]), Y(q[1]), q[2] / U, q[3] / U); if (y > 0.3) { g.globalAlpha = soft((y - 0.3) / 0.7); g.drawImage(R.dockLight, 10 * K, 11 * K, 1066 * K, 166 * K, X(q[0]), Y(q[1]), q[2] / U, q[3] / U); } g.restore();
  },
  /** 1:30, her Mini. st.frame: the film itself; over it the app's own words and buttons. st.part: how far it has run; st.sheet: the comments come up, the film goes small above them; st.two: the second comment. */
  mini(st) {
    ground(); const q = soft(st.sheet ?? 0), top = 2622 + (917 - 2622) * q; cover(st.frame, X(392 * q), Y(0), (1206 + (422 - 1206) * q) / U, (2622 + (917 - 2622) * q) / U); const a = k01(1 - q * 2.5);
    if (a > 0) { g.save(); g.globalAlpha = a; fall(0, 2622, [[0, 0.54], [0.076, 0.31], [0.153, 0.07], [0.23, 0], [0.53, 0.04], [0.61, 0.14], [0.69, 0.23], [0.763, 0.39], [0.84, 0.58], [0.915, 0.64], [1, 0.6]]); g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 3 * S; piece('miniUi', 0, 0, 1206, 2622); g.restore(); g.fillStyle = 'rgba(255,255,255,.3)'; box(48, 2503, 1110, 7, 3.5); g.fill(); g.fillStyle = '#7C62EE'; box(48, 2503, 1110 * (st.part ?? 0.5), 7, 3.5); g.fill(); g.restore(); }
    if (q > 0) { const dy = top - 917, one = 1 - k01(st.two ?? 1); g.save(); g.beginPath(); g.roundRect(0, Y(top + 1), LW, LH + 40, 74 / U); g.clip(); piece('comments', 0, 917 + dy, 1206, 1705); piece('commentGone', 0, 1404 + dy, 1206, 287, one); piece('commentOne', 715, 985 + dy, 57, 65, one); g.restore(); } island(); light('barMini', 60, 74);
  },
  /** 4:45, the chat with Shirin; st.n: how many messages have come. */
  shirin(st) { chat('shirin', 400, [[1345, 1627], [1627, 1826], [1826, 2024], [2024, 2159], [2159, 2324]], st.n ?? 5, st.seen); },
  /** 6:50, an anonymous room on The Floor. st.n lines. */
  floor(st) { chat('floor', 500, [[1225, 1359], [1359, 1636], [1636, 1849], [1849, 2058], [2058, 2336]], 1 + (st.n ?? 4), st.seen); },
  /** 9:00, the call, from BookingCallFace.tsx (the app allows no picture of it). st.on: 0 it rings, 1 connected; st.left: time left; st.time. */
  call(st) {
    ground(); points(() => {
      const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, '#2B2622'); r.addColorStop(0.6, '#15120F'); r.addColorStop(1, '#070605'); g.save(); g.translate(201, 350); g.scale(281, 402); g.fillStyle = r; g.fillRect(-2, -2, 4, 4); g.restore(); status(st.time ?? '9:00'); const on = st.on ?? 1, left = st.left ?? '29:41 left';
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(30, 86, 22, 0, 7); g.fill(); icon('down', 30, 86, 26, { w: 2 });
      g.save(); g.globalAlpha = on; const w0 = width('Recording', 13, 600) + 39, w1 = width(left, 13, 600) + 24; glass(60, 72, w0, 30, 15); glass(386 - w1, 72, w1, 30, 15); g.save(); g.shadowColor = 'rgba(255,107,107,.9)'; g.shadowBlur = 8 * S; const d = g.createRadialGradient(76, 85.5, 0, 76, 87, 5); d.addColorStop(0, '#FFB3B3'); d.addColorStop(0.5, '#FF8A8A'); d.addColorStop(1, '#FF6B6B'); g.fillStyle = d; g.beginPath(); g.arc(76, 87, 4, 0, 7); g.fill(); g.restore(); text('Recording', 87, 91.7, 13, { w: 600, lift: 2 }); text(left, 386 - w1 / 2, 91.7, 13, { w: 600, a: 'center', lift: 2 }); g.restore();
      g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 50 * S; g.shadowOffsetY = 20 * S; g.fillStyle = '#141419'; g.beginPath(); g.arc(201, 292, 56, 0, 7); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.beginPath(); g.arc(201, 292, 55.5, 0, 7); g.stroke(); text('D', 201, 306.5, 40, { w: 600, a: 'center' }); text('Devika', 201, 382, 20, { w: 600, a: 'center', ls: -0.3, lift: 2 }); text(on < 0.5 ? (on ? 'Starting recorded call…' : 'Ringing…') : 'Voice · 9:00 – 9:30 pm', 201, 406, 13, { a: 'center', c: DIM, lift: 2 });
      glass(69, 760, 188, 64, 32); ['mic', 'speaker', 'flag'].forEach((n, i) => icon(n, 105 + i * 58, 792, 22, { glow: 'rgba(255,255,255,.35)' })); const e = g.createLinearGradient(0, 760, 0, 824); e.addColorStop(0, '#4b3a40'); e.addColorStop(0.35, '#4d2427'); e.addColorStop(1, '#a24447'); g.fillStyle = e; g.beginPath(); g.arc(301, 792, 32, 0, 7); g.fill(); const m = g.createLinearGradient(0, 760, 0, 824); m.addColorStop(0, 'rgba(255,190,190,.85)'); m.addColorStop(0.4, 'rgba(255,107,107,.45)'); m.addColorStop(1, 'rgba(255,107,107,.7)'); g.strokeStyle = m; g.beginPath(); g.arc(301, 792, 31.5, 0, 7); g.stroke(); g.save(); g.translate(301, 792); g.rotate(2.356); icon('phone', 0, 0, 24, { glow: 'rgba(255,107,107,.5)' }); g.restore();
    });
  },
  /** 10:40, her Story for Close Friends: the photograph is taken in this world, the app's words, her caption and the marks are the capture's. "Seen by 0" is left out. */
  story(st) {
    ground(); g.save(); g.beginPath(); g.rect(0, Y(236), LW, 2147 / U); g.clip(); cover(st.dial, 0, Y(236), LW, 2147 / U); fall(236, 620, [[0, 0.72], [0.45, 0.4], [1, 0]]); fall(2030, 2383, [[0, 0], [1, 0.55]]); g.restore(); light('storyHead', 60, 297); g.fillStyle = '#000'; g.fillRect(0, Y(200), LW, 30 / U); g.fillStyle = 'rgba(255,255,255,.35)'; box(30, 211, 1146, 7, 3.5); g.fill(); g.fillStyle = '#fff'; box(30, 211, 1146 * (st.part ?? 0.4), 7, 3.5); g.fill();
    g.fillStyle = 'rgba(12,6,3,.58)'; box(317, 1889, 571, 150, 34); g.fill(); piece('storyWords', 315, 1887, 575, 154); piece('storyFoot', 0, 2256, 323, 209);
  },
  /** 10:41, what comes back. */
  shirinNight(st) { chat('night', 400, [[1920, 2134], [2134, 2324]], st.n ?? 2, st.seen); },
  off() { ground(); },
};
function cover(im, x, y, w, h) { if (!im) { g.fillStyle = '#1b1828'; g.fillRect(x, y, w, h); return; } const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h); }

/** One sheet the phone shows; it is drawn again only if something on it has changed. */
export function sheet(scale) {
  const canvas = document.createElement('canvas'); canvas.width = Math.round(LW * scale); canvas.height = Math.round(LH * scale); const ctx = canvas.getContext('2d'); let last = '';
  return { canvas, draw(name, st = {}) { const key = name + JSON.stringify(st, (k, v) => (typeof v === 'number' ? Math.round(v * 50) / 50 : v instanceof HTMLCanvasElement || v instanceof HTMLImageElement ? v.dataset.id ?? 'im' : v)); if (key === last) return false; last = key; g = ctx; S = scale; g.setTransform(scale, 0, 0, scale, 0, 0); g.globalAlpha = 1; g.shadowBlur = 0; g.imageSmoothingQuality = 'high'; SCREENS[name](st); return true; } };
}
