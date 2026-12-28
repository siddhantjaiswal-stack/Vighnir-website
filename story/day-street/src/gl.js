// The picture machine: one renderer, one sun with a near and a far shadow map, light probes taken from the world itself,
// and one pass chain (contact shade, shallow focus, glow, film curve). Nothing in here knows the story.
import * as THREE from 'three';

/** Uniforms every material of the world shares. */
export const G = {
  uEnvB: { value: null }, uEnvMix: { value: 0 }, uOccRef: { value: 1 },
  uTube: { value: new THREE.Color(0, 0, 0) }, uTubeOwn: { value: new THREE.Color(0, 0, 0) },
  uNoise: { value: null }, uSqueeze: { value: 0 }, uTime: { value: 0 }, uSunSoft: { value: 2.2 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(0, 0, 0) }, uEnvK: { value: 1 },
};

const C = THREE.ShaderChunk;
/** Two probes can be mixed: the light of one hour goes over into the next. */
C.envmap_physical_pars_fragment = C.envmap_physical_pars_fragment
  .replace('#ifdef USE_ENVMAP', 'uniform samplerCube uEnvB; uniform float uEnvMix;\n#ifdef USE_ENVMAP')
  .replaceAll(/textureLod\( envMap, (envMapRotation \* \w+), ([^;]+) \);/g, 'mix( textureLod( envMap, $1, $2 ), textureLod( uEnvB, $1, $2 ), uEnvMix );');
/** The sun is one light with two maps: a tight one round what we look at, a wide one over the whole street. A point is lit if both say so. */
C.shadowmap_pars_fragment += /* glsl */`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
uniform float uSunSoft;
float sunMap( sampler2DShadow m, vec2 size, float bias, float rad, vec4 co ) {
  vec3 c = co.xyz / co.w; c.z += bias;
  if ( c.x <= 0. || c.x >= 1. || c.y <= 0. || c.y >= 1. || c.z >= 1. ) return 1.;
  float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2, s = 0.;
  for ( int i = 0; i < SUN_TAPS; i ++ ) s += texture( m, vec3( c.xy + vogelDiskSample( i, SUN_TAPS, phi ) * rad / size, c.z ) );
  return s / float( SUN_TAPS );
}
#endif
`;
{
  const src = C.lights_fragment_begin; const a = src.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'); const b = src.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
  C.lights_fragment_begin = src.slice(0, a) + /* glsl */`
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	getDirectionalLightInfo( directionalLights[ 0 ], directLight );
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
	if ( receiveShadow ) {
		float nearS = sunMap( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, uSunSoft, vDirectionalShadowCoord[ 0 ] );
		float farS = sunMap( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, 1.6, vDirectionalShadowCoord[ 1 ] );
		directLight.color *= min( nearS, farS );
	}
	#endif
	RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
` + src.slice(b);
}

/** Bright edges stay smooth only if the averaging happens on squeezed light. Every material ends with SQUEEZE, every reader of the picture begins with `wide()`. */
export const SQUEEZE = 'gl_FragColor.rgb = min( gl_FragColor.rgb, vec3( 60. ) ); gl_FragColor.rgb /= 1. + uSqueeze * max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) );';
const WIDE_GLSL = 'vec4 wide(vec4 c){ return vec4(c.rgb / max(.016, 1. - max(c.r, max(c.g, c.b))), c.a); }';
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export function pass(fragmentShader, uniforms, defines = {}) {
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(quadGeo, material); mesh.frustumCulled = false;
  return { material, u: uniforms, draw(renderer, target) { renderer.setRenderTarget(target); renderer.render(mesh, quadCam); } };
}

const COMMON = /* glsl */`
varying vec2 vUv; uniform sampler2D tDepth; uniform vec2 uNF; uniform vec4 uProj;
float linD(vec2 uv){ float z = texture2D(tDepth, uv).x * 2. - 1.; return 2. * uNF.x * uNF.y / (uNF.y + uNF.x - z * (uNF.y - uNF.x)); }
vec3 vpos(vec2 uv, float d){ vec2 n = uv * 2. - 1.; return vec3((n.x + uProj.z) / uProj.x * d, (n.y + uProj.w) / uProj.y * d, -d); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;

export class Picture {
  constructor(canvas, { phone }) {
    this.phone = phone;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false; r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(34, 1, 0.03, 260); this.shift = new THREE.Vector2();
    this.maxRatio = Math.min(devicePixelRatio || 1, 2); this.ratio = this.maxRatio; this.maxPixels = phone ? 1.7e6 : 4.3e6; // more dots than that nobody sees, but every fan hears
    const half = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.ao = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.aoB = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.half = new THREE.WebGLRenderTarget(4, 4, half); this.dof = new THREE.WebGLRenderTarget(4, 4, half); this.dof2 = new THREE.WebGLRenderTarget(4, 4, half);
    this.g1 = new THREE.WebGLRenderTarget(4, 4, half); this.g2 = new THREE.WebGLRenderTarget(4, 4, half);
    const shared = { tDepth: { value: this.main.depthTexture }, uNF: { value: new THREE.Vector2() }, uProj: { value: new THREE.Vector4() }, uFocus: { value: 0.5 }, uAper: { value: 0 } };
    this.shared = shared; const px = () => ({ value: new THREE.Vector2() });
    this.pAo = pass(COMMON + /* glsl */`uniform vec2 uPx; uniform float uAspect;
      void main(){ float d = linD(vUv); if (d > 120.) { gl_FragColor = vec4(1.); return; }
        vec3 p = vpos(vUv, d);
        vec3 r = vpos(vUv + vec2(uPx.x,0.), linD(vUv + vec2(uPx.x,0.))), l = vpos(vUv - vec2(uPx.x,0.), linD(vUv - vec2(uPx.x,0.)));
        vec3 t = vpos(vUv + vec2(0.,uPx.y), linD(vUv + vec2(0.,uPx.y))), b = vpos(vUv - vec2(0.,uPx.y), linD(vUv - vec2(0.,uPx.y)));
        vec3 dx = abs(r.z - p.z) < abs(p.z - l.z) ? r - p : p - l, dy = abs(t.z - p.z) < abs(p.z - b.z) ? t - p : p - b;
        vec3 n = normalize(cross(dx, dy)); float phi = ign(gl_FragCoord.xy) * 6.2831853, o = 0., R = .075, wr = R * d / uProj.y * 1.1;
        for (int i = 0; i < AO_TAPS; i++) { float k = (float(i) + .5) / float(AO_TAPS), a = float(i) * 2.399963 + phi; vec2 q = vUv + vec2(cos(a) / uAspect, sin(a)) * R * k * .5;
          vec3 v = vpos(q, linD(q)) - p; float vv = dot(v, v), vn = dot(v, n) - .012 * wr - .0006 * d; o += max(0., vn) / (vv + .02 * wr * wr) * max(0., 1. - vv / (wr * wr)) * wr; }
        gl_FragColor = vec4(vec3(clamp(1. - o * 1.15 / float(AO_TAPS), 0., 1.)), 1.); }`, { ...shared, uPx: px(), uAspect: { value: 1 } }, { AO_TAPS: phone ? 8 : 14 });
    this.pAoBlur = pass(COMMON + /* glsl */`uniform sampler2D tAo; uniform vec2 uDir;
      void main(){ float d = linD(vUv), s = 0., w = 0.; for (int i = -3; i <= 3; i++) { vec2 q = vUv + uDir * float(i); float k = exp(-abs(linD(q) - d) / d * 60.) * (1. - abs(float(i)) * .2); s += texture2D(tAo, q).r * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.); }`, { ...shared, tAo: { value: null }, uDir: px() });
    this.pHalf = pass(COMMON + /* glsl */`uniform sampler2D tMain, tAo; uniform vec2 uPx; uniform float uFocus, uAper; ${WIDE_GLSL}
      float coc(vec2 q){ float d = linD(q); return clamp(uAper * (d - uFocus) / d, -1., 1.); }
      void main(){ vec3 c = vec3(0.); float w = 0., cc = 1., z; vec2 o[4]; o[0]=vec2(-.5); o[1]=vec2(.5,-.5); o[2]=vec2(-.5,.5); o[3]=vec2(.5);
        for (int i = 0; i < 4; i++) { vec2 q = vUv + o[i] * uPx; vec3 s = min(wide(texture2D(tMain, q)).rgb, vec3(24.)); float k = 1. / (1. + max(s.r, max(s.g, s.b)) * .25); c += s * k; w += k; z = coc(q); cc = min(cc, z); }
        gl_FragColor = vec4(c / w * mix(.35, 1., texture2D(tAo, vUv).r), cc); }`, { ...shared, tMain: { value: this.main.texture }, tAo: { value: this.ao.texture }, uPx: px() });
    this.pDof = pass(/* glsl */`varying vec2 vUv; uniform sampler2D tHalf; uniform float uAspect, uMax;
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      void main(){ vec4 c = texture2D(tHalf, vUv); vec3 acc = c.rgb; float w = 1., near = max(0., -c.a), phi = ign(gl_FragCoord.xy) * 6.2831853;
        for (int i = 0; i < TAPS; i++) { float k = sqrt((float(i) + .5) / float(TAPS)), a = float(i) * 2.399963 + phi; vec4 s = texture2D(tHalf, vUv + vec2(cos(a) / uAspect, sin(a)) * k * uMax);
          float sc = abs(s.a); if (s.a > c.a) sc = min(sc, abs(c.a) * 1.6); float m = smoothstep(k - .12, k + .06, sc); acc += mix(acc / w, s.rgb, m); w += 1.; near += max(0., -s.a) * m; }
        gl_FragColor = vec4(acc / w, max(max(0., -c.a), near / float(TAPS) * 2.5)); }`, { tHalf: { value: this.half.texture }, uAspect: { value: 1 }, uMax: { value: 0.022 } }, { TAPS: phone ? 22 : 34 });
    // the blur is thrown with a different turn for every dot; this lays the grain of it down, without mixing near and far
    this.pSmooth = pass(/* glsl */`varying vec2 vUv; uniform sampler2D tIn, tHalf; void main(){ ivec2 S = textureSize(tHalf, 0), p = ivec2(vUv * vec2(S)); float at = texelFetch(tHalf, p, 0).a; vec4 c = vec4(0.); float w = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec2 t = clamp(p + ivec2(x, y), ivec2(0), S - 1); float ta = texelFetch(tHalf, t, 0).a; float k = exp(-abs(ta - at) * 14. * (1. - smoothstep(.1, .3, min(abs(at), abs(ta))))) * (x == 0 && y == 0 ? 1. : smoothstep(.04, .16, max(abs(at), texelFetch(tIn, t, 0).a)) * .85); c += texelFetch(tIn, t, 0) * k; w += k; } gl_FragColor = c / w; }`, { tIn: { value: this.dof.texture }, tHalf: { value: this.half.texture } });
    this.pGlow = pass(/* glsl */`varying vec2 vUv; uniform sampler2D tIn; uniform vec2 uDir; uniform float uCut;
      void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.); vec3 s = texture2D(tIn, vUv + uDir * float(i)).rgb; s = max(vec3(0.), s - uCut); c += s * k; w += k; } gl_FragColor = vec4(c / w, 1.); }`, { tIn: { value: null }, uDir: px(), uCut: { value: 0 } });
    this.pFinal = pass(/* glsl */`#include <common>
      #define TONE_MAPPING
      ${C.tonemapping_pars_fragment}
      varying vec2 vUv; uniform highp sampler2D tMain, tDof, tHalf, tDepth, tGlow, tAo; uniform vec2 uNF, uPx; uniform float uFocus, uAper; uniform float uTime, uGlow, uAoK, uAspect, uSat; uniform vec4 uBurn; uniform float uBurnK, uFade; uniform vec3 uFadeTo; uniform vec2 uGrain; uniform vec4 uWords; uniform float uWordsK; uniform vec2 uSoft;
      ${WIDE_GLSL}
      float coc(vec2 q){ float z = texture2D(tDepth, q).x * 2. - 1.; float d = 2. * uNF.x * uNF.y / (uNF.y + uNF.x - z * (uNF.y - uNF.x)); return clamp(uAper * (d - uFocus) / d, -1., 1.); }
      // the soft picture is half as fine: every dot takes only from soft dots that lie at its own distance, so an outline stays a line
      vec4 soft(vec2 q, float at){ ivec2 S = textureSize(tHalf, 0); vec2 p = q * vec2(S) - .5, i = floor(p), f = p - i; vec4 s = vec4(0.); float w = 1e-5;
        for (int y = -SPAN + 1; y <= SPAN; y++) for (int x = -SPAN + 1; x <= SPAN; x++) { vec2 o = vec2(x, y); ivec2 t = clamp(ivec2(i + o), ivec2(0), S - 1); vec2 e = max(vec2(0.), 1. - abs(o - f) / float(SPAN)); float ta = texelFetch(tHalf, t, 0).a, k = e.x * e.y * (.0015 + exp(-abs(ta - at) * 30. * (1. - smoothstep(.1, .3, min(abs(at), abs(ta)))))); /* two things that are both out of focus have no outline to keep: there it is plain and smooth */ s += texelFetch(tDof, t, 0) * k; w += k; } return s / w; }
      const vec3 LU = vec3(.2126, .7152, .0722);
      vec3 film(vec3 c){ vec3 t = AgXToneMapping(c * 1.35); float l = dot(t, LU); t = max(vec3(0.), mix(vec3(l), t, uSat)); return mix(t, t * t * (3. - 2. * t), .32); }
      float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main(){ vec4 m = wide(texture2D(tMain, vUv)); float c0 = coc(vUv), c1 = coc(vUv + vec2(uPx.x, 0.)), c2 = coc(vUv - vec2(uPx.x, 0.)), c3 = coc(vUv + vec2(0., uPx.y)), c4 = coc(vUv - vec2(0., uPx.y)); float far = max(c0, max(max(c1, c2), max(c3, c4)));
        #define SOFTK(v) smoothstep(.05, .2, abs(v))
        vec4 b = soft(vUv, far > .05 ? far : c0); float k = max((2. * SOFTK(c0) + SOFTK(c1) + SOFTK(c2) + SOFTK(c3) + SOFTK(c4)) / 6., smoothstep(.06, .24, b.a)), ao = mix(1., texture2D(tAo, vUv).r, uAoK * m.a);
        vec3 c = mix(m.rgb * ao, b.rgb, k) + texture2D(tGlow, vUv).rgb * uGlow;
        vec2 e = (vUv - uBurn.xy) / uBurn.zw; c *= 1. - uBurnK * exp(-dot(e, e));
        vec2 v = (vUv - .5) * vec2(min(1., uAspect), 1.); c *= 1. - .5 * dot(v, v);
        vec3 t = film(c);
        // behind the words no light may be brighter than a cap: bright things sink softly under it, dark things stay as they are
        { vec2 q = max(abs(vUv - uWords.xy) - uWords.zw, 0.) / uSoft; float w = uWordsK * exp(-2. * dot(q, q)), L = max(dot(t, LU), 1e-4), cap = .128, k2 = mix(1., cap * (1. - exp(-L / cap)) / L, w);
          // less light on the film, not grey over the print: so the calm part keeps its colours
          if (k2 < .985) { vec3 d = film(c * pow(k2, 1.5)); t = d * (L * k2 / max(dot(d, LU), 1e-4)); } }
        t = mix(m.rgb, t, clamp(m.a + k * .85, 0., 1.));
        t = mix(t, uFadeTo, uFade); vec3 s = mix(t * 12.92, 1.055 * pow(max(t, vec3(.0031308)), vec3(1. / 2.4)) - .055, step(.0031308, t));
        float g = h12(gl_FragCoord.xy + fract(uTime) * 311.) + h12(gl_FragCoord.xy + 71. + fract(uTime) * 173.) - 1.;
        s += g * mix(1. / 255., uGrain.x, m.a) ; gl_FragColor = vec4(s, 1.); }`, { ...shared, tHalf: { value: this.half.texture }, uPx: px(), tMain: { value: this.main.texture }, tDof: { value: this.dof2.texture }, tGlow: { value: this.g1.texture }, tAo: { value: this.ao.texture }, toneMappingExposure: { value: 1 }, uTime: G.uTime, uGlow: { value: 0.08 }, uAoK: { value: 0.85 }, uAspect: { value: 1 }, uSat: { value: 1.18 }, uBurn: { value: new THREE.Vector4(0.2, 0.5, 0.4, 0.6) }, uBurnK: { value: 0 }, uWords: { value: new THREE.Vector4(0.2, 0.5, 0.2, 0.2) }, uWordsK: { value: 0 }, uSoft: { value: new THREE.Vector2(0.2, 0.26) }, uFade: { value: 0 }, uFadeTo: { value: new THREE.Color(0, 0, 0) }, uGrain: { value: new THREE.Vector2(0.011, 0) } }, { SPAN: phone ? 1 : 2 });

    const mk = (size) => { const l = new THREE.DirectionalLight(0xffffff, 1); l.castShadow = true; l.shadow.mapSize.set(size, size); this.scene.add(l, l.target); return l; };
    this.sunNear = mk(phone ? 1024 : 2048); this.sunFar = mk(phone ? 2048 : 3072);
    this.sunFar.shadow.camera.layers.set(1); this.sunFar.shadow.autoUpdate = false; this.sunFar.shadow.needsUpdate = true;
    this.sunDir = new THREE.Vector3(0, 1, 0); this.lastFar = new THREE.Vector3(9, 9, 9);
    this.pmrem = new THREE.PMREMGenerator(r);
  }

  /** Put the sun at `dir` (unit vector towards it); the near map covers `radius` metres round `at`, the far map the whole street. */
  setSun(dir, color, intensity, at, radius, street) {
    this.sunDir.copy(dir); G.uSunDir.value.copy(dir); G.uSunCol.value.copy(color).multiplyScalar(intensity);
    for (const l of [this.sunNear, this.sunFar]) { l.color.copy(color); l.intensity = intensity; }
    const place = (l, c, r, deep) => { const s = l.shadow, cam = s.camera; if (cam.right !== r) { cam.left = cam.bottom = -r; cam.right = cam.top = r; cam.near = 0.1; cam.far = deep * 2; cam.updateProjectionMatrix(); }
      // steps of one shadow pixel, so the edges stand still while the camera moves
      const step = (2 * r) / s.mapSize.x, z = _z.copy(dir), x = _x.crossVectors(Math.abs(z.y) > 0.98 ? _xAxis : _up, z).normalize(), y = _y.crossVectors(z, x);
      const u = Math.round(c.dot(x) / step) * step, v = Math.round(c.dot(y) / step) * step, w = c.dot(z);
      l.target.position.set(0, 0, 0).addScaledVector(x, u).addScaledVector(y, v).addScaledVector(z, w); l.position.copy(l.target.position).addScaledVector(z, deep); l.target.updateMatrixWorld(); l.updateMatrixWorld();
      s.normalBias = step * 1.6; s.bias = -0.00004; };
    const q = Math.pow(2, Math.round(Math.log2(radius) * 4) / 4); place(this.sunNear, at, q, 40);
    G.uSunSoft.value = THREE.MathUtils.clamp((0.006 + radius * 0.0035) / ((2 * q) / this.sunNear.shadow.mapSize.x), 1.2, 9);
    if (this.lastFar.angleTo(dir) > 0.006 || !this.farDone) { place(this.sunFar, street.at, street.r, 60); this.sunFar.shadow.needsUpdate = true; this.lastFar.copy(dir); this.farDone = true; }
  }

  size(w, h) {
    this.w = w; this.h = h; const r = this.renderer; this.ratio = Math.min(this.ratio, Math.max(1, Math.sqrt(this.maxPixels / (w * h)))); r.setPixelRatio(this.ratio); r.setSize(w, h, false);
    const W = Math.round(w * this.ratio), H = Math.round(h * this.ratio), hw = W >> 1, hh = H >> 1;
    this.main.setSize(W, H); for (const t of [this.ao, this.aoB, this.half, this.dof, this.dof2]) t.setSize(hw, hh); for (const t of [this.g1, this.g2]) t.setSize(Math.max(8, W >> 3), Math.max(8, H >> 3));
    this.px = [W, H]; this.camera.aspect = w / h;
  }

  /** Lens with shift, like a camera for buildings: the thing we look at sits at `shift` in the picture and verticals stay vertical. */
  lens(fov, sx, sy) { const c = this.camera; c.fov = fov; c.updateProjectionMatrix(); c.projectionMatrix.elements[8] = -sx; c.projectionMatrix.elements[9] = -sy; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }

  render() {
    const { renderer: r, camera: c, shared: s } = this; const [W, H] = this.px; const e = c.projectionMatrix.elements; r.info.reset();
    G.uSqueeze.value = 1; G.uEnvK.value = this.scene.environmentIntensity; r.setRenderTarget(this.main); r.render(this.scene, c); G.uSqueeze.value = 0;
    s.uNF.value.set(c.near, c.far); s.uProj.value.set(e[0], e[5], e[8], e[9]); const as = W / H;
    this.pAo.u.uPx.value.set(2 / W, 2 / H); this.pAo.u.uAspect.value = as; this.pAo.draw(r, this.ao);
    this.pAoBlur.u.tAo.value = this.ao.texture; this.pAoBlur.u.uDir.value.set(2 / W, 0); this.pAoBlur.draw(r, this.aoB);
    this.pAoBlur.u.tAo.value = this.aoB.texture; this.pAoBlur.u.uDir.value.set(0, 2 / H); this.pAoBlur.draw(r, this.ao);
    this.pHalf.u.uPx.value.set(1 / W, 1 / H); this.pHalf.draw(r, this.half);
    this.pDof.u.uAspect.value = as; this.pDof.draw(r, this.dof); this.pSmooth.draw(r, this.dof2);
    this.pGlow.u.tIn.value = this.dof.texture; this.pGlow.u.uCut.value = 0.35; this.pGlow.u.uDir.value.set(6 / W, 0); this.pGlow.draw(r, this.g2);
    this.pGlow.u.tIn.value = this.g2.texture; this.pGlow.u.uCut.value = 0; this.pGlow.u.uDir.value.set(0, 12 / H); this.pGlow.draw(r, this.g1);
    this.pFinal.u.uAspect.value = as; this.pFinal.u.uPx.value.set(1 / W, 1 / H); this.pFinal.draw(r, null);
  }

  probe(position, scene = this.scene) { return this.pmrem.fromScene(scene, 0, 0.02, 220, { size: 256, position }).texture; }
}
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _xAxis = new THREE.Vector3(1, 0, 0);
