// The table (one half per person), the cane chairs, the enamel pendant.
import * as THREE from 'three';
import { mat } from '../gfx/materials.js';
import { TABLE, TEAK, CANE, maps } from '../gfx/bake.js';
import { rbox, beam, metreUV, merge, at, mesh, group, lathe, tube, plate, rrect } from './geo.js';

export const TOP = 0.75, HALF = 1.25, WIDE = 0.95;

export function woods(bake, px) {
  const s = bake.surface(TABLE, { px, size: [WIDE, HALF], repeat: true }), t = maps(bake.surface(TEAK, { px: [512, 1024], size: [0.25, 1.0] }), 1);
  for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) t[k].repeat.set(4, 1);
  return { table: mat({ ...maps(s, 1.1), on: 'top' }), teak: mat({ ...t, color: 0xffffff }), teakRest: mat({ ...t, rest: TOP }) };
}

export function makeTables(tex, n) {
  // the top: rounded slab whose upper face carries the planks; mirrored for every second one, so no two lie alike side by side
  const top = (i) => { const g = rbox(WIDE, 0.042, HALF - 0.002, 0.004, 3), p = g.attributes.position, uv = g.attributes.uv; for (let k = 0; k < p.count; k++) { let u = p.getX(k) / WIDE + 0.5, v = p.getZ(k) / HALF + 0.5; if (i & 1) u = 1 - u; if (i & 2) v = 1 - v; const side = Math.abs(p.getY(k)) < 0.017 ? p.getY(k) : 0; uv.setXY(k, u + side * 0.9, v + side * 0.5); } return g; };
  const under = () => { const g = [], y = TOP - 0.042, x = WIDE / 2 - 0.09, z = HALF / 2 - 0.10; for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.push(beam([sx * x, y, sz * z], [sx * (x + 0.02), 0, sz * (z + 0.015)], 0.062, 0.062, { taper: 0.62, r: 0.006 })); for (const sx of [-1, 1]) g.push(beam([sx * x, y - 0.045, -z], [sx * x, y - 0.045, z], 0.024, 0.085, { r: 0.003 })); for (const sz of [-1, 1]) g.push(beam([-x, y - 0.045, sz * z], [x, y - 0.045, sz * z], 0.024, 0.085, { r: 0.003, side: [0, 0, 1] })); return merge(g); };
  const U = under(), out = []; for (let i = 0; i < n; i++) { const t = mesh(top(i), tex.table, { floor: true }); t.position.y = TOP - 0.021; const g = group(t, mesh(U, tex.teak, { floor: true })); out.push(g); } return out;
}

/** The teak and cane chair of every college office here. Origin on the floor under the seat, looks to +z. */
export function makeChair(tex) {
  const g = [], o = { r: 0.006 }; for (const s of [-1, 1]) { const x = s * 0.235; g.push(beam([x, 0.62, 0.015], [x, 0, 0.235], 0.03, 0.062, { ...o, taper: 0.62, side: [1, 0, 0] }), beam([x, 0.62, -0.015], [x, 0, -0.255], 0.03, 0.062, { ...o, taper: 0.62, side: [1, 0, 0] }), beam([x, 0.632, 0.25], [x, 0.622, -0.235], 0.05, 0.024, { ...o, taper: 0.9 }), beam([x * 0.985, 0.43, 0.215], [x * 0.985, 0.405, -0.225], 0.026, 0.045, o)); }
  g.push(beam([-0.225, 0.428, 0.205], [0.225, 0.428, 0.205], 0.026, 0.045, { ...o, side: [0, 0, 1] }), beam([-0.225, 0.406, -0.215], [0.225, 0.406, -0.215], 0.026, 0.045, { ...o, side: [0, 0, 1] }));
  const B0 = [0, 0.485, -0.205], B1 = [0, 0.845, -0.300], P = (x, t) => [x, B0[1] + (B1[1] - B0[1]) * t, B0[2] + (B1[2] - B0[2]) * t]; for (const s of [-1, 1]) g.push(beam(P(s * 0.212, 0), P(s * 0.212, 1), 0.036, 0.024, o)); for (const t of [0.03, 0.97]) g.push(beam(P(-0.222, t), P(0.222, t), 0.036, 0.024, { ...o, side: [0, 0.97, -0.26] }));
  const cane = []; const seat = new THREE.PlaneGeometry(0.44, 0.43, 8, 8); { const p = seat.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.22, v = p.getY(i) / 0.215; p.setZ(i, -0.012 * (1 - u * u) * (1 - v * v)); } seat.computeVertexNormals(); } at(seat, 0, 0, 0, -Math.PI / 2, 0, 0); at(seat, 0, 0.438, -0.005, 0.054, 0, 0); cane.push(seat);
  const bk = new THREE.PlaneGeometry(0.40, 0.34); at(bk, 0, 0.665, -0.2525, -0.258, 0, 0); cane.push(bk); cane.forEach((q) => { const u = q.attributes.uv; const w = q === seat ? [0.44, 0.43] : [0.40, 0.34]; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w[0], u.getY(i) * w[1]); });
  const a = mesh(merge(g), tex.teak, { floor: true }), b = mesh(merge(cane), tex.cane, { floor: true }); b.castShadow = true; return group(a, b);
}
export function caneMat(bake) { const s = bake.surface(CANE, { px: [512, 512], size: [0.1, 0.1] }); const p = maps(s, 1); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) p[k].repeat.set(10, 10); return mat({ ...p, side: THREE.DoubleSide, alphaTest: 0.5 }); }

/** Pendant: hangs from the ceiling, turns about its hook. Origin = hook; the bulb is at -cord. */
export function makePendant(cord = 1.42) {
  const shade = lathe([[0.022, 0.118], [0.03, 0.118, 0.004], [0.034, 0.085, 0.006], [0.062, 0.070, 0.02], [0.165, 0.004, 0.012], [0.178, -0.006, 0.003], [0.176, -0.010, 0.002], [0.163, 0.000]], 96), inner = lathe([[0.163, 0.0], [0.060, 0.064, 0.02], [0.02, 0.080]], 96);
  const green = mat({ color: 0x0d2a22, roughness: 0.16, side: THREE.DoubleSide }), white = mat({ color: 0xf4eee2, roughness: 0.35, side: THREE.DoubleSide, emissive: 0xffc27a, emissiveIntensity: 1 }), brass = mat({ color: 0x9a7a45, metalness: 1, roughness: 0.32 }), cloth = mat({ color: 0x241a16, roughness: 0.9 });
  const bulbM = new THREE.MeshBasicMaterial({ color: 0xffd9a0 }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.031, 32, 24), bulbM);
  const g = group(mesh(shade, green, { cast: false }), mesh(inner, white, { cast: false }), mesh(lathe([[0.0, 0.15], [0.012, 0.15, 0.003], [0.018, 0.118], [0.018, 0.108]], 32), brass, { cast: false }), mesh(lathe([[0.0, 0.07], [0.017, 0.07], [0.017, 0.035], [0.012, 0.028]], 32), brass, { cast: false }), bulb); g.position.y = -cord;
  const c = mesh(at(new THREE.CylinderGeometry(0.0034, 0.0034, cord - 0.15, 10), 0, -(cord - 0.15) / 2, 0), cloth, { cast: false }), rose = mesh(lathe([[0, -0.03], [0.03, -0.028, 0.006], [0.05, 0]], 32), brass, { cast: false }); const swing = group(c, g), root = group(rose, swing); return { root, swing, bulb, bulbM, white, cord };
}
