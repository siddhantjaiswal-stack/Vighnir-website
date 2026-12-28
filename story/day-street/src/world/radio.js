// Nana’s radio: Bakelite, brass, a paper dial behind glass. In the morning its works lie beside it; at night it is whole.
import * as THREE from 'three';
import { Batch, box, rbox, cyl, sph, lathe, tube, plane, slab, roundRect, rng, soft, turned, pebble } from '../geo.js';
import { make, glassMaterial } from '../materials.js';
import { canvasTexture } from '../textures.js';

export const CITIES = [['Delhi', 0.13], ['Kabul', 0.38], ['Colombo', 0.62], ['Nagpur', 0.86]];
function dialPaper() {
  return canvasTexture(1360, 400, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#d9c08a'); bg.addColorStop(0.5, '#e6d3a4'); bg.addColorStop(1, '#cfb079'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(110,70,20,${0.02 + ((i * 37) % 10) * 0.004})`; const r = 6 + ((i * 53) % 46); g.beginPath(); g.ellipse((i * 211) % w, (i * 97) % h, r, r * 0.7, i, 0, 7); g.fill(); }
    g.strokeStyle = '#4a2c14'; g.fillStyle = '#3c2210'; g.lineWidth = 3; const L = 60, W = w - 120;
    for (const y of [120, 226, 322]) { g.beginPath(); g.moveTo(L, y); g.lineTo(L + W, y); g.stroke(); }
    for (let i = 0; i <= 60; i++) { const x = L + (W * i) / 60, big = i % 5 === 0; g.lineWidth = big ? 3.4 : 1.8; g.beginPath(); g.moveTo(x, 120); g.lineTo(x, 120 - (big ? 24 : 12)); g.moveTo(x, 322); g.lineTo(x, 322 + (big ? 24 : 12)); g.stroke(); }
    g.textAlign = 'center'; g.font = '600 34px Fraunces'; [55, 60, 70, 80, 100, 120, 160].forEach((n, i) => g.fillText(String(n), L + W * (0.03 + i * 0.155), 78)); [31, 25, 19, 16, 13].forEach((n, i) => g.fillText(String(n), L + W * (0.08 + i * 0.21), 388));
    g.font = '600 66px Fraunces'; g.fillStyle = '#5d1a10'; for (const [n, x] of CITIES) g.fillText(n, L + W * x, 196);
    g.font = '500 30px Fraunces'; g.fillStyle = '#3c2210'; g.fillText('SW', L + 24, 286); g.fillText('MW', L + W - 26, 286); for (let i = 0; i < 24; i++) { g.fillRect(L + 80 + i * 47, 262 + (i % 3) * 8, 2, 30 - (i % 3) * 8); }
  });
}
export function buildRadio(M) {
  const root = new THREE.Group(), b = new Batch('radio'); const W = 0.302, Hh = 0.188, D = 0.132;
  const y0 = 0.008 + Hh / 2; b.add(M.bakelite, pebble(W, Hh, D - 0.006, 0.036, 0.0075, { n: 26, m: 9, cap: [0, 1] }), { p: [0, y0, -0.003] });
  // the face: a rim, a grille with three bars, the window of the dial
  const spk = roundRect(0.254, 0.078, 0.014, 14).map(([x, y]) => [x, y + 0.04]), win = roundRect(0.176, 0.05, 0.005, 8).map(([x, y]) => [x, y - 0.046]);
  b.add(M.bakelite, soft(slab(roundRect(W - 0.013, Hh - 0.013, 0.0296, 26), 0.007, 0.0022, [spk, win]), 50), { p: [0, y0, D / 2 - 0.0135] }).add(M.black, pebble(W - 0.0105, Hh - 0.0105, 0.004, 0.0308, 0.0004, { n: 26, m: 2 }), { p: [0, y0, D / 2 - 0.0165] });
  b.add(M.speaker, plane(0.262, 0.086), { p: [0, y0 + 0.04, D / 2 - 0.0125] }); for (const dy of [-0.02, 0, 0.02]) b.add(M.bakelite, rbox(0.258, 0.0065, 0.008, 0.0031, 5), { p: [0, y0 + 0.04 + dy, D / 2 - 0.004] });
  const brass = soft(slab(roundRect(0.184, 0.058, 0.008, 14).map(([x, y]) => [x, y - 0.046]), 0.0016, 0.0009, [roundRect(0.173, 0.047, 0.004, 10).map(([x, y]) => [x, y - 0.046])]), 60); b.add(M.brass, brass, { p: [0, y0, D / 2 - 0.0035] });
  for (const x of [-0.11, 0.11]) for (const z of [-0.04, 0.04]) b.add(M.rubber, cyl(0.009, 0.009, 14), { p: [x, 0.0045, z] });
  root.add(b.build());
  // dial paper, needle, glass
  const map = dialPaper(); const paper = make({ map, roughness: 0.9, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 }, { macro: 0.1 }); const dial = new THREE.Mesh(plane(0.176, 0.05), paper); dial.position.set(0, y0 - 0.046, D / 2 - 0.0125); dial.receiveShadow = true; root.add(dial);
  const needle = new THREE.Mesh(box(0.0011, 0.044, 0.0008), make({ color: 0x9c130a, roughness: 0.4, emissive: 0x7a0c04, emissiveIntensity: 0 })); needle.position.set(0, y0 - 0.046, D / 2 - 0.0098); needle.castShadow = true; root.add(needle);
  const glass = new THREE.Mesh(plane(0.174, 0.048), glassMaterial({ body: 0.02, edge: 0.3, shine: 0.8, depthWrite: false })); glass.renderOrder = 3; glass.position.set(0, y0 - 0.046, D / 2 - 0.0052); root.add(glass);
  // knobs, turned and fluted: one closed body
  const knob = () => { const k = new Batch('knob'); const g = turned([[0.0158, 0.0004], [0.015, 0.004], [0.0146, 0.012], [0.0142, 0.0178], [0.0134, 0.0196], [0.0118, 0.0202], [0.0094, 0.0196], [0.0052, 0.0193], [0.0004, 0.0192]], 168, 34); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), f = Math.min(1, Math.max(0, (r - 0.0128) / 0.001)) * Math.min(1, Math.max(0, (y - 0.0016) / 0.002)), q = 1 - 0.05 * f * Math.pow(Math.abs(Math.sin(a * 14)), 3); p.setXYZ(i, x * q, y, z * q); } g.computeVertexNormals();
    k.add(M.knob, g, { r: [Math.PI / 2, 0, 0] }).add(M.brass, turned([[0.0058, 0], [0.0052, 0.0006], [0.003, 0.001], [0.0002, 0.0011]], 40, 12), { p: [0, 0, 0.0191], r: [Math.PI / 2, 0, 0] }).add(M.black, rbox(0.0011, 0.0046, 0.0008, 0.0003, 2), { p: [0, 0.0094, 0.0199] }); return k.build(); };
  const left = knob(), right = knob(); left.position.set(-0.1155, y0 - 0.046, D / 2 - 0.004); right.position.set(0.1155, y0 - 0.046, D / 2 - 0.004); root.add(left, right);
  const light = new THREE.PointLight(0xff9a3a, 0, 1.6, 2); light.position.set(0, y0 - 0.046, D / 2 + 0.03); 
  return { root, needle, left, right, paper, light, y0, face: D / 2, setNeedle(k) { needle.position.x = -0.0805 + 0.161 * k; right.rotation.z = -k * 7; }, setDial(k) { paper.emissive.setRGB(1.0 * k, 0.46 * k, 0.13 * k); paper.emissiveIntensity = 2.3; needle.material.emissiveIntensity = k; light.intensity = k * 0.055; } };
}
/** The works: valves, coil, tuning blades, a transformer, on a steel tray. */
export function buildWorks(M) {
  const b = new Batch('works'); const R = rng(9); b.add(M.tray, rbox(0.21, 0.042, 0.095, 0.003, 2), { p: [0, 0.021, 0] }); for (let i = 0; i < 7; i++) b.add(M.black, cyl(0.0032, 0.0008, 14), { p: [-0.088 + i * 0.029, 0.021, 0.0478], r: [Math.PI / 2, 0, 0] }); for (const x of [-0.099, 0.099]) for (const z of [-0.042, 0.042]) b.add(M.brass, cyl(0.0022, 0.0012, 10), { p: [x, 0.0425, z] });
  const valve = (x, z, h, r) => { b.add(M.bakeliteKnob, turned([[r * 0.99, 0], [r * 0.95, 0.003], [r * 0.95, 0.015], [r * 0.9, 0.0166], [r * 0.7, 0.017], [0.0002, 0.017]], 48, 20), { p: [x, 0.042, z] }).add(M.bulb, turned([[r * 0.78, 0], [r * 0.97, 0.005], [r, 0.012], [r, h * 0.5], [r * 0.97, h * 0.66], [r * 0.78, h * 0.82], [r * 0.46, h * 0.93], [r * 0.16, h * 0.985], [0.0002, h * 1.0]], 56, 40), { p: [x, 0.058, z] });
    b.add(M.steelOld, turned([[r * 0.42, 0], [r * 0.44, 0.001], [r * 0.44, h * 0.46], [r * 0.4, h * 0.47], [0, h * 0.47]], 40, 24), { p: [x, 0.062, z] }).add(M.getter, new THREE.SphereGeometry(r * 0.9, 36, 10, 0, Math.PI * 2, 0, 0.75), { p: [x, 0.058 + h * 0.62, z], s: [0.92, 1.18, 0.92] }); for (const y of [0.0605, 0.062 + h * 0.5]) b.add(M.ivory, cyl(r * 0.66, 0.0006, 28), { p: [x, y, z] }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; b.add(M.steel, cyl(0.00045, h * 0.5, 6), { p: [x + Math.cos(a) * r * 0.58, 0.0605 + h * 0.25, z + Math.sin(a) * r * 0.58] }); } };
  valve(-0.082, 0.02, 0.062, 0.0145); valve(-0.046, -0.022, 0.07, 0.0155); valve(0.0, 0.024, 0.058, 0.0135);
  for (const [x, z] of [[-0.012, -0.026], [0.024, -0.026]]) b.add(M.alu, rbox(0.024, 0.056, 0.024, 0.003, 2), { p: [x, 0.07, z] }).add(M.brass, cyl(0.003, 0.002, 10), { p: [x, 0.099, z] });
  // tuning blades
  const blade = new THREE.CylinderGeometry(0.021, 0.021, 0.0007, 48, 1, false, 0, Math.PI); for (let i = 0; i < 9; i++) { b.add(M.alu, blade, { p: [0.034 + i * 0.0032, 0.066, 0.018], r: [0, 0, Math.PI / 2] }); b.add(M.alu, blade, { p: [0.0356 + i * 0.0032, 0.066, 0.018], r: [0.9, 0, Math.PI / 2] }); } b.add(M.brass, cyl(0.003, 0.052, 12), { p: [0.05, 0.066, 0.018], r: [0, 0, Math.PI / 2] });
  // transformer and its coil
  for (let i = 0; i < 10; i++) b.add(i % 2 ? M.steelOld : M.ironBlack, rbox(0.046, 0.05, 0.0028, 0.0005, 1), { p: [0.078, 0.067, -0.03 + i * 0.0029] }); b.add(M.copper, rbox(0.03, 0.034, 0.046, 0.006, 3), { p: [0.078, 0.067, -0.017] }); for (let i = 0; i < 9; i++) b.add(M.copper, new THREE.TorusGeometry(0.0205, 0.0012, 8, 40), { p: [0.078, 0.052 + i * 0.0036, -0.017], r: [Math.PI / 2, 0, 0] });
  // the long coil
  b.add(M.woodDark, cyl(0.0085, 0.062, 32), { p: [-0.02, 0.052, 0.049], r: [0, 0, Math.PI / 2] }); for (let i = 0; i < 26; i++) b.add(M.copper, new THREE.TorusGeometry(0.0091, 0.0008, 8, 32), { p: [-0.044 + i * 0.0019, 0.052, 0.049], r: [0, Math.PI / 2, 0] });
  const wires = [[M.redPlastic, [[0.06, 0.05, 0.04], [0.05, 0.075, 0.06], [0.0, 0.07, 0.058], [-0.05, 0.05, 0.05]]], [M.greenPlastic, [[-0.09, 0.05, -0.01], [-0.1, 0.09, -0.03], [-0.06, 0.1, -0.05], [-0.02, 0.06, -0.046]]], [M.ivory, [[0.1, 0.045, 0.02], [0.13, 0.06, 0.04], [0.14, 0.01, 0.06], [0.12, 0.004, 0.09]]], [M.bluePlastic, [[0.09, 0.05, 0.0], [0.05, 0.11, -0.02], [0.01, 0.1, 0.0], [0.0, 0.075, 0.01]]]]; for (const [m, p] of wires) b.add(m, tube(p, 0.0013, 7, 30)).add(M.copper, cyl(0.0006, 0.007, 5), { p: p[p.length - 1], r: [1.2, 0, 0.6] });
  return b.build();
}
/** Eight screws in a steel bottle cap. */
export function buildScrews(M) {
  const b = new Batch('screws'), R = rng(4); const cap = []; b.add(M.steel, lathe([[0, 0.0008], [0.0128, 0.0008], [0.0145, 0.0022], [0.0158, 0.0062], [0.0165, 0.0066], [0.0166, 0.0061], [0.0149, 0.0015], [0.0128, 0], [0, 0]], 42)); for (let i = 0; i < 21; i++) { const a = (i / 21) * 6.283; b.add(M.steel, sph(0.0013, 6, 5), { p: [Math.cos(a) * 0.0163, 0.0046, Math.sin(a) * 0.0163], s: [1, 2, 1] }); }
  const screw = (x, y, z, r) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1)); const old = b.base; b.base = m; b.add(M.brass, lathe([[0, 0.0022], [0.0018, 0.002], [0.0031, 0.0011], [0.0032, 0], [0.0013, -0.0002], [0.0013, -0.009], [0, -0.0105]], 18)).add(M.black, box(0.0052, 0.0006, 0.0007), { p: [0, 0.0021, 0] }); for (let i = 0; i < 7; i++) b.add(M.brass, new THREE.TorusGeometry(0.0013, 0.0003, 4, 10), { p: [0, -0.002 - i * 0.0011, 0], r: [Math.PI / 2, 0, 0] }); b.base = old; };
  for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.0028 + (i % 4) * 0.0022; screw(Math.cos(a) * r, 0.0042 + Math.floor(i / 3) * 0.0022, Math.sin(a) * r, [1.35 + R() * 0.4, R() * 6, R() * 0.6]); }
  const inCap = b.build(); const cap2 = new Batch('cap'); return inCap;
}
export function buildDriver(M) {
  const b = new Batch('driver'); const h = []; for (let i = 0; i <= 14; i++) { const t = i / 14; h.push([0.0088 * (0.72 + 0.34 * Math.sin(0.5 + t * 2.4)) * (t > 0.96 ? 0.8 : 1), t * 0.082]); } b.add(M.redPlastic, lathe([[0, 0], [0.0058, 0], ...h, [0, 0.083]], 26)); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; b.add(M.redPlastic, cyl(0.0021, 0.05, 8), { p: [Math.cos(a) * 0.0082, 0.04, Math.sin(a) * 0.0082] }); }
  b.add(M.steel, cyl(0.0042, 0.012, 16, 0.0036), { p: [0, -0.006, 0] }).add(M.chrome, cyl(0.0024, 0.098, 14), { p: [0, -0.06, 0] }).add(M.steel, box(0.0056, 0.012, 0.0011), { p: [0, -0.114, 0] }); return b.build();
}
