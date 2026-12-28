import * as THREE from 'three';
import { Kit, W, H, C, FRA } from './ui.js';
import cup from '../pics/cup.webp'; import bowls from '../pics/bowls.webp'; import sea from '../pics/sea.webp'; import flowers from '../pics/flowers.webp';

const PIC = {}; /** the pictures people chose for themselves: made for us, no real person */
export const loadPics = () => Promise.all(Object.entries({ cup, bowls, sea, flowers }).map(([k, u]) => new Promise((ok) => { const i = new Image(); i.onload = () => { PIC[k] = i; ok(); }; i.onerror = ok; i.src = u; })));

const chatTop = (k, name, ini) => { k.glass(14, 60, 40, 40, 20); k.icon('back', 34, 80, 20); const w = k.w(name, 17, 600) + 58; k.glass(62, 60, w, 40, 20); k.ring(82, 80, 14.5, ini, { wd: 2.6, size: 11 }); k.t(name, 104, 86, 17, 600); k.glass(336, 60, 40, 40, 20); k.icon('dots', 356, 80, 19); };
const chatFoot = (k) => { k.glass(12, 762, 42, 42, 21); k.icon('plus', 33, 783, 19); k.glass(62, 762, 220, 42, 21); k.t('Message…', 80, 789, 16.5, 400, C.soft); k.glass(290, 762, 42, 42, 21); k.icon('cam', 311, 783, 20); k.solid(338, 762, 42, 42, 21, '#A78DF8'); k.icon('mic', 359, 783, 20); k.home(); };
/** msgs: [who, text] with who 'me' | 'you' | 'time'; laid from the bottom up when they are many */
function bubbles(k, msgs, y0 = 128, size = 18.5) { let y = y0; msgs.forEach(([who, s], i) => { if (who === 'time') { k.t(s, W / 2, y + 16, 13.5, 400, C.dim, 'center'); y += 36; return; } const L = k.lines(s, 246, size), w = Math.max(...L.map((q) => k.w(q, size))) + 31, h = L.length * 25 + 17, x = who === 'me' ? W - 15 - w : 17; k.glass(x, y, w, h, 21, { mine: who === 'me', glow: false }); L.forEach((q, j) => k.t(q, x + 15.5, y + 27.5 + j * 25, size, 400, who === 'me' ? C.lilac : C.white)); y += h + (msgs[i + 1]?.[0] === who ? 6 : 15); }); return y; }

const DRAW = {
  // 6:10 pm, the first screen: friends, rooms, and a tip
  messages(k, { came = 1 }) {
    k.black(); k.status('6:10'); k.t('hostel_204', W / 2, 92, 20, 700, C.white, 'center'); k.icon('pen', 358, 85, 24); k.glass(15, 114, 360, 46, 23, { strong: true }); k.icon('search', 40, 137, 21, C.soft); k.t('Search', 62, 143, 17, 400, 'rgba(255,255,255,.8)');
    [['+', 'Take yours'], ['Z', 'Zoya'], ['J', 'Jobin'], ['M', 'Manpreet']].forEach(([a, n], i) => { const x = 51 + i * 84; k.ring(x, 208, 32, a, i ? {} : { col: C.amber, wd: 2.6, size: 26 }); k.t(n, x, 260, 13.5, 500, C.white, 'center'); });
    floorCard(k, 15, 278, 360, 108); k.glass(15, 400, 206, 46, 23, { mine: true }); k.icon('chat', 66, 423, 21, C.lilac); k.t('Messages', 86, 429, 18, 650, C.lilac); k.glass(231, 404, 66, 40, 20, { glow: false }); k.icon('add', 254, 424, 19); k.t('1', 275, 430, 16, 500); k.glass(307, 404, 66, 40, 20, { glow: false }); k.icon('cal', 330, 424, 18); k.t('0', 350, 430, 16, 500);
    const rows = [['Z', 'Zoya', 'Talk to Nandini. She did my practice round.', 'now', came], ['J', 'Jobin', 'is that the farewell shirt??', '12m', 0], ['M', 'Manpreet', 'all the best. carry a banana', '26m', 0]]; let y = 460; if (!came) rows.shift();
    for (const [a, n, s, w, fresh] of rows) { if (fresh) k.glass(8, y, 374, 98, 26, { mine: true }); k.ring(47, y + (fresh ? 49 : 40), 29, a); k.t(n, 90, y + 31, 18.5, fresh ? 700 : 600); k.t(w, 366, y + 31, 14.5, 400, fresh ? C.lilac : 'rgba(255,255,255,.86)', 'right'); const L = k.lines(s, 278, 17.5); L.slice(0, 2).forEach((q, i) => k.t(q, 90, y + 55 + i * 23, 17.5, fresh ? 500 : 400, fresh ? C.white : 'rgba(255,255,255,.80)')); y += fresh ? 106 : 82; }
    k.bar('chat'); k.home();
  },
  // 6:15 pm, her page. up: how far it has been scrolled
  hostpage(k, { up = 0 }) {
    const s = k.g.getTransform().a, g = k.g; if (!sheet) { sheet = document.createElement('canvas'); sheet.width = W * s; sheet.height = 1100 * s; const q = sheet.getContext('2d'); q.scale(s, s); herPage(new Kit(q)); } k.black(); g.drawImage(sheet, 0, up * s, W * s, H * s, 0, 0, W, H);

    const a = g.createLinearGradient(0, 0, 0, 116); a.addColorStop(0, up > 20 ? 'rgba(0,0,0,.96)' : 'rgba(0,0,0,0)'); a.addColorStop(0.36, up > 20 ? 'rgba(0,0,0,.9)' : 'rgba(0,0,0,0)'); a.addColorStop(0.5, 'rgba(0,0,0,0)'); g.fillStyle = a; g.fillRect(0, 0, W, 116); k.status('6:15'); k.glass(14, 60, 40, 40, 20, { glow: false }); k.icon('back', 34, 80, 20); k.glass(336, 60, 40, 40, 20, { glow: false }); k.icon('dots', 356, 80, 19); k.home();
  },
  // 6:21 pm, the request; sent = she has not answered yet
  review(k, { sent = 0 }) {
    k.black(); k.status('6:21'); k.glass(14, 60, 40, 40, 20, { glow: false }); k.icon('back', 34, 80, 20); k.t(sent ? 'Request sent' : 'Review and send', W / 2, 87, 20, 700, C.white, 'center');
    k.glass(12, 118, 366, 200, 26, { glow: false }); if (PIC.cup) pic(k, PIC.cup, 28, 136, 52, 52, 15, 0); k.t('Nandini', 94, 158, 21, 650); k.t('Placement interviews', 94, 182, 16, 400, 'rgba(255,255,255,.86)'); const g = k.g; g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(28, 206, 334, 1); k.icon('phone', 42, 236, 21, C.mark); k.t('Voice call, 30 min', 66, 242, 19, 500); k.t('₹299', 360, 242, 20, 700, C.white, 'right'); k.icon('clock', 42, 281, 21, C.mark); k.t('Today, 9:00 pm', 66, 287, 19, 500);
    k.t('Note for Nandini', 26, 356, 16, 500, 'rgba(255,255,255,.86)'); k.glass(12, 370, 366, 112, 24, { glow: false }); k.para('I talk too fast when I’m scared. Please don’t be nice.', 30, 409, 330, 20.5, 29, 500, C.white);
    k.para('Nothing is paid until Nandini accepts.', W / 2, 522, 340, 17, 23, 400, 'rgba(255,255,255,.86)', 'center');
    if (sent) { k.glass(15, 554, 360, 60, 30, { mine: true }); k.icon('clock', 112, 584, 21, C.lilac); k.t('Waiting for host', 132, 590.500, 19.5, 650, C.lilac); } else { k.solid(15, 554, 360, 60, 30, C.purple); k.t('Send request', W / 2, 591, 19.5, 650, C.white, 'center'); } k.home();
  },
  // 6:25 pm, her answer
  yes(k) { k.black(); k.status('6:25'); chatTop(k, 'Nandini', 'N'); k.glass(12, 116, 366, 66, 22); k.icon('cal', 41, 149, 22, C.mark); k.t('Accepted', 68, 145, 16.500, 650); k.t('Voice call, today, 9:00 pm', 68, 167, 15, 400, C.soft); bubbles(k, [['time', 'Today 6:21 pm'], ['me', 'I talk too fast when I’m scared. Please don’t be nice.'], ['time', 'Today 6:25 pm'], ['you', 'Yes. Bring the question you’re most afraid of.']], 200, 21); chatFoot(k); },
  // nine o'clock
  call(k, { clock = '9:05', left = '24:12', ring }) {
    k.black(); k.status(clock); if (!ring) { k.glass(14, 64, 130, 42, 21); const g = k.g; g.fillStyle = C.red; g.beginPath(); g.arc(35, 85, 5.500, 0, 7); g.fill(); k.t('Recording', 49, 91, 17, 600); const w = k.w(`${left} left`, 17, 600) + 32; k.glass(376 - w, 64, w, 42, 21); k.t(`${left} left`, 376 - w / 2, 91, 17, 600, C.white, 'center'); }
    k.ring(W / 2, 306, 90, 'N', { wd: 5, img: PIC.cup }); k.t('Nandini', W / 2, 458, 34, 600, C.white, 'center', FRA, -0.01); k.t(ring ? 'Ringing…' : 'Voice call', W / 2, 489, 18, 400, C.soft, 'center');
    [['mute', 92, 'Mute'], ['speaker', 195, 'Speaker'], ['end', 298, 'End']].forEach(([n, x, l]) => { if (n === 'end') k.solid(x - 34, 636, 68, 68, 34, '#E5383B'); else k.glass(x - 34, 636, 68, 68, 34); k.icon(n, x, 670, 27); k.t(l, x, 728, 14.500, 400, C.soft, 'center'); }); k.home();
  },
  // other hosts
  explore(k, { on = 0 }) {
    k.black(); k.status('9:34'); k.t('Explore hosts', 18, 98, 28, 700); const names = ['All', 'Home Chef', 'Music Teacher', 'Language Tutor'], sel = on + 1; let x = 14 - [0, 30, 150][on]; for (const [i, n] of names.entries()) { const w = k.w(n, 16.5, 550) + 30; k.glass(x, 118, w, 40, 20, { mine: i === sel, glow: false }); k.t(n, x + 15, 144, 16.5, 550, i === sel ? C.lilac : 'rgba(255,255,255,.86)'); x += w + 8; }
    const A = [['bowls', 'Rukhsana', 'Home Chef · Hindi, Urdu', 'Dal that doesn’t taste of hostel', '₹149'], ['sea', 'Joseph', 'Music Teacher · Malayalam, English', 'Three chords. One song. By Friday.', '₹249'], ['flowers', 'Selvi', 'Language Tutor · Tamil, English', 'Enough Tamil for the bus and the landlord', '₹199']]; let y = 174;
    for (let q = 0; q < 3; q++) { const [im, n, s, l, p] = A[(on + q) % 3], hot = !q, L = k.lines(l, 326, 21, 550), h = 128 + L.length * 27 + 34; k.glass(12, y, 366, h, 26, { mine: hot, glow: hot }); if (PIC[im]) pic(k, PIC[im], 28, y + 18, 60, 60, 17, 0); k.t(n, 102, y + 43, 22, 650); k.t(s, 102, y + 67, 15.8, 450, 'rgba(255,255,255,.86)'); L.forEach((t, i) => k.t(t, 28, y + 112 + i * 27, 21, 550, C.white)); const yy = y + 112 + L.length * 27 + 8; k.t('Voice call', 28, yy, 17, 450, 'rgba(255,255,255,.86)'); const w = k.w(' / 30 min', 15.5); k.t('/ 30 min', 360, yy, 15.5, 400, 'rgba(255,255,255,.86)', 'right'); k.t(p, 356 - w, yy, 18.5, 700, C.white, 'right'); y += h + 12; }
    const g = k.g, a = g.createLinearGradient(0, 700, 0, 790); a.addColorStop(0, 'rgba(0,0,0,0)'); a.addColorStop(1, '#000'); g.fillStyle = a; g.fillRect(0, 700, W, 144); k.bar('search'); k.home();
  },
  // 10:50 pm, The Floor
  floor(k, { n = 4 }) {
    k.black(); k.status('10:50'); k.glass(14, 60, 40, 40, 20); k.icon('back', 34, 80, 20); k.t('The Floor', W / 2, 79, 19, 700, C.white, 'center'); k.t('Anonymous room', W / 2, 99, 14, 400, C.soft, 'center'); k.glass(336, 60, 40, 40, 20); k.icon('dots', 356, 80, 19);
    let y = 128; [['Slow Geyser', 'interview at 10. who else is awake for no reason'], ['Extra Pickle', 'me. my interview was in 2019'], ['Wet Umbrella', 'eat before you go. hungry people say strange things'], ['Loose Button', 'noted. buying bananas']].slice(0, n).forEach(([who, s], i) => { const me = i === 3; if (!me) { k.t(who, 24, y + 14, 16, 600, ['#F0B9A0', '#A9D6B8', '#A9C6F2'][i]); y += 23; } const L = k.lines(s, 278, 20), w = Math.max(...L.map((q) => k.w(q, 20))) + 32, h = L.length * 27 + 18, x = me ? W - 14 - w : 16; k.glass(x, y, w, h, 22, { mine: me, glow: false }); L.forEach((q, j) => k.t(q, x + 16, y + 29 + j * 27, 20, 400, me ? C.lilac : C.white)); y += h + 18; if (me) k.t('You are Loose Button here', W - 16, y + 2, 13.500, 400, C.dim, 'right'); }); chatFoot(k);
  },
  // morning, the turn
  zoya(k, { n = 5 }) { k.black(); k.status('6:52'); chatTop(k, 'Zoya', 'Z'); bubbles(k, [['time', 'Today 6:51 am'], ['you', 'So??'], ['me', 'Dengue.'], ['you', 'What'], ['me', 'Will explain. Do you have an iron?'], ['you', 'Hostel iron died in August. Ask Manpreet.']].slice(0, n + 1), 122, 21); chatFoot(k); },
  // the Mini: everything but the film itself, which is drawn behind it
  mini(k) {
    const g = k.g; g.clearRect(0, 0, W, H); let a = g.createLinearGradient(0, 0, 0, 190); a.addColorStop(0, 'rgba(0,0,0,.82)'); a.addColorStop(0.55, 'rgba(0,0,0,.5)'); a.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = a; g.fillRect(0, 0, W, 190); a = g.createLinearGradient(0, 300, 0, 600); a.addColorStop(0, 'rgba(0,0,0,0)'); a.addColorStop(0.36, 'rgba(0,0,0,.42)'); a.addColorStop(0.68, 'rgba(0,0,0,.88)'); a.addColorStop(1, 'rgba(0,0,0,.94)'); g.fillStyle = a; g.fillRect(0, 300, W, 544); k.status('7:05'); k.t('Minis', 20, 92, 24, 700);
    [['heart', 360], ['chat', 416], ['send', 472]].forEach(([n, y]) => { k.glass(334, y - 22, 44, 44, 22, { glow: false }); k.icon(n, 356, y, 22); }); k.ring(42, 520, 23, 'M', { wd: 2.800, size: 16 }); k.t('manpreet', 76, 526, 19, 650); k.para('No iron in the hostel? Pateela zindabad.', 20, 572, 300, 20, 27, 500, C.white);
    k.glass(10, 630, 370, 104, 24); k.t('zoya', 26, 662, 16, 650, C.lilac); k.t('he is not joking, it works', 26 + k.w('zoya ', 16, 650) + 4, 662, 16.500); k.t('jobin', 26, 692, 16, 650, C.lilac); const jx = 26 + k.w('jobin ', 16, 650) + 4; k.t('my shirt now has a map of the', jx, 692, 16.500); k.t('pateela', 26, 717, 16.500); k.bar('play'); k.home();
  },
  // Moments: first blurred, then clear
  moments(k, { open = 0, pics = [] }) {
    k.black(); k.haze(384, 330, 170, 0.28); k.status('7:40'); k.mark(30, 86, 26); k.t('Moments', 52, 97, 30, 700); k.glass(12, 116, 366, 94, 28); if (open) { k.solid(26, 128, 50, 70, 12, '#222'); pics[3] && pic(k, pics[3], 26, 128, 50, 70, 12, 0); k.t('Yours is in', 92, 158, 21, 700); k.t('Now you see your club’s.', 92, 183, 16.5, 400, 'rgba(255,255,255,.8)'); } else { k.ring(56, 163, 28, '', { wd: 4 }); k.icon('cam', 56, 163, 22); k.t('Your Moment is open', 98, 158, 21, 700); k.t('Post yours to see your club’s.', 98, 183, 16.5, 400, 'rgba(255,255,255,.8)'); }
    [['Z', 'Zoya', '7:10 am'], ['J', 'Jobin', '6:30 am'], ['M', 'Manpreet', '7:02 am']].forEach(([a, n, w], i) => { const x = 12 + (i % 2) * 187, y = 224 + Math.floor(i / 2) * 270, cw = 179, ch = 260; k.solid(x, y, cw, ch, 24, '#1b1826'); if (pics[i]) pic(k, pics[i], x, y, cw, ch, 24, open ? 0 : 13); k.glass(x + 7, y + ch - 64, cw - 14, 57, 18, { glow: false }); k.g.beginPath(); k.g.arc(x + 29, y + ch - 35.5, 14, 0, 7); k.g.fillStyle = '#2a2736'; k.g.fill(); k.t(a, x + 29, y + ch - 30.5, 13.5, 600, C.white, 'center'); k.t(n, x + 50, y + ch - 39, 17, 650); k.t(`On time · ${w}`, x + 50, y + ch - 19, 13.5, 400, 'rgba(255,255,255,.88)'); });
    if (!open) { k.glass(26, 672, 338, 54, 27, { mine: true }); k.icon('cam', 122, 699, 21, C.lilac); k.t('Post your Moment', 144, 705.500, 19, 650, C.lilac); } k.barHome(); k.home();
  },
  // her phone, while a person on our team checks who she is
  selfie(k) { k.black(); k.status('6:14'); k.t('Your selfie', W / 2, 100, 24, 700, C.white, 'center'); const g = k.g; g.save(); g.beginPath(); g.ellipse(W / 2, 340, 118, 156, 0, 0, 7); g.fillStyle = '#17141f'; g.fill(); g.clip(); g.fillStyle = '#3a344c'; g.beginPath(); g.arc(W / 2, 320, 60, 0, 7); g.fill(); g.beginPath(); g.ellipse(W / 2, 500, 118, 104, 0, 0, 7); g.fill(); g.restore(); g.lineWidth = 5; g.strokeStyle = C.mark; g.beginPath(); g.ellipse(W / 2, 340, 124, 162, 0, 0, 7); g.stroke(); k.t('Live check done', W / 2, 560, 21, 600, C.green, 'center'); k.t('A person on our team looks at it next.', W / 2, 590, 16, 400, C.soft, 'center'); k.home(); },
  // somebody else's phone, far away
  other(k, { v = 0 }) { k.black(); k.solid(0, 0, W, H, 0, ['#17102e', '#101531', '#1c1030'][v % 3]); k.t('The Floor', W / 2, 150, 44, 700, C.white, 'center'); const L = [[0, 210], [1, 260], [0, 300], [0, 170], [1, 230], [0, 260]]; L.forEach(([me, w], i) => { k.solid(me ? W - 24 - w : 24, 210 + i * 92, w, 70, 34, me ? ['#8E78F2', '#7f8cf2', '#a57af0'][v % 3] : '#413a66'); }); },
  // somebody's phone beside their plate in the morning, with the name of its owner
  mine(k, { n = 'Zoya' }) { k.black(); k.solid(0, 0, W, H, 0, '#140d26'); k.ring(W / 2, 300, 104, n[0], { wd: 9, size: 92 }); k.t(n, W / 2, 520, 76, 700, C.white, 'center'); k.t('7:40', W / 2, 630, 60, 500, C.lilac, 'center'); },
  dark(k) { k.black(); },
};
let sheet = null; /** Nandini’s page, whole: longer than the screen */
function herPage(k) {
    const g = k.g; g.fillStyle = '#000'; g.fillRect(0, 0, W, 1100);
    if (PIC.cup) { g.save(); g.beginPath(); g.rect(0, 0, W, 190); g.clip(); g.globalAlpha = 0.42; g.drawImage(PIC.cup, -20, -120, 430, 430); g.restore(); const b = g.createLinearGradient(0, 40, 0, 190); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, '#000'); g.fillStyle = b; g.fillRect(0, 40, W, 152); }
    k.solid(W / 2 - 48, 92, 96, 96, 26, '#000'); if (PIC.cup) pic(k, PIC.cup, W / 2 - 44, 96, 88, 88, 23, 0); k.t('Nandini', W / 2, 222, 32, 600, C.white, 'center', FRA, -0.01); k.t('@nandini_room9', W / 2, 246, 15.5, 400, C.soft, 'center');
    k.glass(12, 266, 366, 236, 26, { glow: false }); k.solid(28, 283, 134, 32, 11, 'rgba(38,120,78,.55)'); k.icon('check', 45, 299, 17, C.green, 2.3); k.t('Verified host', 60, 305, 15, 600, C.green); k.t('Placement interviews,', 28, 347, 21, 650); k.t('as they really go', 28, 373, 21, 650); k.para('Ten interviews said no. Room 9 said yes. Ask me about all eleven.', 28, 402, 334, 17.5, 23.5, 400, 'rgba(255,255,255,.88)'); k.t('College Senior · English, Hindi, Marathi', 28, 459, 16, 450, 'rgba(255,255,255,.86)'); k.t('Online sessions only', 28, 484, 15.5, 600, C.lilac);
    k.glass(12, 514, 366, 178, 26, { glow: false }); [['Chat', '₹199'], ['Voice call', '₹299'], ['Video call', '₹349']].forEach(([n, p], i) => { const y = 553 + i * 54; k.t(n, 30, y, 19, 500); const w = k.w('/ 30 min', 15.5); k.t('/ 30 min', 360, y, 15.5, 400, 'rgba(255,255,255,.86)', 'right'); k.t(p, 354 - w, y, 20, 700, C.white, 'right'); if (i < 2) { g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(30, y + 20, 330, 1); } });
    k.solid(15, 708, 360, 56, 28, C.purple); k.t('Book a session', W / 2, 742.500, 19, 650, C.white, 'center'); k.t('Reviews', 28, 812, 20, 650); k.para('Only people who have booked Nandini can write here.', 28, 840, 330, 16, 22, 400, 'rgba(255,255,255,.86)');
}
function floorCard(k, x, y, w, h) { const g = k.g; k.glass(x, y, w, h, 26); g.save(); k.rr(x + 1, y + 1, w - 2, h - 2, 25); g.clip(); const a = g.createRadialGradient(x + w * 0.56, y + h, 5, x + w * 0.56, y + h, 170); a.addColorStop(0, 'rgba(140,118,230,.75)'); a.addColorStop(1, 'rgba(70,50,150,0)'); g.fillStyle = a; g.fillRect(x, y, w, h); for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const px = x + 8 + i * 29 + r * 13, py = y + h - (r ? 17 : 29) + ((i * 7) % 5) * 1.8, s = r ? 8.500 : 7; g.fillStyle = r ? '#0a0812' : '#2b2160'; g.beginPath(); g.arc(px, py, s, 0, 7); g.fill(); g.beginPath(); g.ellipse(px, py + s * 2.900, s * 2.100, s * 1.900, 0, 0, 7); g.fill(); } g.restore(); k.t('The Floor', x + 17, y + 34, 21, 700); k.t('Rooms of up to 50 people', x + 17, y + 56, 14.500, 500, 'rgba(255,255,255,.78)'); k.glass(x + w - 102, y + 15, 88, 36, 18, { strong: true }); k.t('Step in', x + w - 58, y + 38.500, 15.500, 600, C.white, 'center'); }
function pic(k, img, x, y, w, h, r, blur) { const g = k.g; g.save(); k.rr(x, y, w, h, r); g.clip(); const s = Math.max(w / img.width, h / img.height) * (blur ? 1.25 : 1); if (blur) { // small and back up again: a soft blur without filters, which some phones lack
  const t = document.createElement('canvas'); t.width = 9; t.height = 13; const q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(img, 0, 0, 9, 13); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(t, x - w * 0.1, y - h * 0.1, w * 1.2, h * 1.2); } else g.drawImage(img, x + (w - img.width * s) / 2, y + (h - img.height * s) / 2, img.width * s, img.height * s); g.restore(); }

export class Screen {
  constructor(scale = 2, aniso = 8) { this.c = document.createElement('canvas'); this.c.width = W * scale; this.c.height = H * scale; this.g = this.c.getContext('2d'); this.k = new Kit(this.g); this.scale = scale; this.key = ''; const t = (this.tex = new THREE.CanvasTexture(this.c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  /** true if the picture changed */
  show(name, state = {}) { const key = name + JSON.stringify(state, (k, v) => (k === 'pics' ? v.length : v)); if (key === this.key) return false; this.key = key; this.g.setTransform(this.scale, 0, 0, this.scale, 0, 0); this.g.globalAlpha = 1; DRAW[name](this.k, state); this.tex.needsUpdate = true; return true; }
}
export const SCREENS = Object.keys(DRAW);
