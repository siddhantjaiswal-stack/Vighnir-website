import { keepPlace } from '../../shared/place.ts';
import { follow, leaps, sways, rise } from '../../shared/follow.ts';
import { stretch, onDevice, windowHeight } from '../../shared/length.ts';
import { arrive } from '../../shared/arrive.ts';
// Scroll to story time, words on the table, the loop.
import { clamp, lerp, smooth, smoother, span } from '../gfx/util.js';
import { WORDS } from './keys.js';
import PACE from './pace.json';
import { state } from '../form.js';

// PACE: [story time, screens of scrolling]. Turns are short, stops are long.
const LAST = PACE.at(-1)[0], LONG = PACE.at(-1)[1];
const toTime = (s) => { let i = 1; while (i < PACE.length - 1 && s > PACE[i][1]) i++; const [a, x] = PACE[i - 1], [b, y] = PACE[i]; return lerp(a, b, (s - x) / (y - x)); };
// Where the words stand, the lens is shaded a little: [strength, from, to, 1 = from the foot to the top (0 = sideways, 2 = one corner), 1 = lighter instead of darker]
const SCRIM = {
  hero: [.44, .56, .10, 0], s1: [.70, .62, .24, 0], s2: [.54, .42, .66, 2, 1], s3: [.78, .74, .46, 2], s4: [.86, .66, .34, 0], s5: [.66, .72, .40, 2], s6: [.45, .46, .86, 0], s7: [.4, .6, .1, 0], s8: [.34, .35, .85, 1], s9: [.45, .5, .92, 0], answers: [.60, .92, .5, 0], join: [.26, .50, .12, 0, 1] };
const SCRIM_TALL = { hero: .80, s1: .88, s2: .4, s3: .62, s4: .82, s5: .5, s6: .3, s7: .3, s8: .4, s9: .4, join: .3 };

export async function story(world, { small, lap, snd }) {
  const root = document.documentElement, $ = (q) => document.querySelector(q), track = $('#track'), ans = $('#answers'), join = $('#join'), bar = $('#bar');
  const scenes = Object.keys(WORDS).map((id) => ({ id, el: $('#' + id), w: $('#' + id + ' .words'), k: WORDS[id], x: null, o: null })); const waits = [...document.querySelectorAll('[data-at]')].map((el) => ({ el, at: +el.dataset.at })), ask = { el: $('#ask'), at: 8.86 }; waits.push(ask);
  let vh = innerHeight, vw = innerWidth, ratio = 1, m = {}, u = vh; /* u: the pixels of scrolling for one screen of the scenes */ const still = location.hash === '#still';
  const cap = small ? 2 : 2; let q = 1, empty = true; // empty: the canvas has a new size and nothing on it yet
  function measure() {
    vh = windowHeight(); vw = innerWidth; u = vh * stretch(); track.style.height = `${Math.round(LONG * u + vh)}px`; const y = scrollY; m = { end: LONG * u, ansIn: ans.getBoundingClientRect().top + y, joinTop: join.getBoundingClientRect().top + y, lastLine: ans.querySelector('dl').getBoundingClientRect().bottom + y - 16, max: root.scrollHeight - vh }; m.up = Math.max(m.joinTop - vh * .8, m.lastLine - vh * .13); // the morning comes when the last answer has gone, never under it
    ratio = Math.min(devicePixelRatio || 1, cap) * q; const big = (vw * vh * ratio * ratio) / 5.4e6; if (big > 1) ratio /= Math.sqrt(big); const H = $('#world').clientHeight || vh; world.st.words = Object.fromEntries(['hero', 's1'].map((k) => { const w = $(`#${k} .words`), foot = w.offsetTop + w.offsetHeight; return [k, { foot, seen: vh, end: 1 - foot / H }]; })); /* the pictures of the phone begin under the words, see fit in world.js */ world.resize(vw, H, ratio); empty = true;
  }
  /** scroll position in pixels -> story time */
  const time = (y) => { if (y <= m.end) return toTime(y / u); if (y <= m.ansIn) return lerp(LAST, 11.7, (y - m.end) / Math.max(1, m.ansIn - m.end)); const up = m.up, dawn = vw / vh < .8 ? Math.max(vh * .1, Math.min(vh * .30, m.joinTop - up)) : vh * .32; /* on a phone it is day when the form has reached its place */ if (y <= up) return lerp(11.7, 13.0, (y - m.ansIn) / Math.max(1, up - m.ansIn)); return lerp(13.0, 13.9, clamp((y - up) / dawn)); };
  if (still) root.classList.add('bare'); measure(); let t = time(scrollY);
  if (!still) keepPlace(() => [m.end, m.ansIn]);
  const far = leaps(), sway = sways([.52, 1.97, 2.66, 3.43, 4.12, 4.69, 6.17, 7.51, 8.5, 9.39, 10.28], 11.26);
  await world.ready(); lap('pictures loaded'); if (window.clubLate) return;
  addEventListener('resize', () => { if (innerWidth !== vw || Math.abs(windowHeight() - vh) > 120) measure(); });
  addEventListener('load', measure); setTimeout(measure, 300); onDevice(() => { if (root.classList.contains('live')) measure(); });

  // Words stand on the table and travel with it. They are there or not there: when their place has come they show within a quarter of a second,
  // when it goes they are gone at once. So nobody who stops on the way finds half a heading, or yesterday's over today's picture.
  const IN = .80, OUT = .12;
  function words(t, y) {
    let cur = 'hero', best = -1, on = null; for (const s of scenes) { const [a, b, c, d] = s.k, slide = b - a > .15 || s.id === 'hero', slideOut = d - c > .15; let x = 0, lift = 0;
      const show = t >= (slide ? lerp(a, b, IN) : a) && t <= (s.id === 's9' ? 11.7 : slideOut ? lerp(c, d, OUT) : c);
      if (t < b && slide) x = 1 - smoother(t, a, b); else if (t > c && slideOut) x = -smoother(t, c, d); if (s.id === 's9' && y > m.end) lift = m.end - y; /* the last words leave upwards, with the page */ if (show) lift += rise(t, slide ? lerp(a, b, IN) : a, slideOut ? lerp(c, d, OUT) : c);
      const w = t < a || t > d ? -1 : 1 - Math.abs(x) - (show ? 0 : .001); if (w > best) { best = w; cur = s.id; } const px = Math.round(x * vw * 1.08 * 2) / 2, key = px + '|' + lift; if (key !== s.x && (show || s.o)) { s.w.style.translate = `${px}px ${lift}px`; s.x = key; }
      const o = show && !still ? 1 : 0; if (o !== s.o) { s.el.classList.toggle('on', !!o); s.o = o; } if (show) on = s; }
    for (const w of waits) { const on = t >= w.at; if (w.on !== on) { w.el.classList.toggle('wait', !on); w.on = on; } }
    if (t > 11.26) cur = t > 13.4 ? 'join' : 'answers'; return cur;
  }
  const low = ([a, b], id) => { const e = world.st.words[id].end, d = Math.min(0, e - .045 - a); return [a + d, b + d]; }; // the shade reaches as far down as the words do
  function scrim(t, cur, y) {
    let strength = 0, S = SCRIM[cur]; const s = scenes.find((q) => q.id === cur); if (s) { const [a, b, c, d] = s.k; strength = Math.min(s.id === 'hero' ? 1 : smooth(t, lerp(a, b, .52), lerp(a, b, .80)), 1 - smooth(t, lerp(c, d, .16), lerp(c, d, .5))); } else strength = cur === 'join' ? smooth(t, 13.4, 13.8) : smooth(t, 11.2, 11.6) * (1 - smooth(t, 13.05, 13.5));
    const v = world.tall && cur !== 'answers'; const box = v ? [SCRIM_TALL[cur], ...(cur === 's1' ? low([.45, .54], cur) : cur === 'hero' ? low([.36, .44], cur) : [.46, .72]), 1] : S; world.st.scrim = [box[0] * strength, box[1], box[2], box[3]]; if (world.tall && cur === 'answers') { const q = (y - m.end) / Math.max(1, m.ansIn - m.end); world.st.scrim = [.88 * (1 - smooth(t, 13.05, 13.5)), q + .20, q - .10, 1]; } /* the dark comes up with the heading */ world.st.scrimC = S[4] ? [.86, .87, .86] : [.012, .008, .018];
  }
  let calmly = 1, raf = 0, calm = 0, odd = false, seen = -1; const next = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };
  const joinWords = join.querySelector('.words'); let joinO = null; let prev = performance.now(), slow = 0, n = 0, good = 0, dark = null, needle = .115; 
  function frame(now) {
    if (document.hidden) { prev = now; return; } next(); // when nobody scrolls, every second picture is enough for steam and lamp light
    if (scrollY !== seen || state.focus || state.joined) { seen = scrollY; calm = now; } const resting = now - calm > 1800 && world.done; if (resting && (odd = !odd) && !empty) return; const dt = Math.min(.1, (now - prev) / 1000); prev = now;
    // If this machine is too slow for the full sharpness, take a little away, once or twice. Always before the picture is drawn: another size empties the canvas, and drawn after it an empty page would be shown for a moment.
    // At rest every second picture is left out on purpose (above): those do not count as slow.
    if (now > 4000 && !resting) { n++; if (dt > .031) slow++; if (n > 90) { /* only when it really stutters, never under .7, and it comes back */ if (slow > 50 && q > .7) { q = Math.max(.7, q * .87); good = -4; measure(); } else if (slow < 4 && q < 1 && ++good > 3) { q = Math.min(1, q / .87); good = 0; measure(); } n = slow = 0; } }
    const goal = time(scrollY); t = far(Math.abs(goal - t) > 3) ? goal : t + (goal - t) * follow(1 - Math.exp(-dt * 11), dt * 1000); if (Math.abs(goal - t) < .0004) t = goal; snd.measure({ pace: PACE, ans: [(m.ansIn - m.end) / vh, (m.up - m.end) / vh] }); snd.at(t); snd.sent(state.joined); snd.focus(state.focus);
    const cur = words(t, scrollY); scrim(t, cur, scrollY); bar.classList.toggle('first', scrollY < u * .35); const [ma, mb, mc, md] = WORDS.s2, isDark = t > 13.38 || (t > lerp(ma, mb, .62) && t < lerp(mc, md, .5)); calmly += ((scenes.some((q) => q.o) ? 1 : 0) - calmly) * (1 - Math.exp(-dt * 9)); const calmNow = calmly; world.st.cap = t > 13.0 ? (isDark ? lerp(.70, .30, smooth(t, 13.45, 13.9)) : .6 * smooth(t, 13.0, 13.1)) : t > 11.26 ? 0 : lerp(isDark ? .55 : .60, isDark ? .30 : .22, calmNow); world.st.capC = isDark ? [.86, .87, .86] : [.012, .008, .018]; if (isDark !== dark) { bar.classList.toggle('dark', isDark); dark = isDark; } bar.classList.toggle('over', scrollY > m.end + 4 && (scrollY < m.lastLine || scrollY > m.joinTop + 40));
    const jo = world.tall || t > 13.42; if (jo !== joinO) { joinWords.classList.toggle('wait', !jo); joinO = jo; } // the last words wait for the daylight they stand in
    world.st.joined = state.joined; if (t > 13.2) { const g = state.joined ? .70 : state.focus ? .115 : .115 + .012 * Math.sin(now / 1900) + .006 * Math.sin(now / 700); needle += (g - needle) * (1 - Math.exp(-dt * (state.joined ? 2.2 : 6))); world.st.needle = needle; } else { needle = .115; world.st.needle = undefined; }
    const d0 = performance.now(); world.st.sway = sway(t); world.draw(t, now); empty = false; if (location.hash === '#debug' && (dt > .05 || performance.now() - d0 > 30)) lap(`slow at ${t.toFixed(2)}: frame ${Math.round(dt * 1000)}, draw ${Math.round(performance.now() - d0)}, at`);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { prev = performance.now(); next(); } });
  document.querySelectorAll('a[href="#join"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); if (location.hash !== '#join') history.pushState(null, '', '#join'); scrollTo(0, m.joinTop + 2); arrive(document.getElementById('email')); }));
  document.querySelectorAll('a[href="#answers"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); scrollTo(0, scrollY + ans.querySelector('h2').getBoundingClientRect().top - 112); const h = ans.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }));
  document.querySelector('.logo').addEventListener('click', (e) => { e.preventDefault(); scrollTo(0, 0); }); $('#hero .btn').addEventListener('focus', () => { if (scrollY > u * .4) scrollTo(0, 0); });
  if (location.hash === '#join') scrollTo(0, m.joinTop); requestAnimationFrame((n) => { frame(n); lap('first frame'); root.classList.add('on'); const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 40)); const more = () => { if (document.hidden) return setTimeout(more, 500); if (world.work()) idle(more, { timeout: 160 }); else lap('everything ready'); }; setTimeout(more, 350); });
}
