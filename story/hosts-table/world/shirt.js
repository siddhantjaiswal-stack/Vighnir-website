// The white shirt, sewn from panels: front and back, two sleeves that start in the armhole seam, a collar with a stand.
// Every point knows two places: how it falls from the hanger, and how it lies on the table. uLay goes from one to the other.
// Creases are a second surface. The pateela takes them away only where its hot bottom has been.
import * as THREE from 'three';
import { mat } from '../gfx/materials.js';
import { mesh, group, tube } from './geo.js';

const L = THREE.MathUtils.lerp, C01 = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { const t = C01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bez = (a, b, c, d, t) => { const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]]; };

// the pattern, in metres from the middle of the shirt
const TIP = [0.226, 0.366], NECK = [0.070, 0.436], ARM = [0.250, 0.146], HEM = [0.262, -0.298], TA = 0.34;
const armhole = (t) => bez(TIP, [0.206, 0.305], [0.196, 0.190], ARM, t);
const side = (t) => (t < TA ? armhole(t / TA) : (() => { const k = (t - TA) / (1 - TA); return [L(ARM[0], HEM[0], k) - 0.006 * Math.sin(k * Math.PI), L(ARM[1], HEM[1], k)]; })());
const shoulder = (s, drop) => { const x = Math.abs(s) * TIP[0]; return [s * TIP[0], x > NECK[0] ? L(NECK[1], TIP[1], (x - NECK[0]) / (TIP[0] - NECK[0])) : NECK[1] - drop * Math.pow(1 - (x / NECK[0]) ** 2, 0.8)]; };
const hem = (s) => [s * HEM[0], HEM[1] - 0.052 * (1 - Math.pow(Math.abs(s), 2.4))];
/** a panel between four lines (Coons): the inside follows its edges */
const coons = (T, B, A, Z) => (s, t) => { const k = (s + 1) / 2, p = T(s), q = B(s), a = A(t), z = Z(t), c00 = T(-1), c10 = T(1), c01 = B(-1), c11 = B(1); return [0, 1].map((i) => (1 - t) * p[i] + t * q[i] + (1 - k) * a[i] + k * z[i] - ((1 - k) * (1 - t) * c00[i] + k * (1 - t) * c10[i] + (1 - k) * t * c01[i] + k * t * c11[i])); };
const front = coons((s) => shoulder(s, 0.088), hem, (t) => { const p = side(t); return [-p[0], p[1]]; }, side), backP = coons((s) => shoulder(s, 0.016), hem, (t) => { const p = side(t); return [-p[0], p[1]]; }, side);
// sleeve: inner edge from the underarm, outer edge from the shoulder tip. Hanging it falls; lying it is spread out.
const sleeve = (lay) => { const cuffI = lay ? [0.338, -0.226] : [0.250, -0.232], cuffO = lay ? [0.446, -0.196] : [0.352, -0.222]; const top = (s) => armhole(1 - (s + 1) / 2), bot = (s) => { const k = (s + 1) / 2; return [L(cuffI[0], cuffO[0], k), L(cuffI[1], cuffO[1], k) - 0.004 * Math.sin(k * Math.PI)]; };
  const pinch = (t) => 0.007 * ss(0.80, 0.90, t) - 0.007 * ss(0.90, 0.915, t); const inner = (t) => { const p = lay ? bez(ARM, [0.272, 0.05], [0.300, -0.08], cuffI, t) : bez(ARM, [0.243, 0.06], [0.236, -0.08], cuffI, t); return [p[0] + pinch(t), p[1]]; }, outer = (t) => { const p = lay ? bez(TIP, [0.292, 0.315], [0.372, 0.06], cuffO, t) : bez(TIP, [0.292, 0.325], [0.338, 0.05], cuffO, t); return [p[0] - pinch(t), p[1]]; }; return coons(top, bot, inner, outer); };

// folds that run down from the two ends of the hanger and from the buttons: [x at the top, x at the hem, where it starts, height, width]
const FOLDS = [[0.170, 0.205, 0.30, 0.021, 0.021], [0.118, 0.128, 0.16, 0.013, 0.019], [0.062, 0.050, 0.22, 0.012, 0.017], [-0.050, -0.074, 0.20, 0.014, 0.018], [-0.112, -0.146, 0.13, 0.012, 0.020], [-0.176, -0.214, 0.31, 0.022, 0.021], [0.215, 0.250, 0.05, 0.010, 0.012], [-0.215, -0.250, 0.02, 0.011, 0.012], [0.004, -0.012, -0.06, 0.010, 0.024]];
const fold = (x, y, m = 1) => { let z = 0; for (const [a, b, y0, h, w] of FOLDS) { const k = C01((y0 - y) / (y0 + 0.36)), xc = L(a, b, k) * m, r = Math.pow(ss(0, 0.8, k), 0.8), W = w * (0.65 + 0.75 * k), u = (x - xc) / W; z += 0.62 * h * r * (Math.exp(-u * u) - 0.42 * Math.exp(-((u - 1.75) ** 2) * 0.8) - 0.42 * Math.exp(-((u + 1.75) ** 2) * 0.8)); } return z; };
const wav = (x) => Math.sin(x) * 0.6 + Math.sin(x * 2.13 + 1.1) * 0.4;

/** edge: the last tenth of the rows lies within the last 3 percent of the length, so that the cloth can roll over at the hem */
function grid(nx, ny, f, uvf, flip, edge = false) {
  const P = [], F = [], U = [], Q = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const s = (i / nx) * 2 - 1, k = j / ny, t = !edge ? k : k < 0.88 ? (k / 0.88) * 0.97 : 0.97 + ((k - 0.88) / 0.12) * 0.03, r = f(s, t); P.push(...r.h); F.push(...r.f); const u = uvf(s, t, r); U.push(u[0], u[1]); Q.push(r.p[0], r.p[1]); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; flip ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setIndex(I); const at3 = (A) => new THREE.Float32BufferAttribute(A, 3); g.setAttribute('position', at3(F)); g.computeVertexNormals(); const fn = g.attributes.normal; g.setAttribute('position', at3(P)); g.deleteAttribute('normal'); g.computeVertexNormals(); g.setAttribute('aFlat', at3(F)); g.setAttribute('aFlatN', fn); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aP', new THREE.Float32BufferAttribute(Q, 2)); return g;
}
function join(list) { const g = new THREE.BufferGeometry(), I = []; let o = 0; const A = {}; for (const q of list) { for (const k of ['position', 'normal', 'aFlat', 'aFlatN', 'uv', 'aP']) (A[k] ??= []).push(...q.attributes[k].array); for (const i of q.index.array) I.push(i + o); o += q.attributes.position.count; } for (const k in A) g.setAttribute(k, new THREE.Float32BufferAttribute(A[k], k === 'uv' || k === 'aP' ? 2 : 3)); g.setIndex(I); return g; }

// ---- cloth, seams, buttons: two pictures. A = the front as it is cut (0.60 x 0.90 m). B = sleeve on the left, collar and plain cotton on the right (0.72 x 0.72 m)
const AW = 0.60, AH = 0.90, BW = 0.72;
const HEAD = `float st(float d, float along){ return smoothstep(.0009, .00035, abs(d)) * smoothstep(.30, .42, abs(fract(along * 330.) - .5)); }
vec3 cotton(vec2 m, out float h){ float w = .5 + .25 * sin(m.x * 5200.) + .25 * sin(m.y * 5200.); float sl = fbm(vec2(m.x * 900., m.y * 70.)) * .5 + fbm(vec2(m.x * 70., m.y * 900.)) * .5; h = sl * .00005; return vec3(.80, .805, .825) * (.965 + .05 * sl + .012 * w); }
void button(vec2 b, inout vec3 c, inout float h, inout float r){ float d = length(b); float k = smoothstep(.0060, .0055, d); float rim = smoothstep(.0011, .0, abs(d - .0047)); h += k * .0021 + rim * .0004 * k; c = mix(c, vec3(.77, .75, .73), k); vec2 o = abs(b) - .00115; float ho = smoothstep(.00075, .0004, length(o)); c = mix(c, vec3(.16, .15, .18), ho * k); c *= 1. - .35 * smoothstep(.0078, .0058, d) * (1. - k); r = mix(r, .28, k); }`;
const FRONT = `${HEAD}
vec2 bz(vec2 a, vec2 b, vec2 c, vec2 d, float t){ float u = 1. - t; return u * u * u * a + 3. * u * u * t * b + 3. * u * t * t * c + t * t * t * d; }
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ metal = 0.; rough = .86; vec2 p = m - vec2(${(AW / 2).toFixed(3)}, .44); col = cotton(m, hgt); a = 1.; vec2 q = vec2(abs(p.x), p.y);
  // armhole: the sleeve side is folded under, two rows of stitches on the body
  float d = 9., al = 0.; for (int i = 0; i < 24; i++){ float t0 = float(i) / 24., t1 = float(i + 1) / 24.; vec2 A = bz(vec2(${TIP}), vec2(.206, .305), vec2(.196, .190), vec2(${ARM}), t0), B = bz(vec2(${TIP}), vec2(.206, .305), vec2(.196, .190), vec2(${ARM}), t1); float e = seg(q, A, B); if (e < d) { d = e; al = t0 * .24; } }
  hgt += .0012 * smoothstep(.009, .007, d); col *= 1. - .22 * st(d - .0075, al); a *= mix(1., .62, smoothstep(.009, .007, d));
  // side seam, hem
  float hemY = -.298 - .052 * (1. - pow(clamp(q.x / .262, 0., 1.), 2.4)); float hd = p.y - hemY; hgt += .0008 * smoothstep(.0085, .0070, hd); col *= 1. - .20 * st(hd - .0070, p.x); a *= mix(1., .6, smoothstep(.0085, .0070, hd));
  // yoke seam, a little in front of the shoulder
  float yk = q.y - (.436 - (q.x - .070) * .4487) + .028; if (q.x > .06 && q.y > .25) { hgt += .0009 * smoothstep(-.0006, .0006, yk); col *= 1. - .20 * st(yk - .0025, q.x); a *= mix(1., .62, smoothstep(-.0006, .0006, yk)); }
  // placket and buttons
  float pl = abs(p.x - .001) - .0165; if (p.y < .356) { hgt += .0016 * smoothstep(.0009, -.0009, pl); col *= 1. - .20 * st(pl + .0045, p.y); a *= mix(1., .45, smoothstep(.0009, -.0009, pl)); col *= 1. - .30 * smoothstep(.0022, .0, abs(p.x - .0180)); }
  for (int i = 0; i < 7; i++) { vec2 b = p - vec2(.001, .290 - float(i) * .090); button(b, col, hgt, rough); a = mix(a, .1, smoothstep(.0060, .0052, length(b))); }
  // pocket, over the heart: on the right as we see it
  vec2 k = p - vec2(.128, .118); float pk = max(rbox(k, vec2(.055, .066), .003), (abs(k.x) * .30 - k.y - .066)); hgt += .0013 * smoothstep(.0009, -.0009, pk); col *= 1. - .20 * st(pk + .0028, k.x + k.y); a *= mix(1., .62, smoothstep(.0009, -.0009, pk)); float ed = max(pk, .043 - k.y); hgt += .0008 * smoothstep(.0008, -.0008, ed); col *= 1. - .20 * st(k.y - .043, k.x) * step(pk, -.002); col *= 1. - .22 * smoothstep(.0020, .0, abs(k.y - .066)) * step(abs(k.x), .055);
}`;
const REST = `${HEAD}
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ metal = 0.; rough = .86; col = cotton(m, hgt); a = 1.;
  if (m.x < .24) { float s = m.x / .24 * 2. - 1., t = 1. - m.y / ${BW.toFixed(2)}; // sleeve: s across, t from the shoulder to the hand
    float c = (t - .905) * .62; hgt += .0014 * smoothstep(-.0008, .0008, c); col *= 1. - .22 * smoothstep(.0024, .0, abs(c)); col *= 1. - .20 * st(c - .0042, m.x) - .20 * st((.992 - t) * .62, m.x); a *= mix(1., .42, smoothstep(-.0008, .0008, c)); button(vec2((s + .52) * .055, (t - .953) * .62), col, hgt, rough);
    float sl = abs(m.x - .064) - .010; if (t > .74 && t < .905) { hgt += .0010 * smoothstep(.0008, -.0008, sl); col *= 1. - .18 * st(sl + .0028, m.y); a *= mix(1., .55, smoothstep(.0008, -.0008, sl)); } a *= .92;
  } else if (m.y < .12) { float v = m.y / .12, u = (m.x - .26) / .44; // collar leaf: v from the fold to the edge
    float e = min((1. - v) * .066, min(u, 1. - u) * .44); col *= 1. - .22 * st(e - .0055, m.x); hgt += .0007 * smoothstep(.0050, .0068, e); a = .34;
  } else { a = .9; float y = m.y - .60; hgt += .0009 * smoothstep(.0006, -.0006, abs(y) - .004); } }`;
// what lying in a bag for a day does to cotton: a few sharp folds that cross, soft fields between them. Repeats every 0.56 m.
const CREASE = `const float R = .56; float pn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = mod(i, per), b = mod(i + 1., per); return mix(mix(h1(a), h1(vec2(b.x, a.y)), f.x), mix(h1(vec2(a.x, b.y)), h1(b), f.x), f.y); }
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ a = 1.; col = vec3(1.); rough = .9; metal = 0.; vec2 w = m + .010 * vec2(pn(m / R * 7., 7.) - .5, pn(m / R * 7. + 3.3, 7.) - .5) + .0025 * vec2(pn(m / R * 31., 31.) - .5, pn(m / R * 31. + 9., 31.) - .5);
  hgt = (pn(m / R * 5., 5.) - .5) * .0075 + (pn(m / R * 9. + 2., 9.) - .5) * .0040;
  for (int i = 0; i < 46; i++) { vec2 r1 = h2(vec2(float(i), 3.7)), r2 = h2(vec2(float(i), 9.1)); float an = (float(i) * 2.39996) + r2.x * .8, ln = mix(.045, .20, r1.y * r1.x + .25 * r2.y), A = (r2.y > .42 ? 1. : -1.) * mix(.0011, .0030, r2.x); vec2 dir = vec2(cos(an), sin(an)), c = h2(vec2(float(i), 21.3)) * R; vec2 q = w - c; q -= R * floor(q / R + .5); float x = dot(q, dir), y = dot(q, vec2(-dir.y, dir.x)) + .10 * x * x * (r1.x - .5) * 14.; float t = 1. - smoothstep(.25, 1., abs(x) / (ln * .5)); hgt += A * t * (exp(-abs(y) / .0046) * .75 + exp(-abs(y) / .017) * .85) * (y > 0. ? 1. : .72 + .28 * exp(-abs(y) / .003)); }
}`;

export const ROWS = 5; const X0 = -0.215, X1 = 0.215, YT = 0.268, YB = -0.262;
/** where the pateela is at progress t (0..1), in shirt metres from its middle (x, y) */
export function ironAt(t) { const s = Math.min(ROWS - 1e-4, Math.max(0, t * ROWS)), r = Math.floor(s), f = s - r, k = Math.min(1, f / 0.86), e = ss(0.80, 1, f), x = r % 2 ? L(X1, X0, k) : L(X0, X1, k); return [x, YT + (YB - YT) * ((r + (r === ROWS - 1 ? 0 : e)) / (ROWS - 1))]; }

let shared = null;
function pictures(bake, px) {
  if (shared) return shared; const k = px / 2048, w = (a, b, s) => ({ px: [Math.round(a * k), Math.round(b * k)], size: s, repeat: false, want: ['col', 'orm', 'nrm'] });
  return (shared = { a: bake.surface(FRONT, w(1536, 2304, [AW, AH])), b: bake.surface(REST, w(1024, 1024, [BW, BW])), c: bake.surface(CREASE, { px: [Math.round(1536 * k), Math.round(1536 * k)], size: [0.56, 0.56], repeat: true, want: ['nrm'] }) });
}
/** o.cloth: another colour (somebody's jacket). */
export function makeShirt(bake, px = 2048, { cloth = null } = {}) {
  const T = pictures(bake, px), u = { uCrease: { value: T.c.nrm }, uIron: { value: 0 }, uAmount: { value: cloth ? 0.45 : 1 }, uLay: { value: 0 }, uBack: { value: new THREE.Color(0, 0, 0) } };
  const morph = { pars: 'attribute vec3 aFlat, aFlatN; attribute vec2 aP; varying vec2 vP; uniform float uLay;', move: 'transformed += (aFlat - position) * uLay; vP = aP;', turn: 'objectNormal = normalize(mix(objectNormal, aFlatN, uLay));' };
  const material = (s, isFront) => mat({ map: s.col, normalMap: s.nrm, roughnessMap: s.orm, roughness: 1, metalness: 0, side: THREE.DoubleSide, color: cloth ?? 0xffffff, extra: { key: `shirt${isFront}`, uniforms: u, vertPars: morph.pars, vert: morph.move, vertNormal: morph.turn, pars: `varying vec2 vP; uniform sampler2D uCrease; uniform float uIron, uAmount, uLay; uniform vec3 uBack;
      float cap(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / max(1e-6, dot(ba, ba)), 0., 1.)); }
      float ironed(vec2 p){ if (uIron <= 0.) return 0.; float d = 9., s = uIron * ${ROWS}.; for (int r = 0; r < ${ROWS}; r++) { float f = clamp(s - float(r), 0., 1.); if (f <= 0.) break; float y = mix(${YT}, ${YB}, float(r) / ${ROWS - 1}.), y1 = mix(${YT}, ${YB}, float(r + 1) / ${ROWS - 1}.), k = min(1., f / .86); bool odd = mod(float(r), 2.) > .5; float a = odd ? ${X1} : ${X0}, b = odd ? ${X0} : ${X1}; d = min(d, cap(p, vec2(a, y), vec2(mix(a, b, k), y))); if (f > .8 && r < ${ROWS - 1}) d = min(d, cap(p, vec2(b, y), vec2(b, mix(y, y1, smoothstep(.8, 1., f))))); } return 1. - smoothstep(.066, .092, d); }
      vec2 foldLine(float d, float s){ return vec2(-s * sign(d) * exp(-abs(d) / .0035)); }`,
    normal: `vec3 n1 = texture2D(normalMap, vNormalMapUv).xyz * 2. - 1.; float gone = ${isFront ? 'ironed(vP)' : 'smoothstep(.25, .95, uIron)'}; float amt = uAmount * (1. - .95 * gone); vec3 n2 = texture2D(uCrease, vP / .56 + ${isFront ? 'vec2(.5)' : 'vec2(.13, .71)'}).xyz * 2. - 1.; vec2 fl = vec2(0.);
      ${isFront ? 'fl.y += foldLine(vP.y - .115 + .0016 * sin(vP.x * 31.), .55).x + foldLine(vP.y + .125 - .0018 * sin(vP.x * 23.), -.50).x; fl.x += foldLine(vP.x - .142 + .0014 * sin(vP.y * 27.), .42).x + foldLine(vP.x + .142 + .0012 * sin(vP.y * 19.), -.42).x;' : ''}
      vec3 mapN = normalize(vec3(n1.xy + (n2.xy * .95 + fl) * amt, max(.25, n1.z))); normal = normalize(tbn * mapN);`,
    emissive: 'totalEmissiveRadiance += uBack * diffuseColor.rgb * mix(1., diffuseColor.a, .30) * mix(.55, 1., pow(abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.5));' } });
  const uvA = (s, t, r) => [(r.p[0] + AW / 2) / AW, (r.p[1] + 0.44) / AH], uvSleeve = (s, t) => [((s + 1) * 0.12) / BW, 1 - t], uvPlain = (s, t, r) => [(0.48 + r.p[0] * 0.8) / BW, (0.42 + r.p[1] * 0.55) / BW];
  // ---- body
  const puff = (s) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.7)), 0.5), dome = (t) => Math.pow(C01(t / 0.12), 0.5);
  /** lying: air under the cloth, a rolled edge at the hem, seams that come down to the table */
  const lie = (s, t, h, e = 0.985) => { const roll = t > e ? Math.sqrt(Math.max(0, 1 - ((t - e) / (1 - e)) ** 2)) : 1; return (0.0010 + h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 9)), 0.5)) * roll + 0.0012 * Math.exp(-(((t - e + 0.004) / 0.006) ** 2)) * roll; };
  const fr = (s, t) => { const p = front(s, t), y = p[1], z = 0.033 * puff(s) * dome(t) * (0.82 + 0.35 * ss(0.3, 0, y)) + fold(p[0], y) * Math.min(1, (1 - Math.abs(s)) * 14 + 0.35) + 0.0025; return { h: [p[0] + fold(p[0], y, 0.96) * 0.35, y + 0.004 * wav(p[0] * 40) * ss(0.7, 1, t), z], f: [p[0], y, 0.0012 + lie(s, t, 0.0085 + 0.0060 * puff(s) * dome(t) + 0.0016 * wav(p[0] * 21 + y * 9) * puff(s))], p }; };
  const bk = (s, t) => { const p = backP(s, t), y = p[1]; return { h: [p[0], y, -0.024 * puff(s) * dome(t) + fold(p[0], y, 1.12) * 0.7 * Math.min(1, (1 - Math.abs(s)) * 8) - 0.001], f: [p[0], y, 0.0008], p: [p[0] + 0.21, y + 0.17] }; };
  // ---- sleeves
  const SH = sleeve(0), SF = sleeve(1); const twist = (s, t) => { const k = ss(0.03, 0.3, t) * (1 - ss(0.82, 0.90, t)); return k * (0.0075 * wav(s * 4.4 + t * 7.5) + 0.0045 * wav(s * 7.5 - t * 13 + 2) + 0.006 * Math.exp(-((t - 0.52 - s * 0.05) ** 2) * 420) - 0.005 * Math.exp(-((t - 0.60 - s * 0.07) ** 2) * 520)) + 0.0035 * ss(0.72, 0.89, t) * (1 - ss(0.895, 0.905, t)) * Math.sin(s * 17); };
  const sl = (m, bf) => (s0, t) => { const s = s0, h = SH(s, t), f = SF(s, t), r = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.4)), 0.5), into = ss(0, 0.16, t), cuff = ss(0.895, 0.91, t), d = L(0.030, 0.023, t) * (1 - 0.25 * cuff) * Math.pow(C01(t / 0.10), 0.5), off = 0.013 * into; return { h: [m * h[0], h[1], off + 0.0015 + bf * r * d + (bf > 0 ? twist(s * m, t) * r : 0)], f: [m * f[0], f[1], bf > 0 ? 0.0010 + lie(s, t, 0.0060 + 0.0070 * r * Math.pow(C01(t / 0.08), 0.5) + 0.0020 * cuff * r, 0.990) : 0.0004], p: [s * 0.12 + (m > 0 ? 0 : 0.3), 0.37 - t * 0.62] }; };
  // ---- collar: the fold runs round the neck, the leaf falls from it, the stand goes down to the seam
  const F = (u) => { const a = u * 2.93, b = Math.abs(u); return [Math.sin(a) * (0.066 - 0.004 * b), 0.466 - 0.054 * Math.pow(b, 1.7), -0.040 * Math.cos(a) * (0.9 + 0.12 * b) + 0.006]; };
  const E = (u) => { const b = Math.abs(u), m = Math.sign(u) || 1; if (b > 0.80) { const k = (b - 0.80) / 0.20; return [m * L(0.101, 0.064, Math.pow(k, 0.9)), L(0.397, 0.324, Math.pow(k, 0.85)), L(0.024, 0.050, k)]; } const a = (b / 0.80) * 1.98; return [m * Math.sin(Math.min(a, 1.98)) * 0.107 * (1 + 0.03 * Math.sin(a)), L(0.418, 0.397, b / 0.80) + 0.003 * Math.sin(a), -0.060 * Math.cos(a) + 0.0]; };
  // lying and buttoned: the fold runs round the neck, the leaf comes over from behind and ends in two points on the yoke; inside one sees the stand
  const Z0 = 0.0150, foldF = (u) => { const b = Math.abs(u); return [Math.sin(u * Math.PI) * 0.0640 * (1 - 0.10 * b), 0.4010 + 0.0500 * Math.cos(u * Math.PI) + 0.004 * (1 - b), Z0 + 0.0085 - 0.0035 * ss(0.5, 1, b)]; };
  const edgeF = (u) => { const b = Math.abs(u), m = Math.sign(u) || 1; if (b < 0.22) { const a = foldF(u); return [a[0] * 1.10, a[1] + 0.007, 0.004]; } const k = (b - 0.22) / 0.78, p = bez([0.0470, 0.4560], [0.1080, 0.4460], [0.1120, 0.3700], [0.0700, 0.2790], k), a = foldF(m * 0.22), j = ss(0, 0.12, k); return [m * L(Math.abs(a[0]) * 1.10, p[0], j), L(a[1] + 0.007, p[1], j), L(0.004, 0.0205 + 0.0015 * k, ss(0, 0.25, k))]; };
  const leafF = (u, v) => { const a = foldF(u), b = edgeF(u), out = ss(0.10, 0.34, Math.abs(u)); const w = Math.min(1, v * 1.04), y = L(a[1], b[1], w), z = L(a[2], b[2], Math.pow(w, 0.55)) + 0.0042 * Math.sin(Math.min(1, w * 1.25) * Math.PI) * out - (v > 0.93 ? ((v - 0.93) / 0.07) ** 2 * 0.0036 : 0); return [L(a[0], b[0], w), y, z]; };
  const standF = (u, v) => { const a = foldF(u), b = Math.abs(u), c = [a[0] * 0.90, 0.3960 + 0.0340 * Math.cos(u * Math.PI) * 0.86, 0.0055 + 0.0060 * ss(0.55, 1, b)]; return [L(a[0], c[0], v), L(a[1], c[1], v), L(a[2] - 0.0004, c[2], Math.pow(v, 0.7))]; };
  const lf = (u, v) => { const a = F(u), b = E(u), k = Math.sin(v * Math.PI * 0.5), q = [L(a[0], b[0], v) , L(a[1], b[1], v) + 0.006 * Math.sin(v * Math.PI), L(a[2], b[2], v) + 0.010 * Math.sin(Math.min(1, v * 1.5) * Math.PI) * Math.abs(u)]; const o = Math.hypot(q[0], q[2]) || 1; q[0] += (q[0] / o) * 0.005 * k; q[2] += 0.0055 * k; return { h: q, f: leafF(u, v), p: [u * 0.22 + 0.28, 0.1 - v * 0.066] }; };
  const stand = (u, v) => { const a = F(u), m = Math.sign(u) || 1, x = Math.min(NECK[0], Math.abs(a[0]) * 1.04), y = u === 0 ? 0.42 : NECK[1] - (a[2] > 0.006 ? 0.088 : 0.016) * Math.pow(Math.max(0, 1 - (x / NECK[0]) ** 2), 0.8), b = [m * x, y, a[2] * 0.72]; const q = [L(a[0], b[0], v) * (1 - 0.03 * Math.sin(v * Math.PI)), L(a[1] - 0.0006, b[1], v), L(a[2], b[2], v)]; return { h: q, f: standF(u, v), p: [u * 0.22 + 0.28, 0.2 + v * 0.04] }; };
  const uvC = (u, v) => [(0.26 + ((u + 1) / 2) * 0.44) / BW, (v * 0.12) / BW], g = [grid(120, 160, fr, uvA, false, true), grid(64, 90, bk, uvPlain, true)]; const rest = [g[1]]; for (const m of [1, -1]) rest.push(grid(36, 110, sl(m, 1), uvSleeve, m < 0, true), grid(18, 60, sl(m, -1), uvSleeve, m > 0)); rest.push(grid(130, 18, lf, uvC, false), grid(100, 10, stand, uvPlain, true));
  const mk = (geo, m, sm) => { geo.setAttribute('aHas', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(cloth ? 0 : 1), 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.05, 0), 0.7); const o = mesh(geo, m); const d = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); d.onBeforeCompile = (q) => { q.uniforms.uLay = u.uLay; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFlat; uniform float uLay;').replace('#include <displacementmap_vertex>', '#include <displacementmap_vertex>\ntransformed += (aFlat - position) * uLay;'); }; o.customDepthMaterial = d; o.layers.enable(1); return o; };
  const o = group(mk(g[0], material(T.a, true)), mk(join(rest), material(T.b, false))); o.userData.u = u; return o;
}
/** wire hanger, hook at y = 0.56 above the middle of the shirt */
export const HOOKY = 0.556;
export function hanger(M) { return group(mesh(tube([[-0.205, 0.362, 0.001], [-0.10, 0.408, 0.001], [-0.012, 0.458, 0.001], [0, 0.476, 0.001], [0, 0.505, 0.001], [0.018, 0.522, 0.001], [0.020, 0.548, 0.001], [0.002, 0.562, 0.001], [-0.014, 0.552, 0.001]], 0.0021, 90, 10), M.wire), mesh(tube([[0, 0.476, 0.001], [0.012, 0.458, 0.001], [0.10, 0.408, 0.001], [0.205, 0.362, 0.001]], 0.0021, 40, 10), M.wire)); }
