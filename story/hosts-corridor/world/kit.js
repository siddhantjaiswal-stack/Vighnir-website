// Geometry kit. No DOM in here: the same code runs in Node (light baking) and in the browser, vertex for vertex.
import { BufferGeometry, BufferAttribute, Matrix4, Matrix3, Vector3, Euler, Quaternion, Color, LatheGeometry, Vector2, TubeGeometry, CatmullRomCurve3, ExtrudeGeometry, Shape, Path } from 'three';

export const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const V = (a) => new Vector3(a[0], a[1], a[2]);
export const mat4 = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => new Matrix4().compose(V(p), new Quaternion().setFromEuler(new Euler(r[0], r[1], r[2], 'YXZ')), typeof s === 'number' ? new Vector3(s, s, s) : V(s));
const colors = new Map();
const rgb = (c) => { if (Array.isArray(c)) return c; let v = colors.get(c); if (!v) { const k = new Color(c); v = [k.r, k.g, k.b]; colors.set(c, v); } return v; };

// Grid lines along one axis: rounded edge of radius b on both ends, then steps no larger than s.
const lines = (len, s, b) => { const h = len / 2, inner = 2 * (h - b), n = Math.max(1, Math.min(160, Math.ceil(inner / s))); const a = []; if (b > 0) a.push(-h); for (let i = 0; i <= n; i++) a.push(-h + b + (inner * i) / n); if (b > 0) a.push(h); return a; };

export class Kit {
  constructor(seed = 1) { this.g = new Map(); this.rnd = rng(seed); this.uvr = null; this.st = [new Matrix4()]; this.spots = {}; }
  get m() { return this.st[this.st.length - 1]; }
  at(p, r, s, fn) { if (typeof r === 'function') { fn = r; r = undefined; s = 1; } else if (typeof s === 'function') { fn = s; s = 1; } this.st.push(this.m.clone().multiply(mat4(p, r, s))); fn(this); this.st.pop(); return this; }
  spot(name, p = [0, 0, 0], r = [0, 0, 0]) { this.spots[name] = this.m.clone().multiply(mat4(p, r)); return this; }
  grp(mat) { let g = this.g.get(mat); if (!g) { g = { p: [], n: [], c: [], u: [], i: [], x: [] }; this.g.set(mat, g); } return g; }
  // raw geometry: positions, normals, uvs, indices as arrays
  raw(mat, p, n, u, idx, c = '#fff', x = 0) {
    const g = this.grp(mat), m = this.m, nm = new Matrix3().getNormalMatrix(m), a = new Vector3(), base = g.p.length / 3, k = rgb(c), flip = m.determinant() < 0;
    for (let i = 0; i < p.length; i += 3) {
      a.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(m); g.p.push(a.x, a.y, a.z); a.set(n[i], n[i + 1], n[i + 2]).applyMatrix3(nm).normalize(); g.n.push(a.x, a.y, a.z);
      const kk = typeof c === 'function' ? rgb(c(p[i], p[i + 1], p[i + 2])) : k; g.c.push(kk[0], kk[1], kk[2]); g.x.push(typeof x === 'function' ? x(p[i], p[i + 1], p[i + 2]) : x);
      const j = (i / 3) * 2, r = this.uvr; let uu = u ? u[j] : 0, vv = u ? u[j + 1] : 0; if (r) { uu = r[0] + (r[2] - r[0]) * uu; vv = r[1] + (r[3] - r[1]) * vv; } g.u.push(uu, vv);
    }
    for (let i = 0; i < idx.length; i += 3) flip ? g.i.push(base + idx[i], base + idx[i + 2], base + idx[i + 1]) : g.i.push(base + idx[i], base + idx[i + 1], base + idx[i + 2]);
    return this;
  }
  geo(mat, geo, p, r, c, s = 1, x = 0) {
    const idx = geo.index ? geo.index.array : Array.from({ length: geo.attributes.position.count }, (_, i) => i);
    return this.at(p ?? [0, 0, 0], r ?? [0, 0, 0], s, () => this.raw(mat, geo.attributes.position.array, geo.attributes.normal.array, geo.attributes.uv?.array, idx, c, x));
  }
  // box with softly rounded edges; o: r rotation, c colour, s longest edge between vertices, b edge radius, skip faces 'xXyYzZ' (small = minus side)
  box(mat, d, p, o = {}) {
    const b = Math.min(o.b ?? 0.004, Math.min(...d) * 0.49), s = o.s ?? 0.25, L = [lines(d[0], s, b), lines(d[1], s, b), lines(d[2], s, b)], H = d.map((v) => v / 2 - b), skip = o.skip ?? '';
    const P = [], N = [], U = [], I = [];
    const face = (a, sg, u, v) => {
      if (skip.includes('xyz'[a]) && sg < 0) return; if (skip.includes('XYZ'[a]) && sg > 0) return;
      const base = P.length / 3, A = L[u], B = L[v];
      for (const y of B) for (const x of A) {
        const q = [0, 0, 0]; q[a] = (sg * d[a]) / 2; q[u] = x; q[v] = y; const inn = q.map((k, i) => Math.max(-H[i], Math.min(H[i], k))); let e = q.map((k, i) => k - inn[i]); const l = Math.hypot(...e);
        if (l > 1e-7) { e = e.map((k) => k / l); P.push(inn[0] + e[0] * b, inn[1] + e[1] * b, inn[2] + e[2] * b); N.push(...e); } else { P.push(...q); const f = [0, 0, 0]; f[a] = sg; N.push(...f); }
        U.push(x / d[u] + 0.5, y / d[v] + 0.5);
      }
      const w = A.length; for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < w - 1; i++) { const q = base + j * w + i; sg > 0 ? I.push(q, q + 1, q + w + 1, q, q + w + 1, q + w) : I.push(q, q + w + 1, q + 1, q, q + w, q + w + 1); }
    };
    face(0, 1, 1, 2); face(0, -1, 1, 2); face(1, 1, 2, 0); face(1, -1, 2, 0); face(2, 1, 0, 1); face(2, -1, 0, 1);
    return this.at(p, o.r ?? [0, 0, 0], () => this.raw(mat, P, N, U, I, o.c, o.x ?? 0));
  }
  // flat rectangle a + u*U + v*W, normal U x W
  quad(mat, a, U, W, o = {}) {
    const lu = Math.hypot(...U), lw = Math.hypot(...W), s = o.s ?? 0.2, nu = Math.max(1, Math.ceil(lu / s)), nv = Math.max(1, Math.ceil(lw / s)), n = V(U).cross(V(W)).normalize(), P = [], N = [], T = [], I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; P.push(a[0] + U[0] * u + W[0] * v, a[1] + U[1] * u + W[1] * v, a[2] + U[2] * u + W[2] * v); N.push(n.x, n.y, n.z); T.push(u, v); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; I.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); }
    return this.raw(mat, P, N, T, I, o.c, o.x ?? 0);
  }
  // printed matter: everything made in fn takes its picture from one place of the printed sheet
  print(rect, fn) { this.uvr = rect; fn(this); this.uvr = null; return this; }
  // wall in the plane z=0 facing +z from x0..x1, y0..y1 with rectangular holes [x0,y0,x1,y1]
  wall(mat, x0, y0, x1, y1, holes, o = {}) {
    const xs = [...new Set([x0, x1, ...holes.flatMap((h) => [h[0], h[2]])])].filter((v) => v >= x0 && v <= x1).sort((a, b) => a - b), ys = [...new Set([y0, y1, ...(o.ys ?? []), ...holes.flatMap((h) => [h[1], h[3]])])].filter((v) => v >= y0 && v <= y1).sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) { const cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2; if (holes.some((h) => cx > h[0] && cx < h[2] && cy > h[1] && cy < h[3])) continue; this.quad(mat, [xs[i], ys[j], 0], [xs[i + 1] - xs[i], 0, 0], [0, ys[j + 1] - ys[j], 0], { ...o, c: typeof o.cy === 'function' ? o.cy(cy) : o.c }); }
    return this;
  }
  // surface of revolution, profile [[r,y],…]
  lathe(mat, prof, p, o = {}) { return this.geo(mat, new LatheGeometry(prof.map((q) => new Vector2(q[0], q[1])), o.n ?? 24, 0, o.arc ?? Math.PI * 2), p, o.r, o.c, o.k ?? 1, o.x ?? 0); }
  cyl(mat, r, h, p, o = {}) { const r1 = o.r1 ?? r, b = Math.min(o.b ?? 0.002, r * 0.4, h * 0.3), hs = Math.max(1, Math.ceil(h / (o.s ?? 0.5))), q = [[0, 0]]; if (!o.open) q.push([r - b, 0]); q.push([r, b]); for (let i = 1; i < hs; i++) q.push([r + (r1 - r) * (i / hs), (h * i) / hs]); q.push([r1, h - b]); if (!o.open) q.push([r1 - b, h], [0, h]); if (o.open) q.shift(); return this.lathe(mat, q, p, { n: o.n ?? 16, ...o }); }
  rod(mat, a, b, r, o = {}) { const A = V(a), B = V(b), d = B.clone().sub(A), L = d.length(), q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()); this.st.push(this.m.clone().multiply(new Matrix4().compose(A, q, new Vector3(1, 1, 1)))); this.cyl(mat, r, L, [0, 0, 0], { n: o.n ?? 8, b: Math.min(0.001, r * 0.3), s: o.s ?? 0.5, c: o.c, x: o.x }); this.st.pop(); return this; }
  tube(mat, pts, r, o = {}) { const c = new CatmullRomCurve3(pts.map(V), o.closed ?? false, 'catmullrom', o.t ?? 0.5); return this.geo(mat, new TubeGeometry(c, o.seg ?? pts.length * 6, r, o.n ?? 8, o.closed ?? false), [0, 0, 0], [0, 0, 0], o.c, 1, o.x ?? 0); }
  // parametric surface f(u,v)->[x,y,z]; two: also the back
  surf(mat, nu, nv, f, o = {}) {
    const P = [], N = [], T = [], I = [], e = 1e-3, W = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv));
    const at = (i, j) => { const k = (j * W + i) * 3; return new Vector3(P[k], P[k + 1], P[k + 2]); };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { let a, b; if (o.wrap) { a = at(i === nu ? 1 : i + 1, j).sub(at(i === 0 ? nu - 1 : i - 1, j)); } else a = at(Math.min(nu, i + 1), j).sub(at(Math.max(0, i - 1), j)); b = at(i, Math.min(nv, j + 1)).sub(at(i, Math.max(0, j - 1))); const n = a.cross(b).normalize(); if (!(n.lengthSq() > 0)) n.set(0, 1, 0); if (o.flip) n.negate(); N.push(n.x, n.y, n.z); if (o.uv) T.push(...o.uv(P[(j * W + i) * 3], P[(j * W + i) * 3 + 1])); else T.push(i / nu, j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * W + i; o.flip ? I.push(q, q + W + 1, q + 1, q, q + W, q + W + 1) : I.push(q, q + 1, q + W + 1, q, q + W + 1, q + W); }
    this.raw(mat, P, N, T, I, o.c, o.x ?? 0);
    if (o.two) { const g = o.gap ?? 0.0015, P2 = P.map((v, i) => v - N[i] * g), I2 = []; for (let i = 0; i < I.length; i += 3) I2.push(I[i], I[i + 2], I[i + 1]); this.raw(mat, P2, N.map((v) => -v), T, I2, o.c, o.x ?? 0); }
    return this;
  }
  // flat outline pushed along z
  slab(mat, outline, depth, p, o = {}) { const s = new Shape(outline.map((q) => new Vector2(q[0], q[1]))); for (const h of o.holes ?? []) s.holes.push(new Path(h.map((q) => new Vector2(q[0], q[1])))); const b = o.b ?? 0.002; const g = new ExtrudeGeometry(s, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, bevelOffset: -b, curveSegments: 12 }); g.translate(0, 0, b); return this.geo(mat, g, p, o.r, o.c); }

  finish() {
    const out = {};
    for (const [mat, g] of this.g) {
      const n = g.p.length / 3, b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(new Float32Array(g.p), 3)); b.setAttribute('normal', new BufferAttribute(new Float32Array(g.n), 3)); b.setAttribute('uv', new BufferAttribute(new Float32Array(g.u), 2));
      b.setAttribute('color', new BufferAttribute(new Float32Array(g.c), 3)); b.setAttribute('aux', new BufferAttribute(new Float32Array(g.x), 1)); b.setIndex(new BufferAttribute(n > 65535 ? new Uint32Array(g.i) : new Uint16Array(g.i), 1)); out[mat] = b;
    }
    return { geos: out, spots: this.spots };
  }
}
