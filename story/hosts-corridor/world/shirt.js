// The white shirt on its hanger. One cloth, cut like a real one: front and back, sleeves that grow out of the armhole with the same tangent
// (so there is no edge between body and sleeve, only a seam), collar with stand and leaves, button strip, pocket, cuffs.
// Big folds are form; the creases of a shirt that lay in a bag are drawn on it in the shader and leave from the top down (uFlat).
import * as T from './things.js'; import { Vector3 } from 'three';
const { PI, sin, cos, abs, max, min, hypot } = T, L = 0.76;
const cl = (x, a = 0, b = 1) => max(a, min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, g2 = (x) => Math.exp(-x * x);
const AH = 0.29; // the armhole ends at this part of the length
const hw = (v) => (v < AH ? 0.226 - 0.017 * sin((PI * min(1, v / (AH * 0.8))) ** 1) * (v < AH * 0.8 ? 1 : 0) + 0.036 * ss(AH * 0.35, AH, v) : 0.262 - 0.016 * ss(AH, 0.62, v) + 0.012 * ss(0.62, 1, v));
const topY = (x, front) => { const n = 0.074, ax = abs(x); if (ax >= n) return -0.004 - ((ax - n) / 0.152) ** 1.12 * 0.058; return -0.004 - (front ? 0.07 : 0.004) * (1 - (ax / n) ** 2) ** 0.6; };
const hem = (a) => -L + 0.055 * abs(a) ** 2.4;
const depth = (v, front) => (front ? 0.014 + 0.046 * ss(0, 0.26, v) - 0.012 * ss(0.4, 1, v) : 0.01 + 0.026 * ss(0, 0.3, v));
const edgeZ = (v) => (v < AH ? 0.024 * sin(PI * cl(v / AH)) ** 0.75 : 0); // the armhole stands open
// long soft folds: centre at the top, centre at the hem, half width, height, where they begin
const DRAPE = [[-0.72, -0.8, 0.08, 0.019, 0.26], [-0.46, -0.55, 0.085, 0.025, 0.32], [-0.2, -0.25, 0.07, 0.015, 0.46], [0.2, 0.27, 0.075, 0.02, 0.44], [0.46, 0.52, 0.08, 0.017, 0.34], [0.72, 0.8, 0.08, 0.023, 0.27]];
// pulls: from a point (x, y in metres) to another, width, height
const PULL = [[0.215, -0.075, 0.09, -0.27, 0.016, 0.0052], [0.21, -0.1, 0.15, -0.33, 0.014, 0.0044], [-0.215, -0.075, -0.1, -0.24, 0.017, 0.0056], [-0.208, -0.11, -0.165, -0.36, 0.013, 0.004], [0.25, -0.262, 0.12, -0.36, 0.013, 0.005], [-0.25, -0.262, -0.13, -0.34, 0.014, 0.0055], [0.252, -0.28, 0.2, -0.44, 0.015, 0.0045], [-0.252, -0.28, -0.21, -0.43, 0.014, 0.004], [0.06, -0.05, 0.045, -0.2, 0.014, -0.0028], [-0.06, -0.05, -0.05, -0.19, 0.013, -0.0025]];
const seg = (x, y, q) => { const dx = q[2] - q[0], dy = q[3] - q[1], t = cl(((x - q[0]) * dx + (y - q[1]) * dy) / (dx * dx + dy * dy)), px = x - q[0] - dx * t, py = y - q[1] - dy * t, w = q[4] * (0.6 + 0.9 * t); return q[5] * g2(hypot(px, py) / w) * ss(0, 0.16, t + 0.05) * (1 - ss(0.55, 1, t)); };
function body(u, v, front) {
  const a = u * 2 - 1, x0 = a * hw(0), y0 = topY(x0, front), y = y0 + (hem(a) - y0) * v, W = hw(v), s = Math.sqrt(max(0, 1 - abs(a) ** 2.7)); let x = a * W, z = edgeZ(v) + (depth(v, front) - edgeZ(v)) * s;
  if (front) {
    let f = 0; for (const [c0, c1, w, h, st] of DRAPE) { const c = mix(c0, c1, v) + 0.02 * sin(v * 5 + c0 * 9), d = (a - c) / (w * (0.8 + 0.5 * v)); f += h * ss(st, 0.98, v) * (g2(d) - 0.55 * g2((d - Math.sign(c0) * 1.35) / 1.1)); }
    for (const q of PULL) f += seg(x, y, q); f += 0.0035 * ss(0.5, 1, v) * sin(a * 9 + v * 4 + 1) ; z += f * min(1, s * 1.7 + 0.12); x += 0.2 * f * Math.sign(a) * (1 - s);
  } else z = -z - 0.006 * ss(0.3, 1, v) * sin(a * 8 + 2) * s;
  // a fine valley along the armhole seam
  const near = v < AH + 0.05 ? (1 - abs(a)) * W : 9; z -= 0.0016 * g2(near / 0.004) * (front ? 1 : -1);
  return [x, y, max(z, -0.05)];
}
// sleeves. f: once around, 0 the outer top, PI/2 the front, PI the inner side. s: along the arm
const axis = (y) => [0.262 + 0.02 * ss(-0.1, -0.32, -y * -1) , 0.004 + 0.012 * sin(cl((-y - 0.2) / 0.42) * PI)];
const sleeveBody = (side) => {
  const c0 = -0.33, c1 = -0.572, half = (y) => mix(0.054, 0.044, ss(0.33, 0.56, -y)), dep = (y) => mix(0.028, 0.02, ss(0.33, 0.56, -y)), sd = side < 0 ? 0.7 : 0;
  const ring = (f, y) => { const [ax, az] = [0.246 + 0.012 * ss(0.3, 0.5, -y) - 0.006 * ss(0.5, 0.6, -y), 0.01 + 0.012 * sin(cl((-y - 0.2) / 0.42) * PI)], c = cos(f), q = sin(f); return [ax + half(y) * Math.sign(c) * abs(c) ** 0.86, y, az + dep(y) * Math.sign(q) * abs(q) ** 0.9]; };
  const hole = (f) => { const front = f <= PI, k = front ? f / PI : (2 * PI - f) / PI, v = AH * k, y0 = topY(hw(0), front); return [hw(v), y0 + (hem(1) - y0) * v, (front ? 1 : -1) * edgeZ(v)]; };
  const fold = (f, y) => { let h = 0; for (const [p, k, w, a, y0, y1] of [[1.0, 2.9, 0.3, 0.0105, 0.1, 0.37], [2.0, 2.1, 0.28, 0.009, 0.14, 0.44], [1.5, -3.6, 0.27, 0.0105, 0.3, 0.52], [0.7, -2.6, 0.28, 0.0085, 0.34, 0.565], [2.3, 3.9, 0.26, 0.009, 0.4, 0.57], [4.4, 1.5, 0.4, 0.006, 0.2, 0.5]]) { let d = f - (p + sd * 0.35 + k * (-y - (y0 + y1) / 2)); d = Math.atan2(sin(d), cos(d)); h += a * (g2(d / w) - 0.45 * g2((d - 0.62) / (w * 1.1))) * ss(y0, y0 + 0.09, -y) * (1 - ss(y1 - 0.07, y1, -y)); } return h + 0.003 * sin(f * 3 + y * 9 + sd * 4) * ss(0.2, 0.4, -y); };
  return (f, s) => { const S1 = 0.4; let p;
    if (s < S1) { const t = s / S1, A = hole(f), B = ring(f, c0), top = 0.5 + 0.5 * cos(f), q = sin(f), TA = [0.05 + 0.05 * top + 0.02 * abs(q), -(0.05 + 0.05 * top), 0.03 * q], l1 = 0.08 + 0.2 * top, h0 = 2 * t ** 3 - 3 * t * t + 1, h1 = t ** 3 - 2 * t * t + t, h2 = 3 * t * t - 2 * t ** 3, h3 = t ** 3 - t * t; p = [0, 1, 2].map((i) => h0 * A[i] + h1 * TA[i] + h2 * B[i] + h3 * (i === 1 ? -l1 : 0)); const e = t * 0.27; p[2] -= 0.0014 * g2(e / 0.004) * Math.sign(q); const tuck = 1 - ss(0, 0.05, t); p[0] -= 0.0042 * tuck * (1 - 0.8 * top);  p[2] -= 0.0012 * tuck * q; }
    else p = ring(f, mix(c0, c1, (s - S1) / (1 - S1)));
    const bl = ss(0.5, 0.572, -p[1]) , h = fold(f, p[1]) * ss(0, 0.25, s) + 0.005 * sin(cl((-p[1] - 0.47) / 0.1) * PI) - 0.006 * ss(0.55, 0.573, -p[1]); void bl; p[0] += h * cos(f) * 0.8; p[2] += h * sin(f); p[0] *= side; return p; };
};
const cuff = (side) => (f, v) => { const y = -0.566 - v * 0.064, c = cos(f), q = sin(f), w = 0.0425 + 0.001 * sin(v * 3), d = 0.0175; return [side * (0.252 + w * Math.sign(c) * abs(c) ** 0.8), y - 0.003 * c, 0.012 + d * Math.sign(q) * abs(q) ** 0.85]; };
const ht = (x, y) => cl((y + 0.8) / 0.8);
export function shirt(k, o) {
  const q = o.q ?? 1, n = (v) => Math.round(v * q); k.at(o.p, o.r ?? [0, 0, 0], () => {
    const s = { x: ht, c: '#ffffff' }, flatUv = (x, y) => [x / 0.53 + 0.5, y / 0.78 + 1]; k.surf('shirt', n(120), n(128), (u, v) => body(u, 1 - v, true), { ...s, uv: flatUv }); k.surf('shirt', n(46), n(40), (u, v) => body(u, 1 - v, false), s); k.surf('shirt', n(30), n(24), (u, v) => { const p = body(u, 1 - v, false); p[2] -= 0.0012; return p; }, { ...s, flip: true });
    const part = (r, fn) => { k.uvr = r; fn(); k.uvr = null; }; // the drawing of the creases keeps its size on small pieces
    for (const sd of [-1, 1]) { const f = sleeveBody(sd); k.surf('shirt', n(60), n(74), (u, v) => f(u * 2 * PI, 1 - v), { ...s, wrap: true, flip: sd > 0 }); const c = cuff(sd); part([0.1, 0.1, 0.5, 0.19], () => { k.surf('shirt', n(48), n(8), (u, v) => c(u * 2 * PI, 1 - v), { ...s, wrap: true, flip: sd > 0 }); k.surf('shirt', n(40), 3, (u, v) => { const p = c(u * 2 * PI, 1 - v * 0.6); p[0] = side0(p[0], sd, 0.965); p[2] = 0.012 + (p[2] - 0.012) * 0.94; return p; }, { ...s, wrap: true, flip: sd < 0 }); }); }
    const F = (u, v) => body(u, v, true), on = (u, v, h) => { const e = 0.008, p = F(u, v), a = new Vector3(...F(min(1, u + e), v)).sub(new Vector3(...F(max(0, u - e), v))), b = new Vector3(...F(u, max(0, v - e))).sub(new Vector3(...F(u, min(1, v + e)))), m = a.cross(b).normalize(); return [p[0] + m.x * h, p[1] + m.y * h, p[2] + m.z * h]; };
    part([0.468, 0, 0.532, 1], () => k.surf('shirt', 8, n(96), (u, v) => on(0.468 + u * 0.064, 0.006 + (1 - v) * 0.988, u < 0.02 || u > 0.98 ? 0.0002 : u < 0.15 || u > 0.85 ? 0.0022 : 0.0026), s)); // button strip
    const place = (x, y) => { let v = 0.3, a = 0; for (let i = 0; i < 9; i++) { a = x / hw(v); const y0 = topY(a * hw(0), true); v = (y - y0) / (hem(a) - y0); } return [(a + 1) / 2, v]; }; // from metres back to a place on the cloth
    k.surf('shirt', n(40), n(44), (u, v) => { const d = min(u, 1 - u, v, 1 - v), y = 1 - v, dip = 0.014 * (1 - abs(u - 0.5) * 2) * ss(0.75, 1, y); return on(...place(0.05 + u * 0.108, -0.212 - y * 0.118 - dip), d < 0.01 ? -0.001 : d < 0.04 ? 0.0028 : y < 0.13 ? 0.0036 : 0.0028); }, { ...s, uv: flatUv }); // pocket
    for (let i = 0; i < 7; i++) { const a = on(0.5, 0.045 + i * 0.137, 0.0028); k.at(a, [PI / 2, 0, 0], () => { k.lathe('plastic', [[0, 0], [0.0054, 0], [0.0058, 0.0006], [0.0056, 0.0017], [0.0046, 0.0015], [0, 0.0013]], [0, 0, 0], { n: n(20), c: '#d9d6cd' }); for (const w of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) k.cyl('rubber', 0.0006, 0.0004, [w[0] * 0.0014, 0.0013, w[1] * 0.0014], { n: 6, c: '#77736a' }); }); }
    // collar: the stand around the neck, then the two leaves, folded over it, their points in front
    const neck = (a) => { const f = 0.5 + 0.5 * cos(a), x = 0.071 * sin(a); return [x, 0.006 - 0.05 * f ** 1.7, -0.03 + 0.066 * f]; }; // a: 0 front, PI back
    part([0.1, 0.3, 0.86, 0.35], () => { k.surf('shirt', n(72), 5, (u, v) => { const a = (u * 2 - 1) * PI + PI, p = neck(a); return [p[0] * (1 - 0.1 * v), p[1] - 0.008 + v * 0.036, p[2] * (1 - 0.05 * v) - 0.002 * v]; }, { ...s, flip: true }); k.surf('shirt', n(60), 4, (u, v) => { const a = (u * 2 - 1) * PI + PI, p = neck(a); return [p[0] * (1 - 0.1 * v) * 0.97, p[1] - 0.008 + v * 0.036, p[2] * (1 - 0.05 * v) - 0.002 * v - 0.0014 * (0.5 + 0.5 * cos(a))]; }, s); });
    for (const sd of [-1, 1]) for (const back of [0, 1]) part([0.2, 0.6, 0.62, 0.68], () => k.surf('shirt', n(46), n(14), (u, v0) => { // u: 0 in the back, 1 at the front edge. v: 0 at the fold, 1 at the edge of the leaf
      const v = 1 - v0, a = PI * (1 - u) + 0.05 * u, p = neck(a), f = 0.5 + 0.5 * cos(a), top = [p[0] * 0.9 + (u > 0.9 ? 0.0015 : 0), p[1] + 0.0285, p[2] * 0.95 - 0.002], w = u * u * (3 - 2 * u), far = [mix(0, 0.094, sin(min(1, u * 1.28) * PI * 0.5) ** 1.1) - 0.052 * ss(0.62, 1, u), mix(-0.012, -0.034, ss(0, 0.6, u)) - 0.044 * ss(0.55, 1, u), mix(-0.052, 0.004, ss(0, 0.62, u)) + 0.049 * ss(0.5, 1, u)], roll = 0.0085 * sin(PI * min(1, v * 1.15)) ** 0.8 * (1 - 0.35 * w), nx = sin(a), nz = cos(a); void f;
      const q0 = [0, 1, 2].map((i) => mix(top[i], far[i], v)); return [sd * (q0[0] + nx * roll), q0[1] + 0.002 * sin(PI * v), q0[2] + nz * roll + 0.0035 * w * v - (back ? 0.0022 * (0.4 + 0.6 * w) : 0) + (v > 0.97 ? -0.0006 : 0)]; }, { ...s, flip: (sd > 0) !== !!back }));
  });
}
const side0 = (x, sd, k) => { const c = sd * 0.252; return c + (x - c) * k; }; void axis;
export function shirtDry(k) { shirt(k, { p: [-0.72, 2.06, -0.4], r: [0, PI - 0.3, 0], q: 0.7 }); T.hanger(k, [-0.72, 2.06, -0.4], -0.3); }
