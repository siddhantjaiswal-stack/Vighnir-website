// The phone: a metal frame, glass, three lenses at the back. Its screen is a drawing (screens.js) that shows its own colours,
// untouched by the film curve, as a real screen does in a photograph that is exposed for it.
import * as THREE from 'three';
import { Batch, cyl, plane, slab, roundRect, rbox, pebble } from './geo.js';
import { make } from './materials.js';
import { LW, LH } from './screens.js';
import { G, SQUEEZE } from './gl.js';

export const PH = { w: 0.0722, h: 0.1514, d: 0.0078, sw: 0.0674, sh: (0.0674 * LH) / LW };
export function buildPhone(M, texture, bias) {
  const root = new THREE.Group(), b = new Batch('phone'); const { w, h, d } = PH;
  const frame = make({ color: 0x8d8997, metalness: 1, roughness: 0.27 }, { macro: 0 }), back = make({ physical: true, color: 0x17131f, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3 }, { macro: 0 }), front = make({ color: 0x040406, roughness: 0.2 }, { macro: 0 });
  const innerR = roundRect(w - 0.0022, h - 0.0022, 0.0108, 24); b.add(frame, pebble(w, h, d, 0.0118, 0.0021, { n: 20, m: 8, cap: [0, 0] })).add(front, pebble(w - 0.0017, h - 0.0017, 0.0022, 0.0110, 0.0005, { n: 20, m: 3 }), { p: [0, 0, d / 2 - 0.0009] }).add(back, pebble(w - 0.0017, h - 0.0017, 0.0022, 0.0110, 0.0005, { n: 20, m: 3 }), { p: [0, 0, -d / 2 + 0.0009] });
  for (const [y, l] of [[0.028, 0.0095], [0.011, 0.0095], [0.044, 0.005]]) b.add(frame, rbox(0.0012, l, 0.0028, 0.0005, 3), { p: [-w / 2 - 0.0003, y, 0] }); b.add(frame, rbox(0.0012, 0.017, 0.0028, 0.0005, 3), { p: [w / 2 + 0.0003, 0.02, 0] });
  b.add(back, pebble(0.0345, 0.0355, 0.0018, 0.009, 0.0006), { p: [-0.0155, 0.0545, -d / 2 - 0.0009] }); for (const [x, y] of [[-0.0235, 0.0625], [-0.0235, 0.0465], [-0.0085, 0.0545]]) b.add(frame, cyl(0.0068, 0.0016, 30), { p: [x, y, -d / 2 - 0.0022], r: [Math.PI / 2, 0, 0] }).add(M.blackGloss, cyl(0.0056, 0.0018, 30), { p: [x, y, -d / 2 - 0.0023], r: [Math.PI / 2, 0, 0] });
  const body = b.build(); root.add(body);
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: texture }, uOn: { value: 1 }, uBias: { value: bias }, uSqueeze: G.uSqueeze }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform float uOn, uBias, uSqueeze; void main(){ vec3 c = pow(texture2D(map, vUv, uBias).rgb, vec3(2.2)); vec2 p = abs(vUv - .5) * vec2(${LW.toFixed(1)}, ${LH.toFixed(1)}); vec2 q = p - vec2(${(LW / 2 - 50).toFixed(1)}, ${(LH / 2 - 50).toFixed(1)}); float r = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 50.; float a = clamp(.5 - r / max(fwidth(r), .0001), 0., 1.); if (r > fwidth(r)) discard; gl_FragColor = vec4(c * uOn * a, 0.); ${SQUEEZE} }` });
  const screen = new THREE.Mesh(plane(PH.sw, PH.sh), mat); screen.position.z = d / 2 + 0.00036; root.add(screen);
  // the glass over it: only what it reflects
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(innerR.map(([x, y]) => new THREE.Vector2(x, y)))), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uEnvB: G.uEnvB, uK: { value: 0.35 } }, vertexShader: 'varying vec3 vN, vP; void main(){ vec4 q = modelMatrix * vec4(position, 1.); vP = q.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader: 'varying vec3 vN, vP; uniform samplerCube uEnvB; uniform float uK; void main(){ vec3 v = normalize(vP - cameraPosition), n = normalize(vN), r = reflect(v, n); float f = .04 + .96 * pow(1. - max(0., dot(-v, n)), 5.); r.x = -r.x; gl_FragColor = vec4(min(textureLod(uEnvB, r, 1.).rgb, 2.) * f * uK, 0.); }' })); glass.position.z = d / 2 + 0.0007; root.add(glass);
  root.userData = { screen: mat, glass };
  // a phone stands on its lower edge: origin there, leaning back by `lean`
  const stand = new THREE.Group(); root.position.y = h / 2; stand.add(root);
  // What the thing under it knows of the phone: a dark line where they touch, the dark wedge behind, and the screen mirrored in the surface.
  const v3 = () => ({ value: new THREE.Vector3() }); const u = { map: { value: texture }, uSqueeze: G.uSqueeze, uC: v3(), uX: v3(), uY: v3(), uN: v3(), uFoot: v3(), uF: { value: new THREE.Vector2(1, 0) }, uGloss: { value: 0.5 }, uRough: { value: 0.1 }, uDark: { value: 1 }, uLight: { value: 1 } };
  const foot = new THREE.Mesh(plane(0.62, 0.62), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: u,
    vertexShader: 'varying vec3 vP; void main(){ vec4 q = modelMatrix * vec4(position, 1.); vP = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: `varying vec3 vP; uniform sampler2D map; uniform vec3 uC, uX, uY, uN, uFoot; uniform vec2 uF; uniform float uGloss, uRough, uDark, uLight, uSqueeze;
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      void main(){ vec3 v = normalize(vP - cameraPosition), r0 = reflect(v, vec3(0., 1., 0.)); float f = (.04 + .96 * pow(1. - abs(v.y), 5.)) * uGloss, j = ign(gl_FragCoord.xy); vec3 c = vec3(0.); float hit = 0.;
        for (int i = 0; i < 10; i++) { float a = (float(i) + j) / 10. - .5, b = fract(j + float(i) * .618) - .5; vec3 r = normalize(r0 + vec3(b * uRough * .35, a * uRough, 0.)); float dn = dot(r, uN); if (dn > -.001) continue; float t = dot(uC - vP, uN) / dn; if (t < 0.) continue;
          vec3 q = vP + r * t - uC; vec2 p = vec2(dot(q, uX), dot(q, uY)); vec2 e = smoothstep(vec2(${(PH.w / 2 + 0.0015).toFixed(4)}, ${(PH.h / 2 + 0.0015).toFixed(4)}), vec2(${(PH.w / 2 - 0.001).toFixed(4)}, ${(PH.h / 2 - 0.001).toFixed(4)}), abs(p)); float in1 = e.x * e.y; hit += in1; vec2 uv = p / vec2(${PH.sw.toFixed(4)}, ${PH.sh.toFixed(4)}) + .5; vec2 s = step(abs(uv - .5), vec2(.5)); c += s.x * s.y * pow(textureLod(map, uv, 1.5 + uRough * 14. + t * 30.).rgb, vec3(2.2)); }
        c /= 10.; hit /= 10.; vec2 l = vec2(dot(vP.xz - uFoot.xz, vec2(uF.x, -uF.y)), dot(vP.xz - uFoot.xz, uF.yx)); vec2 d2 = vec2(max(abs(l.x) - ${(PH.w / 2 - 0.0125).toFixed(4)}, 0.) * .42, max(abs(l.y + .0022) - .0024, 0.)); float d = length(d2);
        float touch = .8 * exp(-d * d / .0000032) + .42 * exp(-d / .008) + .2 * exp(-d / .035); float wedge = (1. - smoothstep(${(PH.w / 2 - 0.012).toFixed(4)}, ${(PH.w / 2 + 0.014).toFixed(4)}, abs(l.x))) * smoothstep(.006, -.004, l.y) * (1. - smoothstep(.02, .062, -l.y)) * .55;
        float dark = min(.94, 1. - (1. - min(1., touch)) * (1. - wedge)) * uDark; float a = 1. - (1. - dark) * (1. - hit * f * .85); vec3 col = c * f * uLight; gl_FragColor = vec4(col, a); gl_FragColor.rgb /= 1. + uSqueeze * max(col.r, max(col.g, col.b)); }` })); foot.renderOrder = 2; foot.frustumCulled = false;
  const _m = new THREE.Matrix4();
  stand.userData = { set(p, yaw, lean, roll = 0, sur = {}) { stand.position.set(p[0], p[1] + (PH.d / 2) * Math.sin(lean) - 0.0002, p[2]); stand.rotation.set(-lean, yaw, roll, 'YXZ'); stand.updateMatrixWorld(true); _m.copy(screen.matrixWorld); u.uC.value.setFromMatrixPosition(_m); u.uX.value.setFromMatrixColumn(_m, 0).normalize(); u.uY.value.setFromMatrixColumn(_m, 1).normalize(); u.uN.value.setFromMatrixColumn(_m, 2).normalize(); u.uFoot.value.set(...p); u.uF.value.set(Math.cos(yaw), Math.sin(yaw)); foot.position.set(p[0], p[1] + (sur.lift ?? 0.0004), p[2] + 0.1); foot.rotation.x = -Math.PI / 2; foot.updateMatrixWorld(); u.uGloss.value = sur.gloss ?? 0.6; u.uRough.value = sur.rough ?? 0.12; } };
  return { stand, root, foot, surface: u, screen: mat, glass };
}
