import { makeWorld } from './world.js';
import { story } from './story/story.js';
import { form } from './form.js';
import { page as soundPage } from '../sound/for/day-things.js';

const lap = (n) => { if (location.hash === '#debug') console.warn(n, Math.round(performance.now()), 'ms'); }; lap('script');
const root = document.documentElement, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
form(); if (window.clubLate) await new Promise(() => {}); const snd = soundPage();
function can3d() { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } }
async function start() {
  if (reduced || !can3d() || location.hash === '#flat') { root.classList.remove('live'); root.classList.add('flat'); snd.flat(); const { flat } = await import('./story/flat.js'); flat(); return; }
  root.classList.add('live');
  window.clubFlat = () => { if (root.classList.contains('on')) return true; root.classList.remove('live'); root.classList.add('flat'); document.getElementById('track').style.height = ''; snd.flat(); import('./story/flat.js').then(({ flat }) => flat()); return true; };
  try {
    await Promise.all(['500 20px "Inter Variable"', '700 20px "Inter Variable"', '600 40px "Fraunces Variable"'].map((f) => document.fonts.load(f, 'The Club 9')));
    const small = Math.min(screen.width, screen.height) < 700 || innerWidth < 700; await window.clubOpen; /* the world is built once the page is open */ const world = await makeWorld(document.getElementById('world'), { small }); lap('world built'); if (window.clubLate) return; await story(world, { small, snd, lap });
  } catch (e) { console.error(e); root.classList.remove('live', 'on'); root.classList.add('flat'); snd.flat(); const { flat } = await import('./story/flat.js'); flat(); }
}
start();
