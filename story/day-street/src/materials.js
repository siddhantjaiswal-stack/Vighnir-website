// What things are made of. Every material goes through `make`, which teaches it the world's extra light:
// daylight that has found its way into a room (baked darkness), the tube lights (baked, switched by one number), dust.
import * as THREE from 'three';
import { G, SQUEEZE } from './gl.js';

function teach(shader) {
  Object.assign(shader.uniforms, G, this.userData.u);
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aBake; varying vec3 vBake; varying vec3 vWPos;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvBake = aBake; { vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\nvWPos = (modelMatrix * q).xyz; }');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBake; varying vec3 vWPos; uniform float uOccRef, uDust, uMacro, uSqueeze; uniform vec3 uTube, uTubeOwn; uniform sampler2D uNoise; float clubRough = 1.; vec3 cb = vec3( 0. );')
    .replace('#include <map_fragment>', /* glsl */`
	cb = vBake;
#ifdef USE_MAP
	{ vec4 tx = texture2D( map, vMapUv ); diffuseColor.rgb *= pow( tx.rgb, vec3( 2.2 ) );
	#ifdef CUTOUT
	diffuseColor.a *= tx.a;
	#else
	clubRough = tx.a;
	#endif
	}
#endif
	{ vec3 b = abs( normalize( cross( dFdx( vWPos ), dFdy( vWPos ) ) ) ); vec2 q = b.y > .6 ? vWPos.xz : b.x > .6 ? vWPos.zy : vWPos.xy; float mv = texture2D( uNoise, q * .11 ).r * .6 + texture2D( uNoise, q * .53 ).g * .4; diffuseColor.rgb *= 1. + ( mv - .5 ) * uMacro; }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( roughness * clubRough, .03, 1. );')
    .replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
	if ( uDust > 0. ) { float up = smoothstep( .25, .95, transformNormalByInverseViewMatrix( normal, viewMatrix ).y ); vec2 q = vWPos.xz; float du = texture2D( uNoise, q * 1.9 ).g * .7 + texture2D( uNoise, q * 9. ).b * .5; du = clamp( ( du - .28 ) * 2., 0., 1. ) * up * uDust; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .36, .32, .27 ), du ); roughnessFactor = mix( roughnessFactor, .95, du ); }`)
    .replace('#include <lights_fragment_end>', /* glsl */`
	{ float occ = min( 1.5, ( 1. - cb.x ) / uOccRef );
	#ifdef RE_IndirectDiffuse
	irradiance *= occ; irradiance += ( cb.y * uTube + cb.z * uTubeOwn ) * PI;
	#endif
	#ifdef RE_IndirectSpecular
	radiance *= mix( occ, 1., .15 ); radiance += ( cb.y * uTube + cb.z * uTubeOwn ) * .25;
	#ifdef USE_CLEARCOAT
	clearcoatRadiance *= mix( occ, 1., .15 );
	#endif
	#endif
	}
	#include <lights_fragment_end>`).replace('#include <dithering_fragment>', SQUEEZE);
  // the mask in the picture's alpha: 1 = film curve, 0 = a screen that shows its own colours
}
const KEY = () => 'club';
export function make(o = {}, u = {}) {
  const { physical, cutout, ...p } = o; const m = physical ? new THREE.MeshPhysicalMaterial(p) : new THREE.MeshStandardMaterial(p);
  m.defines = { ...m.defines, SUN_TAPS: make.taps, ...(cutout ? { CUTOUT: '' } : {}) }; m.userData.u = { uDust: { value: u.dust ?? 0 }, uMacro: { value: u.macro ?? 0.22 } }; m.onBeforeCompile = teach; m.customProgramCacheKey = KEY; m.userData.metres = u.metres ?? 1; return m;
}
make.taps = 14;
/** Clear glass: nearly nothing where one looks straight through, more and more of the room towards the rim, one hard spark of the sun. */
export function glassMaterial({ tint = '#dfeae6', edge = 0.5, body = 0.03, side = THREE.FrontSide, shine = 1, order = 3, depthWrite = side === THREE.FrontSide } = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite, side, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: { uEnvB: G.uEnvB, uEnvK: G.uEnvK, uSunDir: G.uSunDir, uSunCol: G.uSunCol, uSqueeze: G.uSqueeze, uTubeOwn: G.uTubeOwn, uTint: { value: new THREE.Color(tint) }, uK: { value: new THREE.Vector3(body, edge, shine) } },
    vertexShader: 'varying vec3 vN, vP; void main(){ vec4 q = modelMatrix * vec4(position, 1.); vP = q.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: `varying vec3 vN, vP; uniform samplerCube uEnvB; uniform float uEnvK, uSqueeze; uniform vec3 uSunDir, uSunCol, uTint, uK, uTubeOwn; void main(){ vec3 v = normalize(vP - cameraPosition), n = normalize(vN); if (dot(v, n) > 0.) n = -n; float c = max(0., -dot(v, n)), f = .04 + .96 * pow(1. - c, 5.); vec3 r = reflect(v, n), t = refract(v, n, .8), q = r, q2 = t; q.x = -q.x; q2.x = -q2.x;
      vec3 env = min(textureLod(uEnvB, q, 1.).rgb, 6.) * uEnvK + uTubeOwn * .4; float rim = pow(1. - c, 2.4); vec3 deep = min(textureLod(uEnvB, q2, 2.).rgb, 3.) * uEnvK;
      float sp = pow(max(0., dot(normalize(uSunDir - v), n)), 700.) * step(0., dot(n, uSunDir)); float a = clamp(uK.x + uK.y * rim, 0., .92);
      vec3 col = (env * f * 1.6 + uSunCol * sp * .9) * uK.z + deep * uTint * a * .85; gl_FragColor = vec4(col, a); gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(60.)); gl_FragColor.rgb /= 1. + uSqueeze * max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); }` });
  m.userData.order = order; return m;
}

export function makeMaterials(T) {
  const nrm = (k) => new THREE.Vector2(k, k); const col = (h) => new THREE.Color(h);
  const surf = (t, color, roughness, k, metres, more = {}, u = {}) => make({ map: T[t], normalMap: T[t + 'N'], normalScale: nrm(k), color: col(color), roughness, ...more }, { metres, ...u });
  const M = {
    white: surf('plaster', '#d9d3c4', 1, 0.5, 2.2), dado: surf('plaster', '#5f8f86', 0.55, 0.35, 2.2), dadoLine: surf('plaster', '#3a2a24', 0.6, 0.2, 2.2), ochre: surf('plaster', '#c99a5b', 1, 0.6, 2.6), pink: surf('plaster', '#c98d7a', 1, 0.6, 2.6), cream: surf('plaster', '#e0cfa6', 1, 0.6, 2.6), sage: surf('plaster', '#9fae93', 0.6, 0.35, 2.2), blueWall: surf('plaster', '#6f9bb3', 0.6, 0.35, 2.2),
    concrete: surf('concrete', '#a9a49b', 1, 0.8, 3), concreteDark: surf('concrete', '#77736c', 1, 0.8, 2), terrazzo: surf('terrazzo', '#ffffff', 1, 0.5, 1.0), redoxide: surf('redoxide', '#ffffff', 1, 0.5, 2.4), kota: surf('concrete', '#8d9a8c', 0.6, 0.35, 1.6),
    wood: surf('wood', '#ffffff', 1, 0.5, 0.62), woodPale: surf('bench', '#ffffff', 1, 0.5, 0.9), woodDoor: surf('metalpaint', '#51767a', 1, 0.6, 1.6), woodDark: surf('wood', '#8a7a70', 1, 0.6, 0.9),
    cut: make({ color: col('#4720a8'), roughness: 0.95, emissive: col('#a043d6'), emissiveIntensity: 0 }, { macro: 0.1 }), cutDeep: make({ color: col('#220d57'), roughness: 0.95, emissive: col('#4a1c78'), emissiveIntensity: 0 }, { macro: 0.25 }),
    asphalt: surf('asphalt', '#ffffff', 1, 1, 2.2), paver: surf('paver', '#ffffff', 1, 1, 1.6), earth: surf('asphalt', '#a08468', 1, 0.6, 3),
    steel: surf('steel', '#e6e4df', 0.42, 0.5, 0.3, { metalness: 1 }), plate: make({ color: col('#dedbd4'), roughness: 0.27, metalness: 1 }, { macro: 0.12 }), steelOld: surf('steel', '#b9b4aa', 0.62, 0.7, 0.4, { metalness: 1 }), chrome: make({ color: col('#e9e7e2'), roughness: 0.12, metalness: 1 }), tray: surf('steel', '#8d8a80', 0.75, 0.8, 0.12, { metalness: 0.85 }, { dust: 0.45 }), brass: surf('steel', '#b3935c', 0.5, 0.25, 0.06, { metalness: 1 }), copper: make({ color: col('#b0714c'), roughness: 0.34, metalness: 1 }), alu: surf('steel', '#c9cbcc', 0.55, 0.3, 0.25, { metalness: 1 }),
    ironGreen: surf('metalpaint', '#3f5f55', 0.8, 0.6, 0.5), ironBlue: surf('metalpaint', '#3a6a8c', 0.7, 0.5, 0.8), ironGrey: surf('metalpaint', '#8b8d8c', 0.7, 0.5, 0.9), ironRed: surf('metalpaint', '#a3201a', 0.6, 0.4, 0.8), ironBlack: surf('metalpaint', '#2a2a2c', 0.7, 0.5, 0.8), yellowPaint: surf('metalpaint', '#e0a81c', 0.75, 0.4, 0.8),
    bakelite: surf('leather', '#48190a', 0.36, 0.05, 0.26, { physical: true, clearcoat: 0.9, clearcoatRoughness: 0.1 }, { dust: 0.14, macro: 0.3 }), getter: make({ color: col('#8f959c'), roughness: 0.16, metalness: 1, side: THREE.DoubleSide }, { macro: 0 }), bakeliteKnob: make({ physical: true, color: col('#2a0d06'), roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.12 }),
    speaker: surf('cloth', '#8d6b3d', 1, 1, 0.16, {}, { macro: 0.4 }), ivory: make({ color: col('#e4d6b4'), roughness: 0.42 }), black: make({ color: col('#0c0c0d'), roughness: 0.42 }), rubber: make({ color: col('#141414'), roughness: 0.8 }), blackGloss: make({ color: col('#060607'), roughness: 0.14 }), tank: surf('leather', '#131315', 0.6, 0.3, 1.2, {}, { dust: 0.8, macro: 0.4 }),
    redPlastic: make({ physical: true, color: col('#b01511'), roughness: 0.28, clearcoat: 0.5, clearcoatRoughness: 0.2 }), bluePlastic: make({ color: col('#1f4f96'), roughness: 0.4 }), whitePlastic: make({ color: col('#d8d4c8'), roughness: 0.42 }), oldCream: surf('leather', '#b9ab86', 0.55, 0.15, 0.5, {}, { dust: 0.5, macro: 0.5 }), greenPlastic: make({ color: col('#2d6b48'), roughness: 0.45 }), orangeLamp: make({ color: col('#b0450c'), roughness: 0.25, emissive: col('#ff6a14'), emissiveIntensity: 0 }),
    tarp: surf('cloth', '#1d5fae', 0.62, 0.6, 0.5, { side: THREE.DoubleSide, emissive: col('#7fb2dc'), emissiveIntensity: 0 }), sheet: surf('cloth', '#b98a8f', 1, 0.8, 0.8, { side: THREE.DoubleSide }), sheetB: surf('cloth', '#7b8fa8', 1, 0.8, 0.8, { side: THREE.DoubleSide }), dupatta: surf('cloth', '#b8324f', 0.9, 0.6, 0.4, { side: THREE.DoubleSide }), mattress: surf('cloth', '#c8c2b4', 1, 0.8, 0.7), sock: surf('cloth', '#d9d2c3', 1, 1.2, 0.1),
    clear: glassMaterial(), clearIn: glassMaterial({ side: THREE.BackSide, order: 1, shine: 0.6, edge: 0.32 }), bulb: glassMaterial({ tint: '#c9d2d4', edge: 0.42, body: 0.05 }),
    glassy: make({ physical: true, color: col('#cfe0dc'), roughness: 0.04, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }, { macro: 0 }), chai: make({ physical: true, color: col('#a8703a'), roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.04, emissive: col('#7a4210'), emissiveIntensity: 0.02 }, { macro: 0 }), skin: make({ physical: true, color: col('#74503f'), roughness: 0.6, sheen: 0.25, sheenColor: col('#9a6a55'), sheenRoughness: 0.5 }, { macro: 0.1 }),
    knob: make({ physical: true, color: col('#cdb688'), roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.14 }, { macro: 0.2 }), chaiTop: make({ color: col('#b57a42'), roughness: 0.62 }, { macro: 0.5 }), nail: make({ color: col('#c98f78'), roughness: 0.3 }, { macro: 0 }), hair: make({ color: col('#0d0908'), roughness: 0.5 }), kurta: surf('cloth', '#3d6f8e', 0.95, 0.6, 0.4),
    leaf: make({ color: col('#3f5a22'), roughness: 0.6, side: THREE.DoubleSide }, { macro: 0.8 }), bark: surf('concrete', '#5d4a3a', 1, 1.4, 0.7), poha: make({ color: col('#d6a72c'), roughness: 0.6 }, { macro: 0.3 }), tarri: make({ physical: true, color: col('#5c0d02'), roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05 }), sev: make({ color: col('#d58a1e'), roughness: 0.7 }),
    cover: surf('leather', '#8c1f1a', 0.75, 0.2, 0.3), paper: surf('paper', '#efe9dc', 1, 0.5, 0.3, { side: THREE.DoubleSide }),
    tubeOn: make({ color: col('#ffffff'), emissive: col('#dff0ff'), emissiveIntensity: 0, roughness: 0.4 }), tubeOwn: make({ color: col('#ffffff'), emissive: col('#dff0ff'), emissiveIntensity: 0, roughness: 0.4 }),
  };
  M.surf = surf; return M;
}
