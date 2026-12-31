/*
 * The start of the home page. scripts/story-build.mjs bundles this into one small script that stands in the page itself,
 * right after the empty screen (#veil), and runs before the first picture is painted. It draws one of the loading screens
 * (story/loading) and fetches the file of that one only.
 *
 *   first view   the design's own still picture and first words, in plain HTML and CSS (story/veil/veil.mjs)
 *   the screen   one of the loading animations, seen for at least MIN, at most MAX; then it opens by itself, silent
 *   the world    the design builds its 3D world only after that (it waits for window.clubOpen), so that neither the
 *                animation nor its ending stands still while it does
 *
 * Classes on <html>: "veiled" (the loading screen is up: the page behind it has its night, story/veil/veil.mjs), "first" (the still picture),
 * "club-world" (the world, or the page of still pictures, is there), "veil-early" (the design's code never came: the plain page). The class "open" on #veil: the reader is in.
 */
import { load, pick } from '../loading/index.mjs';
import { GROUND } from '../loading/stage.mjs';

const MIN = 1000; // shorter and the animation is only a flash
const MAX = 1400; // with its ending (700 ms at most) it has had about 2 seconds
const WAIT = 1000; // its file has not come by then: the page opens without it
const LATE = 30000;

const veil = document.getElementById('veil'), html = document.documentElement;
const cfg = JSON.parse(veil.dataset.start);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

html.classList.add('first', 'veiled', ...(reduced ? cfg.calm : cfg.classes));
window.clubPlain = () => html.classList.remove('first', 'veiled', ...cfg.classes, ...cfg.calm);
/* The bars of a phone's browser take the loading screen's colour as long as it is there. */
const theme = document.querySelector('meta[name="theme-color"]'), own = theme?.content;
theme?.setAttribute('content', GROUND);

let go;
window.clubOpen = new Promise((ok) => { go = ok; });
/* A tab nobody looks at has nothing to keep smooth: it builds at once. */
if (document.hidden) go();

let animation = null, opened = false, ended = false, timer = 0;
const gone = () => {
  try { animation?.destroy(); } catch (e) { console.error(e); }
  animation = null;
  veil.remove();
  html.classList.remove('veiled');
  if (own) theme.content = own;
};
/* Until the animation's file is there, the screen is its ground colour alone (veil.mjs): the page does not show and then vanish again. */
load(pick()).then((m) => {
  if (opened) return;
  animation = m.mount(veil, { reduced });
}).catch((e) => { console.error(e); open(); });

/* Only the time counts in which the page is seen. */
let seen = 0, last = 0, since = null, pictured = false, lettered = false;
const count = () => { const now = performance.now(); if (!document.hidden) seen += now - last; last = now; };
const still = new Image();
still.src = cfg.still[matchMedia(cfg.tall).matches ? 1 : 0];
still.decode().catch(() => {}).then(() => { pictured = true; });
Promise.all(['600 30px "Fraunces Variable"', '400 16px "Inter Variable"', '700 16px "Inter Variable"'].map((f) => document.fonts.load(f))).catch(() => {}).then(() => { lettered = true; });

function open() {
  if (opened) return;
  opened = true;
  clearInterval(timer);
  removeEventListener('keydown', open, true);
  veil.classList.add('open');
  const end = () => {
    if (ended) return;
    ended = true;
    gone();
    requestAnimationFrame(() => requestAnimationFrame(go));
  };
  let done;
  try { done = animation?.finish(); } catch (e) { console.error(e); }
  Promise.resolve(done).then(end, end);
  setTimeout(end, 750);
  setTimeout(go, 1200); // a tab that went away meanwhile paints nothing
}
/* Whoever reaches for the keyboard wants the page. */
addEventListener('keydown', open, true);
requestAnimationFrame(() => {
  if (opened) return;
  last = performance.now();
  timer = setInterval(() => {
    count();
    if (!animation) { if (seen >= WAIT) open(); return; }
    const had = seen - (since ??= seen); // how long the animation has been seen
    /* The words of the page are all parsed once its foot is. */
    if (had >= MAX || (had >= MIN && pictured && lettered && document.querySelector('footer'))) open();
  }, 50);
});
document.addEventListener('visibilitychange', () => { last = performance.now(); });

const world = () => {
  if (!html.matches(cfg.ready)) return;
  html.classList.add('club-world');
  watch.disconnect();
};
const watch = new MutationObserver(world);
watch.observe(html, { attributes: true, attributeFilter: ['class'] });
world();

/* The design's code has not come at all: the page becomes the plain one, and that stays. */
let waited = 0;
const late = setInterval(() => {
  if (window.clubFlat || html.matches('.club-world')) return clearInterval(late);
  if (document.hidden || (waited += 1000) <= LATE) return;
  clearInterval(late);
  window.clubLate = true;
  window.clubPlain();
  html.classList.add('veil-early');
  document.head.insertAdjacentHTML('beforeend', `<style>${cfg.plain}</style>`);
}, 1000);
