// Every surface is computed on the graphics card when the page opens: no picture files.
// A surface is a function: void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float alpha), m in metres.
import * as THREE from 'three';
import { quad } from './pipeline.js';

export const NOISE = `
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec3 vor(vec2 p){ vec2 n = floor(p), f = fract(p); float d1 = 9., d2 = 9., id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ vec2 g = vec2(x, y), o = h2(n + g); float d = length(g + o - f); if (d < d1){ d2 = d1; d1 = d; id = h1(n + g + 7.); } else if (d < d2) d2 = d; } return vec3(d1, d2 - d1, id); }
`;

export class Baker {
  constructor(renderer, scale = 1) { this.r = renderer; this.jobs = []; this.scale = scale; this.cam = new THREE.Camera(); this.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()); }
  _one(glsl, uniforms, w, h, size, kind, repeat, blur = 0) {
    const W = Math.round(w * this.scale), H = Math.round(h * this.scale), srgb = kind === 'col', half = kind === 'hgt';
    const rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace, generateMipmaps: !half, minFilter: half ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, wrapT: repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, anisotropy: half ? 1 : this.aniso });
    const body = { col: 'gl_FragColor = vec4(max(c, 0.), a);', orm: 'gl_FragColor = vec4(1., clamp(r, .02, 1.), mt, 1.);', hgt: blur ? `float s = 0., q; vec3 c2; float r2, m2, a2; for (int x = -3; x <= 3; x++) for (int y = -3; y <= 3; y++) { surf(m + vec2(x, y) * ${(blur / 3).toFixed(5)}, c2, r2, q, m2, a2); s += q; } h = s / 49.; gl_FragColor = vec4(h, h, h, 1.);` : 'gl_FragColor = vec4(h, h, h, 1.);',
      nrm: 'vec2 e = uSize / uPx; float r2, h2_, h3_, m2, a2; vec3 c2; surf(m + vec2(e.x, 0.), c2, r2, h2_, m2, a2); surf(m + vec2(0., e.y), c2, r2, h3_, m2, a2); vec3 n = normalize(vec3((h - h2_) / e.x, (h - h3_) / e.y, 1.)); gl_FragColor = vec4(n * .5 + .5, 1.);' }[kind];
    const q = quad(`precision highp float; varying vec2 vUv; uniform vec2 uSize, uPx; ${NOISE}\n${glsl}\nvoid main(){ vec2 m = vUv * uSize; vec3 c = vec3(.5); float r = .6, h = 0., mt = 0., a = 1.; surf(m, c, r, h, mt, a); ${body} }`, { ...uniforms, uSize: { value: new THREE.Vector2(...size) }, uPx: { value: new THREE.Vector2(W, H) } });
    q.material.blending = THREE.NoBlending; this.jobs.push({ q, rt }); return rt.texture; // drawn by flush(), in the order they were asked for
  }
  /** draws the surfaces that were asked for. All their programs are compiled side by side first; rest(): lets the browser and the graphics card breathe between two surfaces */
  async flush(rest) {
    const jobs = this.jobs.splice(0), r = this.r; for (const j of jobs) { r.setRenderTarget(j.rt); j.ready = r.compileAsync(j.q, this.cam); r.setRenderTarget(null); }
    for (const { q, rt, ready } of jobs) { await ready; r.setRenderTarget(rt); r.render(q, this.cam); r.setRenderTarget(null); q.material.dispose(); await rest(); }
  }
  /** size: metres the picture covers. want: which maps. */
  surface(glsl, { px = [1024, 1024], size = [1, 1], repeat = true, want = ['col', 'orm', 'nrm'], uniforms = {}, blur = 0 } = {}) {
    const out = {}; for (const k of want) out[k] = this._one(glsl, uniforms, px[0], px[1], size, k, repeat, blur); return out;
  }
}
export const maps = (s, normal = 1) => ({ map: s.col, ...(s.orm ? { roughnessMap: s.orm, metalnessMap: s.orm, roughness: 1, metalness: 1 } : {}), ...(s.nrm ? { normalMap: s.nrm, normalScale: new THREE.Vector2(normal, normal) } : {}) });

// ---- the surfaces -------------------------------------------------------------------------------------------
export const WOOD = `
// one plank out of a log: growth rings cut lengthwise. u across, v along
void plank(vec2 m, float seed, float tone, out vec3 col, out float rough, out float hgt){
  float s = seed * 37.; vec2 off = vec2((h1(vec2(s, 1.)) - .5) * .09, .018 + .075 * h1(vec2(s, 2.)));
  float wob = (vn(vec2(m.y * 1.7, s)) - .5) * .035 + (vn(vec2(m.y * 5.3, s + 3.)) - .5) * .008;
  float dep = off.y + wob + (m.y - .6) * .03 * (h1(vec2(s, 4.)) - .5);
  float px = m.x + off.x + (vn(vec2(m.y * 2.3, s + 9.)) - .5) * .02;
  float rad = length(vec2(px, dep)) + (fbm(vec2(m.x * 26., m.y * 3.) + s) - .5) * .0045;
  float ring = rad / .0037 + vn(vec2(rad * 60., s)) * 2.2; float g = fract(ring); float id = floor(ring);
  float late = smoothstep(.15, .86, g) * (1. - smoothstep(.93, 1., g)); late *= .55 + .45 * h1(vec2(id, s));
  float fib = vn(vec2(m.x * 1500., m.y * 26.) + s) * .6 + vn(vec2(m.x * 640., m.y * 9.) + s) * .4;
  float pore = smoothstep(.72, .92, vn(vec2(m.x * 1700., m.y * 150. + s))) * smoothstep(.25, .75, vn(vec2(m.x * 210., m.y * 6. + s)) * .6 + late * .5);
  float big = fbm(m * vec2(9., 2.2) + s);
  vec3 lt = vec3(.235, .128, .066), dk = vec3(.074, .036, .019);
  col = mix(lt, dk, clamp(late * .50 + (big - .5) * .55 + .12, 0., 1.)) * (.80 + .40 * h1(vec2(s, 8.))) * (.80 + .36 * fib); col *= 1. - .20 * pore; col *= tone;
  rough = .40 + .16 * pore + .10 * (fib - .5); hgt = -pore * .000035 + late * .00003 + fib * .00002;
}`;
export const TABLE = `${WOOD}
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){
  metal = 0.; a = 1.; float w = .19; float i = floor(m.x / w); vec2 l = vec2(m.x - (i + .5) * w, m.y);
  plank(l, h1(vec2(i, 3.)) * 9. + i, 1., col, rough, hgt);
  float e = w * .5 - abs(l.x); float gap = 1. - smoothstep(.0006, .0022, e); hgt -= (1. - smoothstep(.0, .005, e)) * .0009; col *= 1. - .88 * gap; rough = mix(rough, .8, gap);
  // years of elbows and glasses: polish worn in the middle, dull rings, scratches
  float wear = fbm(m * 2.6 + 4.); rough += (wear - .5) * .22; col *= .92 + .16 * wear;
  for (int k = 0; k < 7; k++){ vec2 c = h2(vec2(float(k), 5.)) * vec2(.95, 1.25); float r = .031 + .006 * h1(vec2(float(k), 8.)); float d = abs(length(m - c) - r); float ring = (1. - smoothstep(.0008, .0026, d)) * smoothstep(.3, .62, vn(m * 60. + float(k))); col *= 1. - .22 * ring; rough += .16 * ring; }
  for (int k = 0; k < 26; k++){ vec2 c = h2(vec2(float(k), 15.)) * vec2(.95, 1.25), dir = (h2(vec2(float(k), 25.)) - .5) * vec2(.10, .16); float d = seg(m, c, c + dir); float sc = (1. - smoothstep(.0001, .0007, d)) * .5; col = mix(col, col * 1.5 + .012, sc * .45); rough += .2 * sc; hgt -= sc * .00006; }
}`;
export const TEAK = `${WOOD}
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ metal = 0.; a = 1.; float i = floor(m.x / .0625); plank(vec2(m.x - (i + .5) * .0625, m.y), i + 11., 1.18, col, rough, hgt); rough -= .02; }`;
// noise that repeats: q runs 0..1 over the picture, per = how many cells, so walls have no seams
const TILE = `
float vp(vec2 q, vec2 per){ vec2 p = q * per, i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); vec2 a = mod(i, per), b = mod(i + 1., per); return mix(mix(h1(a + per), h1(vec2(b.x, a.y) + per), f.x), mix(h1(vec2(a.x, b.y) + per), h1(b + per), f.x), f.y); }
float fp(vec2 q, vec2 per){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * vp(q, per); per = floor(per * 1.93) + 1.; a *= .5; } return s; }`;
export const LIME = `${TILE}
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ metal = 0.; a = 1.; vec2 q = m / 2.4; vec2 w = q + .02 * vec2(vp(q, vec2(5.)) - .5, vp(q + .37, vec2(5.)) - .5);
  float cloud = fp(w, vec2(2., 3.)) * .6 + fp(w + .31, vec2(5., 4.)) * .4; float up = fp(w, vec2(34., 5.)), across = fp(w + .5, vec2(6., 30.)); float brush = mix(up, across, smoothstep(.40, .60, fp(q + .13, vec2(4.))));
  col = mix(vec3(.615, .612, .700), vec3(.700, .690, .755), smoothstep(.25, .75, cloud)) * (.975 + .05 * brush); rough = .93; hgt = brush * .0011 + cloud * .0006 + fp(q, vec2(90.)) * .00035; }`;
export const OILPAINT = `${TILE}
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ metal = 0.; a = 1.; vec2 q = m / 2.4;
  float b = fp(q, vec2(10., 60.)); float o = fp(q, vec2(3.)); col = vec3(.098, .058, .205) * (.86 + .2 * o + .08 * b); float chip = smoothstep(.87, .89, vp(q, vec2(96.))) * smoothstep(.62, .72, fp(q + .2, vec2(4.))); col = mix(col, vec3(.26, .24, .33), chip * .8); rough = .30 + .16 * o + .4 * chip; hgt = b * .0011 + fp(q, vec2(43.)) * .0007 - chip * .0006; }`;
export const MOSAIC = `
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ metal = 0.; a = 1.;
  vec2 t = m / .25; vec2 ti = floor(t), tf = fract(t); float tone = h1(ti); vec3 base = mix(vec3(.36, .33, .30), vec3(.44, .41, .37), tone); vec3 v = vor(m * 62. + tone * 9.); float chip = smoothstep(.10, .17, v.y) * step(.32, v.z);
  vec3 cc = v.z > .86 ? vec3(.055, .05, .055) : v.z > .7 ? vec3(.40, .22, .12) : v.z > .52 ? vec3(.62, .58, .52) : vec3(.24, .22, .22); col = mix(base, cc, chip); vec2 e = min(tf, 1. - tf) * .25; float g = 1. - smoothstep(.0006, .0018, min(e.x, e.y)); col = mix(col, vec3(.10, .09, .085), g * .85);
  float w = fbm(m * 1.4); rough = .26 + .30 * w + .4 * g; col *= .82 + .3 * w; hgt = -g * .0006; }`;
// six-way cane, 13 mm cell, with holes (alpha)
export const CANE = `
float strand(float x, float w){ return smoothstep(w, w * .72, abs(x)); }
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ metal = 0.; const float C = .0125; vec2 p = m / C; vec2 f = fract(p) - .5; float w = .085; float best = 0., H = 0.;
  float v1 = strand(f.x - .13, w), v2 = strand(f.x + .13, w), h1_ = strand(f.y - .13, w), h2_ = strand(f.y + .13, w); float d = fract(p.x + p.y) - .5, e = fract(p.x - p.y) - .5; float d1 = strand(d, w * 1.75), e1 = strand(e, w * 1.75);
  float over = step(.5, fract((floor(p.x) + floor(p.y)) * .5)); best = max(max(v1, v2), max(max(h1_, h2_), max(d1, e1))); H = max(max(v1, v2) * (.55 + .35 * over), max(max(h1_, h2_) * (.9 - .35 * over), max(d1 * .72, e1 * .5)));
  a = smoothstep(.25, .6, best); col = vec3(.56, .37, .17) * (.55 + .6 * H) * (.86 + .24 * fbm(m * 60.)); rough = .46; hgt = H * .0011; }`;
export const STEEL = `
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ metal = 1.; a = 1.; float b = vn(vec2(m.x * 18., m.y * 5200.)) * .6 + vn(vec2(m.x * 60., m.y * 2100.)) * .4; float s = smoothstep(.72, .8, vn(vec2(m.x * 300., m.y * 900.))); col = vec3(.60, .59, .575) * (.95 + .07 * b); rough = .20 + .10 * b + .05 * fbm(m * 30.) + .06 * s; hgt = b * .000004; }`;
export const PAPER = `
void surf(vec2 m, out vec3 col, out float rough, out float hgt, out float metal, out float a){ metal = 0.; a = 1.; float f = fbm(m * 420.); col = vec3(1.) * (.95 + .07 * f); rough = .86; hgt = f * .00004 + fbm(m * 30.) * .0004; }`;
