import { keepPlace } from '../shared/place.ts';
import { follow, leaps, sways, swing } from '../shared/follow.ts';
import { stretch, onDevice } from '../shared/length.ts';
import * as THREE from 'three';
import { Picture, G } from './src/gl.js';
import { paintSurfaces } from './src/textures.js';
import { makeMaterials, make } from './src/materials.js';
import { World, ramp } from './src/world/index.js';
import { WIDE, TALL, cameraPath, curve, PROBES, CALM, SIDE, CALM_TALL, DEPTH, REACH, WORDS, OPENING, stopAt } from './src/story.js';
import { buildPhone } from './src/phone.js';
import { sheet, loadReal, LW } from './src/screens.js';
import { takePictures } from './src/pictures.js';
import { stage } from './src/show.js';
import { form } from './src/form.js';
import { plates } from './src/plates.js';
import { page as soundPage } from '../sound/for/day-street.js';

if (window.clubLate) { form(); await new Promise(() => {}); }
const doc = document.documentElement; const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; const small = Math.min(innerWidth, innerHeight) < 600; doc.classList.add('js'); if (reduced) doc.classList.add('still');
const FIX = parseFloat(doc.dataset.at ?? doc.dataset.plate) || null; // a held picture of a place that cannot be scrolled to
const wait = () => new Promise((r) => setTimeout(r, 0));
const words = stage({ reduced }); const snd = soundPage(), done = document.querySelector('.end-words'), heights = () => snd.measure({ high: [...document.querySelectorAll('.scene')].map((e, i) => e.offsetHeight / innerHeight / (i < 10 ? stretch() : 1)) }); addEventListener('resize', heights); addEventListener('load', heights); done.querySelector('input').addEventListener('focus', () => snd.focus(true)); const ui = form(); const tall = () => innerWidth / innerHeight < 0.9;
// until the world stands, and if it never can: held pictures of it, with the same words
const held = plates(tall); let world3d = false; const flat = reduced || !document.createElement('canvas').getContext('webgl2'); if (flat) { snd.flat(); doc.classList.add('flat'); } const hold = () => { if (world3d) return; const p = stopAt(words.progress()); snd.at(p); snd.sent(done.classList.contains('is-done')); words.show(p); held.show(p === 0.2 && !flat && !scrollY ? OPENING : p); }; words.hold(true); words.measure(); hold(); addEventListener('scroll', hold, { passive: true }); addEventListener('resize', () => { if (!world3d) { words.measure(); hold(); } });

const long = () => document.querySelector('main').style.setProperty('--long', stretch()); long(); onDevice(() => { long(); words.measure(); });
window.clubFlat = () => { if (!world3d) { doc.classList.add('flat'); snd.flat(); words.measure(); hold(); } return true; };
keepPlace(() => [...document.querySelectorAll('.scene')].slice(1, 11).map((e) => e.offsetTop));
const far = leaps(), sway = sways([0.8, 1.85, 2.98, 3.48, 4, 4.41, 4.98, 5.98, 6.97, 7.98, 8.98, 9.87], 10.56);
async function start() {
  const canvas = document.querySelector('#stage canvas'); const t0 = performance.now(), log = []; const lap = (n) => { log.push(n + ' ' + Math.round(performance.now() - t0)); };
  await Promise.all(['400 16px "Inter Variable"', '700 16px "Inter Variable"', '600 30px "Fraunces Variable"'].map((f) => document.fonts.load(f))); lap('fonts');
  if (!document.createElement('canvas').getContext('webgl2')) { doc.classList.add('nogl'); return; }
  const real = loadReal(); await window.clubOpen; /* the world is built once the page is open */
  let pic; try { pic = new Picture(canvas, { phone: small }); if (!pic.renderer.capabilities.isWebGL2) throw 0; } catch { doc.classList.add('nogl'); return; }
  make.taps = small ? 8 : 18; const T = paintSurfaces(pic.renderer, small); G.uNoise.value = T.noise; lap('paint'); await wait();
  const M = makeMaterials(T); const world = new World(pic, M, small); await world.build(); lap('world'); await wait();
  await real; if (window.clubLate) return; const sh = sheet(Math.min(3, Math.max(1.5, (tall() ? 300 : (innerHeight * 0.72) / 2.1667) / LW * pic.ratio * 1.35))); const tex = new THREE.CanvasTexture(sh.canvas); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; const phone = buildPhone(M, tex, -0.6); world.setPhone(phone);
  world.state(0); pic.lens(40, 0, 0); pic.scene.environment = G.uEnvB.value = world.skyLight(); world.sun(new THREE.Vector3(2, 8, -3), new THREE.Vector3(2, 7.6, -3.7)); pic.renderer.setRenderTarget(pic.main); await pic.renderer.compileAsync(pic.scene, pic.camera); lap('shaders'); await wait(); if (window.clubLate) return;
  const wide = cameraPath(WIDE), high = cameraPath(TALL); world.takeProbes(PROBES); lap('probes'); await wait(); const shots = await takePictures(pic, world, wide); if (window.DEBUG) window.SHOTS = shots; lap('pictures'); if (window.clubLate) return;
   const calm = curve(CALM, (k) => k.y), deep = curve(DEPTH, (k) => k.y), reach = curve(REACH, (k) => k.y), over = curve(CALM_TALL, (k) => k.y), side = curve(SIDE, (k) => k.y); const cam = { pos: new THREE.Vector3(), at: new THREE.Vector3() }; let isTall;
  // on the phone page the words stand over the phone: where they need more room (small screens, large type), the picture gives way
  let yieldBy = () => 0, seen0 = new Array(12).fill(2622); const top = new THREE.Vector3(), low = new THREE.Vector3(); // seen0: per section, how many rows of the phone's 2622 the window shows
  function give() {
    seen0 = seen0.map(() => 2622); if (!isTall) { yieldBy = () => 0; return; } const keys = [{ p: -1, y: 0 }]; const STOPS_AT = [[0, 'radio'], [1, 'radio'], [2, 'jar', 2.18], [3, 'bottle', 3.52], [4, 'tin', 4.46], [5, 'step', 5.26], [6, 'radio'], [7, 'radio'], [8, 'radio', 8.12], [9, 'radio']], begin = ([i, , from]) => Math.max(0, from ?? WORDS[i][1]), way = (gap) => Math.min(0.14, gap * 0.4); // it never gives way for two scenes at once
    for (const [n0, [i, name]] of STOPS_AT.entries()) { const foot = words.foot(i); if (foot === null) continue; const a = begin(STOPS_AT[n0]), z = WORDS[i][2], before = n0 ? WORDS[STOPS_AT[n0 - 1][0]][2] : -1, next = STOPS_AT[n0 + 1] ? begin(STOPS_AT[n0 + 1]) : 12; world.stand(name); phone.stand.updateMatrixWorld(true); const n = 17; if (i) keys.push({ p: a - way(a - before), y: 0 });
      for (let k = 0; k < n; k++) { const q = a + ((z - a) * k) / (n - 1); high(q, cam); pic.camera.position.copy(cam.pos); pic.camera.lookAt(cam.at); pic.lens(cam.fov, cam.sx, cam.sy); pic.camera.updateMatrixWorld(); if (i === 8) top.set(2.215, 8.02, -3.988); /* the paper on the wall */ else phone.root.localToWorld(top.set(0, 0.0757, 0)); top.project(pic.camera); keys.push({ p: q, y: Math.max(0, top.y - foot + 0.035) }); } keys.push({ p: z + way(next - z), y: 0 }); }
    keys.sort((a, b) => a.p - b.p); yieldBy = curve(keys, (k) => k.y);
    for (const [i, name, qs] of [[0, 'radio', [0, 0.5]], [1, 'radio', [1.1, 1.55]], [2, 'jar', [2.2]], [5, 'step', [5.3, 5.8]], [6, 'radio', [6.1, 6.8]], [9, 'radio', [9.1, 9.75]]]) { world.stand(name); phone.stand.updateMatrixWorld(true); for (const q of qs) { high(q, cam); pic.camera.position.copy(cam.pos); pic.camera.lookAt(cam.at); pic.lens(cam.fov, cam.sx, cam.sy - yieldBy(q)); pic.camera.updateMatrixWorld(); phone.root.localToWorld(top.set(0, 0.073, 0)).project(pic.camera); phone.root.localToWorld(low.set(0, -0.073, 0)).project(pic.camera); seen0[i] = Math.min(seen0[i], Math.round((2622 * (top.y + 1)) / (top.y - low.y))); } }
  }
  const size = () => { isTall = tall(); world.arrange(isTall); W0 = innerWidth; H0 = innerHeight; pic.size(box.clientWidth, box.clientHeight); words.measure(); give(); }; const box = document.querySelector('#stage'); let W0 = 0, H0 = 0; size(); addEventListener('resize', () => { if (innerWidth === W0 && Math.abs(innerHeight - H0) < 140 && matchMedia('(pointer: coarse)').matches) return; /* only the browser's bar came or went */ size(); rest = 0; seen = -1; });
  // the page opens on the street and goes in; whoever scrolls at once is there at once
  let open = reduced || scrollY > 20 ? 0 : OPENING, openAt = 0; const opening = (now, dt) => { if (!open) return 0; openAt ||= now; const t = (now - openAt - 60) / 1700, e = t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10); if (scrollY > 20) open *= Math.exp(-dt * 7); const o = open * (1 - e); if (t >= 1 || o > -0.0005) open = 0; return o; };
  let warm = false, cut = 0, lastY = -1, seen = -1, rest = 0, p = FIX ?? words.progress() + open, last = 0, slow = 0, frames = 0, good = 0, alive = true; const born = performance.now() + (open ? 500 : 0); addEventListener('visibilitychange', () => { alive = !document.hidden; if (alive) { last = 0; requestAnimationFrame(tick); } });
  function tick(now) {
    if (!alive) return; requestAnimationFrame(tick); const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; G.uTime.value = (now / 1000) % 4000; const goal = FIX ?? words.progress() + opening(now, dt); if (far(Math.abs(goal - p) > 1.1) && !cut && !reduced) cut = now; if (cut) { const t = (now - cut) / 170; pic.pFinal.u.uFade.value = t < 1 ? t : Math.max(0, 2 - t); if (t >= 1) p = goal; if (t >= 2) cut = 0; } else if (reduced) p = stopAt(goal); else if (p < 0 || FIX !== null) p = goal; else p += (goal - p) * follow(1 - Math.exp(-dt * 9), dt * 1000); if (Math.abs(goal - p) < 0.0004) p = goal; snd.at(p); snd.sent(done.classList.contains('is-done'));
    const lives = cut || open || now - born < 2600 || (p > 2.05 && p < 2.98 && !reduced) || (p > 4.66 && p < 4.93 && !reduced) || p > 10.9; rest = Math.abs(p - seen) > 1e-5 || lives || scrollY !== lastY ? 0 : rest + 1; seen = p; lastY = scrollY; if (rest > 3) return; // nothing moves: nothing is drawn
    /* first the size, then the picture: another size empties the canvas, and an empty page would be shown for a moment */ if (!reduced && now - born > 3000) { frames++; if (dt > 0.031) slow++; if (frames === 90) { /* sharpness is given away only when it really stutters, never under 1.25, and it comes back */ const full = Math.min(pic.maxRatio, Math.max(1, Math.sqrt(pic.maxPixels / (box.clientWidth * box.clientHeight)))); if (slow > 50 && pic.ratio > 1.25) { pic.ratio = Math.max(1.25, pic.ratio - 0.2); pic.size(box.clientWidth, box.clientHeight); good = -4; } else if (slow < 4 && pic.ratio < full - 0.01 && ++good > 3) { pic.ratio = Math.min(full, pic.ratio + 0.2); pic.size(box.clientWidth, box.clientHeight); good = 0; } frames = slow = 0; } } draw(now);
  }
  function draw(now) {
    const e = ui.state(now); world.state(p, { needle: e.needle, glad: e.glad }); (isTall ? high : wide)(p, cam); swing(cam.pos, cam.at, sway(p)); pic.camera.position.copy(cam.pos); pic.camera.up.set(0, 1, 0); pic.camera.lookAt(cam.at); pic.lens(cam.fov, cam.sx, cam.sy - yieldBy(p)); pic.camera.updateMatrixWorld(); world.sun(cam.pos, cam.at);
    const f = cam.pos.distanceTo(cam.at); pic.shared.uFocus.value = f * reach(p); pic.shared.uAper.value = deep(p) + (0.42 - deep(p)) * ramp(f, 1, 9);
    const b = pic.pFinal.u; b.uBurnK.value = (isTall ? over(p) : world.h.burn) * 0.5; b.uBurn.value.set(...(isTall ? [0.5, 0.88, 1.1, 0.27] : [side(p), calm(p), 0.36, 0.62]));
    const [name, st] = words.screen(p, now - born, { shots, tall: isTall, seen: seen0 }); if (sh.draw(name, st)) tex.needsUpdate = true; phone.glass.material.uniforms.uK.value = 0.35; phone.surface.uLight.value = 0.95 / world.h.expo; if (!warm) words.show(p); const c = words.calm(); if (c.at) b.uWords.value.set(...c.at); b.uWordsK.value = Math.min(1, c.k * 2.5); b.uSoft.value.set(isTall ? 0.2 : 0.17, isTall ? 0.09 : 0.24); pic.render();
  }
  { const at = p; warm = true; /* the words stand still meanwhile */ for (const q of [1.3, 1.86, 2.1, 2.5, 2.85, 3.3, 3.8, 4.2, 4.5, 4.8, 5.3, 6.1, 6.6, 7.4, 8.5, 9.4, 10.1, 10.45, 10.7, 11.3]) { p = q; draw(performance.now()); await wait(); } p = at; warm = false; lap('every place seen once'); } // behind the loading screen, so that nothing is made ready in the middle of a scroll
  if (window.clubLate) return; world3d = true; words.hold(reduced); if (reduced) p = stopAt(p); draw(performance.now()); lap('first'); doc.classList.add('ready'); if (window.DEBUG) console.warn(log.join(' | ') + ' | ' + JSON.stringify(pic.renderer.info.render) + ' prog ' + pic.renderer.info.programs.length + ' ' + words.anchors()); requestAnimationFrame(tick);
}
start();
