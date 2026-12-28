// The phone: a 7.25 x 15.15 cm slab, black glass, dark titanium edge. Origin = middle of the screen, looks to +z, up = +y.
import * as THREE from 'three';
import { mat } from '../gfx/materials.js';
import { rrect, plate, at, mesh, group, rbox, merge } from '../world/geo.js';

export const PH = { w: 0.0725, h: 0.1515, d: 0.0082, r: 0.0122, sw: 0.0685, sh: 0.14824 };
let parts;
function shared_() {
  if (parts) return parts; const body = plate(rrect(PH.w, PH.h, PH.r), PH.d, 0.0013, 20, 4); body.translate(0, 0, -PH.d - 0.00005); const glass = new THREE.ShapeGeometry(rrect(PH.w - 0.0024, PH.h - 0.0024, PH.r - 0.0011), 20);
  const scr = new THREE.ShapeGeometry(rrect(PH.sw, PH.sh, 0.0101), 20); { const p = scr.attributes.position, u = scr.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / PH.sw + 0.5, p.getY(i) / PH.sh + 0.5); } scr.translate(0, 0, 0.00012);
  const keys = merge([at(rbox(0.0012, 0.0105, 0.0026, 0.0005), -PH.w / 2, 0.030, -PH.d / 2), at(rbox(0.0012, 0.0105, 0.0026, 0.0005), -PH.w / 2, 0.0165, -PH.d / 2), at(rbox(0.0012, 0.0165, 0.0026, 0.0005), PH.w / 2, 0.022, -PH.d / 2)]);
  const isl = plate(rrect(0.031, 0.031, 0.009), 0.002, 0.0006, 12, 2); at(isl, -PH.w / 2 + 0.0195, PH.h / 2 - 0.0195, -PH.d - 0.0018); const lens = merge([[-0.0068, 0.0068], [-0.0068, -0.0068], [0.0068, 0]].map(([x, y]) => at(new THREE.CylinderGeometry(0.0056, 0.0058, 0.0022, 32), -PH.w / 2 + 0.0195 + x, PH.h / 2 - 0.0195 + y, -PH.d - 0.0026, Math.PI / 2)));
  parts = { body, glass, scr, keys, isl, lens, edge: mat({ color: 0xb9b3bd, metalness: 1, roughness: 0.27, extra: { key: 'rim', light: 'totalEmissiveRadiance += vec3(.013, .012, .015);' } }), black: mat({ color: 0x050506, roughness: 0.07 }), back: mat({ color: 0x17151b, roughness: 0.34, metalness: 0.3 }) }; return parts;
}
export function makePhone(texture = null, { table = true } = {}) {
  const film = { uFilm: { value: null }, uFilmOn: { value: 0 } }, p = shared_(), scrM = mat({ color: 0x030304, roughness: 0.09, emissive: 0xffffff, emissiveMap: texture ?? null, emissiveIntensity: 1, extra: { key: 'screen', uniforms: film, pars: 'uniform sampler2D uFilm; uniform float uFilmOn, uExp; vec3 onScreen(vec3 y){ y = min(y * .92, vec3(.93)); vec3 a = 1. - .983729 * y, b = .432951 * y - .0245786, c = .238081 * y + .0000905; return (b + sqrt(b * b + 4. * a * c)) / (2. * a) / uExp; }', emissive: '\n#ifdef USE_EMISSIVEMAP\n vec4 sharp = texture2D(emissiveMap, vEmissiveMapUv, -.75); if (uFilmOn <= 0.) totalEmissiveRadiance = onScreen(emissive * sharp.rgb); else { vec4 ui = texture2D(emissiveMap, vEmissiveMapUv); totalEmissiveRadiance = mix(min(texture2D(uFilm, vEmissiveMapUv).rgb * uFilmOn, vec3(1.1)), onScreen(emissive * ui.rgb), ui.a); }\n#endif', light: 'reflectedLight.directSpecular *= 0.0; reflectedLight.indirectSpecular *= 0.16; reflectedLight.indirectDiffuse *= 0.0; reflectedLight.directDiffuse *= 0.0;' } }); if (!texture) { scrM.emissive.set(0x000000); }
  const o = { table }, g = group(mesh(p.body, p.edge, o), mesh(p.keys, p.edge, { cast: false }), mesh(p.isl, p.back, { cast: false }), mesh(p.lens, p.black, { cast: false }), mesh(p.glass, p.black, { cast: false })), s = mesh(p.scr, scrM, { cast: false }); g.add(s); g.userData = { screen: s, mat: scrM, film }; return g;
}
