import { keepPlace } from '../../shared/place.ts';
import { follow, leaps, sways, rise, ROUND } from '../../shared/follow.ts';
import { stretch, onDevice, windowHeight } from '../../shared/length.ts';
// Ties the scroll to the play, and decides when to draw: only when something changed, never when the page is hidden.
import * as THREE from 'three';
import { patchShadows, shared } from '../gfx/materials.js';
import { Pipeline } from '../gfx/pipeline.js';
import { Baker } from '../gfx/bake.js';
import { World } from '../world/index.js';
import { Play } from './play.js';
import { S, LEN, ORDER, WORDS } from './stops.js';
import { loadPics } from '../phone/screens.js';
import { PH } from '../phone/device.js';
import { step } from './track.js';
import { grade } from './grade.js';
import { live } from './form.js';
import { flat } from './flat.js';
import { page as soundPage } from '../../sound/for/hosts-table.js';
import { wide, tall as upright, NAMES, TAKEN_AT } from './stills.js';

const root = document.documentElement, query = new URLSearchParams(location.search), all = (s) => [...document.querySelectorAll(s)];

const told = new Set(), tell = (n, words) => { if (told.has(n)) return; told.add(n); for (const o of words) if (o.v > 0.5) for (const e of o.e.matches('p') ? [o.e] : o.e.querySelectorAll('h1,h2,p')) { const r = document.createRange(); r.selectNodeContents(e); const b = [...r.getClientRects()], x = b.map((q) => q.left), X = b.map((q) => q.right), y = b.map((q) => q.top), Y = b.map((q) => q.bottom); console.warn(`BOX ${n} ${e.matches('h1,h2,.say') ? 'h' : e.matches('.s') ? 's' : 'p'} ${[Math.min(...x), Math.min(...y), Math.max(...X), Math.max(...Y)].map(Math.round).join(' ')}`); } };

/** the page as a stage: how high a stop is, where the end begins, which words belong where */
class Stage {
  constructor() { this.secs = Object.fromEntries(all('[data-s]').map((s) => [s.dataset.s, s])); this.box = document.querySelector('.world'); this.answers = document.querySelector('.answers .inner'); this.form = document.querySelector('.end .inner'); this.words = []; this.measure(); document.addEventListener('focusin', (e) => { const o = this.words.find((q) => q.e.contains(e.target)); if (o && o.v !== 1) scrollTo(0, this.y(Math.max(0, (Math.max(0, o.a) + o.b) / 2))); }); }
  measure() {
    this.u = windowHeight(); this.long = stretch(); this.w = root.clientWidth; this.tall = this.w / this.u < 0.85; this.h = Math.max(this.u, this.box.clientHeight); this.words = [];
    for (const k of ORDER) { this.secs[k].style.height = `${LEN[k] * this.u * this.long}px`; for (const e of this.secs[k].querySelectorAll('.words')) { const [a, b] = this.tall && e.dataset.tall ? e.dataset.tall.split(' ').map(Number) : e.dataset.in ? [+e.dataset.in, +e.dataset.out] : WORDS[k]; this.words.push({ e, a: S[k] + a, b: S[k] + b }); } }
    this.end = this.at(this.secs.end.getBoundingClientRect().top + scrollY);
  }
  /** where the scroll is, in screens of the play; and back. A screen of the scenes is "long" screens of scrolling, one of the questions and the form is one */
  at(y) { const far = S.answers * this.u * this.long; return y <= far ? y / (this.u * this.long) : S.answers + (y - far) / this.u; }
  y(P) { return P <= S.answers ? P * this.u * this.long : (S.answers * this.long + P - S.answers) * this.u; }
  /** cuts the words in and out, like titles */
  title(P) { for (const o of this.words) { const v = step(P, o.a, o.a + 0.03) * (1 - step(P, o.b, o.b + 0.03)); const up = v ? rise(P, o.a, o.b) : o.up; if (up !== o.up) { o.up = up; o.e.style.translate = up ? `0 ${up}px` : ''; } if (v === o.v) continue; o.v = v; o.e.style.opacity = v; o.e.classList.toggle('on', v > 0.5); } const E = this.end, up = step(P, S.answers - 0.09, S.answers - 0.055) * (1 - step(P, E - 0.47, E - 0.42)), last = step(P, E - 0.28, E - 0.18); if (up !== this.up) { this.up = up; this.answers.style.opacity = up; } if (last !== this.last) { this.last = last; this.form.style.opacity = last; }
    const c = root.classList; c.toggle('onwall', P > S.answers - 0.09 && P < E - (this.tall ? 0.36 : 0.44)); /* on a tall screen the wall is behind the name for longer */ c.toggle('past', P > E + (this.tall ? 0.015 : 0.16)); c.toggle('nobtn', (!this.tall && P < 0.42) || P > E - 0.36); }
  /** until the world stands, the photograph of the stop */
  poster(P) { let k = 'first'; for (const n of ORDER) if (P > S[n] + 0.02) k = n; if (P > S.answers - 0.1) k = P < this.end - 0.4 ? '' : 'end'; if (k === this.shown) return; this.shown = k; this.box.style.background = k ? `#0B0614 url(${(this.tall ? upright : wide)[k]}) center/cover` : '#D2C9CE'; }
}

/** the camera goes round what it looks at, at most three metres away (story/shared/follow.ts) */
function round(c, sway) { if (!sway) return; const f = Math.min(3, c.focus), a = ROUND * sway; c.pos.add(new THREE.Vector3(Math.sin(a) * f, 0, (Math.cos(a) - 1) * f).applyQuaternion(c.quat)); c.quat.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(Math.sin(a) * f, c.focus + (Math.cos(a) - 1) * f))); }

export function start() {
  const snd = soundPage(); addEventListener('seat', (e) => snd.sent(e.detail)); document.getElementById('email')?.addEventListener('focus', () => snd.focus(true));
  const canvas = document.getElementById('world'); let gl = null; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) try { gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch { /* none */ }
  if (!gl) { snd.flat(); return flat(); } root.classList.add('stage');
  const stage = new Stage(), small = Math.min(innerWidth, innerHeight) < 700 || (matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 860);
  let show = null, dead = false, P = stage.at(scrollY); const give = () => { if (dead) return; dead = true; snd.flat(); flat(); for (const e of [stage.answers, stage.form]) e.style.opacity = ''; }; window.clubFlat = () => { if (!root.classList.contains('ready')) give(); return true; }; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); give(); });
  const stills = query.has('stills'), look = query.get('look')?.split('|').map((q) => q.split(':')); if (stills) root.classList.add('clean'); if (look) document.querySelector('.foot').style.visibility = 'hidden';
  if (!stills && !look) keepPlace(() => [stage.secs.answers.offsetTop]);
  const far = leaps(), sway = sways([S.letter - 0.08, S.host, S.host + 0.56, S.ask, S.nine + 0.37, S.pune + 0.05, S.others, S.floor, S.shirt, S.mini, S.club, S.answers - 0.15], S.answers);
  let last = -1, prev = performance.now(), pace = 16.7, slow = 16.7, calm = 0, since = 0, beat = 16.7, good = 0, hold = 3000, stepped = 0;
  const tick = (now) => {
    if (dead) return; requestAnimationFrame(tick); if (document.hidden) return; const dt = now - prev; prev = now;
    let target = stage.at(scrollY); if (stills) { const n = NAMES[Math.round((scrollY / (root.scrollHeight - innerHeight)) * (NAMES.length - 1))], [k, o] = TAKEN_AT[n]; target = (k === 'end' ? stage.end : S[k]) + o; if (show) { const c = n === 'taken' ? 0.999 : 0; if (show.play.claimed !== c) { show.play.claimed = c; show.dirty = true; } } }
    if (look) { const [k, o] = look[Math.round((scrollY / (root.scrollHeight - innerHeight)) * (look.length - 1))]; target = (k === 'end' ? stage.end : S[k]) + +o; if (!show) return; P = target; }
    if (far(Math.abs(target - P) > 2.2)) P = target - Math.sign(target - P) * 0.3; // a jump (a link, the End key) is a cut, not a race through the film
    const d = target - P; P = stills || look || Math.abs(d) * stage.u * stage.long < 0.6 ? target : P + d * follow(1 - Math.pow(0.81, dt / 16.7), dt); snd.measure({ end: stage.end }); snd.at(P); if (!show) { stage.title(P); stage.poster(P); return; }
    const { play, pipe } = show; since ||= now; const msg = stills || now - since > 1500 ? 1 : 0; let moved = P !== last || show.dirty || (!stills && live(play, now)); if (msg !== play.msg) { play.msg = msg; moved ||= P < 0.4; }
    // at rest the picture is refined; as many exposures per frame as this graphics card does without slowing down
    if (pipe.n > 1 && dt < 200) { pace += (dt - pace) * 0.2; if (pace < 17.6 && calm++ > 6) { pipe.reps = Math.min(small ? 2 : 3, pipe.reps + 1); calm = 0; } else if (pace > 21) { pipe.reps = 1; calm = -20; } }
    // too slow while moving: give away what one does not see first (see EASE), the size last; and take it back when there is room. beat: how often this screen shows a picture at all
    if (!moved && !pipe.busy && dt < 60) beat += (dt - beat) * 0.05;
    if (moved && dt < 200) { const b = Math.max(16.7, beat); slow += (dt - slow) * 0.06; good = slow < b * 1.06 ? good + dt : 0;
      if (slow > b * 1.18 && show.ease < EASE.length - 1 && now - since > 2500) { if (now - stepped < 8000 && good === 0) hold = Math.min(60000, hold * 2); show.easeTo(show.ease + 1); slow = b; stepped = now; }
      else if (good > hold && show.ease > show.least) { show.easeTo(show.ease - 1); good = 0; slow = b; stepped = now; } }
    if (moved) { play.cam = play.at(P, stage.w / stage.h); round(play.cam, sway(P)); grade(pipe.look, P, stage.end, stage.tall, play.claimed); if (pipe.sense(show.world.scene)) show.world.touch(); stage.title(P); if (stills && query.has('boxes')) tell(NAMES[Math.round((scrollY / (root.scrollHeight - innerHeight)) * (NAMES.length - 1))], stage.words); }
    if (moved || pipe.busy) pipe.frame(show.world.scene, play.cam, moved, show.lens, dt); last = P; if (show.dirty) { show.dirty = false; if (!root.classList.contains('ready')) { root.classList.add('ready'); setTimeout(() => { stage.box.style.background = ''; }, 800); /* the world fades in over the photograph */ } }
  };
  onDevice(() => { if (dead) return; stage.measure(); if (show) { show.play.end = stage.end; show.dirty = true; } });
  requestAnimationFrame(tick);
  build(gl, canvas, stage, small).then((s) => { if (dead) return; show = s; let was = stage.w; addEventListener('resize', () => { if (small && root.clientWidth === was) return; was = root.clientWidth; s.fit(); }); document.fonts.ready.then(() => s.fit()); if (query.has('dbg')) window.show = s; }).catch((e) => { console.error(e); give(); });
}

/** what a slow machine gives away, step by step: places in the lens, samples in the shadows, and only then size (never fewer samples at the edges: the graphics card would have to finish every program anew, one second). The moving and the resting picture always have the same size. */
const EASE = [{ taps: 28, fine: 14, size: 1 }, { taps: 16, fine: 9, size: 1 }, { taps: 14, fine: 7, size: 0.9 }, { taps: 14, fine: 6, size: 0.8 }];
const breathe = () => new Promise((r) => setTimeout(r));
/** waits until the graphics card has done what it was given: the loading screen is drawn by the same card, so never more than a little at a time */
const settle = (gl) => new Promise((ok) => { const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); const t = () => { if (f && !gl.isContextLost() && gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED) return void setTimeout(t, 4); if (f) gl.deleteSync(f); ok(); }; setTimeout(t); });
/** A program is only really finished by the graphics card when something is drawn with it for the first time. So every material is drawn once, tiny, a few at a time: as many as fit into about 50 ms */
async function warm(r, scene, targets, rest) {
  const cam = new THREE.PerspectiveCamera(), hidden = [], lamps = [], one = new Map(), L = 31; cam.layers.set(L);
  scene.traverse((o) => { if (o.isLight) { o.layers.enable(L); lamps.push(o); return; } if (!o.visible) { hidden.push(o); o.visible = true; } if (o.isMesh) for (const m of [o.material].flat()) { const k = `${m.id} ${!!o.isInstancedMesh} ${Object.keys(o.geometry.attributes)}`; if (!one.has(k)) one.set(k, o); } });
  const list = [...new Set(one.values())]; let n = 1; r.shadowMap.needsUpdate = false;
  for (const t of targets) for (let i = 0; i < list.length; ) {
    const part = list.slice(i, i + n), cull = part.map((o) => o.frustumCulled), t0 = performance.now(); i += n; for (const o of part) { o.layers.enable(L); o.frustumCulled = false; }
    r.setRenderTarget(t); r.render(scene, cam); r.setRenderTarget(null); part.forEach((o, k) => { o.layers.disable(L); o.frustumCulled = cull[k]; }); await rest(); const ms = performance.now() - t0; n = ms < 30 ? n * 2 : ms > 90 ? Math.max(1, n >> 1) : n;
  }
  for (const o of hidden) o.visible = false; for (const o of lamps) o.layers.disable(L);
}
async function build(gl, canvas, stage, small) {
  await Promise.all([loadPics(), document.fonts.load('400 17px "Inter Variable"', 'a₹'), document.fonts.load('700 17px "Inter Variable"', 'a₹'), document.fonts.load('600 30px "Fraunces Variable"', 'N')]);
  await window.clubOpen; /* the world is built once the page is open */
  patchShadows(small ? { search: 6, filter: 10, look: 6 } : { search: 10, filter: 18, look: 8 });
  const r = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false, alpha: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping;
  const rest = () => settle(gl), baker = new Baker(r, small ? 0.5 : 1), world = new World(r, baker, { small }), pipe = new Pipeline(r, { still: small ? 16 : 28 }), play = new Play(world, small); play.end = stage.end; play.layout(stage.tall); pipe.phone = world.phone; pipe.phoneSize = PH; await rest(); await baker.flush(rest);
  world.pm = new THREE.PMREMGenerator(r); world.scene.environment = world.dim = world.pm.fromScene(new THREE.Scene()).texture; await rest();
  // compiled for the kind of picture it is drawn into (not for the screen itself), or everything would be compiled a second time, one after the other, by the first picture
  pipe.size(64, 40, 1); r.setRenderTarget(pipe.mv); { const all = r.compileAsync(world.scene, new THREE.PerspectiveCamera()); r.setRenderTarget(null); await all; } await warm(r, world.scene, [pipe.one, pipe.mv], rest); await pipe.warm(rest); play.at(0, 1.6); world.touch(); await rest();
  const plain = (P) => () => { play.at(P, 1.6); world.scene.environmentIntensity = 1; world.phone.visible = false; }; world.envNight = await world.photographRoom(plain(S.nine - 0.3), rest); world.envDay = await world.photographRoom(plain(S.club + 0.4), rest);
  pipe.size(320, 200, 1); for (const P of [0.2, S.letter + 0.3, S.host + 0.3, S.host + 0.7, S.nine + 0.2, S.nine + 0.7, S.pune + 0.1, S.pune + 0.4, S.others + 0.2, S.others + 0.45, S.others + 0.7, S.floor + 0.66, S.shirt + 0.3, S.shirt + 0.52, S.mini + 0.4, S.mini + 0.7, S.club + 0.1, S.club + 0.4, S.answers + 0.2, stage.end - 0.3, stage.end]) { play.cam = play.at(P, 1.6); world.touch(); pipe.frame(world.scene, play.cam, true); await rest(); } // everything seen once, so that nothing stutters later
  // from here on: shadows only when something that casts them has moved
  pipe.lamps = world.L; pipe.sign = () => world.shirt.userData.u.uLay.value * 13.7;
  const show = { r, world, pipe, play, dirty: true, ease: small ? 1 : 0, least: small ? 1 : 0, lens: (x, y) => play.lens(x, y) };
  show.fit = () => { stage.measure(); play.end = stage.end; play.layout(stage.tall); const dpr = Math.min(devicePixelRatio, 2), px = stage.w * stage.h * dpr * dpr; show.base = Math.min(1, Math.max(Math.min(0.8, Math.sqrt(7e6 / px)), Math.sqrt((small ? 2.2e6 : 6e6) / px))); show.px = dpr; show.easeTo(show.ease); };
  show.easeTo = (k) => { const e = EASE[k]; show.ease = k; pipe.taps = e.taps; shared.uFine.value = e.fine; pipe.scale = Math.max(Math.min(show.base, 0.8), show.base * e.size); pipe.size(stage.w, stage.h, show.px); show.dirty = true; }; show.fit(); return show;
}
