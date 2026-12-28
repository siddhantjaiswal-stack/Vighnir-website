// Outside: ground, the metro on its pillar, the stall’s place, a neem tree, wires, and the city behind.
import * as THREE from 'three';
import { Batch, box, rbox, cyl, sph, lathe, tube, plane, slab, V, rng } from '../geo.js';
import { make } from '../materials.js';

export const PILLAR = { x: 19.6, z: -2.6 }; export const EDGE = 1.6;
export function buildStreet(M, phone) {
  const g = new THREE.Group(), s = new Batch('street'), o = { bake: [0.04, 0, 0] }, R = rng(3);
  // ground: paving, a lane behind, and the slice through the earth in front
  s.add(M.paver, plane(96, 9, 48, 4), { p: [10, 0, EDGE - 4.5], r: [-Math.PI / 2, 0, 0], ...o }).add(M.asphalt, plane(150, 90, 4, 4), { p: [18, -0.04, -50], r: [-Math.PI / 2, 0, 0], ...o });
  const zf = EDGE + 0.004; s.add(M.cut, plane(96, 0.34), { p: [10, -0.17, zf], bake: [0, 0, 0] }).add(M.cutDeep, plane(96, 9), { p: [10, -4.84, zf - 0.002], bake: [0, 0, 0] });
  s.add(M.concreteDark, cyl(0.42, 0.3, 32, 0.42, true), { p: [9, -1.5, zf], r: [Math.PI / 2, 0, 0], bake: [0, 0, 0] }).add(M.black, new THREE.CircleGeometry(0.34, 32), { p: [9, -1.5, zf + 0.01], bake: [0.6, 0, 0] }); for (const [x, y, r] of [[13.5, -0.9, 0.09], [13.9, -0.95, 0.06], [30, -1.1, 0.16], [-2, -1.0, 0.12]]) s.add(M.concreteDark, new THREE.TorusGeometry(r, r * 0.25, 8, 24), { p: [x, y, zf + 0.01], bake: [0, 0, 0] });
  // footing of the hostel in the slice
  for (const x of [0.1, 3.9, 7.1, 13.1]) s.add(M.cut, slab([[-0.1, 0], [-0.1, -0.5], [-0.45, -0.85], [-0.45, -1.1], [0.45, -1.1], [0.45, -0.85], [0.1, -0.5], [0.1, 0]], 0.01), { p: [x, -0.3, zf], bake: [0, 0, 0] });
  s.add(M.kota, box(13.4, 0.45, 5.6), { p: [6.6, 0.225 - 0.09, -2.6], ...o }).add(M.kota, box(13.4, 0.14, 0.5), { p: [6.6, 0.07, 0.25], ...o });
  // the metro: pillar, cap, hollow girder with its cut end, rails
  const px = PILLAR.x; const girder = [[-4.3, 2.1], [-4.3, 1.85], [-2.2, 1.45], [-1.55, 0], [1.55, 0], [2.2, 1.45], [4.3, 1.85], [4.3, 2.1]], hollow = [[-1.75, 1.7], [-1.25, 0.28], [1.25, 0.28], [1.75, 1.7]]; const Y = 7.2;
  s.add(M.concrete, slab(girder, 78, 0, [hollow]), { p: [px, Y, EDGE - 78], ...o }); s.add(M.cut, slab(girder, 0.004, 0, [hollow]), { p: [px, Y, EDGE], bake: [0, 0, 0] });
  for (const e of [-4.2, 4.2]) s.add(M.concrete, box(0.16, 1.1, 78), { p: [px + e, Y + 2.65, EDGE - 39], ...o }).add(M.cut, plane(0.16, 1.1), { p: [px + e, Y + 2.65, EDGE + 0.004], bake: [0, 0, 0] });
  for (const c of [-2, 2]) for (const e of [-0.72, 0.72]) s.add(M.steelOld, box(0.07, 0.16, 78), { p: [px + c + e, Y + 2.24, EDGE - 39], ...o });
  for (const z of [PILLAR.z, PILLAR.z - 25, PILLAR.z - 50]) { s.add(M.concrete, cyl(0.95, Y - 1.5, 40), { p: [px, (Y - 1.5) / 2, z], ...o }).add(M.concrete, slab([[-0.95, 0], [0.95, 0], [2.0, 1.1], [2.0, 1.5], [-2.0, 1.5], [-2.0, 1.1]], 2, 0.03), { p: [px, Y - 1.5, z - 1], ...o }); }
  // paint and papers on the near pillar
  s.add(M.yellowPaint, cyl(0.957, 0.28, 40, 0.957, true), { p: [px, 1.1, PILLAR.z], ...o }).add(M.ironBlack, cyl(0.957, 0.28, 40, 0.957, true), { p: [px, 0.82, PILLAR.z], ...o }).add(M.yellowPaint, cyl(0.957, 0.28, 40, 0.957, true), { p: [px, 0.54, PILLAR.z], ...o });
  // wires and poles
  const pole = (x, z, h = 8) => { s.add(M.concrete, cyl(0.13, h, 10, 0.09), { p: [x, h / 2, z], ...o }).add(M.ironGrey, box(1.3, 0.07, 0.07), { p: [x, h - 0.5, z], ...o }); for (const e of [-0.5, 0, 0.5]) s.add(M.whitePlastic, cyl(0.035, 0.12, 8), { p: [x + e, h - 0.4, z], ...o }); };
  pole(14.4, -4.6); pole(24.6, -4.6); pole(39, -4.6); pole(-4, -4.8);
  for (const e of [-0.5, 0, 0.5]) for (const [a, b] of [[-4, 14.4], [14.4, 24.6], [24.6, 39]]) { const m = (a + b) / 2; s.add(M.rubber, tube([[a + e, 7.66, a < 0 ? -4.8 : -4.6], [m + e, 7.66 - (b - a) * 0.035, -4.65], [b + e, 7.66, -4.6]], 0.008, 4, 14), o); }
  s.add(M.ironGrey, rbox(0.7, 0.9, 0.45, 0.04, 2), { p: [14.4, 5.6, -4.3], ...o }); for (let i = 0; i < 6; i++) s.add(M.ironGrey, box(0.02, 0.7, 0.12), { p: [14.15 + i * 0.1, 5.6, -4.02], ...o });
  // boundary wall between hostel and stall
  s.add(M.ochre, box(1.9, 1.9, 0.2), { p: [14.2, 0.95, -5.2], ...o }).add(M.ochre, box(9, 1.9, 0.2), { p: [24, 0.95, -6.6], ...o }).add(M.concrete, box(9, 0.08, 0.3), { p: [24, 1.93, -6.6], ...o });
  g.add(s.build({ far: true }));
  g.add(tree(M, [14.7, 0, -2.9], 6.4, phone ? 1700 : 6200, 5)); g.add(tree(M, [24.4, 0, -5.4], 7.2, phone ? 1300 : 5200, 11)); g.add(tree(M, [-3.6, 0, -6.4], 7.5, phone ? 1300 : 5200, 23)); g.add(tree(M, [-11.8, 0, -8.2], 8.2, phone ? 900 : 3400, 31)); g.add(tree(M, [-19.5, 0, -7.4], 7.4, phone ? 700 : 3000, 8));
  g.add(city(M, phone)); return g;
}

function tree(M, at, h, count, seed) {
  const R = rng(seed), s = new Batch('tree'), o = { bake: [0.15, 0, 0] }, tips = []; const grow = (p, d, len, r, lvl) => { const pts = [p.clone()]; let q = p.clone(), dir = d.clone(); for (let i = 0; i < 4; i++) { dir.add(V((R() - 0.5) * 0.35, 0.09, (R() - 0.5) * 0.35)).normalize(); q = q.clone().addScaledVector(dir, len / 4); pts.push(q); if (lvl > 1) tips.push(q); } s.add(M.bark, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, r, lvl ? 5 : 9), { ...o }); if (lvl < 3) for (let i = 0; i < (lvl ? 3 : 5); i++) { const a = R() * 6.28, b = pts[2 + (i % 3)]; grow(b, V(Math.cos(a) * 0.9, 0.55 + R() * 0.5, Math.sin(a) * 0.9).normalize(), len * (0.52 + R() * 0.16), r * 0.52, lvl + 1); } };
  grow(V(0, 0, 0), V(0.06, 1, 0), h * 0.48, h * 0.028, 0); grow(V(0.06, h * 0.47, 0.02), V(0.02, 1, 0.05), h * 0.27, h * 0.017, 1); // a leader in the middle, or the crown falls into two
  const mid = tips.reduce((a, t) => a.add(t), V(0, 0, 0)).divideScalar(tips.length), wide = tips.reduce((a, t) => Math.max(a, Math.hypot(t.x - mid.x, t.z - mid.z)), 0), tall = tips.reduce((a, t) => Math.max(a, Math.abs(t.y - mid.y)), 0); const grp = new THREE.Group(); grp.position.set(...at); grp.add(s.build({ far: true }));
  const leaf = new THREE.BufferGeometry(); const P = [], N = [], B = []; for (let i = 0; i < 11; i++) { const a = R() * 6.28, y = (i / 11 - 0.5) * 0.44, l = 0.1 + R() * 0.05, w = 0.021, dx = Math.cos(a), dz = Math.sin(a); const p = [[0, y, 0], [dx * l * 0.5 - dz * w, y - 0.02, dz * l * 0.5 + dx * w], [dx * l, y - 0.09, dz * l], [dx * l * 0.5 + dz * w, y - 0.02, dz * l * 0.5 - dx * w]]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...p[k]); N.push(dx * 0.4, 0.8, dz * 0.4); B.push(0.12, 0, 0); } }
  leaf.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); leaf.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); leaf.setAttribute('aBake', new THREE.Float32BufferAttribute(B, 3)); leaf.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
  const im = new THREE.InstancedMesh(leaf, M.leaf, count), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); for (let i = 0; i < count; i++) { const t = tips[(R() * tips.length) | 0]; let p = V(t.x + (R() - 0.5) * 1.1, t.y + (R() - 0.35) * 0.9, t.z + (R() - 0.5) * 1.1); if (i % 10 < 4) { const a = R() * 6.28, y = R() * 2 - 1, r = Math.sqrt(1 - y * y), lump = 0.74 + 0.2 * Math.sin(a * 2 + seed) * Math.cos(y * 3.1 + seed) + 0.16 * Math.sin(a * 5 + y * 6 + seed * 2), d = lump * (0.6 + 0.5 * Math.sqrt(R())); p = V(mid.x + Math.cos(a) * r * d * wide * 0.86, mid.y + tall * 0.1 + (y < 0 ? y * 0.7 : y) * d * tall * 1.05, mid.z + Math.sin(a) * r * d * wide * 0.86); } q.setFromEuler(new THREE.Euler((R() - 0.5) * 1.6, R() * 6.28, (R() - 0.5) * 1.6)); const k = 0.8 + R() * 1.0; m.compose(p, q, V(k, k, k)); im.setMatrixAt(i, m); im.setColorAt(i, c.setHSL(0.21 + R() * 0.07, 0.42 + R() * 0.2, 0.42 + R() * 0.25)); }
  im.castShadow = im.receiveShadow = true; LEAVES.push(im); im.layers.enable(1); im.frustumCulled = false; grp.add(im); return grp;
}

export const LEAVES = [];
export const LIT = { uLit: { value: 0 }, uCandles: { value: 0 }, uDevika: { value: 0 } };
/** Blocks of flats behind the street. Their windows are drawn and lit in the shader: one number turns the whole quarter off. */
function city(M, phone) {
  const R = rng(41), s = new Batch('city'); const mat = make({ color: 0xffffff, roughness: 0.9 }, { macro: 0.25 }); const teach = mat.onBeforeCompile;
  mat.onBeforeCompile = function (sh) { teach.call(this, sh); Object.assign(sh.uniforms, LIT);
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', /* glsl */`uniform float uLit, uCandles, uDevika; float hh(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {`).replace('#include <emissivemap_fragment>', /* glsl */`
	{ vec3 wn = abs( transformNormalByInverseViewMatrix( normal, viewMatrix ) ); float id = floor( vBake.y * 255. + .5 ); cb.y = 0.; vec3 base = mix( vec3( .74, .64, .52 ), mix( vec3( .62, .5, .46 ), vec3( .55, .6, .62 ), step( .5, hh( vec2( id, 2. ) ) ) ), step( .35, hh( vec2( id, 1. ) ) ) ); diffuseColor.rgb *= base * ( .75 + .4 * hh( vec2( id, 3. ) ) );
	if ( wn.y < .5 ) { float u = wn.z > .5 ? vWPos.x : vWPos.z; vec2 c = vec2( u / 2.3, vWPos.y / 3.1 ), ci = floor( c ), f = fract( c ); float slabL = step( f.y, .06 ); 
	  float w = step( .2, f.x ) * step( f.x, .72 ) * step( .3, f.y ) * step( f.y, .8 ); float fr = w * ( 1. - step( .225, f.x ) * step( f.x, .695 ) * step( .325, f.y ) * step( f.y, .775 ) * step( .012, abs( f.x - .46 ) ) ); float glass = w - fr;
	  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .03, .035, .045 ), glass ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 1.35, slabL ); roughnessFactor = mix( roughnessFactor, .12, glass );
	  float r = hh( ci + id * 7.3 ), on = step( 1. - uLit * .46, r ); vec3 lc = mix( vec3( 1., .62, .3 ), mix( vec3( .8, .95, 1. ), vec3( 1., .82, .56 ), step( .3, hh( ci + id + 3. ) ) ), step( .35, hh( ci - id ) ) ); float curtain = .45 + .55 * smoothstep( .1, .9, fract( f.x * 9. ) );
	  totalEmissiveRadiance += glass * on * lc * ( .5 + 1.4 * hh( ci + 9. + id ) ) * mix( 1., curtain, step( .5, hh( ci + id * 2. ) ) ) * uLit * 1.2; } }
	#include <emissivemap_fragment>`); }; mat.customProgramCacheKey = () => 'club-city';
  let id = 1; const block = (x, z, w, h, d) => { s.add(mat, box(w, h, d), { p: [x, h / 2 - 0.05, z], bake: [0.05, id++ / 255, 0] }); s.add(mat, box(w * 0.3, 2.4, d * 0.4), { p: [x + (R() - 0.5) * w * 0.4, h + 1.1, z], bake: [0.05, id / 255, 0] }); if (z > -60) for (let i = 0; i < 2; i++) s.add(M.tank, cyl(0.62, 1.3, 12), { p: [x + (R() - 0.5) * w * 0.7, h + 0.6, z + (R() - 0.5) * d * 0.4], bake: [0.1, 0, 0] }); };
  block(-1.5, -30, 13, 14.5, 9); block(10.5, -33, 9, 20.5, 9); block(-17, -36, 14, 21, 10); block(31, -28, 12, 13, 10); block(44, -32, 11, 22, 10); block(-30, -30, 10, 12, 10);
  for (let i = 0; i < 46; i++) { const z = -55 - R() * 85, x = 18 + (R() - 0.5) * (120 + -z * 0.9); if (Math.abs(x - PILLAR.x) < 9) continue; block(x, z, 8 + R() * 10, 9 + R() * R() * 34, 8 + R() * 8); }
  const g = s.build({ far: false, cast: false }); return g;
}

/** Two cars of a train, metal and glass; it comes in on the left track. */
export function buildTrain(M) {
  const s = new Batch('train'), o = { bake: [0.05, 0, 0] }; const lit = make({ color: 0x20262a, roughness: 0.1, emissive: 0xdfeeff, emissiveIntensity: 0.5 }); const w = 1.38, h = 3.3; const body = [[-w, 0], [w, 0], [w * 1.03, 0.9], [w, 2.5], [w * 0.78, 3.2], [w * 0.4, h], [-w * 0.4, h], [-w * 0.78, 3.2], [-w, 2.5], [-w * 1.03, 0.9]];
  for (let c = 0; c < 2; c++) { const z = -c * 21.6; s.add(M.alu, slab(body, 20.6, 0.05), { p: [0, 0.5, z - 20.6], ...o }); for (const sx of [-1, 1]) { s.add(lit, box(0.02, 0.95, 19.2), { p: [sx * (w * 1.02 + 0.03), 2.35, z - 10.3], ...o }); s.add(M.ironBlue, box(0.022, 0.34, 20.4), { p: [sx * (w * 1.03 + 0.035), 1.25, z - 10.3], ...o }); for (let d = 0; d < 4; d++) s.add(M.steelOld, box(0.03, 2.1, 1.3), { p: [sx * (w * 1.02 + 0.045), 1.85, z - 2.8 - d * 5], ...o }).add(lit, box(0.034, 0.8, 0.42), { p: [sx * (w * 1.02 + 0.048), 2.35, z - 2.48 - d * 5], ...o }).add(lit, box(0.034, 0.8, 0.42), { p: [sx * (w * 1.02 + 0.048), 2.35, z - 3.12 - d * 5], ...o }); } s.add(M.ironBlack, box(2.2, 0.5, 18), { p: [0, 0.3, z - 10.3], ...o }); }
  s.add(M.blackGloss, slab([[-1.12, 1.55], [1.12, 1.55], [1.05, 2.9], [0.6, 3.15], [-0.6, 3.15], [-1.05, 2.9]], 0.05, 0.02), { p: [0, 0.45, 0.05], ...o }); const head = make({ color: 0xffffff, emissive: 0xfff2d8, emissiveIntensity: 9 }); for (const x of [-0.85, 0.85]) s.add(head, cyl(0.12, 0.05, 20), { p: [x, 1.55, 0.09], r: [Math.PI / 2, 0, 0], ...o }); s.add(M.ironBlue, box(2.7, 0.3, 0.05), { p: [0, 1.2, 0.06], ...o });
  const g = s.build(); g.userData.lit = lit; return g;
}
