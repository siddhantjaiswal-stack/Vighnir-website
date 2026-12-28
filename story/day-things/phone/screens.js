import { PIC } from './real.js';
export const SW = 340, SH = 738; // the canvas; it is 2.6 times as sharp
const K = 2.6, A = 1206 / 340 / K, PT = 402 / SW; // K canvas points, A capture points to one canvas point, PT points of the iPhone
const at = (v) => Math.round(v / A); // a place in a capture (1206 wide) → in our picture (884 wide)

// ── real pictures ──
const ready = (...n) => n.every((k) => PIC[k]);
/** A strip of a picture, from its line a to its line b, set down at line y. Whole points only, so it stays as sharp as it is. */
const strip = (c, k, a = 0, b = PIC[k].height, y = a, x = 0) => c.drawImage(PIC[k], 0, a, PIC[k].width, b - a, x / K, y / K, PIC[k].width / K, (b - a) / K);
const cover = (c, a, b) => { c.fillStyle = '#000'; c.fillRect(0, a / K, SW, (b - a) / K); };
const black = (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, SW, SH); };
/** Lines of a chat as they come in: the newest always stands just above the field, the others move up. l: [picture, from, to, space above it]. foot: where the last one ends. */
function lines(c, l, foot, from) { cover(c, from, at(2330)); let y = foot - l.reduce((s, [, a, b, g], i) => s + b - a + (i ? g : 0), 0); l.forEach(([k, a, b, g], i) => { if (i) y += g; strip(c, k, a - 6, b + 6, y - 6); y += b - a; }); }
const L = (k, a, b, g) => [k, at(a), at(b), at(g ?? 30)];
const CHAT = { stamp: L('chat', 1363, 1398), one: L('chat', 1443, 1612, 45), two: L('chat', 1642, 1811), three: L('chat', 1841, 1950), sent: L('chat', 1976, 2004, 26), four: L('chat', 2044, 2153, 40), voice: L('chat', 2165, 2309, 12) };
const NIGHT = { stamp: L('late', 1939, 1974, 54), one: L('late', 2019, 2128, 45), two: L('late', 2140, 2309, 12) };
const ROOM = { in: L('floor', 1238, 1326), me: L('floor', 1392, 1617, 66), a: L('floor', 1655, 1834, 38), b: L('floor', 1864, 2043), c: L('floor', 2073, 2315) };
const END = at(2309), SENT = at(2312);
/** Messages, before Shirin has written: her row is not there yet, the two others stand one place higher. */
function before(c) { strip(c, 'list'); const row = at(1750) - at(1504); cover(c, at(1494), at(2164)); strip(c, 'list', at(1740), at(1916), at(1740) - row); strip(c, 'list', at(1986), at(2164), at(1986) - row); strip(c, 'tab', 0, 74, 1686, 400); }

// ── what is drawn: in the app's own points (402 wide) ──
const F = (w, s) => `${w} ${s}px "Inter Variable", Inter, system-ui, sans-serif`;
const I = {
  back: 'M19 12H5M12 19l-7-7 7-7', more: 'M12 5h.01M12 12h.01M12 19h.01', cal: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2', right: 'm9 18 6-6-6-6', down: 'm6 9 6 6 6-6', x: 'M18 6 6 18M6 6l12 12', clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 6v6l4 2',
  mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3M19 10v2a7 7 0 0 1-14 0v-2M12 19v3', vol: 'M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14', flag: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
  club: 'M12 2.4 16.5 7.9h-9zM12 7.9v7.5M6 13.9a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M18 13.9a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M12 17.9a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
  star: 'M12 2.6l2.9 5.9 6.500.9-4.700 4.600 1.100 6.500-5.800-3.100-5.800 3.100 1.100-6.500L2.600 9.400l6.500-.900z',
};
const GOLD = '#E9C46A', DIM = '#A6A5AF';
const inPoints = (f) => (c, ...a) => { c.save(); c.scale(1 / PT, 1 / PT); f(c, ...a); c.restore(); };
function icon(c, k, x, y, s, { col = '#fff', w = 2, turn = 0 } = {}) { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s / 24, s / 24); c.translate(-12, -12); c.lineCap = c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(new Path2D(I[k])); c.restore(); }
function text(c, s, x, y, w, z, col = '#fff', al = 'left', sp = 0) { c.font = F(w, z); c.fillStyle = col; c.textAlign = al; c.letterSpacing = sp + 'px'; c.fillText(s, x, y); c.letterSpacing = '0px'; }
const down = (c, y, h, ...st) => { const g = c.createLinearGradient(0, y, 0, y + h); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const shape = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
/** The app's clear glass: light falls in at the top left, a little violet gathers at the foot, a fine white rim that fades downwards. */
function glass(c, x, y, w, h, r, { rim = [.78, .22, .1], top = .16, foot = .22, base } = {}) {
  c.save(); shape(c, x, y, w, h, r); c.clip(); if (base) { c.fillStyle = base; c.fillRect(x, y, w, h); } c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(x, y, w, h);
  const oval = (cx, cy, rx, ry, col, a) => { c.save(); c.translate(cx, cy); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
  oval(x + w * .18, y, w * .64, h * .5, '255,255,255', top); oval(x + w * .78, y + h * 1.12, w * .5, h * .45, '185,166,255', foot); c.fillStyle = down(c, y, h * .4, [0, 'rgba(255,255,255,.14)'], [1, 'rgba(255,255,255,0)']); c.fillRect(x, y, w, h * .4); c.fillStyle = down(c, y + h * .66, h * .34, [0, 'rgba(185,166,255,0)'], [1, 'rgba(185,166,255,.22)']); c.fillRect(x, y + h * .66, w, h * .34); c.restore();
  c.strokeStyle = down(c, y, h, [0, `rgba(255,255,255,${rim[0]})`], [.28, `rgba(255,255,255,${rim[1]})`], [1, `rgba(255,255,255,${rim[2]})`]); c.lineWidth = 1; shape(c, x + .5, y + .5, w - 1, h - 1, r - .5); c.stroke();
}
const TIMES = ['7:40', '8:12', '9:00', '9:06'];
function status(c, t) { const i = TIMES.indexOf(t); if (PIC.status) c.drawImage(PIC.status, 0, i * 41, 884, 41, 0, 70 / 3, 402, 41 / 884 * 402); }
const island = (c) => { c.fillStyle = '#000'; shape(c, 138.4, 13.7, 125.2, 37, 18.5); c.fill(); };

// Devika's page, a little scrolled (features/profile/ui/ProfileTopBar.tsx, host/ui/HostCard.tsx, ReviewsSection.tsx; the look after the capture of another host's page)
const host = inPoints((c) => {
  c.fillStyle = '#000'; c.fillRect(0, 0, 402, 874); const pill = (x, w, s, col) => { shape(c, x, 138, w, 48, 24); c.fillStyle = '#0d0d0f'; c.fill(); const g = c.createLinearGradient(x, 138, x + w, 186); g.addColorStop(0, 'rgba(183,171,255,.85)'); g.addColorStop(.35, 'rgba(150,140,200,.45)'); g.addColorStop(1, 'rgba(255,255,255,.16)'); c.strokeStyle = g; c.lineWidth = 1.2; c.stroke(); text(c, s, x + w / 2, 167.5, 600, 15, col, 'center'); };
  pill(12.500, 170, 'Club', '#B7A6FF'); pill(191, 199, 'Message', '#fff');
  const gold = (x, y, w, h, r, a, b, halo = 1) => { c.save(); c.shadowColor = `rgba(233,196,106,${.26 * halo})`; c.shadowBlur = 28 * K / PT; c.shadowOffsetY = 10 * K / PT; shape(c, x, y, w, h, r); c.fillStyle = '#120e06'; c.fill(); c.restore(); shape(c, x, y, w, h, r); c.fillStyle = down(c, y, h, [0, a], [1, b]); c.fill(); shape(c, x + .5, y + .5, w - 1, h - 1, r - .5); c.strokeStyle = 'rgba(233,196,106,.55)'; c.lineWidth = 1; c.stroke(); };
  gold(12, 218, 378, 57, 16, '#241d10', '#120e07'); icon(c, 'cal', 36, 246.500, 18, { col: GOLD, w: 1.900 }); text(c, 'Book a session', 53, 243, 600, 15, GOLD); text(c, 'from ₹299 / 30 min · New host', 53, 262, 400, 13, DIM); icon(c, 'right', 370, 246.500, 18, { col: GOLD, w: 1.900 });
  const y = 315; gold(12, y, 378, 255, 22, '#2f2714', '#1a150a'); text(c, 'Sessions with Devika', 28, y + 35, 700, 20, '#fff', 'left', -.3);
  c.font = F(500, 13); const w = c.measureText('Career Mentor').width + 24; glass(c, 28, y + 52, w, 32, 16, { base: '#1b1710', foot: .1 }); text(c, 'Career Mentor', 40, y + 72.500, 500, 13);
  text(c, '₹299', 28, y + 124, 700, 25, GOLD, 'left', -.5); c.font = F(700, 25); text(c, '/ 30 min', 28 + c.measureText('₹299').width + 6, y + 124, 400, 13, DIM); text(c, 'New host', 28, y + 144.500, 600, 13); text(c, 'Online sessions only', 28, y + 170.500, 400, 13, DIM);
  gold(28, y + 191, 346, 48, 24, 'rgba(20,16,7,.9)', 'rgba(20,16,7,.9)', .4); text(c, 'Book a session', 201, y + 220.500, 600, 15, GOLD, 'center');
  text(c, 'Reviews', 16, 631, 700, 20, '#fff', 'left', -.3); shape(c, 12.500, 658.500, 377, 76, 20); c.fillStyle = '#0c0c0f'; c.fill(); c.strokeStyle = 'rgba(157,127,250,.42)'; c.lineWidth = 1; c.stroke(); glass(c, 28, 674.500, 44, 44, 14, { rim: [.4, .16, .1], foot: .1 }); icon(c, 'star', 50, 696.500, 20, { col: GOLD, w: 1.800 });
  text(c, 'Reviews show here after', 88, 692.500, 400, 13, DIM); text(c, 'Devika’s first sessions.', 88, 710.500, 400, 13, DIM);
  c.fillStyle = '#000'; c.fillRect(0, 0, 402, 114); status(c, '7:40'); icon(c, 'back', 26, 88, 22); text(c, 'devika_hyd', 52, 95, 700, 20, '#fff', 'left', -.3); icon(c, 'more', 376, 88, 22, { w: 3 });
});
// Moment camera (features/moment/capture/MomentCameraView.tsx): the camera fills the phone; a bare X, the time that is left, the words, the glass shutter
const cam = inPoints((c, { words, left, busy }) => {
  c.clearRect(0, 0, 402, 874); c.fillStyle = down(c, 0, 140, [0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']); c.fillRect(0, 0, 402, 140); c.fillStyle = down(c, 614, 260, [0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']); c.fillRect(0, 614, 402, 260); island(c); status(c, '8:12');
  icon(c, 'x', 28, 90, 22, { col: 'rgba(0,0,0,.6)', w: 5 }); icon(c, 'x', 28, 90, 22); c.font = F(600, 14); const w = c.measureText(left).width + 44; glass(c, 386 - w, 74, w, 32, 16, { base: 'rgba(10,9,14,.55)' }); icon(c, 'clock', 404 - w, 90, 16, { col: '#D9CEFF', w: 1.900 }); text(c, left, 418 - w, 95, 600, 14, '#D9CEFF');
  c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 6; c.shadowOffsetY = 2; text(c, words, 201, 720, 500, 15, '#fff', 'center'); c.restore(); glass(c, 161, 742, 80, 80, 40, { base: 'rgba(14,12,20,.34)' });
  c.save(); if (!busy) { c.shadowColor = 'rgba(255,255,255,.35)'; c.shadowBlur = 18 * K / PT; } c.beginPath(); c.arc(201, 782, 30, 0, 7); c.fillStyle = busy ? 'rgba(255,255,255,.42)' : '#fff'; c.fill(); c.restore();
  if (busy) { c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(201, 782, 42, 0, 7); c.strokeStyle = 'rgba(185,166,255,.18)'; c.stroke(); c.beginPath(); c.arc(201, 782, 42, -1.300, .370); c.strokeStyle = '#B9A6FF'; c.stroke(); }
});
// The call with a host (features/calls/ui/BookingCallFace.tsx, model/bookingCallLook.ts)
const call = inPoints((c, { time, left }) => {
  c.fillStyle = '#070605'; c.fillRect(0, 0, 402, 874); c.save(); c.translate(201, 350); c.scale(281, 402); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#2B2622'); g.addColorStop(.6, '#15120F'); g.addColorStop(1, '#070605'); c.fillStyle = g; c.fillRect(-1, -2, 2, 4); c.restore(); island(c); status(c, time);
  c.beginPath(); c.arc(30, 86, 22, 0, 7); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); icon(c, 'down', 30, 86, 26);
  if (left) { c.font = F(600, 13); const w = c.measureText('Recording').width + 39; glass(c, 60, 72, w, 30, 15); c.save(); c.shadowColor = 'rgba(255,107,107,.75)'; c.shadowBlur = 8 * K / PT; c.beginPath(); c.arc(76, 87, 4, 0, 7); c.fillStyle = '#FF7B7B'; c.fill(); c.restore(); text(c, 'Recording', 87, 91.700, 600, 13); const s = left + ' left', v = c.measureText(s).width + 24; glass(c, 386 - v, 72, v, 30, 15); text(c, s, 398 - v, 91.700, 600, 13); }
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 60 * K / PT; c.shadowOffsetY = 24 * K / PT; c.beginPath(); c.arc(201, 292, 56, 0, 7); c.fillStyle = '#141419'; c.fill(); c.restore(); c.beginPath(); c.arc(201, 292, 55.500, 0, 7); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.stroke(); text(c, 'D', 201, 306.500, 600, 40, '#fff', 'center');
  text(c, 'Devika', 201, 382, 600, 20, '#fff', 'center', -.3); text(c, left ? 'Voice · 9:00 – 9:30 pm' : 'Starting recorded call…', 201, 402.500, 400, 13, DIM, 'center');
  const X = 201 - 130, Y = 760; glass(c, X, Y, 188, 64, 32); ['mic', 'vol', 'flag'].forEach((k, i) => icon(c, k, X + 36 + i * 58, Y + 32, 22, { w: 1.800 }));
  const ex = X + 232; c.beginPath(); c.arc(ex, Y + 32, 32, 0, 7); c.fillStyle = down(c, Y, 64, [0, '#4a3034'], [.5, '#43191d'], [1, '#7c3034']); c.fill(); c.beginPath(); c.arc(ex, Y + 32, 31.500, 0, 7); c.strokeStyle = down(c, Y, 64, [0, 'rgba(255,190,190,.85)'], [.4, 'rgba(255,120,120,.4)'], [1, 'rgba(255,107,107,.5)']); c.lineWidth = 1; c.stroke(); c.save(); c.shadowColor = 'rgba(255,107,107,.5)'; c.shadowBlur = 10; icon(c, 'phone', ex, Y + 32, 24, { w: 1.800, turn: Math.PI * .75 }); c.restore();
});
// The lock screen: her own picture behind it. 8:12 carries the letters of the real one, 9:20 is ours (nothing of the app is on it but the answer to the reader)
function ground(c, pic, dim) { c.fillStyle = '#100c0a'; c.fillRect(0, 0, SW, SH); if (pic) { const s = Math.max(SW / pic.width, SH / pic.height); c.drawImage(pic, SW / 2 - pic.width * s / 2, SH / 2 - pic.height * s / 2, pic.width * s, pic.height * s); c.fillStyle = down(c, 0, SH, [0, `rgba(8,6,8,${dim})`], [.5, `rgba(8,6,8,${dim * .8})`], [1, `rgba(8,6,8,${dim * .5})`]); c.fillRect(0, 0, SW, SH); } }
const pane = inPoints((c, y, h) => { c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40; shape(c, 20, y, 362, h, 25); c.fillStyle = 'rgba(28,24,34,.86)'; c.fill(); c.restore(); glass(c, 20, y, 362, h, 25, { rim: [.5, .2, .24], top: .1, foot: .08 }); }), hole = inPoints(island), foot = inPoints((c) => { c.fillStyle = '#fff'; shape(c, 132, 860, 138, 5, 2.500); c.fill(); });
function morning(c, pic, called) { ground(c, pic, .62); hole(c); if (ready('lockTime', 'lockNote')) { c.globalAlpha = .95; strip(c, 'lockTime', 0, 230, 260, 190); c.globalAlpha = 1; if (called) { pane(c, 661.5, 75.5); strip(c, 'lockNote', 0, 200, 1440); } } foot(c); }
const clock920 = inPoints((c) => text(c, '9:20', 201, 203, 600, 99, 'rgba(255,255,255,.95)', 'center', -3.5)), note920 = inPoints((c, title, line) => { shape(c, 34, 293, 44, 44, 11); c.fillStyle = '#000'; c.fill(); icon(c, 'club', 56, 315, 30, { col: '#8a74f6', w: 2.200 }); text(c, title, 91, 311, 600, 16); text(c, 'now', 366, 310, 400, 13, '#a9a5ba', 'right'); text(c, line, 91, 332, 400, 15, '#e4e0ee'); });
function leaving(c, pic, title, line) { ground(c, pic, .5); hole(c); clock920(c); if (title) { pane(c, 274, 82); note920(c, title, line); } foot(c); }

export function screens(P) { // P: pictures made by the world itself, filled in as they are taken
  const real = (need, f) => (c) => (ready(...need) ? f(c) : black(c)); const S = {
    list0: real(['list', 'tab'], before), list1: real(['list'], (c) => strip(c, 'list')), host, // 7:36, 7:40
    // P.lift: on a phone whose foot is below the picture the lines of the chat stand that much higher, at the foot of what can be seen
    book0: real(['book'], (c) => { strip(c, 'book'); lines(c, [L('book', 1903, 1929), L('book', 1969, 2138, 40)], END - (P.lift ?? 0), at(1880)); }), book1: real(['book'], (c) => { strip(c, 'book'); if (P.lift) { cover(c, at(1880), at(2340)); strip(c, 'book', at(1890), at(2338), at(1890) - P.lift); } }),
    call0: (c) => morning(c, P.wall), moment: (c) => morning(c, P.wall, 1), cam1: (c) => cam(c, { words: 'Take your Moment', left: '4:36' }), cam2: (c) => cam(c, { words: 'Now smile', left: '4:33', busy: 1 }),
    grid0: real(['moments', 'closed'], (c) => { strip(c, 'moments'); strip(c, 'closed', 0, PIC.closed.height, 513); }), grid1: real(['moments'], (c) => strip(c, 'moments')),
    home0: real(['home'], (c) => strip(c, 'home')), home1: real(['home2'], (c) => strip(c, 'home2')),
    mini0: (c) => { c.clearRect(0, 0, SW, SH); if (PIC.mini) strip(c, 'mini'); }, mini1: real(['comments'], (c) => { c.clearRect(0, 0, SW, SH); strip(c, 'comments'); }),
    ring: (c) => call(c, { time: '9:00' }), call: (c) => call(c, { time: '9:00', left: '29:41' }), call2: (c) => call(c, { time: '9:06', left: '23:40' }), story: real(['story'], (c) => strip(c, 'story')),
    persona: real(['persona'], (c) => strip(c, 'persona')), dawn: (c) => leaving(c, P.dial), joined: (c) => leaving(c, P.dial, 'The Club', 'Got it. You’re on the list.'), off: black,
  };
  const { stamp, one, two, three, sent, four, voice } = CHAT; [[stamp, one, sent], [stamp, one, sent, [...two.slice(0, 3), at(40)]], [stamp, one, two, three, sent], [stamp, one, two, three, sent, four], [stamp, one, two, three, sent, four, voice]].forEach((l, i) => (S['ask' + (i + 1)] = real(['chat'], (c) => { strip(c, 'chat'); lines(c, l, l.at(-1) === sent ? SENT : END, at(1340)); })));
  [[], [NIGHT.stamp, NIGHT.one], [NIGHT.stamp, NIGHT.one, NIGHT.two]].forEach((n, i) => (S['late' + i] = real(['chat', 'late'], (c) => { strip(c, 'late'); lines(c, [stamp, one, two, three, sent, four, voice, ...n], END, at(700)); })));
  [[ROOM.in, ROOM.me], [ROOM.in, ROOM.me, ROOM.a], [ROOM.in, ROOM.me, ROOM.a, ROOM.b], [ROOM.in, ROOM.me, ROOM.a, ROOM.b, ROOM.c]].forEach((l, i) => (S['floor' + (i + 1)] = real(['floor'], (c) => { strip(c, 'floor'); lines(c, l, at(2315), at(1220)); })));
  return S;
}
