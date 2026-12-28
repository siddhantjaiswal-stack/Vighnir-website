// Darkness where something stands: the things on the table (and on the floor) seen from below, blurred twice, a narrow and a wide shadow.
import * as THREE from 'three';
import { shared } from '../gfx/materials.js';
import { quad } from '../gfx/pipeline.js';
import { TOP } from './furniture.js';

export class Contact {
  constructor(renderer, scale = 1) {
    this.r = renderer; this.cam = new THREE.OrthographicCamera(-40, 40, 40, -40, -40, 80); this.cam.rotation.x = -Math.PI / 2; this.cam.updateMatrixWorld(); this.full = new THREE.Camera();
    const rt = (w, h) => new THREE.WebGLRenderTarget(Math.round(w * scale), Math.round(h * scale), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.jobs = [{ layer: 1, map: shared.uTopMap, rect: shared.uTopRect, a: rt(512, 4096), b: rt(512, 4096), y: TOP, near: 0.016, far: 0.16, blur: [0.0032, 0.022] }, { layer: 2, map: shared.uFloorMap, rect: shared.uFloorRect, a: rt(384, 1024), b: rt(384, 1024), y: 0, near: 0.07, far: 0.95, blur: [0.018, 0.15] }];
    this.m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { rect: { value: null }, y0: { value: 0 }, near: { value: 0 }, far: { value: 0 }, uLay: this.lay = { value: 0 } }, vertexShader: 'attribute vec3 aFlat; attribute float aHas; uniform vec4 rect; uniform float y0, far, uLay; varying float vH; void main(){ vec4 p = vec4(mix(position, aFlat, aHas * uLay), 1.);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n p = modelMatrix * p; vH = p.y - y0; vec2 q = (p.xz - rect.xy) / rect.zw; gl_Position = vec4(q * 2. - 1., clamp(vH / far, -.9, 2.) * 2. - 1., 1.); }', fragmentShader: 'uniform float near, far; varying float vH; void main(){ if (vH < -.02) discard; float h = max(vH, 0.); gl_FragColor = vec4(1. - smoothstep(0., near, h), pow(1. - clamp(h / far, 0., 1.), 1.6), 0., 1.); }' });
    this.blur = quad('uniform sampler2D t; uniform vec2 dir; uniform vec2 rad; varying vec2 vUv; void main(){ float r = 0., g = 0., w = 0.; for (int i = -9; i <= 9; i++){ float x = float(i) / 9., k = exp(-x * x * 3.4); r += texture2D(t, vUv + dir * x * rad.x).r * k; g += texture2D(t, vUv + dir * x * rad.y).g * k; w += k; } gl_FragColor = vec4(r / w, g / w, 0., 1.); }', { t: { value: null }, dir: { value: new THREE.Vector2() }, rad: { value: new THREE.Vector2() } });
  }
  update(scene) {
    const r = this.r, back = [scene.overrideMaterial, scene.background, scene.environment], col = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(); scene.overrideMaterial = this.m; scene.background = null; r.setClearColor(0x000000, 1); const auto = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false;
    for (const j of this.jobs) {
      const u = this.m.uniforms; u.rect.value = j.rect.value; u.y0.value = j.y; u.near.value = j.near; u.far.value = j.far; this.m.uniformsNeedUpdate = true; this.cam.layers.set(j.layer); r.setRenderTarget(j.a); r.clear(); r.render(scene, this.cam);
      const b = this.blur.material.uniforms; for (let k = 0; k < 2; k++) { b.rad.value.set(j.blur[0], j.blur[1]); b.t.value = j.a.texture; b.dir.value.set(1 / j.rect.value.z, 0); r.setRenderTarget(j.b); r.render(this.blur, this.full); b.t.value = j.b.texture; b.dir.value.set(0, 1 / j.rect.value.w); r.setRenderTarget(j.a); r.render(this.blur, this.full); }
      j.map.value = j.a.texture;
    }
    scene.overrideMaterial = back[0]; scene.background = back[1]; r.setClearColor(col, al); r.shadowMap.needsUpdate = auto; r.setRenderTarget(null);
  }
}
