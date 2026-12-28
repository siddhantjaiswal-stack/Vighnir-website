// Draws the world. While something moves: one four-sample picture, and the blur of the lens worked out from its depth. When everything rests: the same picture is
// taken again and again through 28 places in the lens and averaged. Both use the SAME 28 places, the same size and the same light, so that one cannot see which is which;
// the resting picture takes over in 0.6 s.
import * as THREE from 'three';
import { shared } from './materials.js';

const TRI = new THREE.BufferGeometry(); TRI.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const VERT = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export const quad = (frag, uniforms) => { const m = new THREE.Mesh(TRI, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false })); m.frustumCulled = false; return m; };
/** where in the lens exposure i looks through (radius 1) */
const LENS = (i) => { const r = Math.sqrt(halton(i, 2)), t = halton(i, 3) * Math.PI * 2; return [Math.cos(t) * r, Math.sin(t) * r]; };
const SETTLE = 600; // ms
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export class Pipeline {
  constructor(renderer, { still = 28, samples = 4, taps = 28, bloom = true } = {}) {
    this.r = renderer; this.still = still; this.scale = 1; this.samples = samples; this.taps = taps; this.phone = null; this.lamps = []; this.sign = () => 0; this.seen = 0; this.things = 0; this.instant = false; this.t = 0; this.n = 0; this.mix = 0; this.reps = 1; this.cam2 = new THREE.PerspectiveCamera(); this.ortho = new THREE.Camera();
    this.look = { exposure: 1, L: new THREE.Vector3(0.3, 0, 1), R: new THREE.Vector3(0.3, 0, 1), T: new THREE.Vector3(0.3, 0, 1), warmth: 0, vignette: 0.35, bloom: 0.05, lift: 0 };
    this.accQ = quad('uniform sampler2D a, b; uniform float k; varying vec2 vUv; void main(){ vec4 s = texture2D(b, vUv); vec3 n = min(s.rgb, vec3(12.)); n /= 1. + max(n.r, max(n.g, n.b)) * .8; gl_FragColor = mix(texture2D(a, vUv), vec4(n, s.a), k); }', { a: { value: null }, b: { value: null }, k: { value: 1 } });
    // the moving picture made ready for the lens: light pressed together as in accQ, and in alpha how many pixels a point travels when one looks through the edge of the lens (minus: nearer than sharp)
    this.cocQ = quad(`uniform sampler2D t; uniform highp sampler2D dz; uniform vec4 lens; uniform vec2 nf; uniform mat4 toPhone; uniform vec4 box; varying vec2 vUv;
      void main(){ vec3 n = min(texture2D(t, vUv).rgb, vec3(12.)); n /= 1. + max(n.r, max(n.g, n.b)) * .8; float d = texture2D(dz, vUv).r, z = nf.x * nf.y / (nf.y - d * (nf.y - nf.x));
        float s = clamp(lens.x * (lens.y - 1. / z), -lens.z, lens.z);
        // your phone stays sharp, because one reads it (Play.lens moves it with the lens)
        if (box.w > .5) { vec4 q = toPhone * vec4(vec3(vUv, d) * 2. - 1., 1.); q.xyz /= q.w; if (abs(q.x) < box.x && abs(q.y) < box.y && q.z < .0015 && q.z > -box.z) s = 0.; }
        gl_FragColor = vec4(n, s); }`, { t: { value: null }, dz: { value: null }, lens: { value: new THREE.Vector4() }, nf: { value: new THREE.Vector2() }, toPhone: { value: new THREE.Matrix4() }, box: { value: new THREE.Vector4() } });
    // the strongest blur in every field of 16 x 16 pixels (x: near, y: far), then of its neighbours: most of a picture needs little work or none
    this.tileQ = quad('uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main(){ vec2 m = vec2(0.); for (int x = 0; x < 8; x++) for (int y = 0; y < 8; y++){ float s = textureLod(t, vUv + (vec2(x, y) * 2. - 7.) * px, 0.).a; m = max(m, vec2(-s, s)); } gl_FragColor = vec4(m, 0., 1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.wideQ = quad('uniform sampler2D t; uniform vec2 px; varying vec2 vUv; void main(){ vec2 m = vec2(0.); for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++){ vec2 s = textureLod(t, vUv + vec2(x, y) * px, 0.).rg; float d = (max(abs(float(x)), abs(float(y))) - 1.) * 16.; m = max(m, s * step(vec2(d), s)); } gl_FragColor = vec4(m, 0., 1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
    // for each place in the lens: which point of the picture stands here when one looks from there? Found in two steps; where something nearer reaches over, that is asked for too.
    this.dofQ = quad(`uniform sampler2D t, tl, mv; uniform vec2 px; uniform vec2 L[28]; uniform int taps; varying vec2 vUv;
      void main(){ vec4 o = textureLod(t, vUv, 0.); vec2 m = textureLod(tl, vUv, 0.).rg; float g = textureLod(mv, vUv, 0.).a, big = max(m.x, m.y);
        if (big < .4) { gl_FragColor = vec4(o.rgb, g); return; }
        int n = min(taps, big < 1.5 ? 10 : big < 4. ? 18 : 28); vec3 sum = vec3(0.); bool over = m.x > max(0., -o.a) + .75;
        for (int i = 0; i < 28; i++) { if (i >= n) break; vec2 l = L[i] * px; vec4 a = textureLod(t, vUv - l * o.a, 0.), b = textureLod(t, vUv - l * a.a, 0.);
          if (over) { vec4 c = textureLod(t, vUv + l * m.x, 0.); vec4 e = textureLod(t, vUv - l * c.a, 0.); if (c.a < b.a - .75 && abs(e.a - c.a) < 1. + .12 * m.x) b = e; }
          sum += b.rgb; }
        gl_FragColor = vec4(sum / float(n), g); }`, { t: { value: null }, tl: { value: null }, mv: { value: null }, px: { value: new THREE.Vector2() }, L: { value: Array.from({ length: 28 }, (_, i) => new THREE.Vector2(...LENS(i + 1))) }, taps: { value: 28 } });
    this.downQ = quad('uniform sampler2D t; uniform vec2 px; uniform float first; varying vec2 vUv; void main(){ vec3 s = vec3(0.); for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++){ vec3 c = texture2D(t, vUv + (vec2(x, y) - 1.5) * px).rgb; if (first > .5) { c = min(c, vec3(14.)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.85, 3., l); } s += c; } gl_FragColor = vec4(s / 16., 1.); }', { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.blurQ = quad('uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 s = texture2D(t, vUv).rgb * .16; float w = .16; for (int i = 1; i < 9; i++){ float g = exp(-float(i * i) / 26.) * .16; s += (texture2D(t, vUv + d * float(i)).rgb + texture2D(t, vUv - d * float(i)).rgb) * g; w += 2. * g; } gl_FragColor = vec4(s / w, 1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.outQ = quad(`uniform sampler2D mv, st, b1, b2; uniform float mixK, exposure, vignette, bloom, warmth, lift, seed, aspect; uniform vec3 fL, fR, fT; varying vec2 vUv;
      float cloth(vec3 f, float s){ return 1. - f.y * smoothstep(f.x + .34 * f.z, f.x - .12 * f.z, s); }
      vec3 rrt(vec3 v){ vec3 a = v * (v + .0245786) - .000090537; vec3 b = v * (.983729 * v + .4329510) + .238081; return a / b; }
      vec3 film(vec3 c){ const mat3 A = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777); const mat3 B = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602); return clamp(B * rrt(A * c), 0., 1.); }
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main(){
        vec4 m0 = texture2D(mv, vUv); if (mixK > 0.) m0 = mix(m0, texture2D(st, vUv), mixK); vec3 c = m0.rgb; float g = clamp(m0.a, 0., 1.); c /= max(.05, 1. - max(c.r, max(c.g, c.b)) * .8);
        // g: 1 = the room, 0 = a phone screen, which keeps its own colours
        c += (texture2D(b1, vUv).rgb * .6 + texture2D(b2, vUv).rgb * .9) * bloom * g;
        // black cloths as in a studio: they keep light off the part of the picture where the words are
        c *= mix(1., cloth(fL, vUv.x) * cloth(fR, 1. - vUv.x) * cloth(fT, 1. - vUv.y), g);
        vec2 q = (vUv - .5) * vec2(min(aspect, 1.4), 1.1); c *= 1. - g * vignette * smoothstep(.12, .85, dot(q, q) * 1.6);
        c *= exposure * mix(vec3(1.), vec3(1. + warmth * .12, 1., 1. - warmth * .14), g);
        c = film(c * 1.75); c = mix(c, vec3(dot(c, vec3(.2126, .7152, .0722))), -.06);
        c = c + g * lift * vec3(.022, .016, .036) * (1. - c);
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
        c += g * (h(gl_FragCoord.xy + seed) + h(gl_FragCoord.yx * 1.7 + seed + 9.) - 1.) * mix(.016, .008, smoothstep(0., .5, c.g));
        gl_FragColor = vec4(c, 1.);
      }`, { mv: { value: null }, st: { value: null }, b1: { value: null }, b2: { value: null }, mixK: { value: 0 }, exposure: { value: 1 }, vignette: { value: 0.35 }, bloom: { value: 0.05 }, warmth: { value: 0 }, lift: { value: 0 }, seed: { value: 0 }, aspect: { value: 1.6 }, fL: { value: this.look.L }, fR: { value: this.look.R }, fT: { value: this.look.T } });
    this.bloomOn = bloom;
  }
  size(w, h, dpr) {
    this.w = w; this.h = h; this.dpr = dpr; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false);
    const even = (v) => Math.max(2, Math.round((v * dpr * this.scale) / 2) * 2), W = even(w), H = even(h), o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, flat = { ...o, depthBuffer: false };
    this.mv?.depthTexture?.dispose(); for (const k of ['mv', 'one', 'a', 'b', 'coc', 'dof', 'tile', 'wide', 'g1', 'g1b', 'g2', 'g2b']) this[k]?.dispose();
    this.mv = new THREE.WebGLRenderTarget(W, H, { ...o, samples: this.samples, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }); this.one = new THREE.WebGLRenderTarget(W, H, o);
    this.a = new THREE.WebGLRenderTarget(W, H, flat); this.b = this.a.clone(); this.coc = this.a.clone(); this.dof = this.a.clone();
    const near = { ...flat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; this.tile = new THREE.WebGLRenderTarget(Math.ceil(W / 16), Math.ceil(H / 16), near); this.wide = this.tile.clone();
    const q = (d) => new THREE.WebGLRenderTarget(Math.max(4, Math.round(w / d)), Math.max(4, Math.round(h / d)), { ...o, depthBuffer: false });
    this.g1 = q(4); this.g1b = q(4); this.g2 = q(12); this.g2b = q(12); this.reset();
  }
  /** draws every pass once, one after the other, with a rest between them */
  async warm(rest) {
    const all = [[this.accQ, this.b], [this.cocQ, this.coc], [this.tileQ, this.tile], [this.wideQ, this.wide], [this.dofQ, this.dof], [this.downQ, this.g1], [this.blurQ, this.g1b], [this.outQ, null]], wait = all.map(([q, t]) => { this.r.setRenderTarget(t); return this.r.compileAsync(q, this.ortho); });
    this.r.setRenderTarget(null); await Promise.all(wait); for (const [q, t] of all) { this._full(q, t); await rest(); }
  }
  reset() { this.n = 0; this.mix = 0; this.t = 0; }
  _full(q, target) { this.r.setRenderTarget(target); this.r.render(q, this.ortho); }
  /** cam: { pos, quat, fov (vertical, degrees), shift: [x, y] in half pictures, focus (m), ap (lens radius, m) } */
  _camera(cam, jx, jy, lx, ly, W, H) {
    const c = this.cam2, near = 0.02, far = 60, t = Math.tan((cam.fov * Math.PI) / 360) * near, a = this.w / this.h;
    c.quaternion.copy(cam.quat); c.position.copy(cam.pos).add(new THREE.Vector3(lx, ly, 0).applyQuaternion(cam.quat));
    const sx = (cam.shift[0] + (2 * jx) / W) * t * a - (lx * near) / cam.focus, sy = (cam.shift[1] + (2 * jy) / H) * t - (ly * near) / cam.focus;
    c.near = near; c.far = far; c.projectionMatrix.makePerspective(sx - t * a, sx + t * a, sy + t, sy - t, near, far); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(true); return c;
  }
  /** the blur of the lens for the picture that has just been drawn into mv */
  _lens(cam) {
    const c = this.cocQ.material.uniforms, H = this.mv.height, C = this.cam2, p = this.phone; c.t.value = this.mv.texture; c.dz.value = this.mv.depthTexture; c.nf.value.set(C.near, C.far);
    c.lens.value.set((cam.ap * H) / (2 * Math.tan((cam.fov * Math.PI) / 360)), 1 / cam.focus, Math.min(32, H / 40), 0); c.box.value.w = 0;
    if (p?.visible) { const s = this.phoneSize; c.box.value.set(s.w / 2 + 0.0012, s.h / 2 + 0.0012, s.d + 0.006, 1); c.toPhone.value.copy(p.matrixWorld).invert().multiply(C.matrixWorld).multiply(C.projectionMatrixInverse); }
    this._full(this.cocQ, this.coc); const t = this.tileQ.material.uniforms, w = this.wideQ.material.uniforms, d = this.dofQ.material.uniforms;
    t.t.value = this.coc.texture; t.px.value.set(1 / this.mv.width, 1 / H); this._full(this.tileQ, this.tile); w.t.value = this.tile.texture; w.px.value.set(1 / this.tile.width, 1 / this.tile.height); this._full(this.wideQ, this.wide);
    d.t.value = this.coc.texture; d.tl.value = this.wide.texture; d.mv.value = this.mv.texture; d.px.value.set(1 / this.mv.width, 1 / H); d.taps.value = this.taps; this._full(this.dofQ, this.dof);
  }
  /** has anything that casts a shadow, or stands on the table or the floor, moved since the last time? Ask once for every moving picture, before frame() */
  sense(scene) {
    scene.updateMatrixWorld(); let k = this.sign(), i = 0; scene.traverseVisible((o) => { if (!o.isMesh || !(o.castShadow || o.layers.mask & 6)) return; const e = o.matrixWorld.elements; i++;
      k += o.id * 0.137 + i * (e[12] * 1.37 + e[13] * 2.91 + e[14] * 4.73 + e[0] * 7.19 + e[1] * 3.33 + e[2] * 9.41 + e[5] * 5.77 + e[6] * 6.11); });
    const was = this.things; this.things = k; return k !== was;
  }
  /** shadow maps as large as they need to be (a large lamp has no sharp shadows, and a small map is read much faster), and drawn again only when their lamp or something that casts has moved */
  _shadows() {
    this.r.shadowMap.needsUpdate = true; if (!this.lamps.length) return; const k = this.things;
    this.lamps.forEach((l, j) => {
      const s = l.shadow, most = Math.max(...this.lamps.map((q) => q.intensity)), want = s.radius < 0.3 ? 2048 : l.intensity < most * 0.3 ? 512 : 1024, own = (s.own ??= {});
      if (s.map) own[s.mapSize.x] = s.map; if (s.mapSize.x !== want) { s.mapSize.set(want, want); s.map = own[want] ?? null; s.last = NaN; }
      const p = l.position, t = l.target.position, now = k + p.x * 11.3 + p.y * 17.9 + p.z * 23.1 + t.x * 5.3 + t.y * 7.7 + t.z * 3.9 + l.angle * 31.7 + l.distance; s.autoUpdate = false; if (now !== s.last || !s.map) { s.needsUpdate = true; s.last = now; this.seen++; }
    });
  }
  /** true while the resting picture is still being refined or still taking over */
  get busy() { return this.n <= this.still || this.t < 1; }
  /** moved: true when the picture differs from the last one. dt: ms since the last one. Returns true while more frames are wanted. */
  frame(scene, cam, moved, lens = null, dt = 16.7) {
    const r = this.r; shared.uExp.value = this.look.exposure * 1.75; if (moved) this.reset();
    if (this.n === 0) { shared.uJit.value = 0; this._shadows(); r.setRenderTarget(this.mv); r.render(scene, this._camera(cam, 0, 0, 0, 0, this.mv.width, this.mv.height)); r.shadowMap.needsUpdate = false; this._lens(cam); this._bloom(this.mv); this.n = 1; }
    else for (let rep = 0; rep < (this.instant ? 99 : this.reps) && this.n <= this.still; rep++) {
      const i = this.n, [x, y] = LENS(i).map((v) => v * cam.ap); shared.uJit.value = i;
      lens?.(x, y); const c = this._camera(cam, halton(i, 5) - 0.5, halton(i, 7) - 0.5, x, y, this.one.width, this.one.height);
      r.setRenderTarget(this.one); r.render(scene, c); lens?.(0, 0);
      const q = this.accQ.material.uniforms; q.a.value = this.a.texture; q.b.value = this.one.texture; q.k.value = 1 / i; this._full(this.accQ, this.b); [this.a, this.b] = [this.b, this.a];
      this.n++;
    }
    if (this.n > this.still * 0.7) this.t = this.instant ? 1 : Math.min(1, this.t + Math.min(dt, 50) / SETTLE); this.mix = this.t * this.t * (3 - 2 * this.t);
    const o = this.outQ.material.uniforms, L = this.look; o.mv.value = this.dof.texture; o.st.value = this.a.texture; o.b1.value = this.g1.texture; o.b2.value = this.g2.texture; o.mixK.value = this.mix;
    o.exposure.value = L.exposure; o.vignette.value = L.vignette; o.bloom.value = this.bloomOn ? L.bloom : 0; o.warmth.value = L.warmth; o.lift.value = L.lift; o.aspect.value = this.w / this.h; o.seed.value = 3;
    this._full(this.outQ, null); shared.uJit.value = 0; return this.busy;
  }
  _bloom(src) {
    if (!this.bloomOn) return; const d = this.downQ.material.uniforms, b = this.blurQ.material.uniforms;
    const pass = (from, to, tmp, first) => { d.t.value = from.texture; d.px.value.set(1 / to.width / 4, 1 / to.height / 4); d.first.value = first; this._full(this.downQ, to); b.t.value = to.texture; b.d.value.set(1.3 / to.width, 0); this._full(this.blurQ, tmp); b.t.value = tmp.texture; b.d.value.set(0, 1.3 / to.height); this._full(this.blurQ, to); };
    pass(src, this.g1, this.g1b, 1); pass(this.g1, this.g2, this.g2b, 0);
  }
}
