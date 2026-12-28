import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Texture coordinates in metres, by the side a face looks to. along: the axis the grain runs. */
export function metreUV(g, along = 'z', off = [0, 0]) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), ax = { x: 0, y: 1, z: 2 }[along];
  for (let i = 0; i < p.count; i++) {
    const P = [p.getX(i), p.getY(i), p.getZ(i)], N = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]; let k = N[0] > N[1] ? (N[0] > N[2] ? 0 : 2) : N[1] > N[2] ? 1 : 2;
    if (k === ax) { const o = [0, 1, 2].filter((q) => q !== ax); uv[i * 2] = P[o[0]] + off[0]; uv[i * 2 + 1] = P[o[1]] * 0.4 + off[1]; continue; }
    const u = [0, 1, 2].find((q) => q !== k && q !== ax); uv[i * 2] = P[u] + off[0]; uv[i * 2 + 1] = P[ax] + off[1];
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
export const rbox = (w, h, d, r = 0.004, seg = 2) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
/** A wooden member from a to b: width w (sideways), depth h, softened edges, slightly narrower at the end. */
export function beam(a, b, w, h, { r = 0.005, taper = 1, side = [1, 0, 0], off = Math.random() } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), g = rbox(w, h, L, r); const p = g.attributes.position;
  if (taper !== 1) for (let i = 0; i < p.count; i++) { const k = 1 + (taper - 1) * (p.getZ(i) / L + 0.5); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); }
  metreUV(g, 'z', [off, off * 3.1]); const z = B.clone().sub(A).normalize(), x = new THREE.Vector3(...side), y = z.clone().cross(x).normalize(); x.copy(y).cross(z).normalize();
  g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(A.add(B).multiplyScalar(0.5))); return g;
}
/** Turned shape from [radius, height] points; a point given as [r, y, s] with s > 0 is rounded with radius s. */
export function lathe(pts, seg = 64, uvLen = 1) {
  const out = []; for (let i = 0; i < pts.length; i++) {
    const [r, y, s] = pts[i]; if (!s || i === 0 || i === pts.length - 1) { out.push(new THREE.Vector2(r, y)); continue; }
    const P = new THREE.Vector2(r, y), a = new THREE.Vector2(...pts[i - 1].slice(0, 2)).sub(P), b = new THREE.Vector2(...pts[i + 1].slice(0, 2)).sub(P), la = Math.min(s, a.length() * 0.5), lb = Math.min(s, b.length() * 0.5); a.setLength(la).add(P); b.setLength(lb).add(P);
    for (let k = 0; k <= 5; k++) { const t = k / 5; out.push(new THREE.Vector2((1 - t) ** 2 * a.x + 2 * t * (1 - t) * P.x + t * t * b.x, (1 - t) ** 2 * a.y + 2 * t * (1 - t) * P.y + t * t * b.y)); }
  }
  const g = new THREE.LatheGeometry(out, seg); if (uvLen) { const u = g.attributes.uv; let R = 0; out.forEach((p) => (R = Math.max(R, p.x))); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.PI * 2 * R, g.attributes.position.getY(i) + Math.hypot(g.attributes.position.getX(i), g.attributes.position.getZ(i))); } return g;
}
export const tube = (pts, r, seg = 40, rad = 10, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'centripetal'), seg, r, rad, closed);
export const merge = (list) => mergeGeometries(list.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }), false);
export const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
export function mesh(g, m, { cast = true, take = true, table = false, floor = false } = {}) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = take; if (table) o.layers.enable(1); if (floor) o.layers.enable(2); return o; }
export const group = (...c) => { const g = new THREE.Group(); if (c.length) g.add(...c); return g; };
/** Flat outline with a small height and softened edge. */
export function plate(shape, h, bevel = 0.0008, seg = 12, bs = 2) { const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(1e-5, h - 2 * bevel), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: bs, curveSegments: seg }); g.translate(0, 0, bevel); return g; }
export function rrect(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
