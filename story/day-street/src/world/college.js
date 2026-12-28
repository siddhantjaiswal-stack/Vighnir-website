// The college, cut open like the hostel. Below, the class with the tube lights; the back bench is ours.
import * as THREE from 'three';
import { Batch, Room, box, rbox, cyl, plane, tube, sheetGeo, V, rng } from '../geo.js';
import { wall, painted, floorSheet, windowSet, tubeLight, fan } from './hostel.js';
import { canvasTexture } from '../textures.js';
import { make } from '../materials.js';

export const CO = { x0: 26.2, x1: 35.0, y: 0.6, h: 3.5, z: -6.4 }; export const BENCH = { x: 32.75, z: -2.35, top: 0.6 + 0.76 };
export function buildCollege(M) {
  const g = new THREE.Group(), s = new Batch('college'); const { x0, x1, y, h, z } = CO; const out = { bake: [0.05, 0, 0] };
  const Y = [y, y + h + 0.2], TOP = y + 2 * (h + 0.2); const wins = [[27.0, 28.6], [29.5, 31.1], [32.0, 33.6]];
  for (const x of [x0 - 0.12, x1 + 0.12]) s.add(M.concrete, box(0.24, TOP, -z + 0.2), { p: [x, TOP / 2, z / 2 - 0.1], bake: [0.2, 0, 0] }).add(M.cut, plane(0.24, TOP), { p: [x, TOP / 2, 0.004], bake: [0, 0, 0] });
  for (const yy of [...Y, TOP]) s.add(M.concrete, box(x1 - x0 + 0.48, 0.2, -z + 0.2), { p: [(x0 + x1) / 2, yy - 0.1, z / 2 - 0.1], bake: [0.3, 0, 0] }).add(M.cut, plane(x1 - x0 + 0.48, 0.2), { p: [(x0 + x1) / 2, yy - 0.1, 0.006], bake: [0, 0, 0] });
  wall(s, M.cream, '-x', z - 0.2, 0, 0, TOP + 0.8, x0 - 0.245, [], { ...out, step: 3 }); wall(s, M.cream, 'x', z - 0.2, 0, 0, TOP + 0.8, x1 + 0.245, [], { ...out, step: 3 });
  for (const f of [0, 1]) { const yy = Y[f], up = yy + h; const holes = wins.map(([a, b]) => [a, b, yy + 1.05, yy + 2.6]); wall(s, M.cream, '-z', x0 - 0.24, x1 + 0.24, yy - 0.2, up, z - 0.2, holes, { ...out, step: 3 }); for (const [a, b, c, d] of holes) for (const [ww, hh, x, py] of [[b - a, 0.02, (a + b) / 2, c], [b - a, 0.02, (a + b) / 2, d], [0.02, d - c, a, (c + d) / 2], [0.02, d - c, b, (c + d) / 2]]) s.add(M.white, box(ww, hh, 0.22), { p: [x, py, z - 0.1], bake: [0.3, 0, 0] });
    const Rm = new Room(V(x0, yy, z), V(x1, up, 0), [{ side: 'front', a: [0, yy], b: [60, up], k: 0.8 }, ...holes.map(([a, b, c, d]) => ({ side: 'back', a: [a, c], b: [b, d] }))], V(30.6, yy + 2.9, -3)); s.room = Rm;
    painted(s, M, M.sage, 'z', x0, x1, yy, up, z, holes, { rays: 48 }); painted(s, M, M.sage, 'x', z, 0, yy, up, x0, [], { rays: 48 }); painted(s, M, M.sage, '-x', z, 0, yy, up, x1, [], { rays: 48 }); floorSheet(s, M.terrazzo, x0, x1, z, 0, yy + 0.002, true, { rays: 48 }); floorSheet(s, M.white, x0, x1, z, 0, up - 0.002, false, { rays: 48 });
    for (const [a, b] of wins) windowSet(s, M, a, b, yy + 1.05, yy + 2.6, z - 0.06, { frame: M.ironGrey, iron: M.ironGrey, shutters: false }); for (const x of [28.0, 30.4, 32.8]) for (const zz of [-1.7, -4.7]) tubeLight(s, M, x, yy + 2.95, zz, false, 1.18, 'z'); for (const zz of [-1.7, -4.7]) for (const x of [29.2, 31.6]) fan(s, M, x, yy + 2.85, zz, x + zz);
    // blackboard and its ledge
    s.add(M.woodDark, box(0.04, 1.3, 3.6), { p: [x0 + 0.02, yy + 1.65, -3.2] }).add(M.board ??= M.surf('plaster', '#1d3a30', 0.85, 0.2, 2.2), box(0.02, 1.18, 3.48), { p: [x0 + 0.045, yy + 1.65, -3.2] }).add(M.woodDark, box(0.09, 0.03, 3.5), { p: [x0 + 0.08, yy + 1.02, -3.2] }); s.add(M.woodPale, rbox(0.6, 0.05, 1.3, 0.006, 1), { p: [27.3, yy + 0.78, -1.5] }).add(M.woodPale, box(0.5, 0.74, 0.04), { p: [27.3, yy + 0.39, -2.1] }).add(M.woodPale, box(0.5, 0.74, 0.04), { p: [27.3, yy + 0.39, -0.9] });
    for (let r = 0; r < 4; r++) for (const c of [0, 1]) bench(s, M, 29.15 + r * 1.2, yy, c ? -4.55 : -1.75); s.room = null; }
  s.add(M.concrete, box(x1 - x0 + 0.48, 0.8, 0.12), { p: [(x0 + x1) / 2, TOP + 0.4, z - 0.12], ...out }); floorSheet(s, M.concrete, x0 - 0.24, x1 + 0.24, z - 0.2, 0, TOP + 0.003, true, out); for (const x of [x0 - 0.18, x1 + 0.18]) s.add(M.concrete, box(0.12, 0.8, -z + 0.2), { p: [x, TOP + 0.4, z / 2 - 0.1], ...out }).add(M.cut, plane(0.12, 0.8), { p: [x, TOP + 0.4, 0.006], bake: [0, 0, 0] });
  s.add(M.tank, cyl(0.7, 1.5, 32), { p: [33.6, TOP + 0.75, -4.6], ...out }).add(M.tank, cyl(0.7, 1.5, 32), { p: [31.9, TOP + 0.75, -4.6], ...out });
  s.add(M.kota, box(9.6, 0.42, 7), { p: [(x0 + x1) / 2, 0.21, -3.1], ...out }).add(M.kota, box(9.6, 0.2, 0.5), { p: [(x0 + x1) / 2, 0.1, 0.45], ...out });
  g.add(s.build({ far: true }));
  const chalk = canvasTexture(1400, 480, (c, w, hh) => { c.clearRect(0, 0, w, hh); c.fillStyle = 'rgba(225,232,226,.09)'; for (let i = 0; i < 24; i++) { c.beginPath(); c.ellipse((i * 263) % w, (i * 131) % hh, 160, 40, i * 0.3, 0, 7); c.fill(); } c.strokeStyle = 'rgba(236,240,234,.85)'; c.lineWidth = 5; c.lineCap = 'round'; const l = (...p) => { c.beginPath(); p.forEach(([x, yy], i) => c[i ? 'lineTo' : 'moveTo'](x, yy)); c.stroke(); }; l([120, 380], [120, 90]); l([100, 360], [620, 360]); c.beginPath(); for (let i = 0; i <= 90; i++) c.lineTo(120 + i * 5.2, 250 - Math.sin(i * 0.21) * 95); c.stroke(); l([760, 120], [870, 120], [880, 100], [900, 140], [920, 100], [940, 140], [960, 100], [970, 120], [1120, 120], [1120, 210]); l([1080, 214], [1160, 214]); l([1080, 236], [1160, 236]); l([1120, 238], [1120, 330], [760, 330], [760, 120]); c.beginPath(); c.arc(760, 226, 34, 0, 7); c.stroke(); });
  const ch = new THREE.Mesh(plane(3.4, 1.12), make({ map: chalk, cutout: true, transparent: true, depthWrite: false, roughness: 1 }, { macro: 0 })); ch.position.set(x0 + 0.058, y + 1.65, -3.2); ch.rotation.y = Math.PI / 2; g.add(ch); return g;
}
/** Bench and desk in one, bolted together, worn by thirty years of elbows. Looks towards the blackboard (-x). */
function bench(s, M, x, y, z) {
  s.add(M.woodPale, rbox(0.4, 0.032, 1.9, 0.007, 2), { p: [x, y + 0.744, z], turn: true, shift: x * 0.37 + z }).add(M.woodPale, rbox(0.34, 0.02, 1.78, 0.004, 1), { p: [x + 0.01, y + 0.56, z], turn: true, shift: x }).add(M.woodPale, rbox(0.018, 0.2, 1.78, 0.003, 1), { p: [x - 0.18, y + 0.63, z], turn: false, shift: x });
  for (const dz of [-0.84, 0.84]) s.add(M.ironBlack, box(0.036, 0.73, 0.036), { p: [x - 0.14, y + 0.365, z + dz] }).add(M.ironBlack, box(0.036, 0.73, 0.036), { p: [x + 0.12, y + 0.365, z + dz] }).add(M.ironBlack, box(0.72, 0.036, 0.036), { p: [x + 0.2, y + 0.12, z + dz] }).add(M.ironBlack, box(0.036, 0.44, 0.036), { p: [x + 0.54, y + 0.22, z + dz] });
  s.add(M.woodPale, rbox(0.3, 0.03, 1.9, 0.006, 2), { p: [x + 0.5, y + 0.45, z], turn: true, shift: z * 0.7 });
}
