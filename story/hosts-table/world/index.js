// The whole world: one room, one table in halves, two lamps, her room, and what lies on the table at each hour.
import * as THREE from 'three';
import { mat, shared, SHADOW_NEAR, SHADOW_FAR } from '../gfx/materials.js';
import { makeRoom, WIN, ROOM } from './room.js';
import { woods, makeTables, makeChair, caneMat, makePendant, TOP, HALF } from './furniture.js';
import * as X from './things.js';
import { drape, bag, helmet, cap, tongs } from './people.js';
import { makeShirt, hanger, ironAt, HOOKY } from './shirt.js';
import { makePhone, PH } from '../phone/device.js';
import { group, mesh, at, rbox, tube } from './geo.js';
import { Contact } from './contact.js';
import { Sets } from './sets.js';
import { drawSlip } from './ink.js';

export const N = 6, CORD = 1.60;
const put = (o, x, z, ry = 0, y = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

export class World {
  constructor(renderer, bake, { small = false } = {}) {
    this.r = renderer; const scene = (this.scene = new THREE.Scene()); this.M = X.materials(bake);
    const tex = (this.tex = woods(bake, small ? [1024, 1280] : [2048, 2560])); tex.cane = caneMat(bake);
    this.room = makeRoom(bake, tex); scene.add(this.room.root);
    this.tables = makeTables(tex, N); this.tables.forEach((t, i) => { t.position.z = HALF / 2 - HALF * i; scene.add(t); });
    this.seat = this.tables.map((t) => { const g = group(); g.position.y = TOP; t.add(g); return g; });
    this.pendant = makePendant(CORD); scene.add(this.pendant.root); this.sets = new Sets(this, this.room, tex);
    this._lights(); this._night(); this._others(); this._morning(bake, tex, small); this._shirt(bake, small); this._phones();
    this.contact = new Contact(renderer, small ? 0.5 : 1);
  }
  _lights() {
    const spot = () => { const l = new THREE.SpotLight(0xffffff, 0, 0, 1, 0.5, 2); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.camera.near = SHADOW_NEAR; l.shadow.camera.far = SHADOW_FAR; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.0015; this.scene.add(l, l.target); return l; };
    this.L = [spot(), spot()]; this.glow = new THREE.PointLight(0xa99cff, 0, 2.2, 2); this.scene.add(this.glow);
  }
  /** size: how large the lamp itself is, in metres. It decides how soft its shadows are. */
  light(i, { pos, to, color, power, angle = 0.95, pen = 0.7, size = 0.05, decay = 2, bias = -0.0004, nb = 0.0015 }) { const l = this.L[i]; l.position.copy(pos); l.target.position.copy(to); l.color.set(color); l.intensity = power; l.angle = angle; l.penumbra = pen; l.decay = decay; l.shadow.radius = size / (2 * Math.tan(angle)); l.shadow.bias = bias; l.shadow.normalBias = nb; l.shadow.intensity = power > 0.0001 ? 1 : 0; l.target.updateMatrixWorld(); }
  _night() {
    // your place
    const you = (this.you = group()); const nb = X.notebook(X.PAPERS.notes(), X.PAPERS.notes2()); nb.children[1].visible = false; nb.children[3].visible = false; you.add(put(nb, -0.28, 0.33, 0.10));
    this.letter = X.leaf(X.PAPERS.letter(), 0.21, 0.297, { curl: 0.010 }); you.add(put(this.letter, -0.255, -0.045, -0.13)); this.glassA = X.chai({ full: 0.62 }); you.add(put(this.glassA, -0.045, 0.02, 0.4)); you.add(put(X.pen(), -0.075, 0.235, 0.5, 0.0), put(X.marker('yellow'), -0.115, 0.005, -0.7), put(X.marker('pink'), -0.085, 0.055, -1.1), put(X.glasses(), -0.10, -0.33, 0.5)); this.clock = X.clock(); you.add(put(this.clock, 0.33, -0.16, -0.28)); this.seat[0].add(you);
    // the books you have worked through: the phone stands on them
    const pile = (this.pile = group()); let y = 0; [['#5a1e1c', 'Data Structures', '005', 0.040, 0.020], ['#20402f', 'Quantitative Aptitude', '153', 0.038, -0.045], ['#2b2a52', 'Operating Systems', '004', 0.032, 0.03], ['#6a4a1c', 'Database Systems', '006', 0.034, -0.02], ['#243c5c', 'Verbal Ability', '428', 0.022, 0.035]].forEach(([c, t, n, h, r], i) => { pile.add(put(X.bookSpineFront(c, t, n, { w: 0.245 - i * 0.006, d: 0.182 - i * 0.004, t: h }), 0, 0, r, y)); y += h; }); this.PILE = y; this.under = X.bookSpineFront('#4b1f2a', 'General Studies', '030', { w: 0.252, d: 0.19, t: 0.06 }); this.under.position.y = -0.0602; pile.add(this.under);
    pile.add(put(X.bookSpineFront('#4a2340', 'Aptitude Tests', '153', { w: 0.150, d: 0.105, t: 0.034 }), 0.004, -0.036, -0.03, y), put(X.bookSpineFront('#1f4a4a', 'Networks', '004', { w: 0.146, d: 0.103, t: 0.030 }), -0.003, -0.038, 0.02, y + 0.034)); this.scene.add(pile);
    // somebody else's few books: seen from above, the phone lies on them
    const tw = (this.tower = group()); [['#2b2a52', 0.050, 0.06], ['#6a4a1c', 0.055, -0.05], ['#20402f', 0.052, 0.04]].reduce((a, [c, h, r]) => { const b = mesh(rbox(0.086, h, 0.160, 0.003), mat({ color: c, roughness: 0.7 }), { table: true }); b.position.y = a + h / 2; b.rotation.y = r; tw.add(b); return a + h; }, 0); tw.add(put(X.book('#5a1f2c', 'Notes', '', '', { w: 0.092, h: 0.166, t: 0.073 }), 0, 0, 0, 0.157)); this.scene.add(tw);
    // the chair across: empty at first, then hers
    this.farChair = makeChair(this.tex); this.scarf = drape('mustard', { w: 0.34, lf: 0.20, lb: 0.50, x: 0.03, seed: 3 }); this.farChair.add(this.scarf); this.scene.add(this.farChair); this.nearChair = makeChair(this.tex); this.scene.add(this.nearChair);
    const check = (this.check = group()); this.slipTex = X.PAPERS.slip([0, 0]); this.idCard = X.leaf(X.PAPERS.id(), 0.0856, 0.054, { curl: 0, thick: 0.001, m: { roughness: 0.25 } }); this.slip = X.leaf(this.slipTex, 0.150, 0.0933, { curl: 0.002 }); check.add(this.idCard, this.slip); this.pen = X.pen(); check.add(this.pen); this.seat[1].add(check);
    const n = (this.nandini = group()); this.lampB = X.deskLamp(); n.add(put(this.lampB, 0.27, -0.36, -2.5), put(X.mug(), 0.05, -0.16, 0.5), put(X.lanyard(), -0.30, 0.10, 0.5), put(X.pen({ cap: 'red' }), 0.20, 0.06, 1.9), put(X.leaf(X.PAPERS.notes2(), 0.148, 0.21, { curl: 0.006 }), -0.11, 0.33, -0.2)); this.mugN = n.children[1]; this.seat[1].add(n);
  }
  _others() { // three other hosts, each with their own things. Seen from above, the way one looks at what one is about to do
    const k = group(put(X.pateela({ dal: true, ladle: true }), 0.025, 0.245, 2.3), put(X.masalaDabba({ lid: false }), -0.03, 0.482, 0.3), put(X.veg(), 0.145, 0.475, -0.5), put(X.tumbler(), -0.18, 0.13), put(X.saltTin(), 0.31, 0.50));
    const m = group(put(X.garland(), -0.255, 0.165, 0.9), put(X.leaf(X.PAPERS.chords(), 0.155, 0.20, { curl: 0.008 }), 0.285, 0.555, -0.10), put(X.pen({ cap: 'red' }), 0.17, 0.50, 0.4)); this.guitar = X.guitar(); this.guitar.rotation.set(-Math.PI / 2, 0, -0.30); this.guitar.position.set(-0.061, TOP + 0.10, 0.607); this.guitarHost = group(this.guitar);
    const t = group(put(X.notebook(X.PAPERS.tamil(), X.PAPERS.tamil()), -0.112, 0.285, 0.05), put(X.leaf(X.PAPERS.timetable(), 0.15, 0.20, { curl: 0.006 }), 0.215, 0.150, -0.10), put(X.filterCoffee(), 0.285, 0.495, 0), put(X.pen(), 0.135, 0.46, 0.35)); for (const c of [1, 3]) t.children[0].children[c].visible = false;
    this.hosts = [k, m, t]; this.hosts.forEach((g) => { g.position.set(0.02, TOP, 0.26); this.scene.add(g); }); this.scene.add(this.guitarHost);
  }
  _morning(bake, tex, small) {
    const s = this.seat, g = (this.am = this.tables.map(() => group())); g.forEach((q, i) => s[i].add(q)); const add = (i, ...o) => g[i].add(...o), hot = (this.hot = []); const tea = (i, x, z, o = {}) => { const c = put(X.chai({ full: 0.72, hot: true, ...o }), x, z, x * 5); add(i, c); hot.push(c); };
    // your end stays free: a clean plate, a tumbler. A glass of tea comes when somebody takes the chair
    this.place = group(put(X.plateOf('empty'), -0.04, 0.36), put(X.tumbler(), 0.16, 0.24)); add(0, this.place); this.welcome = X.chai({ full: 0.72, hot: true }); add(0, this.welcome); hot.push(this.welcome); add(0, (() => { const b = put(X.bananas(), -0.315, -0.07, 0.75); b.scale.setScalar(0.80); return b; })(), put(X.plateOf('paratha'), 0.30, -0.22, 2.4)); tea(0, 0.20, -0.42); tea(0, -0.33, -0.34);
    // Zoya, left: the kettle. Manpreet, right: bat, ball, cap. Jobin, left again: the umbrella
    this.kettle = put(X.kettle(), -0.10, -0.04, 0.4); add(1, this.kettle); hot.push(this.kettle); add(1, put(X.plateOf('idli'), -0.31, 0.20, 0.2), put(X.cards(), 0.02, 0.40, 0.3), put(X.plateOf('paratha'), 0.31, -0.02, 0.9)); tea(1, 0.16, -0.26); tea(1, -0.33, -0.16);
    add(2, put(X.ball(), 0.10, 0.36, 0.7), put(X.plateOf('idli'), -0.30, 0.10, 0.2), put(X.tumbler(), -0.05, 0.10), put(cap(), 0.30, 0.30, 0.7)); tea(2, 0.10, -0.16); this.bat = X.bat(); this.bat.rotation.set(-Math.PI / 2, 0, 0.22); this.bat.position.set(0.32, 0.032, -0.10); add(2, this.bat);
    add(3, put(X.umbrella(), -0.02, -0.05, 0.3), put(X.plateOf('idli'), 0.30, 0.16, 2.2), put(X.plateOf('paratha'), -0.30, -0.10, 0.4)); tea(3, -0.24, 0.30, { drink: 'coffee' }); tea(3, 0.24, -0.24); add(4, put(X.plateOf('paratha'), -0.27, 0.10, 1.2), put(X.masalaDabba(), 0.10, -0.2, 1.1), put(helmet(0x1d3a5c), 0.30, 0.22, -0.8)); tea(4, 0.02, 0.32); tea(4, -0.15, -0.25); add(5, put(X.plateOf('paratha'), 0.26, 0.2), put(X.plateOf('idli'), -0.26, -0.05, 1)); tea(5, 0.05, 0.05); tea(5, -0.12, 0.35);
    // their chairs: each stands the way its owner left it, and each carries something of its owner. None is bare
    const jacket = (c) => { const j = makeShirt(bake, small ? 1024 : 2048, { cloth: c }); j.position.set(0, 0.49, -0.325); j.rotation.set(0.05, Math.PI, 0); j.scale.set(1.0, 0.94, 1.1); j.traverse((o) => { o.layers.disable(1); o.layers.enable(2); }); return j; };
    const own = [() => drape('pink', { seed: 2, x: -0.03 }), () => bag(0x1f2d4d, 0xd9793f), () => jacket(0x2c3548), () => drape('gamcha', { seed: 5, w: 0.30, lf: 0.18, lb: 0.38, x: 0.05 }), () => drape('teal', { seed: 8, w: 0.38, lb: 0.52 }), () => bag(0x7a2438, 0x2a2a30), () => drape('wool', { seed: 4, w: 0.33, lf: 0.26, lb: 0.40 }), () => jacket(0x5a3a22), () => bag(0x2d4a3a, 0xc9a13a), () => drape('mustard', { seed: 9 })];
    this.sideChairs = []; [[1, -1, 0.10, 0.34, 0.40], [1, 1, 0.06, -0.52, 0.46], [2, -1, 0.16, -0.30, 0.34], [2, 1, 0.02, 0.42, 0.42], [3, -1, 0.10, 0.24, 0.44], [3, 1, 0.16, -0.18, 0.33], [4, -1, 0.05, -0.36, 0.36], [4, 1, 0.12, 0.30, 0.40], [5, -1, 0.0, 0.15, 0.33], [5, 1, 0.1, -0.25, 0.36]].forEach(([i, sd, z, ry, out], n) => { const c = makeChair(tex); c.position.set(sd * (0.475 + out), 0, z); c.rotation.y = (-sd * Math.PI) / 2 + ry; c.add(own[n]()); this.tables[i].add(c); this.sideChairs.push(c); }); const hm = helmet(0x9c1a1f); hm.position.set(0.02, 0.452, 0.02); hm.rotation.y = 0.5; this.sideChairs[3].add(hm);
    this.lastChair = makeChair(tex); this.lastChair.position.set(0, 0, -0.625 - 0.36); this.lastChair.add(drape('pink', { seed: 12 })); this.tables[N - 1].add(this.lastChair);
  }
  _shirt(bake, small) {
    this.shirt = makeShirt(bake, small ? 1024 : 2048); this.hang = hanger(this.M); this.shirtG = group(this.shirt, this.hang); this.scene.add(this.shirtG); this.pot = X.pateela({ r: 0.094, h: 0.090, water: true }); { const m = this.M.steel, k = (this.M.bright = mat({ map: m.map, normalMap: m.normalMap, roughnessMap: m.roughnessMap, metalnessMap: m.metalnessMap, roughness: 0.9, metalness: 1, side: THREE.DoubleSide, color: new THREE.Color(1.22, 1.36, 1.62) })); this.pot.traverse((o) => { if (o.material === m) o.material = k; }); } this.tongs = tongs(this.M); this.tongs.position.set(0.106, 0.088, 0); this.pot.add(this.tongs); this.scene.add(this.pot);
    // the line it hangs on, from the pier between the windows to the other wall: straight where it is pulled, a bend where the hanger is
    this.line = mesh(new THREE.BufferGeometry(), mat({ color: 0x3f7fae, roughness: 0.6 }), { cast: false }); this.scene.add(this.line);
    // steam: a few thin sheets that face the camera
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 1 }, col: { value: new THREE.Color(1, 0.95, 0.9) } }, vertexShader: 'attribute float ph; varying vec2 vUv; varying float vP; void main(){ vUv = uv; vP = ph; vec4 c = modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float s = length((modelMatrix * instanceMatrix * vec4(1., 0., 0., 0.)).xyz); vec3 r = normalize(cross(vec3(0., 1., 0.), cameraPosition - c.xyz)); vec3 w = c.xyz + r * position.x * s + vec3(0., 1., 0.) * position.y * s * 1.9; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }', fragmentShader: 'uniform float t, k; uniform vec3 col; varying vec2 vUv; varying float vP; float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); } void main(){ vec2 u = vUv; float y = u.y; u.x += (n(vec2(y * 2.6 - t * .5, vP * 9.)) - .5) * .55 * y; float d = abs(u.x - .5) / mix(.10, .34, y); float w = n(vec2(u.x * 6. + vP * 7., y * 3.2 - t * .9)) * n(vec2(u.x * 13., y * 7. - t * 1.5 + vP * 3.)); float a = smoothstep(1., 0., d) * smoothstep(.0, .12, y) * smoothstep(1., .35, y) * smoothstep(.06, .55, w) * k; gl_FragColor = vec4(col, a); }' });
    const pg = new THREE.PlaneGeometry(1, 1); pg.translate(0, 0.5, 0); const n = this.hot.length + 5; this.steam = new THREE.InstancedMesh(pg, m, n); pg.setAttribute('ph', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => i * 0.37)), 1)); this.steam.frustumCulled = false; this.steam.renderOrder = 5; this.scene.add(this.steam);
  }
  /** bends the clothes line over the hook of the hanger */
  rope(h) { const a = [ROOM.x1, h[1] + 0.13, h[2] + 0.85], b = [ROOM.x0, h[1] + 0.16, h[2] - 1.9]; this.line.geometry.dispose(); const g = [[a, h], [h, b]].map(([p, q]) => { const m = p.map((v, i) => (v + q[i]) / 2); m[1] -= 0.012; return tube([p, m, q], 0.0028, 24, 8); }); this.line.geometry = g[0]; this.line2 ??= (() => { const o = mesh(g[1], this.line.material, { cast: false }); this.scene.add(o); return o; })(); this.line2.geometry = g[1]; }
  _phones() {
    this.phone = makePhone(); this.phone.traverse((o) => o.layers.enable(1)); this.scene.add(this.phone); this.hers = makePhone(null); this.seat[1].add(this.hers); this.far = []; // phones that light up in the dark, and lie beside the plates in the morning
    [[0, 0.06, -0.52, 0.22, 0.04, -0.12, 0.3], [0, 0.33, -0.50, -0.36, -0.14, -0.44, -0.4], [1, -0.10, -0.30, 0.30, -0.20, 0.42, 0.3], [1, 0.36, -0.10, -0.45, 0.12, 0.12, -0.2], [2, 0.18, -0.25, -0.1, -0.12, 0.36, 0.6], [2, -0.26, -0.45, 0.4, 0.16, 0.16, -0.3], [4, -0.10, -0.35, 0.15, -0.2, 0.30, 0.15], [5, 0.24, -0.10, -0.3, 0.05, -0.3, -0.3], [0, -0.31, -0.42, 0.46, 0, 0, 0], [3, 0.22, 0.20, -0.25, 0, 0, 0], [3, -0.30, -0.20, 0.30, 0, 0, 0], [1, 0.25, 0.44, -0.34, 0, 0, 0]].forEach(([i, x, z, ry, ax, az, ar]) => { const p = makePhone(); this.seat[i].add(p); p.userData.night = [x, z, ry]; p.userData.day = [ax, az, ar]; const pool = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float k; varying vec2 vUv; void main(){ float d = length(vUv * vec2(1.15, 1.)); gl_FragColor = vec4(vec3(.17, .125, .20) * k * pow(max(0., 1. - d), 2.2), 1.); }' })); pool.rotation.x = -Math.PI / 2; pool.position.set(x + Math.sin(ry) * 0.17, 0.0012, z + 0.17); this.seat[i].add(pool); p.userData.pool = pool; const prop = mesh(at(rbox(0.055, 0.075, 0.040, 0.006), 0, 0.0375, 0), this.M.black, { table: true }); prop.position.set(x - Math.sin(ry) * 0.050, 0, z - 0.050); prop.rotation.y = ry; this.seat[i].add(prop); p.userData.prop = prop; p.userData.nightOnly = ar === 0; this.far.push(p); });
  }
  /** everything the lamp and phone light do not reach directly is lit by the room itself: we photograph it from its middle */
  async photographRoom(setup, rest) { const c = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cam = new THREE.CubeCamera(0.05, 40, c); cam.position.copy(shared.uEnvPos.value); const pm = (this.pm ??= new THREE.PMREMGenerator(this.r)); setup(); this.scene.environment = this.dim ??= this.pm.fromScene(new THREE.Scene()).texture; let t = null; for (let i = 0; i < 2; i++) { this.r.shadowMap.needsUpdate = true; this.scene.updateMatrixWorld(true); cam.update(this.r, this.scene); await rest(); t = pm.fromCubemap(c.texture).texture; this.scene.environment = t; await rest(); } c.dispose(); return t; }
  setSlip(a, b) { const c = this.slipTex.userData.canvas; const key = `${a.toFixed(2)}${b.toFixed(2)}`; if (key === this._slip) return; this._slip = key; drawSlip(c.getContext('2d'), c.width, c.height, [a, b]); this.slipTex.needsUpdate = true; }
  touch() { this.contact.lay.value = this.shirt.userData.u.uLay.value; this.contact.update(this.scene); }
}
export { TOP, HALF, PH, ironAt, WIN, ROOM, HOOKY };
