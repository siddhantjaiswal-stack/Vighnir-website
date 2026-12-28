// One family of physically based materials: soft shadows whose width follows the distance to what casts them,
// reflections that belong to this room (box projected), and contact darkness under everything that stands on something.
import * as THREE from 'three';

export const SHADOW_NEAR = 0.12, SHADOW_FAR = 42;
export const shared = {
  uJit: { value: 0 }, uFine: { value: 16 }, // the exposure (0: the one picture while something moves), and how finely the edge of a shadow is drawn in that one
  uExp: { value: 1.96 }, // how the picture is exposed: a phone screen is drawn so that it looks right after that
  uBoxMin: { value: new THREE.Vector3(-2.3, 0, -8.6) },
  uBoxMax: { value: new THREE.Vector3(2.1, 3.1, 3.4) },
  uEnvPos: { value: new THREE.Vector3(0, 1.25, -1.2) },
  uTopMap: { value: null }, uTopRect: { value: new THREE.Vector4(-0.64, -5, 1.28, 10) }, // x0, z0, w, d
  uFloorMap: { value: null }, uFloorRect: { value: new THREE.Vector4(-2.4, -9, 4.8, 13) },
};

/** quality: samples for the shadow search and filter of one exposure at rest (28 of them are averaged); look: samples to search in the one picture while something moves
 * (its filter: shared.uFine). There four neighbouring pixels share their samples. Called once, before the first material is compiled. */
export function patchShadows({ search = 10, filter = 20, look = 8 } = {}) {
  const own = `#else
    uniform float uJit; uniform int uFine;
    float hash_ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
    vec2 vogel(int i, float n, float phi, float j){ float r = sqrt((float(i) + j) / n); float t = float(i) * 2.399963229728653 + phi; return vec2(cos(t), sin(t)) * r; }
    float linDepth(float d){ return ${(2 * SHADOW_NEAR * SHADOW_FAR).toFixed(5)} / (${(SHADOW_FAR + SHADOW_NEAR).toFixed(5)} - (2.0 * d - 1.0) * ${(SHADOW_FAR - SHADOW_NEAR).toFixed(5)}); }
    // the mean of four neighbouring pixels (one quad of the graphics card), for nothing. Only where all four come by
    float four(float v, vec2 sg){ v -= sg.x * 0.5 * dFdx(v); v -= sg.y * 0.5 * dFdy(v); return v; }
    float getShadow(sampler2D map, vec2 size, float intensity, float bias, float lightSize, vec4 c){
      if (intensity <= 0.0) return 1.0;
      float dR = c.w; vec3 s = c.xyz / c.w; s.z += bias;
      bool off = s.x <= 0.0 || s.x >= 1.0 || s.y <= 0.0 || s.y >= 1.0 || s.z >= 1.0;
      vec3 dx = dFdx(s), dy = dFdy(s); float det = dx.x * dy.y - dx.y * dy.x;
      vec2 g = abs(det) > 1e-14 ? vec2(dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z) / det : vec2(0.0);
      g = clamp(g, vec2(-0.35), vec2(0.35));
      float region = clamp(lightSize / dR, 3.0 / size.x, 0.12), sum = 0.0, n = 0.0, lit = 0.0;
      if (uJit < 0.5) { // the one picture while something moves: each of four neighbours looks at other places, and they share what they found
        vec2 at = floor(gl_FragCoord.xy), odd = mod(at, 2.0), sg = odd * 2.0 - 1.0; int k = int(odd.x + 2.0 * odd.y); float phi = hash_ign(floor(at * 0.5)) * 6.2831853;
        bool faint = size.x < 600.0; int ns = faint ? ${Math.ceil(look * 0.6)} : ${look}; float fs = float(ns);
        for (int i = 0; i < ${look}; i++) { if (i >= ns) break; vec2 o = vogel(i * 4 + k, fs * 4.0, phi, 0.5) * region; float d = textureLod(map, s.xy + o, 0.0).r; if (d < s.z + dot(o, g)) { sum += linDepth(d); n += 1.0; } }
        n = four(n, sg); sum = four(sum, sg); int m = max(6, faint ? uFine / 2 : uFine); float fm = float(m);
        if (n < 0.13) lit = fm; else { float dB = sum / n, pen = clamp(lightSize * (dR - dB) / (dB * dR), 2.4 / size.x, 0.12);
          if (n < fs - 0.13 || pen > region * 0.9) for (int i = 0; i < 24; i++) { if (i >= m) break; vec2 o = vogel(i * 4 + k, fm * 4.0, phi + 1.7, 0.5) * pen; lit += step(s.z + dot(o, g), textureLod(map, s.xy + o, 0.0).r); } }
        lit = clamp(four(lit / fm, sg), 0.0, 1.0); return off ? 1.0 : mix(1.0, lit, intensity);
      }
      if (off) return 1.0;
      vec3 q = fract(vec3(gl_FragCoord.xy, uJit * 7.31) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); float phi = fract((q.x + q.y) * q.z) * 6.2831853, j1 = fract((q.x + q.z) * q.y);
      for (int i = 0; i < ${search}; i++) { vec2 o = vogel(i, ${search}.0, phi, j1) * region; float d = textureLod(map, s.xy + o, 0.0).r; if (d < s.z + dot(o, g)) { sum += linDepth(d); n += 1.0; } }
      if (n < 0.5) { sum = dR * 0.9401; n = 1.0; }
      float dB = sum / n; float pen = clamp(lightSize * (dR - dB) / (dB * dR), 2.4 / size.x, 0.12);
      for (int i = 0; i < ${filter}; i++) { vec2 o = vogel(i, ${filter}.0, phi + 1.7, 1.0 - j1) * pen; lit += step(s.z + dot(o, g), textureLod(map, s.xy + o, 0.0).r); }
      return mix(1.0, lit / ${filter}.0, intensity);
    }
`; const src = THREE.ShaderChunk.shadowmap_pars_fragment, m = /#else[^\n]*\s+float getShadow\( sampler2D shadowMap/.exec(src); if (!m) throw new Error('shadow chunk of this three version is not known');
  const end = src.indexOf('#endif\n', src.indexOf('return mix( 1.0, shadow, shadowIntensity );', m.index)); THREE.ShaderChunk.shadowmap_pars_fragment = src.slice(0, m.index) + own + '\n' + src.slice(end);

  THREE.ShaderChunk.envmap_physical_pars_fragment = THREE.ShaderChunk.envmap_physical_pars_fragment
    .replace('vec3 getIBLRadiance(', `uniform vec3 uBoxMin, uBoxMax, uEnvPos;
    vec3 inRoom(vec3 dir){ vec3 a = (uBoxMax - vWPos) / dir, b = (uBoxMin - vWPos) / dir; vec3 m = max(a, b); float t = max(0.02, min(min(m.x, m.y), m.z)); return vWPos + dir * t - uEnvPos; }
    vec3 getIBLRadiance(`)
    .replace('envMapRotation * reflectVec, roughnessToMip( roughness )', 'envMapRotation * normalize( inRoom( reflectVec ) ), roughnessToMip( roughness )');
}

/** o: MeshStandardMaterial parameters, plus: on ('top' | 'floor': takes contact shadow), rest (metres: thing stands on the table), extra: { uniforms, vert, frag, key } */
export function mat(o = {}) {
  const { on = '', rest = 0, extra = null, sss = 0, ...params } = o;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, ...params });
  m.customProgramCacheKey = () => `t|${on}|${rest}|${sss}|${extra?.key ?? ''}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, extra?.uniforms ?? {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWPos;\n${extra?.vertPars ?? ''}`)
      .replace('#include <displacementmap_vertex>', `#include <displacementmap_vertex>\n${extra?.vert ?? ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${extra?.vertNormal ?? ''}`)
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vec4 wpT = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n wpT = instanceMatrix * wpT;\n#endif\n vWPos = (modelMatrix * wpT).xyz;');
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWPos;\n${on ? `uniform sampler2D ${on === 'top' ? 'uTopMap' : 'uFloorMap'}; uniform vec4 ${on === 'top' ? 'uTopRect' : 'uFloorRect'};` : ''}\n${extra?.pars ?? ''}`);
    if (extra?.map) f = f.replace('#include <map_fragment>', extra.map);
    if (extra?.normal) f = f.replace('#include <normal_fragment_maps>', extra.normal);
    if (extra?.rough) f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${extra.rough}`);
    if (extra?.emissive) f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${extra.emissive}`);
    let ao = '';
    if (on) {
      const M = on === 'top' ? 'uTopMap' : 'uFloorMap', R = on === 'top' ? 'uTopRect' : 'uFloorRect';
      ao = `{ vec2 q = (vWPos.xz - ${R}.xy) / ${R}.zw; vec3 k = (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) ? texture2D(${M}, q).rgb : vec3(0.0);
        vec3 nW = inverseTransformDirection(normalize(vNormal), viewMatrix); float up = smoothstep(0.5, 0.9, nW.y); k *= up;
        float occ = (1.0 - 0.86 * k.r) * (1.0 - 0.8 * k.g);
        reflectedLight.indirectDiffuse *= occ; reflectedLight.indirectSpecular *= occ * occ;
        reflectedLight.directDiffuse *= 1.0 - 0.72 * k.r; reflectedLight.directSpecular *= 1.0 - 0.8 * k.r; }`;
    } else if (rest) {
      ao = `{ float h = vWPos.y - ${rest.toFixed(4)}; float d = smoothstep(-0.01, 0.06, h); reflectedLight.indirectDiffuse *= mix(0.35, 1.0, d); reflectedLight.indirectSpecular *= mix(0.4, 1.0, d); }`;
    }
    f = f.replace('#include <aomap_fragment>', `#include <aomap_fragment>\n${ao}\n${extra?.light ?? ''}`);
    if (extra?.key === 'screen') f = f.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.a = 0.;');
    s.fragmentShader = f;
  };
  return m;
}
