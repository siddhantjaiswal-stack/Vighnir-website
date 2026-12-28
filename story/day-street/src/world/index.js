// Puts the street together and moves what moves. `World.state(p, extra)` sets everything to the hour p.
import * as THREE from 'three';
import { G, SQUEEZE } from '../gl.js';
import { V, plane, cyl, Batch } from '../geo.js';
import { make } from '../materials.js';
import { hour, STAND, PROBES } from '../story.js';
import { buildHostel, FL } from './hostel.js';
import { buildStreet, buildTrain, PILLAR, LIT, LEAVES } from './street.js';
import { buildStall, STALL } from './stall.js';
import { buildCollege, BENCH } from './college.js';
import { newsprint } from './things.js';
import { buildLife } from './life.js';
import { buildDesk, buildCorridor, buildStairs, buildCooler, buildBench, DESK, RADIO, KETTLE, STAIR } from './sets.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); export const ramp = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const frame = () => new Promise((r) => setTimeout(r, 0));
export const DEVIKA = V(-0.35, 9.35, -25.45);

export class World {
  constructor(pic, M, phoneSize) { this.pic = pic; this.M = M; this.small = phoneSize; this.scene = pic.scene; }
  async build() {
    this.M.small = this.small; this.M.news = newsprint(this.small);
    const { scene, M } = this; const sky = (this.sky = new THREE.Mesh(new THREE.SphereGeometry(210, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uDir: { value: V(0, 1, 0) }, uG: { value: 1 }, uK: { value: 1 }, uNoise: G.uNoise, uSqueeze: G.uSqueeze }, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 q = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = q; }',
      fragmentShader: `varying vec3 vD; uniform vec3 uTop, uHor, uGlow, uDir; uniform float uG, uK, uSqueeze; uniform sampler2D uNoise; void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.); vec3 c = mix(uHor, uTop, pow(smoothstep(0., .62, h), .7)); float s = max(0., dot(d, uDir)); c += uGlow * uG * (pow(s, 5.) * .34 + pow(s, 40.) * .55 + pow(s, 900.) * 5.); vec2 q = d.xz / (d.y + .22); float cl = texture2D(uNoise, q * .16 + .3).r * .65 + texture2D(uNoise, q * .5).g * .35; cl = smoothstep(.5, .78, cl) * smoothstep(.02, .3, h); c = mix(c, uHor * 1.06 + uGlow * .1 * uG, cl * .42); gl_FragColor = vec4(c * uK, 1.); ${SQUEEZE} }` })));
    sky.frustumCulled = false; sky.renderOrder = -10; sky.material.depthTest = true; scene.add(sky); scene.fog = new THREE.FogExp2(0xffffff, 0.01);
    const hostel = buildHostel(M); scene.add(hostel); await frame(); scene.add(buildStreet(M, this.small)); await frame(); this.train = buildTrain(M); scene.add(this.train); this.college = buildCollege(M); scene.add(this.college); await frame(); this.stall = buildStall(M, this.small); scene.add(this.stall.group); await frame();
    const rooms = hostel.userData.rooms; this.life = buildLife(M, rooms, this.small); scene.add(this.life); await frame(); this.desk = buildDesk(M, rooms); scene.add(this.desk.group); await frame(); this.corr = buildCorridor(M, rooms, this.desk.newsprint); scene.add(this.corr.group); this.stairs = buildStairs(M); scene.add(this.stairs.group); this.cooler = buildCooler(M, this.desk.mark); scene.add(this.cooler); this.bench = buildBench(M, BENCH); scene.add(this.bench.group);
    // Devika's window, far away
    this.devika = new THREE.Mesh(plane(1.15, 1.35), make({ color: 0, emissive: 0xffb562, emissiveIntensity: 0 })); this.devika.position.copy(DEVIKA); scene.add(this.devika); this.candles = [[-3.4, 5.9], [3.3, 8.6], [-5.1, 12.0], [1.6, 12.2]].map(([x, y], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), make({ color: 0, emissive: [0xffc27a, 0xff9a4a, 0xcfe0ff, 0xffb060][i], emissiveIntensity: 0 })); m.position.set(x, y, -25.44); scene.add(m); return m; });
    // lamps: one that throws shadows (the desk lamp), one point of light for the phone
    const l = (this.lamp = new THREE.SpotLight(0xffc37f, 0, 5, 0.6, 0.7, 1.15)); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 0.03; l.shadow.camera.far = 3; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.0015; l.shadow.radius = 3; l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; scene.add(l, l.target);
    // the half of the room that the cut took away: it only stands there while the light in the room is measured
    this.curtain = new THREE.Group(); const cur = new THREE.Mesh(plane(3.6, 3), new THREE.MeshBasicMaterial({ color: 0x191513, fog: false })); cur.position.set(2, FL[2] + 1.5, -1.0); cur.rotation.y = Math.PI; const soft = new THREE.Mesh(plane(0.5, 1.9), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); soft.position.set(3.1, FL[2] + 1.35, -1.03); soft.rotation.y = Math.PI; this.curtain.add(cur, soft); this.soft = soft.material; this.curtain.visible = false; scene.add(this.curtain);
    this.glow = new THREE.PointLight(0xb9a8ff, 0, 1.6, 2); scene.add(this.glow); this.bounce = new THREE.PointLight(0xffb877, 0, 3.5, 1.5); this.bounce.position.set(1.72, DESK.y + 0.42, -3.05); scene.add(this.bounce);
    scene.traverse((o) => { if (o.isMesh) o.matrixAutoUpdate = true; });
  }
  /** On the phone page the notebook lies in front of the phone, not beside it: the picture is tall. */
  arrange(tall) { const b = this.bench; if (tall) { b.notebook.position.set(BENCH.x + 0.135, BENCH.top, BENCH.z - 0.045); b.notebook.rotation.y = Math.PI / 2 + 0.03; b.pen.position.set(BENCH.x + 0.12, BENCH.top + 0.0045, BENCH.z - 0.245); b.pen.rotation.y = 0.2; } else { b.notebook.position.set(BENCH.x - 0.012, BENCH.top, BENCH.z + 0.126); b.notebook.rotation.y = Math.PI / 2 + 0.05; b.pen.position.set(BENCH.x + 0.1, BENCH.top + 0.0045, BENCH.z - 0.11); b.pen.rotation.y = 0.5; } }
  setPhone(phone) { this.phone = phone; this.scene.add(phone.stand, phone.foot); }
  showPhone(v) { this.phone.stand.visible = this.phone.foot.visible = v; }
  stand(name) { const s = STAND[name]; this.phone.stand.userData.set(s.p, s.yaw, s.lean, 0, s.sur); this.at = name; }

  /** Everything at the hour p. x: { time, write, screenLight } */
  state(p, x = {}) {
    const h = hour(p), { pic, desk } = this; this.h = h; const u = this.sky.material.uniforms; u.uTop.value.copy(h.top); u.uHor.value.copy(h.hor); u.uGlow.value.copy(h.glow); u.uDir.value.copy(h.dir); u.uG.value = h.G; u.uK.value = 1 + 0.75 * ramp(p, -0.4, -0.2) * (1 - ramp(p, 1.62, 1.72)) + 0.6 * ramp(p, 10.77, 10.84); this.M.cut.emissiveIntensity = h.cut; this.M.cutDeep.emissiveIntensity = h.cut * 0.7; this.scene.fog.color.copy(h.hor).lerp(h.top, 0.15); this.scene.fog.density = h.fog;
    G.uTube.value.setRGB(0.8, 0.95, 1.0).multiplyScalar(h.tube * 0.5); G.uTubeOwn.value.setRGB(0.8, 0.95, 1.0).multiplyScalar(h.own * 0.5); this.M.tubeOn.emissiveIntensity = h.tube * 5; this.M.tubeOwn.emissiveIntensity = h.own * 5; LIT.uLit.value = h.lit; this.M.tarp.emissiveIntensity = 0.042 * h.I * clamp(h.dir.y * 1.6);
    pic.pFinal.u.toneMappingExposure.value = h.expo;
    // probes
    let i = 0; while (i < PROBES.length - 1 && p >= PROBES[i + 1].from) i++; const b = PROBES[i], a = PROBES[Math.max(0, i - 1)], t = i === 0 ? 1 : ramp(p, b.from, b.to); if (this.probes) { this.scene.environment = this.probes[Math.max(0, i - 1)] ?? this.probes[0]; G.uEnvB.value = this.probes[i] ?? this.probes[0]; } G.uEnvMix.value = t; G.uOccRef.value = a.occ + (b.occ - a.occ) * t; this.scene.environmentIntensity = h.env;
    // metro: comes in while she walks out, stands over the stall, goes on with us
    const tr = p < 2.5 ? -52 + 47 * ramp(p, 1.68, 1.97) : -5; this.train.position.set(PILLAR.x - 2, 9.5, tr); this.train.visible = (p > 1.68 && p < 5) || (p > 10.58 && p < 10.81); 
    // what is small and far is only drawn where one can see it
    const outside = p < -0.15 || (p > 1.6 && p < 3.12) || (p > 3.84 && p < 4.1) || (p > 9.8 && p < 10.86); LEAVES.forEach((l) => (l.visible = outside)); this.life.visible = outside || (p > 4.0 && p < 4.13) || (p > 4.9 && p < 6.04); this.stall.group.traverse((o) => { if (o.isInstancedMesh) o.visible = p > 1.98 && p < 3.0; });
    // the kettle's day
    const kk = clamp((p - 4.2) / 0.5); this.corr.kettle.userData.state(x.kettle ?? kk, this.corr.kettle.userData.driver);
    this.bench.notebook.userData.write(clamp((p - 3.14) / 0.34));
    // the desk: open in the morning, whole at night
    const whole = p > 9.0, morning = p > 10.4, night = p > 7.96 && p < 9.0; const d = desk; d.works.visible = d.day.visible = !whole; d.cap.visible = !whole; d.night.visible = night || whole; d.night.children.forEach((c) => (c.visible = night)); d.night.children[0].visible = whole;  d.file.visible = !morning; if (night !== this.wasNight) { this.wasNight = night; night ? (d.file.position.set(1.3, DESK.y, -3.53), d.pencils.position.set(1.93, DESK.y, -3.56), (d.pencils.rotation.y = 0.35)) : (d.file.position.set(1.4, DESK.y, -3.66), d.pencils.position.set(1.62, DESK.y, -3.74), (d.pencils.rotation.y = 0.2)); } d.glass.visible = p < 6; d.card.visible = morning; d.notebook.visible = morning; if (morning) d.notebook.userData.write(1, 1); d.driver.visible = true; d.lamp.visible = true; this.desk.coolerNote.visible = night;
    if (night && !this.kettleMoved) { const k = d.nightKettle; if (!k.children.length) { const c = this.corr.kettle.clone(true); c.position.set(0, 0, 0); k.add(c); } }
    this.M.orangeLamp.emissiveIntensity = night ? 1.6 : this.M.orangeLamp.emissiveIntensity; const dial = Math.max(ramp(p, 9.16, 9.42), morning ? 1 : 0); d.radio.setDial(dial * (morning ? 0.6 + 0.5 * (x.glad ?? 0) : 1)); d.radio.setNeedle(x.needle ?? (morning ? 0.86 : 0.3 + 0.56 * ramp(p, 9.18, 9.6)));
    // the lamp of nine o'clock
    // at the right question the lamp is turned along the desk: its light goes from the radio to the kettle, the laptop, the fan
    const on = ramp(p, 6.97, 7.04) * (1 - ramp(p, 8.92, 8.98)), wide = ramp(p, 8.3, 8.66); d.lamp.rotation.y = Math.PI + 0.785 - wide * 0.62; d.lamp.updateMatrixWorld(true); const L = this.lamp, H = d.lamp.userData.head.clone().applyMatrix4(d.lamp.matrixWorld); d.lamp.userData.bulb.emissiveIntensity = on * 26; L.position.copy(H); L.intensity = on * (2.1 + wide * 1.5); L.angle = 0.66 + wide * 0.3; L.target.position.set(2.2 - wide * 0.72, DESK.y + wide * 0.13, -3.62 - wide * 0.17); this.bounce.intensity = on * (0.05 + wide * 0.5); const sig = `${on > 0 ? 1 : 0}${wide.toFixed(2)}${whole}${night}`; if (sig !== this.lampSig) { L.shadow.needsUpdate = true; this.lampSig = sig; }
    this.devika.material.emissiveIntensity = 7 * ramp(p, 7.0, 7.12) * (1 - ramp(p, 9.5, 9.8)); this.candles.forEach((m, n) => (m.material.emissiveIntensity = 3.2 * ramp(p, [6.1, 6.38, 6.46, 6.56][n], [6.14, 6.42, 6.5, 6.6][n]) * (1 - ramp(p, 6.9, 6.96))));
    // the phone, and the light its screen throws
    if (this.phone) { this.showPhone(!this.noPhone && p < 10.4); const s = p < 1.72 ? 'radio' : p < 2.97 ? 'jar' : p < 3.93 ? 'bottle' : p < 4.93 ? 'tin' : p < 5.87 ? 'step' : 'radio'; if (s !== this.at) this.stand(s); const st = STAND[s]; const dark = ramp(p, 6.28, 6.31) * (1 - ramp(p, 6.96, 7.02)); this.glow.position.set(st.p[0] + Math.sin(st.yaw) * 0.09, st.p[1] + 0.09, st.p[2] + Math.cos(st.yaw) * 0.09); this.glow.intensity = 0.006 + 0.05 * dark + 0.012 * ramp(p, 7, 7.05) * (1 - ramp(p, 9.9, 10)); if (p < 6.2 || p > 10.4) this.glow.intensity = p < 0 ? 0 : 0.012 * (1 - ramp(p, 0.3, 1.2)); }
  }
  /** Sun and its shadow for a picture taken from `eye` of `at`. */
  sun(eye, at) { const h = this.h, r = clamp(eye.distanceTo(at) * 1.05 + 0.1, 0.42, 17); this.pic.setSun(h.dir, h.sun, h.I, at, r, { at: V(17, 5, -4), r: 24 }); }
  /** The light of the bare sky at this hour: what the first look round a room starts from. */
  skyLight() { this.skyOnly = this.skyOnly ?? new THREE.Scene(); this.skyOnly.add(this.sky); const old = this.skyMap; this.skyMap = this.pic.pmrem.fromScene(this.skyOnly, 0, 0.1, 400, { size: 256 }); old?.dispose(); this.scene.add(this.sky); return this.skyMap.texture; }
  takeProbes(list = PROBES) { this.probes = this.probes ?? []; this.noPhone = true; const old = [this.scene.environment, G.uEnvB.value, G.uEnvMix.value];
    for (const pr of list) { const i = PROBES.indexOf(pr); this.state(pr.h); this.pic.scene.environmentIntensity = 0.85; const base = this.skyLight(); this.scene.environment = base; G.uEnvB.value = base; G.uEnvMix.value = 0; G.uOccRef.value = 1; const room = pr.at[1] > 7.5 && pr.at[1] < 8.4; this.curtain.visible = room; if (room) this.soft.color.copy(this.h.hor).lerp(new THREE.Color(1, 1, 1), 0.35).multiplyScalar(pr.soft ?? 0.5); this.curtain.children[0].material.color.setScalar(pr.back ?? 0.01); const at = V(...pr.at); this.sun(at.clone().add(V(0, 0, 0.7)), at); this.probes[i] = this.pic.probe(at); } this.curtain.visible = false;
    this.noPhone = false; }
}
