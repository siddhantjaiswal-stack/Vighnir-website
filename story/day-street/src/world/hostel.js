// The hostel, cut open from the cellar to the water tanks. Left the rooms, in the middle the stairs, right the corridor.
import * as THREE from 'three';
import { Batch, Room, box, rbox, cyl, sph, lathe, tube, plane, slab, sheetGeo, roundRect, V, rng } from '../geo.js';

export const FL = [0.45, 3.65, 6.85, 10.05], TOP = 13.25, H = 3.2, SLAB = 0.18, DEEP = 4.0;
const XA = [0.2, 3.8], XS = [4.0, 7.0], XC = [7.2, 13.0], CORR = 2.3;

/** A wall with holes, cut into fields so that light can fall off over it. face: 'z' looks to +z, 'x' to +x, '-x' to -x. */
export function wall(b, mat, face, u0, u1, y0, y1, at, holes = [], o = {}) {
  const us = [u0, u1], ys = [y0, y1]; for (const h of holes) { us.push(h[0], h[1]); ys.push(h[2], h[3]); }
  const U = [...new Set(us)].filter((x) => x >= u0 && x <= u1).sort((a, c) => a - c), Y = [...new Set(ys)].filter((x) => x >= y0 && x <= y1).sort((a, c) => a - c);
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) { const cu = (U[i] + U[i + 1]) / 2, cy = (Y[j] + Y[j + 1]) / 2; if (holes.some((h) => cu > h[0] && cu < h[1] && cy > h[2] && cy < h[3])) continue;
    const w = U[i + 1] - U[i], h = Y[j + 1] - Y[j]; if (w < 1e-4 || h < 1e-4) continue; const e = o.off ?? 0.005, p = face === 'z' ? [cu, cy, at + e] : face === '-z' ? [cu, cy, at - e] : face === 'x' ? [at + e, cy, cu] : [at - e, cy, cu]; const r = face === 'z' ? [0, 0, 0] : face === '-z' ? [0, Math.PI, 0] : face === 'x' ? [0, Math.PI / 2, 0] : [0, -Math.PI / 2, 0];
    b.add(mat, sheetGeo(w, h, o.step ?? 0.35), { p, r, shift: o.shift, ...o }); }
}
/** Two-tone paint as every hostel has it: oil paint to the shoulder, a line, whitewash above. */
export function painted(b, M, dado, face, u0, u1, y0, y1, at, holes = [], o = {}) {
  const m = y0 + (o.high ?? 1.25); const cutY = (a, c) => holes.filter((h) => h[3] > a && h[2] < c).map((h) => [h[0], h[1], Math.max(a, h[2]), Math.min(c, h[3])]);
  wall(b, dado, face, u0, u1, y0, m, at, cutY(y0, m), o); wall(b, M.dadoLine, face, u0, u1, m, m + 0.025, at, cutY(m, m + 0.025), o); wall(b, o.upper ?? M.white, face, u0, u1, m + 0.025, y1, at, cutY(m + 0.025, y1), o);
}
export const floorSheet = (b, mat, x0, x1, z0, z1, y, up = true, o = {}) => b.add(mat, sheetGeo(x1 - x0, z1 - z0, 0.35), { p: [(x0 + x1) / 2, y, (z0 + z1) / 2], r: [up ? -Math.PI / 2 : Math.PI / 2, 0, 0], ...o });

export function windowSet(b, M, x0, x1, y0, y1, z, { shutters = true, iron = M.ironBlack, frame = M.woodDoor } = {}) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = 0.07;
  for (const [ww, hh, px, py] of [[w, 0.055, cx, y0 + 0.027], [w, 0.055, cx, y1 - 0.027], [0.055, h - 0.11, x0 + 0.027, cy], [0.055, h - 0.11, x1 - 0.027, cy], [0.045, h - 0.11, cx, cy]]) b.add(frame, rbox(ww, hh, d, 0.006, 1), { p: [px, py, z - 0.06] });
  // the grille: flat bars across, square bars up, as a welder makes it
  const n = Math.round(w / 0.105); for (let i = 1; i < n; i++) b.add(iron, cyl(0.0055, h - 0.05, 6), { p: [x0 + (w * i) / n, cy, z - 0.02] });
  for (let i = 1; i < 5; i++) b.add(iron, box(w - 0.04, 0.02, 0.005), { p: [cx, y0 + (h * i) / 5, z - 0.013] });
  // reveal and sill
  b.add(M.kota, rbox(w + 0.1, 0.035, 0.16, 0.006, 1), { p: [cx, y0 - 0.018, z + 0.02] });
  if (shutters) for (const s of [-1, 1]) { b.add(frame, box(w / 2 - 0.02, h, 0.03), { p: [s < 0 ? x0 - 0.02 : x1 + 0.02, cy, z - 0.2 - w / 4], r: [0, s * 1.45, 0] }); }
}
export function door(b, M, x, y, z, no, mat = M.woodDoor) {
  b.add(M.woodDark, box(0.07, 2.1, 0.08), { p: [x - 0.45, y + 1.05, z + 0.03] }).add(M.woodDark, box(0.07, 2.1, 0.08), { p: [x + 0.45, y + 1.05, z + 0.03] }).add(M.woodDark, box(0.97, 0.07, 0.08), { p: [x, y + 2.1, z + 0.03] });
  b.add(mat, rbox(0.83, 2.04, 0.04, 0.004, 1), { p: [x, y + 1.03, z + 0.03] }); for (const [yy, hh] of [[0.52, 0.72], [1.42, 0.86]]) b.add(mat, rbox(0.6, hh, 0.02, 0.008, 1), { p: [x, y + yy, z + 0.055] });
  b.add(M.steelOld, cyl(0.008, 0.16, 8), { p: [x - 0.32, y + 1.02, z + 0.07], r: [0, 0, 0] }).add(M.steelOld, box(0.13, 0.02, 0.012), { p: [x - 0.32, y + 1.22, z + 0.06] });
}
export function tubeLight(b, M, x, y, z, own, len = 1.18, along = 'x') { const r = along === 'x' ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]; b.add(M.whitePlastic, along === 'x' ? rbox(len + 0.06, 0.045, 0.04, 0.006, 1) : rbox(0.04, 0.045, len + 0.06, 0.006, 1), { p: [x, y + 0.035, z] }).add(own ? M.tubeOwn : M.tubeOn, cyl(0.013, len, 10), { p: [x, y, z + (along === 'x' ? 0.012 : 0)], r, cast: false }); }
export function fan(b, M, x, y, z, a = 0.4) { b.add(M.ironGrey, cyl(0.012, 0.3, 8), { p: [x, y + 0.15, z] }).add(M.ironGrey, lathe([[0, -0.05], [0.09, -0.04], [0.115, 0], [0.09, 0.05], [0.02, 0.07]], 24), { p: [x, y, z] }); for (let i = 0; i < 3; i++) { const t = a + (i * Math.PI * 2) / 3; b.add(M.ironGrey, rbox(0.5, 0.006, 0.13, 0.002, 1), { p: [x + Math.cos(t) * 0.36, y, z - Math.sin(t) * 0.36], r: [0.12, t, 0], }); } }
export function bed(b, M, x, y, z, sheet, turn = 0) { const r = [0, turn, 0]; const at = (dx, dy, dz) => { const c = Math.cos(turn), s = Math.sin(turn); return [x + dx * c + dz * s, y + dy, z - dx * s + dz * c]; };
  for (const [dx, dz] of [[-0.42, -0.92], [0.42, -0.92], [-0.42, 0.92], [0.42, 0.92]]) b.add(M.ironBlue, box(0.035, dz < 0 ? 0.95 : 0.7, 0.035), { p: at(dx, (dz < 0 ? 0.95 : 0.7) / 2, dz), r }); b.add(M.ironBlue, box(0.88, 0.05, 1.88), { p: at(0, 0.42, 0), r }); for (const dz of [-0.92, 0.92]) for (const yy of [0.62, 0.9]) if (!(dz > 0 && yy > 0.7)) b.add(M.ironBlue, box(0.84, 0.025, 0.025), { p: at(0, yy, dz), r });
  b.add(M.mattress, rbox(0.86, 0.1, 1.86, 0.03, 2), { p: at(0, 0.5, 0), r }).add(sheet, rbox(0.88, 0.05, 1.5, 0.02, 2), { p: at(0, 0.54, 0.16), r }).add(M.mattress, rbox(0.6, 0.12, 0.34, 0.05, 3), { p: at(0, 0.61, -0.7), r }); }

export function buildHostel(M) {
  const g = new THREE.Group(); const s = new Batch('hostel'); const R = rng(7);
  const skyOut = { bake: [0.05, 0, 0] };
  // ── bearing parts, and the cut painted purple ──
  const wallsX = [[0, 0.2], [3.8, 4.0], [7.0, 7.2], [13.0, 13.2]]; const zMid = -DEEP / 2;
  for (const [a, c] of wallsX) { s.add(M.concrete, box(c - a, TOP - 0.02, DEEP + 0.2), { p: [(a + c) / 2, TOP / 2, zMid - 0.1], bake: [0.2, 0, 0] }).add(M.cut, plane(c - a, TOP), { p: [(a + c) / 2, TOP / 2, 0.004], bake: [0, 0, 0] }); }
  for (const y of [...FL, TOP]) { s.add(M.concrete, box(13.2, SLAB - 0.02, DEEP + 0.2), { p: [6.6, y - SLAB / 2, zMid - 0.1], bake: [0.3, 0, 0] }).add(M.cut, plane(13.2, SLAB), { p: [6.6, y - SLAB / 2, 0.006], bake: [0, 0, 0] }); }
  // outside skins
  wall(s, M.pink, '-x', -DEEP - 0.2, 0, 0, TOP + 0.9, -0.004, [], { ...skyOut, step: 3 }); wall(s, M.pink, 'x', -DEEP - 0.2, 0, 0, TOP + 0.9, 13.205, [], { ...skyOut, step: 3 });
  const winA = [0.75, 2.05, 0.88, 2.3], winS = [4.2, 6.8, 1.78, 3.0]; // [x0, x1, y0, y1] over the floor
  // back wall as a body with the windows left open, room by room
  for (const y of FL) { const holes = [[winA[0], winA[1], y + winA[2], y + winA[3]], [winS[0], winS[1], y + winS[2], y + winS[3]]]; wall(s, M.pink, '-z', 0, 13.2, y - SLAB, y + H - SLAB, -DEEP - 0.2, holes, { ...skyOut, step: 3 });
    for (const [x0, x1, y0, y1] of holes) { for (const [w, h, x, yy] of [[x1 - x0, 0.02, (x0 + x1) / 2, y0], [x1 - x0, 0.02, (x0 + x1) / 2, y1], [0.02, y1 - y0, x0, (y0 + y1) / 2], [0.02, y1 - y0, x1, (y0 + y1) / 2]]) s.add(M.white, box(w, h, 0.22), { p: [x, yy, -DEEP - 0.1], bake: [0.3, 0, 0] }); } }
  const rooms = {};
  FL.forEach((y, f) => {
    const own = f === 2, up = y + H - SLAB;
    // ── rooms on the left ──
    const A = new Room(V(XA[0], y, -DEEP), V(XA[1], up, 0), [{ side: 'front', a: [0, y], b: [4, up], k: 0.85 }, { side: 'back', a: [winA[0], y + winA[2]], b: [winA[1], y + winA[3]] }], V(2.9, y + 2.55, -DEEP + 0.1), own); rooms['A' + f] = A; s.room = A;
    const dado = [M.sage, M.blueWall, M.dado, M.ochre][f]; painted(s, M, dado, 'z', ...XA, y, up, -DEEP, [[winA[0], winA[1], y + winA[2], y + winA[3]]], { rays: 48 }); painted(s, M, dado, 'x', -DEEP, 0, y, up, XA[0], [], { rays: 48 }); painted(s, M, dado, '-x', -DEEP, 0, y, up, XA[1], [], { rays: 48 });
    floorSheet(s, f % 2 ? M.redoxide : M.terrazzo, ...XA, -DEEP, 0, y + 0.002, true, { rays: 48 }); floorSheet(s, M.white, ...XA, -DEEP, 0, up - 0.002, false, { rays: 48 });
    windowSet(s, M, winA[0], winA[1], y + winA[2], y + winA[3], -DEEP - 0.06, { frame: [M.ironGreen, M.woodDoor, M.woodDoor, M.ironGreen][f] }); tubeLight(s, M, 2.9, y + 2.55, -DEEP + 0.04, own); fan(s, M, 2, y + 2.6, -1.9, R() * 2);
    if (f !== 2) { bed(s, M, 0.75, y, -1.5, f === 1 ? M.sheetB : M.sheet); s.add(M.ironGrey, rbox(0.8, 1.85, 0.5, 0.01, 1), { p: [3.35, y + 0.93, -3.6] }).add(M.steelOld, box(0.02, 0.14, 0.02), { p: [3.3, y + 1.05, -3.34] }); s.add(M.woodDark, rbox(1.1, 0.04, 0.55, 0.004, 1), { p: [1.5, y + 0.75, -3.68] }); for (const dx of [-0.5, 0.5]) for (const dz of [-0.22, 0.22]) s.add(M.woodDark, box(0.05, 0.74, 0.05), { p: [1.5 + dx, y + 0.37, -3.68 + dz] }); }
    // ── stairs ──
    const S = new Room(V(XS[0], y, -DEEP), V(XS[1], up, 0), [{ side: 'front', a: [0, y], b: [20, up], k: 0.8 }, { side: 'back', a: [winS[0], y + winS[2]], b: [winS[1], y + winS[3]], k: 0.6 }], V(5.5, y + 2.8, -0.5)); rooms['S' + f] = S; s.room = S;
    painted(s, M, M.sage, 'z', ...XS, y, up, -DEEP, [[winS[0], winS[1], y + winS[2], y + winS[3]]], { rays: 48, high: 1.6 + 1.25 - 1.02 }); painted(s, M, M.sage, 'x', -DEEP, 0, y, up, XS[0], [], { rays: 48 }); painted(s, M, M.sage, '-x', -DEEP, 0, y, up, XS[1], [], { rays: 48 });
    floorSheet(s, M.terrazzo, ...XS, -DEEP, 0, y + 0.002, true, { rays: 48 });
    if (f < 3) { stairs(s, M, y); }
    if (f === 3) floorSheet(s, M.white, ...XS, -DEEP, 0, up - 0.002, false, { rays: 48 });
    jaali(s, M, winS[0], winS[1], y + winS[2], y + winS[3], -DEEP - 0.1);
    // ── corridor ──
    const Co = new Room(V(XC[0], y, -CORR), V(XC[1], up, 0), [{ side: 'front', a: [0, y], b: [40, up] }], V(10, y + 2.75, -CORR + 0.15)); rooms['C' + f] = Co; s.room = Co; const cd = [M.blueWall, M.ochre, M.dado, M.sage][f];
    painted(s, M, cd, 'z', ...XC, y, up, -CORR, [], { rays: 48 }); painted(s, M, cd, 'x', -CORR, 0, y, up, XC[0], [], { rays: 48 }); painted(s, M, cd, '-x', -CORR, 0, y, up, XC[1], [], { rays: 48 }); floorSheet(s, f % 2 ? M.terrazzo : M.redoxide, ...XC, -CORR, 0, y + 0.002, true, { rays: 48 }); floorSheet(s, M.white, ...XC, -CORR, 0, up - 0.002, false, { rays: 48 });
    for (const [i, x] of [8.0, 10.1, 12.2].entries()) if (!(f === 1 && i === 1)) door(s, M, x, y, -CORR, 215 + i); if (f === 1) door(s, M, 11.05, y, -CORR, 0);
    tubeLight(s, M, 10, y + 2.75, -CORR + 0.04, false); s.room = null;
  });
  // ── terrace ──
  const t = { bake: [0.05, 0, 0] }; floorSheet(s, M.terrazzo, 0, 13.2, -DEEP - 0.2, 0, TOP + 0.003, true, t);
  s.add(M.concrete, box(13.2, 0.9, 0.12), { p: [6.6, TOP + 0.45, -DEEP - 0.14], ...t }).add(M.concrete, box(0.12, 0.9, DEEP + 0.2), { p: [0.06, TOP + 0.45, zMid - 0.1], ...t }).add(M.concrete, box(0.12, 0.9, DEEP + 0.2), { p: [13.14, TOP + 0.45, zMid - 0.1], ...t }); for (const x of [0.06, 13.14]) s.add(M.cut, plane(0.12, 0.9), { p: [x, TOP + 0.45, 0.006], bake: [0, 0, 0] });
  // the stair head, and water tanks on it, black and ribbed
  s.add(M.ochre, box(3.4, 2.4, 2.6), { p: [5.5, TOP + 1.2, -2.9], ...t }).add(M.concrete, box(3.8, 0.14, 3.0), { p: [5.5, TOP + 2.45, -2.9], ...t }).add(M.woodDoor, box(0.9, 1.95, 0.05), { p: [4.9, TOP + 1.0, -1.58], ...t });
  const tankAt = (x, y, z, r, h) => { const p = [[0, 0], [r * 0.96, 0], [r, 0.04]]; const n = 5; for (let i = 0; i < n; i++) { const a = 0.08 + ((h * 0.72) * i) / n, st = (h * 0.72) / n; p.push([r, a], [r, a + st * 0.62], [r * 1.045, a + st * 0.72], [r * 1.045, a + st * 0.86], [r, a + st * 0.96]); } p.push([r * 0.98, h * 0.82], [r * 0.7, h * 0.93], [r * 0.34, h * 0.97], [r * 0.34, h * 1.03], [0, h * 1.04]); s.add(M.tank, lathe(p, 44), { p: [x, y, z], ...t }); };
  tankAt(4.7, TOP + 2.52, -3.1, 0.62, 1.35); tankAt(6.25, TOP + 2.52, -2.95, 0.62, 1.35); s.add(M.concrete, box(1.7, 0.35, 1.6), { p: [10.9, TOP + 0.18, -3.0], ...t }); tankAt(10.9, TOP + 0.36, -3.0, 0.7, 1.6);
  for (const [pts] of [[[[5.4, TOP + 2.6, -2.2], [5.4, TOP + 2.6, -1.62], [5.4, TOP + 0.3, -1.56], [5.4, TOP + 0.08, -1.2], [5.4, TOP + 0.08, -0.4]]], [[[10.2, TOP + 0.5, -2.8], [9.6, TOP + 0.5, -2.8], [9.55, TOP + 0.1, -2.8], [7.4, TOP + 0.1, -2.8]]]]) s.add(M.whitePlastic, tube(pts, 0.024, 8, 30), t);
  // washing line, a string cot, a dish
  s.add(M.ironGrey, cyl(0.02, 1.9, 8), { p: [0.6, TOP + 0.95, -1.2], ...t }).add(M.ironGrey, cyl(0.02, 1.9, 8), { p: [3.6, TOP + 0.95, -1.2], ...t }).add(M.bluePlastic, tube([[0.6, TOP + 1.8, -1.2], [2.1, TOP + 1.7, -1.2], [3.6, TOP + 1.8, -1.2]], 0.004, 5, 20), t);
  const clothes = [[0.95, 0.5, 0.75, M.sheet], [1.6, 0.42, 0.6, M.dupatta], [2.3, 0.62, 1.0, M.sheetB], [3.05, 0.4, 0.55, M.mattress]]; for (const [x, w, h, m] of clothes) { const c = plane(w, h, 8, 10); const p = c.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22 + x) * 0.02 * (0.5 - p.getY(i) / h) + Math.sin(p.getY(i) * 5 + x) * 0.015); c.computeVertexNormals(); s.add(m, c, { p: [x, TOP + 1.72 - h / 2, -1.2], ...t }); }
  s.add(M.ironGrey, lathe([[0, 0], [0.12, 0.012], [0.24, 0.05], [0.34, 0.11]], 28), { p: [12.3, TOP + 1.25, -3.7], r: [-0.95, 0.5, 0], ...t }).add(M.ironGrey, cyl(0.018, 1.1, 8), { p: [12.3, TOP + 0.6, -3.8], ...t });
  g.add(s.build({ far: true })); g.userData.rooms = rooms; return g;
}

/** Eight steps up to the landing, eight back. The left flight is the one Mansi sits on. */
export const STEP = { n: 8, rise: 0.2, run: 0.27, z0: -0.86, x: [4.02, 5.42] };
function stairs(s, M, y) {
  const { n, rise, run, z0 } = STEP; const prof = (dir) => { const p = []; for (let i = 0; i < n; i++) { p.push([i * run, i * rise], [i * run, (i + 1) * rise]); } p.push([n * run, n * rise], [n * run, n * rise - 0.16], [0.16, -0.0]); return p; };
  for (const [x0, x1, up] of [[4.02, 5.42, 0], [5.58, 6.98, 1]]) { const len = n * run; for (let i = 0; i < n; i++) { const z = up ? z0 - len + (i + 0.5) * run : z0 - (i + 0.5) * run, yy = y + up * n * rise + (i + 1) * rise; s.add(M.terrazzo, rbox(x1 - x0, 0.035, run + 0.03, 0.008, 2), { p: [(x0 + x1) / 2, yy - 0.0175, z + (up ? -0.012 : 0.012)], shift: i * 0.13 }); s.add(M.redoxide, box(x1 - x0, rise - 0.035, 0.02), { p: [(x0 + x1) / 2, yy - 0.035 - (rise - 0.035) / 2, up ? z - run / 2 : z + run / 2 - 0.01], shift: i * 0.2 }); }
    const a = Math.atan2(rise, run), l = Math.hypot(len, n * rise); s.add(M.white, box(x1 - x0, 0.14, l), { p: [(x0 + x1) / 2, y + up * n * rise + (n * rise) / 2 - 0.1, z0 - len / 2], r: [up ? -a : a, 0, 0] }); }
  s.add(M.terrazzo, box(2.96, 0.16, 4 + (z0 - n * run)), { p: [5.5, y + n * rise - 0.08, (z0 - n * run - 4) / 2] });
  // the rail between the flights
  for (let i = 0; i < n * 2; i++) { const k = (i + 0.5) / (n * 2), z = z0 - k * n * run, yy = y + k * n * rise; s.add(M.ironGreen, cyl(0.008, 0.86, 6), { p: [5.44, yy + 0.5, z] }); s.add(M.ironGreen, cyl(0.008, 0.86, 6), { p: [5.56, y + n * rise + (1 - k) * n * rise + 0.5, z] }); }
  const a = Math.atan2(rise, run), l = Math.hypot(n * run, n * rise); s.add(M.woodDark, rbox(0.055, 0.045, l, 0.015, 2), { p: [5.44, y + (n * rise) / 2 + 0.94, z0 - (n * run) / 2], r: [a, 0, 0] }).add(M.woodDark, rbox(0.055, 0.045, l, 0.015, 2), { p: [5.56, y + n * rise * 1.5 + 0.94, z0 - (n * run) / 2], r: [-a, 0, 0] });
}
/** Concrete lattice: the evening sun draws it on the steps. */
function jaali(s, M, x0, x1, y0, y1, z) {
  const c = 0.2, nx = Math.round((x1 - x0) / c), ny = Math.max(1, Math.round((y1 - y0) / c)), w = (x1 - x0) / nx, h = (y1 - y0) / ny; const q = (k) => { const p = []; const n = 6; for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const a0 = Math.atan2(sy, sx); const cx = sx * w * 0.24, cy = sy * h * 0.24, r = Math.min(w, h) * 0.205; for (let i = 0; i <= n; i++) { const t = a0 - 1.75 + (i / n) * 3.5; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } } return p; };
  const e = [w / 2, h / 2]; const one = slab([[-e[0], -e[1]], [e[0], -e[1]], [e[0], e[1]], [-e[0], e[1]]], 0.09, 0, [q()]);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s.add(M.concrete, one, { p: [x0 + (i + 0.5) * w, y0 + (j + 0.5) * h, z - 0.045] });
}
