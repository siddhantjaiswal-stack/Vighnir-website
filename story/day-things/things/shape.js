// Small workshop: turned, pressed, bent and cut shapes with real edges (nothing in the world has a perfectly sharp one).
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../gfx/util.js';

export const V = (x, y, z) => new T.Vector3(x, y, z);
export const box = (w, h, d, r = .02, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (r1, r2, h, s = 48, open = false) => new T.CylinderGeometry(r1, r2, h, s, 1, open);

/** Profile [x, y, corner radius] to a smooth line of points. */
export function profile(pts, seg = 6) {
  const out = [];
  pts.forEach((p, i) => {
    const [x, y, r = 0] = p, a = pts[i - 1], b = pts[i + 1];
    if (!r || !a || !b) { out.push(new T.Vector2(x, y)); return; }
    const P = new T.Vector2(x, y), A = new T.Vector2(a[0], a[1]).sub(P), B = new T.Vector2(b[0], b[1]).sub(P); const la = A.length(), lb = B.length(); A.normalize(); B.normalize();
    const k = Math.min(r, la * .49, lb * .49); const s = P.clone().addScaledVector(A, k), e = P.clone().addScaledVector(B, k);
    for (let j = 0; j <= seg; j++) { const t = j / seg, u = 1 - t; out.push(new T.Vector2(u * u * s.x + 2 * u * t * P.x + t * t * e.x, u * u * s.y + 2 * u * t * P.y + t * t * e.y)); }
  });
  return out;
}
/** Turned shape. The profile may run either way: it is put in the order that makes the outside (or, for a flat disc, the top) the visible side. */
export function lathe(pts, seg = 72, cs = 6) {
  const q = profile(pts, cs).map((p) => new T.Vector2(Math.max(p.x, 1e-4), p.y)); let a = 0, len = 0, mx = 0; for (let i = 1; i < q.length; i++) { a += (q[i].x + q[i - 1].x) / 2 * (q[i].y - q[i - 1].y); len += q[i].distanceTo(q[i - 1]); mx = Math.max(mx, q[i].x); }
  if (a / (mx * len) < .1) q.reverse(); return new T.LatheGeometry(q, seg);
}
/** A tube whose thickness changes on the way: spouts, handles. r: list of [across, along] at each point. */
export function loft(pts, rs, seg = 40, rad = 24) {
  const c = new T.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), f = c.computeFrenetFrames(seg, false), pos = [], idx = [], uv = []; const at = (t, k) => { const x = t * (rs.length - 1), i = Math.min(rs.length - 2, Math.floor(x)), u = x - i, w = u * u * (3 - 2 * u); return rs[i][k] + (rs[i + 1][k] - rs[i][k]) * w; };
  for (let i = 0; i <= seg; i++) { const t = i / seg, p = c.getPointAt(t), N = f.normals[i], B = f.binormals[i]; for (let j = 0; j <= rad; j++) { const a = j / rad * Math.PI * 2, x = Math.cos(a) * at(t, 0), y = Math.sin(a) * at(t, 1); pos.push(p.x + B.x * x + N.x * y, p.y + B.y * x + N.y * y, p.z + B.z * x + N.z * y); uv.push(t, j / rad); if (i < seg && j < rad) { const o = i * (rad + 1) + j; idx.push(o, o + rad + 1, o + 1, o + 1, o + rad + 1, o + rad + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function rrect(w, h, r, x = 0, y = 0, S = T.Shape) {
  const s = new S(), a = x - w / 2, b = y - h / 2, c = a + w, d = b + h; const q = Array.isArray(r) ? r : [r, r, r, r]; // tl tr br bl
  s.moveTo(a + q[3], b); s.lineTo(c - q[2], b); s.absarc(c - q[2], b + q[2], q[2], -Math.PI / 2, 0); s.lineTo(c, d - q[1]); s.absarc(c - q[1], d - q[1], q[1], 0, Math.PI / 2); s.lineTo(a + q[0], d); s.absarc(a + q[0], d - q[0], q[0], Math.PI / 2, Math.PI); s.lineTo(a, b + q[3]); s.absarc(a + q[3], b + q[3], q[3], Math.PI, Math.PI * 1.5);
  return s;
}
export const hole = (x, y, r) => { const p = new T.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; };
export function cut(shape, depth, { bevel = .02, seg = 3, curve = 16, crease = .6 } = {}) {
  let g = new T.ExtrudeGeometry(shape, { depth: Math.max(1e-3, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, bevel); return toCreasedNormals(g, crease);
}
export function tube(pts, r = .02, seg = 0, rad = 10, closed = false) {
  const c = new T.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : V(...p))), closed, 'centripetal'); return new T.TubeGeometry(c, seg || pts.length * 14, r, rad, closed);
}
/** Flat uv from two axes, in units of the surface (10 cm = 1) divided by its span. */
export function planar(g, span, ax = 'x', ay = 'z', ox = 0, oy = 0, sx = 1, sy = 1) {
  const p = g.attributes.position, n = p.count, uv = new Float32Array(n * 2); const G = { x: 0, y: 1, z: 2 };
  for (let i = 0; i < n; i++) { const a = p.array[i * p.itemSize + G[ax]], b = p.array[i * p.itemSize + G[ay]]; uv[i * 2] = (a * sx + ox) / span[0]; uv[i * 2 + 1] = (b * sy + oy) / span[1]; }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g;
}
/** Uv for a box-like thing: each face takes the two axes it lies in. */
export function boxUV(g, span, rot = false) {
  const p = g.attributes.position, m = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.abs(m.getX(i)), b = Math.abs(m.getY(i)), c = Math.abs(m.getZ(i)); let u, v; if (b > a && b > c) { u = x; v = z; } else if (a > c) { u = z; v = y; } else { u = x; v = y; } if (rot) [u, v] = [v, u]; uv[i * 2] = u / span[0] + .37; uv[i * 2 + 1] = v / span[1] + .21; }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g;
}
export function put(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { const e = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s)); g.applyMatrix4(e); return g; }
export function join(gs) {
  const strip = gs.map((g) => { let q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); if (!q.attributes.uv) q.setAttribute('uv', new T.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); if (!q.attributes.normal) q.computeVertexNormals(); q.morphAttributes = {}; return q; });
  return mergeGeometries(strip, false);
}
export function mesh(g, m, { cast = true, take = true, at, rot, name } = {}) { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = take; if (at) o.position.set(...at); if (rot) o.rotation.set(...rot); if (name) o.name = name; return o; }
export function group(...kids) { const g = new T.Group(); g.add(...kids.filter(Boolean)); return g; }
/** Screw thread as a ridge that winds round. */
export function thread(r, len, pitch, depth, seg = 14) { const n = Math.round(len / pitch), pts = []; for (let i = 0; i <= n * seg; i++) { const a = i / seg * Math.PI * 2; pts.push(V(Math.cos(a) * r, -i / seg * pitch, Math.sin(a) * r)); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * seg * 2, depth, 5); }
export { T, rng, mergeVertices, toCreasedNormals };
