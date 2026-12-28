// What stands where at which moment. t counts the stops of the story; nothing in here knows about pixels.
import { Vector3, Matrix4, Color, PerspectiveCamera, Vector4 } from 'three';
import { mat4 } from './world/kit.js'; import { PLACE, HER_AT, bayX, FL } from './world/block.js'; import { LANE } from './world/sets.js';
export const END = 15.15; // the stage; after it 16.2 the answers are read, 17 the end, 18 the foot
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), mix = (a, b, k) => a + (b - a) * k;
export const tr = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ease((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys[keys.length - 1][1]; };
// The Floor: the phone stays as long as its words (until 14.47), then the way out is a little quicker
export const late = (t) => (t <= 14.34 || t >= 14.93 ? t : t < 14.475 ? 14.34 : 14.34 + ((t - 14.475) * 0.59) / 0.455);
const col = (t, keys) => { const c = new Color(); if (t <= keys[0][0]) return c.set(keys[0][1]); for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return c.set(keys[i - 1][1]).lerp(new Color(keys[i][1]), ease((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return c.set(keys[keys.length - 1][1]); };

const YOU = [0, PLACE.you[1] * FL, 0], Y = YOU[1], P0 = [0.1, Y + 0.24, 17], P2 = [-2.25, Y - 0.72, 12.5];
const you = (x, y, z) => [YOU[0] + x, YOU[1] + y, YOU[2] + z], her = (x, y, z) => [HER_AT[0] - x, HER_AT[1] + y, HER_AT[2] - z], lane = (x, y, z) => [LANE[0] + x, LANE[1] + y, LANE[2] + z];
export const PERCH = { first: mat4(P0, [0, 0.03, 0]), club: mat4(P2, [0, 0.05, 0]) }, BOARD = her(0.227, 1.095, 1.18);

// The way a camera looks, turned by yaw (left is plus) and pitch (up is plus): forward, right, up
const axes = (yaw, pitch) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); return [[-sy * cp, sp, -cy * cp], [cy, 0, -sy], [sy * sp, cp, cy * sp]]; };
const PH = 0.1466, half = (v) => Math.tan((v * Math.PI) / 360);
// A thing of height h, its middle at C, stands at px,py of the picture and fills hf of its height
function at(C, h, hf, px, py, v, yaw, pitch, asp = 1.6) { const tv = half(v), D = h / (2 * hf * tv), [d, r, u] = axes(yaw, pitch), X = (2 * px - 1) * D * tv * asp, Yy = (1 - 2 * py) * D * tv, p = C.map((q, i) => q - d[i] * D - r[i] * X - u[i] * Yy); return { p, l: p.map((q, i) => q + d[i] * 10), v, f: D, yaw, pitch }; }
const ph = (F, hf, px, py, v, yaw, pitch, asp) => at([F[0], F[1] + 0.0735, F[2]], PH, hf, px, py, v, yaw, pitch, asp);
// … and at the same time another place Q stands at qx,qy: the turn of the camera is worked out
function duo(F, hf, px, py, v, Q, qx, qy, asp = 1.6, yaw = 0, pitch = 0) { const tv = half(v), see = (a, b) => { const c = ph(F, hf, px, py, v, a, b, asp), [d, r, u] = axes(a, b), w = Q.map((q, i) => q - c.p[i]), dot = (m) => m[0] * w[0] + m[1] * w[1] + m[2] * w[2], z = dot(d); return [0.5 + dot(r) / (2 * z * tv * asp) - qx, 0.5 - dot(u) / (2 * z * tv) - qy]; }; for (let i = 0; i < 30; i++) { const e = see(yaw, pitch), a = see(yaw + 1e-4, pitch), b = see(yaw, pitch + 1e-4), m = [(a[0] - e[0]) / 1e-4, (b[0] - e[0]) / 1e-4, (a[1] - e[1]) / 1e-4, (b[1] - e[1]) / 1e-4], D = m[0] * m[3] - m[1] * m[2]; yaw -= 0.7 * (m[3] * e[0] - m[1] * e[1]) / D; pitch -= 0.7 * (m[0] * e[1] - m[2] * e[0]) / D; } return ph(F, hf, px, py, v, yaw, pitch, asp); }
const H = (k, a, s, d, m) => ({ k, ...d, a, s, m });
// Camera ways. k: time, p: place, l: point looked at, v: opening angle (upright), f: sharp distance, a: blur, s: 1 stands still; m: the same for the phone
const K = (k, p, l, v, f, a, s = 0, m = null) => ({ k, p, l, v, f, a, s, m });
const T9 = 0.462, still = (ks, a, d, m) => ks.map((k) => H(k, a, 1, d, m)); // aspect of a phone; the same picture held over some time
const WIN = you(0, 1.65, 0), DESK = you(1.225, 0.762, -1.912), HERS = her(-0.05, 0.75, -2.984), SHIRT = you(0.3, 1.36, -3.4), BLOCK = [bayX(1) + 1.7, Y + 0.05, 0];
const WAYS = {
  out: [
    ...still([0, 0.4], 0.0005, duo(P0, 0.76, 0.77, 0.575, 25, WIN, 0.522, 0.49), duo(P0, 0.56, 0.68, 0.8, 42, WIN, 0.165, 0.565, T9)),
    K(0.72, [0.15, Y + 2.3, 10.5], [0.05, Y + 1.75, 0], 30, 12, 0.004, 0), K(0.98, [0.12, Y + 1.8, 3.2], [0.14, Y + 1.4, -3], 36, 3.4, 0.004, 0), K(1.18, you(0.72, 1.32, -0.55), you(1.05, 0.78, -2.2), 40, 1.0, 0.003, 0),
    ...still([1.38, 1.95], 0.0022, ph(DESK, 0.7, 0.775, 0.5, 36, 0.12, -0.4), ph(DESK, 0.48, 0.73, 0.555, 50, 0.04, -0.46, T9)),
    // the ride along the wire: the lens is nearly closed, or the wire beside the camera grows into a broad blurred beam
    K(2.1, you(0.55, 1.4, -1.5), you(-1.6, 1.42, -1.3), 46, 2, 0.003, 0), K(2.23, you(0.1, 1.62, -0.7), you(-0.7, 1.72, 10), 46, 3, 0.0004, 0), K(2.36, you(-0.3, 2.6, 4), [-40, 15, 200], 46, 15, 0.0003, 0), K(2.53, [-20, 21, 110], [-84, 16, 420], 46, 15, 0.0003, 0), K(2.68, [-116, 21, 585], [-150, 18, 760], 42, 15, 0.0003, 0), K(2.79, [-148.6, 18.9, 741], [-150, 17.6, 760], 40, 18, 0.0008, 0), K(2.88, her(0.0, 1.9, 3.6), her(0.05, 1.15, 0), 40, 2.6, 0.003, 0),
    ...still([3.04, 3.78], 0.0014, ph(her(0.1, 1.003, 1.186), 0.6, 0.172, 0.545, 42, Math.PI - 0.16, -0.1), { ...at(BOARD, 0.184, 0.42, 0.335, 0.545, 50, Math.PI - 0.06, -0.07, T9), a: 0.0002 }),
    K(3.95, her(0.3, 2.3, 8), her(0, 1.5, 0), 42, 8, 0.0012, 0), K(4.08, [-138, 24, 690], [-150, 17, 760], 42, 15, 0.0003, 0), K(4.24, [-60, 24, 300], [-150, 16, 760], 42, 15, 0.0003, 0), K(4.36, [-8, 21, 50], [-150, 16, 760], 43, 15, 0.0003, 0), K(4.48, you(0.2, 2.0, 3), [-150, 20, 760], 44, 15, 0.0004, 0),
    ...still([4.66, 5.52], 0.0012, ph(you(0.32, 0.9695, -0.174), 0.66, 0.27, 0.54, 44, Math.PI + 0.105, -0.005), ph(you(0.32, 0.9695, -0.174), 0.56, 0.385, 0.7, 50, Math.PI - 0.06, -0.07, T9)),
  ],
  land: [K(6.9, [905, 128, 385], [-75, 60, 375], 40, 150, 0, 1, { p: [241, 122, -384], l: [198, 109.9, -294.6], v: 56 }), K(8.4, [885, 150, 385], [-75, 60, 375], 40, 150, 0, 1, { p: [242.6, 134, -378], l: [199.4, 121.9, -289], v: 56 })],
  lane: [
    K(8.35, lane(-2.6, 1.34, 2.1), lane(-2.6, 1.05, 0), 42, 2.3, 0.004, 1, { p: lane(-2.3, 1.62, 3.0), l: lane(-2.3, 1.62, 0), v: 44 }), K(8.64, lane(-2.52, 1.34, 2.1), lane(-2.52, 1.05, 0), 42, 2.3, 0.004, 0, { p: lane(-2.24, 1.62, 3.0), l: lane(-2.24, 1.62, 0), v: 44 }), K(8.88, lane(-0.2, 1.34, 2.1), lane(-0.2, 1.05, 0), 42, 2.5, 0.004, 0, { p: lane(0.05, 1.62, 3.0), l: lane(0.05, 1.62, 0), v: 44 }), K(9.12, lane(1.9, 1.34, 2.2), lane(1.9, 1.05, 0), 42, 2.7, 0.004, 0, { p: lane(2.3, 1.62, 3.0), l: lane(2.3, 1.62, 0), v: 44 }),
    ...still([9.36, 10.6], 0.0014, ph(lane(1.0, 0.92, 4.87), 0.7, 0.76, 0.52, 46, 0, 0.05), ph(lane(1.0, 0.92, 4.87), 0.62, 0.5, 0.7, 50, 0, 0.06, T9)),
  ],
  split: still([0, 8], 0.0016, ph(DESK, 0.46, 0.53, 0.535, 50, 0.12, -0.08, 0.5), ph(DESK, 1.12, 0.5, 0.79, 44, 0.05, -0.12, 1.44)),
  desk: [
    ...still([10.2, 10.32], 0.0011, at(SHIRT, 0.86, 0.86, 0.63, 0.52, 34, 0.16, 0.0), at(SHIRT, 0.86, 0.48, 0.5, 0.54, 50, 0.12, 0.02, T9)),
    ...still([10.5, 11.6], 0.0003, duo(DESK, 0.68, 0.835, 0.64, 40, SHIRT, 0.5, 0.51, 1.6, 0.4, 0), duo(DESK, 0.42, 0.72, 0.8, 52, SHIRT, 0.42, 0.5, T9, 0.4, 0)),
    K(11.84, you(0.4, 1.35, -0.5), you(0.35, 1.2, -3), 42, 2, 0.002, 0), K(11.98, [0.0, Y + 1.9, 5.5], [0.3, Y + 1.6, -1], 36, 5, 0.003, 0),
    ...still([12.18, 13.4], 0.0009, duo(P2, 0.7, 0.452, 0.55, 38, BLOCK, 0.782, 0.44), duo(P2, 0.5, 0.5, 0.905, 60, BLOCK, 0.5, 0.458, T9)),
  ],
  hers: still([0, 8], 0.0016, ph(HERS, 0.46, 0.47, 0.535, 54, Math.PI, -0.03, 0.5), ph(HERS, 1.12, 0.5, 0.79, 44, Math.PI, -0.1, 1.44)),
  night: [
    ...still([13.4, 14.34], 0.0018, { p: you(-1.1, 1.36, -2.25), l: you(-0.62, 1.42, 1), v: 46, f: 0.45 }, { p: you(-1.1, 1.4, -2.2), l: you(0.49, 1.09, 0.425), v: 54, f: 0.45 }),
    K(14.5, you(0.1, 1.7, 0.9), you(-3, 2, 30), 44, 30, 0.003, 0, { p: you(0.62, 1.72, 0.75), l: you(3, 2.6, 30), v: 50 }), K(14.7, [2, Y + 4.6, 17], [-14, Y + 4.1, 24], 42, 20, 0.003, 0), K(14.93, [-7.0, Y + 2.9, 11.4], [-7.1, Y + 2.6, 0], 34, 11.5, 0.0008, 1, { p: [-8.6, Y + 3.0, 14], l: [-8.8, Y + 2.8, 0], v: 44 }), K(16.2, [-7.0, Y + 2.9, 11.4], [-7.1, Y + 2.6, 0], 34, 11.5, 0.0008, 1, { p: [-8.6, Y + 3.0, 14], l: [-8.8, Y + 2.8, 0], v: 44 }),
    ...[[17, 9.4], [17.5, 9.3]].map(([k, z]) => K(k, [-4.3, Y + 1.5, z], [-4.42, Y + 0.95, 0], 40, 9.4, 0.0016, 1, { p: [-1.9, Y + 1.9, z + 3.6], l: [-1.9, Y + 4.7, 0], v: 50 })), // the dark window with its lit neighbours
    K(18, [-5.5, Y + 1.4, 30], [-1.5, Y - 1.2, 0], 36, 30, 0.0006, 1, { p: [-1, Y - 1.2, 26], l: [-1, Y - 3.4, 0], v: 46 }),
  ],
};
const V = new Vector3(); const aim = (p, l) => { V.set(l[0] - p[0], l[1] - p[1], l[2] - p[2]).normalize(); return [Math.atan2(-V.x, -V.z), Math.asin(V.y)]; };
const ready = {}; for (const [n, keys] of Object.entries(WAYS)) for (const small of [0, 1]) { let last = 0; ready[n + small] = keys.map((q) => { const o = small && q.m ? { ...q, ...q.m } : q; let [yaw, pitch] = aim(o.p, o.l); while (yaw - last > Math.PI) yaw -= 2 * Math.PI; while (yaw - last < -Math.PI) yaw += 2 * Math.PI; last = yaw; return { k: o.k, s: o.s, x: [...o.p, yaw, pitch, Math.log(half(o.v)), Math.log(o.f), Math.sqrt(o.a)] }; }); }
function way(name, t, small) { const q = ready[name + (small ? 1 : 0)], n = q.length; if (t <= q[0].k) return q[0].x; if (t >= q[n - 1].k) return q[n - 1].x; let i = 0; while (t > q[i + 1].k) i++; const a = q[i], b = q[i + 1], h = b.k - a.k, s = (t - a.k) / h, s2 = s * s, s3 = s2 * s, tan = (j, c) => { const m = q[j]; if (m.s || j === 0 || j === n - 1) return 0; const p = q[j - 1], r = q[j + 1], d0 = (m.x[c] - p.x[c]) / (m.k - p.k), d1 = (r.x[c] - m.x[c]) / (r.k - m.k); return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1); }; return a.x.map((_, c) => (2 * s3 - 3 * s2 + 1) * a.x[c] + (s3 - 2 * s2 + s) * h * tan(i, c) + (3 * s2 - 2 * s3) * b.x[c] + (s3 - s2) * h * tan(i + 1, c)); }

export class Director {
  constructor() { this.cams = Object.fromEntries(Object.keys(WAYS).map((k) => [k, new PerspectiveCamera(40, 1, 0.03, 3600)])); this.sway = [0, 0]; }
  // near: as far out as the picture allows, or far walls begin to fight for the same depth
  cam(name, t, small, aspect, o = {}) { if (name === 'night') t = late(t); const x = way(name, t, small), c = this.cams[name], ref = o.ref ?? (small ? 0.46 : 1.6); let tv = Math.exp(x[5]); if (aspect < ref) tv *= ref / aspect; c.fov = (Math.atan(tv) * 360) / Math.PI; c.aspect = aspect; const f = Math.exp(x[6]); c.near = o.near ?? (f > 100 ? 8 : f > 14 ? 0.6 : Math.min(0.16, Math.max(0.03, f * 0.4))); c.far = 3600; const k = Math.min(1.2, f) * 0.012; c.position.set(x[0], x[1], x[2]); c.rotation.set(x[4], x[3], 0, 'YXZ'); c.updateMatrix(); V.set(this.sway[0] * k, this.sway[1] * k * 0.6, 0).applyQuaternion(c.quaternion); c.position.add(V); c.rotation.y += this.sway[0] * k / Math.max(0.4, f) * 0.8; c.updateMatrixWorld(true); c.updateProjectionMatrix(); return { cam: c, focus: f, aperture: x[7] * x[7] }; }
}
export { ph, ease, mix, col, you, her, lane, YOU, Vector4, Matrix4, bayX };
