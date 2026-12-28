// Forms. A Batch collects many small forms and turns them into one mesh per material; on the way it bakes, for every
// corner, how much daylight reaches it inside its room and how much of the room's tube light.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const rbox = (w, h, d, r = 0.004, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (r, h, s = 20, r2 = r, open = false) => new THREE.CylinderGeometry(r2, r, h, s, 1, open);
export const sph = (r, s = 20, t = 14) => new THREE.SphereGeometry(r, s, t);
/** Turned on a lathe: [radius, height] pairs; hard edges where a pair is given twice. */
export const lathe = (pts, s = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), s);
export const tube = (pts, r = 0.003, s = 8, n = 0, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), closed, 'centripetal'), n || pts.length * 8, r, s, closed);
export const plane = (w, h, a = 1, b = 1) => new THREE.PlaneGeometry(w, h, a, b);
/** A shape (list of [x, y]) pushed out to depth d. */
export const slab = (pts, d, bevel = 0, holes = []) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 12 }); };
export const roundRect = (w, h, r, n = 8) => { const p = []; for (const [cx, cy, a] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]]) for (let i = 0; i <= n; i++) { const t = (a + i / n) * Math.PI / 2; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return p; };

/** The same with soft edges: faces that meet under a small angle share their light. */
export const soft = (g, deg = 38) => toCreasedNormals(g, (deg * Math.PI) / 180);
/** A lathe whose outline is a smooth curve through the points. */
export const turned = (pts, s = 48, n = 28) => { const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.LatheGeometry(c.getPoints(n).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), s); };
/** A flat body with round corners (radius r) and a rounded rim (radius e), as a phone or a radio has it: every normal is exact, so light runs over it in one line. Lies in x/y, thick in z round 0. `cap`: which faces are closed. */
export function pebble(w, h, d, r, e, { n = 16, m = 6, cap = [1, 1], e2 = e } = {}) {
  const ring = []; for (const [cx, cy, a] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]]) for (let i = 0; i <= n; i++) { const t = ((a + i / n) * Math.PI) / 2; ring.push([cx, cy, Math.cos(t), Math.sin(t)]); }
  const P = [], N = [], I = [], L = ring.length; const prof = []; for (let j = 0; j <= m; j++) { const f = (j / m) * Math.PI / 2; prof.push([Math.sin(f) * e - e, d / 2 - e + Math.cos(f) * e, Math.sin(f), Math.cos(f)]); } for (let j = 0; j <= m; j++) { const f = (j / m) * Math.PI / 2; prof.push([Math.cos(f) * e2 - e2, -d / 2 + e2 - Math.sin(f) * e2, Math.cos(f), -Math.sin(f)]); }
  for (const [o, z, no, nz] of prof) for (const [cx, cy, c, s] of ring) { P.push(cx + c * (r + o), cy + s * (r + o), z); N.push(c * no, s * no, nz); }
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < L; i++) { const a = j * L + i, b = j * L + ((i + 1) % L), c = a + L, q = b + L; I.push(a, c, b, b, c, q); }
  for (const [k, z, nz, row] of [[0, d / 2, 1, 0], [1, -d / 2, -1, prof.length - 1]]) if (cap[k]) { const o = P.length / 3; P.push(0, 0, z); N.push(0, 0, nz); for (let i = 0; i < L; i++) { P.push(P[(row * L + i) * 3], P[(row * L + i) * 3 + 1], z); N.push(0, 0, nz); } for (let i = 0; i < L; i++) { const a = o + 1 + i, b = o + 1 + ((i + 1) % L); nz > 0 ? I.push(o, a, b) : I.push(o, b, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setIndex(I); return g;
}

/** A room: a box with openings. Tells how much of the sky a point in it sees, and what its tube light gives it. */
export class Room {
  constructor(min, max, open, tube, own = false) { this.min = min; this.max = max; this.open = open; this.tube = tube; this.own = own; }
  sky(p, n, count) {
    let hit = 0; const { min, max } = this; const px = clamp(p.x, min.x + 0.01, max.x - 0.01), py = clamp(p.y, min.y + 0.01, max.y - 0.01), pz = clamp(p.z, min.z + 0.01, max.z - 0.01);
    for (let i = 0; i < count; i++) {
      const s = SPHERE[(i * 7) % SPHERE.length]; let dx = s[0] + n.x * 1.02, dy = s[1] + n.y * 1.02, dz = s[2] + n.z * 1.02;
      const tx = dx > 0 ? (max.x - px) / dx : dx < 0 ? (min.x - px) / dx : 1e9, ty = dy > 0 ? (max.y - py) / dy : dy < 0 ? (min.y - py) / dy : 1e9, tz = dz > 0 ? (max.z - pz) / dz : dz < 0 ? (min.z - pz) / dz : 1e9;
      const t = Math.min(tx, ty, tz), side = t === tz ? (dz > 0 ? 'front' : 'back') : t === tx ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'top' : 'bottom'; const x = px + dx * t, y = py + dy * t, z = pz + dz * t;
      let seen = 0.13; for (const o of this.open) if (o.side === side) { const u = side === 'front' || side === 'back' ? x : z, v = side === 'top' || side === 'bottom' ? x : y; if (u > o.a[0] && u < o.b[0] && v > o.a[1] && v < o.b[1]) { seen = o.k ?? 1; break; } }
      hit += seen;
    }
    return hit / count;
  }
  lamp(p, n) { const t = this.tube; if (!t) return 0; let s = 0; for (const u of [-0.5, 0, 0.5]) { const dx = t.x + u - p.x, dy = t.y - p.y, dz = t.z - p.z, d2 = dx * dx + dy * dy + dz * dz + 0.05, d = Math.sqrt(d2); s += Math.max(0, (dx * n.x + dy * n.y + dz * n.z) / d) / d2; } return (s / 3) * 0.9 + 0.09; }
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const SPHERE = Array.from({ length: 96 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 96, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r]; });

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _nm = new THREE.Matrix3(), _p = new THREE.Vector3(), _n = new THREE.Vector3();
export class Batch {
  constructor(name = '') { this.name = name; this.parts = new Map(); this.base = new THREE.Matrix4(); this.room = null; }
  /** o: { p, r, s, uv: 'keep' | [u, v] turned, bake: [dark, tube, own], room, layer } */
  add(mat, geo, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo; const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count;
    _m.compose(_p.set(...(o.p ?? [0, 0, 0])), _q.setFromEuler(_e.set(...(o.r ?? [0, 0, 0]))), new THREE.Vector3(...(o.s ? (Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]) : [1, 1, 1])));
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), B = new Float32Array(n * 3); const metres = mat.userData.metres ?? 1, turn = o.turn; const uv = g.attributes.uv; const sx = Math.abs(o.s ? (Array.isArray(o.s) ? o.s[0] : o.s) : 1);
    const keep = o.uv === 'keep';
    if (!keep) for (let i = 0; i < n; i += 3) { // a map laid on in metres, side by side, never stretched
      const ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i), bx = pos.getX(i + 1) - ax, by = pos.getY(i + 1) - ay, bz = pos.getZ(i + 1) - az, cx = pos.getX(i + 2) - ax, cy = pos.getY(i + 2) - ay, cz = pos.getZ(i + 2) - az;
      const fx = Math.abs(by * cz - bz * cy), fy = Math.abs(bz * cx - bx * cz), fz = Math.abs(bx * cy - by * cx); const a = fx > fy && fx > fz ? 0 : fy > fz ? 1 : 2; const off = o.shift ?? 0;
      for (let k = 0; k < 3; k++) { const x = pos.getX(i + k) * sx, y = pos.getY(i + k) * sx, z = pos.getZ(i + k) * sx; let u = a === 0 ? z : x, v = a === 1 ? z : y; if (turn) [u, v] = [v, u]; U[(i + k) * 2] = u / metres + off; U[(i + k) * 2 + 1] = v / metres + off * 1.7; } }
    else for (let i = 0; i < n; i++) { U[i * 2] = uv.getX(i); U[i * 2 + 1] = uv.getY(i); }
    _m.premultiply(this.base); _nm.getNormalMatrix(_m); const room = o.room === undefined ? this.room : o.room; const flip = _m.determinant() < 0;
    const cache = new Map();
    for (let i = 0; i < n; i++) {
      const j = flip ? i - (i % 3) + (2 - (i % 3)) : i; _p.fromBufferAttribute(pos, j).applyMatrix4(_m); _n.fromBufferAttribute(nor, j).applyMatrix3(_nm).normalize();
      P[i * 3] = _p.x; P[i * 3 + 1] = _p.y; P[i * 3 + 2] = _p.z; N[i * 3] = _n.x; N[i * 3 + 1] = _n.y; N[i * 3 + 2] = _n.z;
      if (flip) { const a = U[i * 2], b = U[i * 2 + 1]; if (i % 3 === 0) { U[i * 2] = U[j * 2]; U[i * 2 + 1] = U[j * 2 + 1]; U[j * 2] = a; U[j * 2 + 1] = b; } }
      if (o.bake) { B[i * 3] = o.bake[0]; B[i * 3 + 1] = o.bake[1] ?? 0; B[i * 3 + 2] = o.bake[2] ?? 0; }
      else if (room) { const key = `${(_p.x * 24) | 0},${(_p.y * 24) | 0},${(_p.z * 24) | 0},${(_n.x * 2.4) | 0},${(_n.y * 2.4) | 0},${(_n.z * 2.4) | 0}`; let c = cache.get(key); if (!c) cache.set(key, (c = [1 - room.sky(_p, _n, o.rays ?? 24), room.lamp(_p, _n)])); B[i * 3] = c[0]; B[i * 3 + (room.own ? 2 : 1)] = c[1]; }
    }
    const key = mat.uuid + (o.layer ?? '') + (o.cast === false ? 'n' : ''); let part = this.parts.get(key); if (!part) this.parts.set(key, (part = { mat, list: [], n: 0, layer: o.layer, cast: o.cast })); part.list.push({ P, N, U, B }); part.n += n; return this;
  }
  /** One mesh per material. `far`: these throw the wide shadow too. */
  build({ far = false, cast = true, receive = true } = {}) {
    const group = new THREE.Group(); group.name = this.name;
    for (const part of this.parts.values()) {
      const g = new THREE.BufferGeometry(); for (const [name, key, size] of [['position', 'P', 3], ['normal', 'N', 3], ['uv', 'U', 2], ['aBake', 'B', 3]]) { const a = new Float32Array(part.n * size); let o = 0; for (const l of part.list) { a.set(l[key], o); o += l[key].length; } g.setAttribute(name, new THREE.BufferAttribute(a, size)); }
      g.computeBoundingSphere(); const m = new THREE.Mesh(g, part.mat); m.castShadow = cast && part.cast !== false && !part.mat.transparent; m.receiveShadow = receive; if (far && m.castShadow) m.layers.enable(1); if (part.mat.userData.order) m.renderOrder = part.mat.userData.order; group.add(m);
    }
    this.parts.clear(); return group;
  }
}
/** One wall, finely divided, so that the daylight on it can fall off. */
export const sheetGeo = (w, h, step = 0.3) => new THREE.PlaneGeometry(w, h, Math.max(1, Math.round(w / step)), Math.max(1, Math.round(h / step)));
