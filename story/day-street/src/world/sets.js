// What stands where, stop by stop: the desk in 214, the corridor with the dead things, the two glasses on the stairs.
import * as THREE from 'three';
import { Batch, box, rbox, cyl, sph, lathe, tube, plane, slab, rng, V } from '../geo.js';
import { make } from '../materials.js';
import { canvasTexture } from '../textures.js';
import { FL, STEP } from './hostel.js';
import { buildRadio, buildWorks, buildScrews, buildDriver } from './radio.js';
import * as T from './things.js';

export const DESK = { y: FL[2] + 0.76, x: 1.95, z: -3.68 }; export const RADIO = { x: 2.215, z: -3.77, yaw: -0.08, s: 0.84 };
const put = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
/** A pinned or taped paper with something on it. */
const note = (w, h, draw) => canvasTexture(Math.round(w * 2600), Math.round(h * 2600), draw);

export function buildDesk(M, rooms) {
  const g = new THREE.Group(), Y = DESK.y, b = new Batch('desk'); b.room = rooms.A2;
  // the desk: one good old top on four turned legs, a drawer
  b.add(M.wood, rbox(1.52, 0.034, 0.62, 0.005, 3), { p: [DESK.x, Y - 0.017, DESK.z], rays: 48 }).add(M.wood, rbox(1.42, 0.11, 0.02, 0.003, 1), { p: [DESK.x, Y - 0.09, DESK.z + 0.27] }).add(M.brass, sph(0.013, 14, 10), { p: [DESK.x - 0.3, Y - 0.09, DESK.z + 0.29] }).add(M.brass, sph(0.013, 14, 10), { p: [DESK.x + 0.3, Y - 0.09, DESK.z + 0.29] }); for (const x of [-0.7, 0.7]) for (const z of [-0.26, 0.26]) b.add(M.woodDark, box(0.05, 0.72, 0.05), { p: [DESK.x + x, Y - 0.39, DESK.z + z] });
  // chair with a dupatta over it, bed, steel cupboard, trunk
  const cx = 1.35, cz = -2.7; for (const [x, z, h] of [[-0.2, -0.2, 0.45], [0.2, -0.2, 0.45], [-0.2, 0.2, 0.92], [0.2, 0.2, 0.92]]) b.add(M.woodDark, box(0.035, h, 0.035), { p: [cx + x, FL[2] + h / 2, cz + z] }); b.add(M.woodPale, rbox(0.44, 0.025, 0.44, 0.006, 2), { p: [cx, FL[2] + 0.46, cz] }); for (const y of [0.62, 0.74, 0.86]) b.add(M.woodDark, rbox(0.4, 0.05, 0.018, 0.004, 1), { p: [cx, FL[2] + y, cz + 0.2] });
  b.add(M.ironGrey, rbox(0.72, 1.85, 0.5, 0.01, 1), { p: [3.4, FL[2] + 0.93, -2.6], r: [0, -Math.PI / 2, 0] }).add(M.ironBlue, rbox(0.75, 0.34, 0.42, 0.012, 2), { p: [3.35, FL[2] + 0.18, -1.7], r: [0, -1.5, 0] });
  // round-pin socket and piano switches beside the window, wire up the wall
  b.add(M.whitePlastic, rbox(0.17, 0.11, 0.014, 0.004, 2), { p: [2.62, Y + 0.42, -3.992] }); for (let i = 0; i < 3; i++) b.add(M.ivory, rbox(0.018, 0.034, 0.012, 0.003, 2), { p: [2.57 + i * 0.026, Y + 0.43, -3.983], r: [0.2, 0, 0] }); for (const [x, y] of [[0, 0.011], [-0.012, -0.009], [0.012, -0.009]]) b.add(M.black, cyl(0.0035, 0.004, 10), { p: [2.667 + x, Y + 0.42 + y, -3.984], r: [Math.PI / 2, 0, 0] }); b.add(M.whitePlastic, box(0.022, 1.6, 0.012), { p: [2.62, Y + 1.28, -3.992] });
  // a shelf with books, a clock is not needed: the light tells the hour
  b.add(M.woodDark, rbox(0.86, 0.025, 0.2, 0.003, 1), { p: [3.02, Y + 0.78, -3.89] }); const R = rng(12); let bx = 2.64; const spines = [M.ironRed, M.ironBlue, M.ironGreen, M.ochre, M.paper, M.dupatta, M.woodDark, M.sheetB]; while (bx < 3.2) { const w = 0.018 + R() * 0.03, h = 0.17 + R() * 0.08; b.add(spines[(R() * spines.length) | 0], rbox(w, h, 0.14 + R() * 0.03, 0.002, 1), { p: [bx + w / 2, Y + 0.793 + h / 2, -3.9] }); bx += w + 0.0015; }
  g.add(b.build({ far: true }));
  const bed = new Batch('bed'); bed.room = rooms.A2; const bz = -1.35; for (const [x, z, h] of [[0.27, -0.95, 0.95], [1.12, -0.95, 0.95], [0.27, 0.95, 0.7], [1.12, 0.95, 0.7]]) bed.add(M.ironBlue, box(0.035, h, 0.035), { p: [x, FL[2] + h / 2, bz + z] }); bed.add(M.ironBlue, box(0.88, 0.05, 1.9), { p: [0.7, FL[2] + 0.42, bz] }).add(M.mattress, rbox(0.86, 0.1, 1.86, 0.03, 2), { p: [0.7, FL[2] + 0.5, bz] }).add(M.mattress, rbox(0.6, 0.12, 0.34, 0.05, 3), { p: [0.7, FL[2] + 0.61, bz - 0.7] }); const bl = plane(0.92, 1.3, 30, 40), bp = bl.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i); const k = Math.exp(-((x * x) / 0.09 + ((y + 0.1) * (y + 0.1)) / 0.3)); bp.setZ(i, 0.02 + 0.13 * k + 0.02 * Math.sin(x * 19 + y * 6) + 0.014 * Math.sin(y * 23 - x * 9) - Math.max(0, Math.abs(x) - 0.41) * 2.2); } bl.computeVertexNormals(); bed.add(M.sheet, bl, { p: [0.7, FL[2] + 0.56, bz + 0.25], r: [-Math.PI / 2, 0, 0], shift: 0.2 }); g.add(bed.build({ far: true }));
  const du = new Batch('dupatta'); du.room = rooms.A2; const dg = plane(0.34, 1.05, 26, 60), dp = dg.attributes.position; for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), t = dp.getY(i) + 0.1; const fold = Math.sin(x * 62) * 0.012 + Math.sin(x * 27 + t * 4) * 0.012; const over = Math.abs(t) < 0.03 ? t / 0.03 : Math.sign(t); dp.setXYZ(i, x * (0.9 + 0.12 * Math.sin(t * 6)), -Math.max(0, Math.abs(t) - 0.02) + 0.004, over * 0.024 + fold * (0.4 + Math.min(1, Math.abs(t) * 3)) * Math.sign(over || 1)); } dg.computeVertexNormals(); du.add(M.dupatta, dg, { p: [cx + 0.02, FL[2] + 0.905, cz + 0.2] }); g.add(du.build({ far: true }));
  // timetable and a passport-size of nothing: papers on the wall
  const table = note(0.21, 0.29, (c, w, h) => { c.fillStyle = '#e9e2d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a33'; c.font = '700 40px Inter Variable'; c.fillText('Sem 7', 34, 66); c.strokeStyle = 'rgba(40,40,60,.55)'; c.lineWidth = 2; for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(30, 100 + i * 96); c.lineTo(w - 30, 100 + i * 96); c.stroke(); } for (let i = 0; i <= 5; i++) { c.beginPath(); c.moveTo(30 + i * ((w - 60) / 5), 100); c.lineTo(30 + i * ((w - 60) / 5), 676); c.stroke(); } const SUB = ['DSP', 'VLSI', 'Lab 2', '', 'Radar', 'Antenna', 'DSP', '', 'VLSI', 'Library', 'Radar', 'Project', 'Project', 'DSP', '', 'VLSI', 'Antenna', 'Lab 2', 'Lab 2', 'Radar', '', 'Project', 'Antenna', 'DSP', 'Library', 'Bus 4:10', '', '', '', 'Bus 4:10']; c.textAlign = 'center'; SUB.forEach((t, i) => { const x = 30 + ((i % 5) + 0.5) * ((w - 60) / 5), y = 156 + Math.floor(i / 5) * 96; c.fillStyle = i % 7 === 3 || t.startsWith('Lab') ? '#8e2c36' : '#2c3350'; c.font = '600 23px Inter Variable'; c.fillText(t, x, y); }); c.textAlign = 'left'; });
  const p1 = T.sheetOfPaper(table, 0.21, 0.29, [2.38, Y + 0.55, -3.992], M); g.add(p1);
  // ── on the desk ──
  const top = new THREE.Group(); g.add(top); const day = new THREE.Group(), night = new THREE.Group(), gone = new THREE.Group(); top.add(day, night, gone);
  const radio = buildRadio(M); put(radio.root, RADIO.x, Y, RADIO.z, RADIO.yaw); radio.root.scale.setScalar(RADIO.s); top.add(radio.root); radio.root.add(radio.light);
  const paper = M.news; const np = T.newspaper(M, 0.42, 0.3, paper); np.position.set(2.42, Y + 0.0006, -3.6); np.rotation.z = -0.16; day.add(np);
  const works = buildWorks(M); put(works, 2.348, Y + 0.003, -3.648, -0.2); day.add(works);
  const cap = buildScrews(M); put(cap, 2.2, Y + 0.0012, -3.588); day.add(cap); const empty = (() => { const b2 = new Batch('emptycap'); b2.add(M.steel, lathe([[0, 0.0008], [0.0128, 0.0008], [0.0145, 0.0022], [0.0158, 0.0062], [0.0165, 0.0066], [0.0166, 0.0061], [0.0149, 0.0015], [0.0128, 0], [0, 0]], 42)); return b2.build(); })(); put(empty, 2.2, Y, -3.588); night.add(empty);
  const driver = buildDriver(M); driver.rotation.set(Math.PI / 2 - 0.02, 0, 0.0); const dr = new THREE.Group(); dr.add(driver); put(dr, 2.3, Y + 0.0092, -3.49, 1.5); top.add(dr);
  const knob = radio.right; radio.loose = knob;
  const stain = T.ringStain(); const ring = T.decal(stain, 0.062, 0.062, 0.8); ring.position.set(1.93, Y + 0.0004, -3.6); top.add(ring); const ring2 = T.decal(stain, 0.058, 0.058, 0.45); ring2.position.set(1.8, Y + 0.0004, -3.53); ring2.rotation.z = 2; top.add(ring2);
  const glass = T.chaiGlass(M, 0.62); put(glass, 2.05, Y, -3.8); top.add(glass);
  const pb = T.pencilBox(M); put(pb, 1.62, Y, -3.74, 0.2); top.add(pb); const pe = T.pen(M, 0x1d3f9a); put(pe, 1.66, Y + 0.0045, -3.62, 0.5); top.add(pe);
  // the interview file: it lies there all day and is gone in the morning
  const file = new Batch('file'); file.room = rooms.A2; file.add(M.greenPlastic, rbox(0.25, 0.007, 0.33, 0.002, 1), { p: [0, 0.0035, 0] }).add(M.paper, rbox(0.21, 0.006, 0.297, 0.001, 1), { p: [0.006, 0.009, 0.004], r: [0, 0.03, 0] }).add(M.greenPlastic, rbox(0.25, 0.0016, 0.33, 0.0007, 1), { p: [0, 0.0132, 0], r: [0, 0, 0.012] }); const fileM = file.build(); put(fileM, 1.4, Y, -3.66, 0.16); gone.add(fileM);
  const nb = T.notebook(M); put(nb, 1.72, Y, -3.55, 0.22); nb.visible = false; top.add(nb);
  const lamp = T.deskLamp(M); put(lamp, 2.63, Y, -3.72, Math.PI + 0.785); top.add(lamp);
  // what the day has brought: it only shows when the lamp opens at nine
  const kettle = T.kettle(M); const shelf = new Batch('shelf'); shelf.room = rooms.A2; shelf.add(M.woodDark, rbox(0.5, 0.022, 0.24, 0.003, 1), { p: [0.98, Y - 0.011, -3.86] }); night.add(shelf.build());
  const fan = T.tableFan(M); const lap = T.laptop(M); fan.scale.setScalar(0.72); put(fan, 1.36, Y, -3.8, 0.34); put(lap, 1.63, Y, -3.79, 0.14); night.add(fan, lap); const k2 = new THREE.Group(); night.add(k2); put(k2, 1.93, Y, -3.86, 0.9);
  const mark = T.marker(); const coolerNote = T.sheetOfPaper(mark, 0.24, 0.165, [2.215, Y + 0.33, -3.988], M); coolerNote.visible = false; night.add(coolerNote);
  // the morning after: the cooler’s paper leans on the radio, for Shirin
  const card = T.sheetOfPaper(mark, 0.104, 0.0715, [0, 0, 0], M, false); const cardG = new THREE.Group(); cardG.add(card); card.position.y = 0.0357; card.rotation.z = 0; put(cardG, 2.105, Y + 0.0006, -3.676, -0.05, -0.36); cardG.visible = false; top.add(cardG);
  return { group: g, card: cardG, pencils: pb, radio, day, night, gone, file: fileM, glass, driver: dr, works, cap, lamp, nightKettle: k2, fan, lap, notebook: nb, coolerNote, mark, newsprint: paper };
}

export const KETTLE = { x: 9.5, y: FL[1], z: -0.95 };
export function buildCorridor(M, rooms, newsprint) {
  const g = new THREE.Group(), y = FL[1]; const np = T.newspaper(M, 0.62, 0.44, newsprint); np.position.set(KETTLE.x + 0.03, y + 0.004, KETTLE.z + 0.01); np.rotation.z = 0.18; g.add(np); const np2 = T.newspaper(M, 0.5, 0.36, newsprint); np2.position.set(KETTLE.x + 0.27, y + 0.003, KETTLE.z - 0.16); np2.rotation.z = -0.5; g.add(np2);
  const kettle = T.kettle(M); kettle.position.set(KETTLE.x + 0.012, y + 0.005, KETTLE.z); kettle.rotation.y = -0.5; g.add(kettle);
  const wallZ = -2.12; const mix = T.mixer(M); put(mix, KETTLE.x - 0.225, y, KETTLE.z + 0.113, 0.1); const mix3 = T.mixer(M); put(mix3, 8.8, y, wallZ, 0.5); g.add(mix3); const to = T.torch(M); put(to, 9.2, y, wallZ + 0.12, 0.5); const ir = T.iron(M); put(ir, 9.45, y, wallZ + 0.05, -0.6); const fan = T.tableFan(M); put(fan, 9.9, y, wallZ + 0.02, -0.18); const mix2 = T.kettle(M); put(mix2, 10.32, y, wallZ + 0.03, 1.2); g.add(mix, to, ir, fan, mix2); mix2.userData.state(1);
  const driver = buildDriver(M); const dr = new THREE.Group(); dr.add(driver); g.add(dr); const rest = { p: V(KETTLE.x + 0.16, y + 0.0155, KETTLE.z + 0.2) };
  kettle.userData.driver = { userData: { pose(busy, at, turn) { const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, -2.0)), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.06, turn, 0.05)); dr.quaternion.slerpQuaternions(q0, q1, busy); const to2 = V(at[0], at[1], at[2]).applyAxisAngle(V(0, 1, 0), -0.5).add(V(KETTLE.x + 0.012, y + 0.127, KETTLE.z)); dr.position.lerpVectors(rest.p, to2, busy).y += Math.sin(busy * Math.PI) * 0.05; } } };
  // notice board, slippers, a bucket, wet clothes over the rail
  const b = new Batch('corr'); b.room = rooms.C1; b.add(M.woodDark, box(0.9, 0.6, 0.03), { p: [10.05, y + 1.62, -2.28] }).add(M.ironGreen, box(0.84, 0.54, 0.01), { p: [10.05, y + 1.62, -2.262] }); const pp = [M.paper, M.white, M.ochre]; const R = rng(77); for (let i = 0; i < 9; i++) b.add(pp[i % 3], box(0.1 + R() * 0.06, 0.13 + R() * 0.07, 0.001), { p: [9.72 + (i % 5) * 0.165, y + 1.49 + Math.floor(i / 5) * 0.24, -2.255 + i * 0.0005], r: [0, 0, (R() - 0.5) * 0.2] });
  b.add(M.redPlastic, lathe([[0.1, 0], [0.11, 0.01], [0.145, 0.26], [0.155, 0.265], [0.145, 0.255], [0.108, 0.014], [0, 0.012]], 32), { p: [12.6, y, -2.0] }); for (const [x, z, a, m] of [[8.18, -2.05, 0.2, M.bluePlastic], [8.3, -2.07, -0.1, M.bluePlastic], [12.0, -2.02, 0.4, M.redPlastic], [12.13, -2.0, 0.1, M.redPlastic]]) b.add(m, slab([[-0.04, -0.12], [0.035, -0.12], [0.045, 0.02], [0.04, 0.11], [0, 0.135], [-0.042, 0.1], [-0.046, 0]], 0.014, 0.004), { p: [x, y + 0.006, z], r: [-Math.PI / 2, 0, a] }).add(M.ironBlack, tube([[x - 0.036, y + 0.018, z + 0.0], [x - 0.01, y + 0.045, z - 0.04], [x + 0.03, y + 0.018, z + 0.0]], 0.006, 6, 14)); g.add(b.build({ far: true }));
  return { group: g, kettle, fan, mixer: mix, driver: dr };
}

export const STAIR = { x: 4.72, y: FL[1] + STEP.n * STEP.rise, z: -3.3 };
export function buildStairs(M) { const g = new THREE.Group(); const a = T.tumbler(M, false), c = T.tumbler(M, true); put(a, STAIR.x + 0.122, STAIR.y, STAIR.z - 0.012); put(c, STAIR.x + 0.062, STAIR.y, STAIR.z - 0.108); /* the phone leans on the rim of the saucer */ g.add(a, c); return { group: g, mine: a, hers: c }; }

export const COOLER = { x: 8.95, y: FL[0], z: -2.0 };
export function buildCooler(M, mark) { const c = T.cooler(M, mark); c.position.set(COOLER.x, COOLER.y, COOLER.z); return c; }
/** The back bench: notebook, pencil box, steel bottle, pen. */
export function buildBench(M, at) { const g = new THREE.Group(); const nb = T.notebook(M); put(nb, at.x + 0.0, at.top, at.z + 0.158, Math.PI / 2 + 0.05); const bo = T.bottle(M); put(bo, at.x - 0.13, at.top, at.z - 0.13); const pb = T.pencilBox(M); put(pb, at.x - 0.05, at.top, at.z - 0.29, 0.25); const pe = T.pen(M, 0x1d3f9a); put(pe, at.x + 0.125, at.top + 0.0105, at.z + 0.03, 0.9); g.add(nb, bo, pb, pe); return { group: g, notebook: nb, pen: pe, bottle: bo }; }
