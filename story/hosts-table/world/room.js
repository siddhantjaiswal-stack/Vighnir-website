// The room: limewash above, purple oil paint below, mosaic floor, four grilled windows on the right.
import * as THREE from 'three';
import { mat } from '../gfx/materials.js';
import { LIME, OILPAINT, MOSAIC, maps } from '../gfx/bake.js';
import { rbox, metreUV, merge, at, mesh, group, tube } from './geo.js';

export const ROOM = { x0: -2.3, x1: 2.1, z0: -8.6, z1: 3.4, h: 3.1, dado: 1.32 };
export const WIN = { z: [1.85, -0.4, -2.65, -4.9, -7.15], w: 1.15, y0: 0.92, y1: 2.32 };

function wallPlane(w, h, m, uvOff = 0) { const g = new THREE.PlaneGeometry(w, h); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w + uvOff, u.getY(i) * h); return mesh(g, m, { cast: false }); }

export function makeRoom(bake, tex) {
  const big = { px: [1024, 1024], size: [2.4, 2.4] };
  const lime = mat({ ...tile(maps(bake.surface(LIME, big), 0.9), 2.4) }), oil = mat({ ...tile(maps(bake.surface(OILPAINT, big), 0.8), 2.4) }), floorM = mat({ ...tile(maps(bake.surface(MOSAIC, { px: [2048, 2048], size: [2, 2] }), 0.8), 2), on: 'floor' });
  const line = mat({ color: 0x8d82c9, roughness: 0.4 }), dark = mat({ color: 0x1c1a20, roughness: 0.5, metalness: 0.2 });
  const root = new THREE.Group(), L = ROOM.z1 - ROOM.z0, W = ROOM.x1 - ROOM.x0, zc = (ROOM.z0 + ROOM.z1) / 2, xc = (ROOM.x0 + ROOM.x1) / 2;
  const floor = wallPlane(W, L, floorM); floor.rotation.x = -Math.PI / 2; floor.position.set(xc, 0, zc); root.add(floor);
  const wall = (w, x, z, ry) => { const g = group(), a = wallPlane(w, ROOM.dado, oil), b = wallPlane(w, ROOM.h - ROOM.dado, lime, 0.7), c = mesh(rbox(w, 0.018, 0.004, 0.001), line, { cast: false }); a.position.y = ROOM.dado / 2; b.position.y = (ROOM.h + ROOM.dado) / 2; c.position.y = ROOM.dado; g.add(a, b, c); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); return g; };
  const left = wall(L, ROOM.x0, zc, Math.PI / 2), end = wall(W, xc, ROOM.z0, 0), back = wall(W, xc, ROOM.z1, Math.PI);
  const ceil = wallPlane(W, L, lime); ceil.rotation.x = Math.PI / 2; ceil.position.set(xc, ROOM.h, zc); ceil.castShadow = true; root.add(ceil); { const lid = new THREE.Mesh(new THREE.BoxGeometry(W + 0.9, 0.2, L), ceil.material); lid.position.set(xc, ROOM.h + 0.103, zc); lid.castShadow = true; ceil.userData.lid = lid; root.add(lid); }
  // right wall: solid pieces with openings, 24 cm thick, so that sun and shadow are true
  const right = new THREE.Group(), T = 0.24, parts = { oil: [], lime: [], line: [] }; const solid = (z0, z1, y0, y1) => { const add = (a, b, k) => { if (b - a < 0.002) return; const g = metreUV(new THREE.BoxGeometry(T, b - a, z1 - z0), 'y'); at(g, ROOM.x1 + T / 2, (a + b) / 2, (z0 + z1) / 2); parts[k].push(g); }; add(y0, Math.min(y1, ROOM.dado), 'oil'); add(Math.max(y0, ROOM.dado), y1, 'lime'); if (y0 < ROOM.dado && y1 > ROOM.dado) parts.line.push(at(rbox(0.004, 0.018, z1 - z0, 0.001), ROOM.x1 - 0.001, ROOM.dado, (z0 + z1) / 2)); };
  const edges = [ROOM.z1, ...WIN.z.flatMap((z) => [z + WIN.w / 2, z - WIN.w / 2]), ROOM.z0]; for (let i = 0; i < edges.length; i += 2) solid(edges[i + 1], edges[i], 0, ROOM.h);
  for (const z of WIN.z) { solid(z - WIN.w / 2, z + WIN.w / 2, 0, WIN.y0); solid(z - WIN.w / 2, z + WIN.w / 2, WIN.y1, ROOM.h); }
  right.add(mesh(merge(parts.oil), oil), mesh(merge(parts.lime), lime), mesh(merge(parts.line), line, { cast: false }));
  // steel windows: frame, three verticals with small rings, two rails, a sill of polished stone
  const iron = [], sill = [], shut = []; for (const z of WIN.z) {
    const y0 = WIN.y0, y1 = WIN.y1, h = y1 - y0, x = ROOM.x1 + 0.09, w = WIN.w;
    iron.push(at(rbox(0.03, h, 0.03, 0.003), x, (y0 + y1) / 2, z - w / 2 + 0.015), at(rbox(0.03, h, 0.03, 0.003), x, (y0 + y1) / 2, z + w / 2 - 0.015), at(rbox(0.03, 0.03, w, 0.003), x, y0 + 0.015, z), at(rbox(0.03, 0.03, w, 0.003), x, y1 - 0.015, z), at(rbox(0.026, 0.026, w, 0.003), x, y0 + h * 0.7, z));
    for (let i = 1; i < 8; i++) iron.push(at(new THREE.CylinderGeometry(0.0055, 0.0055, h, 8), x - 0.05, (y0 + y1) / 2, z - w / 2 + (w * i) / 8));
    for (const f of [0.12, 0.42, 0.7, 0.9]) iron.push(at(rbox(0.005, 0.02, w, 0.001), x - 0.055, y0 + h * f, z));
    for (let i = 0; i < 8; i++) iron.push(at(new THREE.TorusGeometry(0.052, 0.004, 8, 28), x - 0.05, y0 + h * 0.56, z - w / 2 + (w * (i + 0.5)) / 8, 0, Math.PI / 2, 0));
    sill.push(at(rbox(0.32, 0.03, w + 0.08, 0.006), ROOM.x1 + 0.08, y0 - 0.012, z));
  }
  right.add(mesh(merge(iron), dark), mesh(merge(sill), mat({ color: 0x3a3630, roughness: 0.22 }))); root.add(right);
  // two shutters of teak, folded into the room: one carries the shirt
  const shutter = (z, side) => { const w = 0.55, h = WIN.y1 - WIN.y0, g = [], r = 0.075; g.push(at(rbox(w, r, 0.034, 0.003), 0, h / 2 - r / 2, 0), at(rbox(w, r, 0.034, 0.003), 0, -h / 2 + r / 2, 0), at(rbox(w, r, 0.034, 0.003), 0, 0.02, 0), at(rbox(r, h, 0.034, 0.003), -w / 2 + r / 2, 0, 0), at(rbox(r, h, 0.034, 0.003), w / 2 - r / 2, 0, 0)); g.forEach((q, i) => metreUV(q, i < 3 ? 'x' : 'y', [i * 0.17, i * 0.3]));
    for (let i = 0; i < 21; i++) { const y = -h / 2 + r + 0.02 + (i * (h - 2 * r - 0.03)) / 21; if (Math.abs(y - 0.02) < 0.045) continue; g.push(metreUV(at(rbox(w - 2 * r, 0.036, 0.008, 0.002), 0, y, 0, 0.72, 0, 0), 'x', [i * 0.07, i * 0.31])); }
    const m = mesh(merge(g), tex.teak); m.position.set(ROOM.x1 - w / 2 - 0.01, (WIN.y0 + WIN.y1) / 2, z + (side * WIN.w) / 2); m.rotation.y = side * 0.10; return m; };
  for (const z of WIN.z) right.add(shutter(z, -1));
  // surface wiring, a switch board, the things a wall here has
  const wire = mat({ color: 0xb9b5bd, roughness: 0.6 }), brown = mat({ color: 0x2b1510, roughness: 0.35 }); left.add(mesh(at(rbox(0.018, 1.1, 0.012, 0.002), 1.0, 2.52, 0.006), wire), mesh(at(rbox(0.26, 0.18, 0.045, 0.006), 1.0, 1.55, 0.022), brown));
  for (let i = 0; i < 4; i++) left.add(mesh(at(new THREE.CylinderGeometry(0.02, 0.022, 0.018, 24), 1.0 - 0.09 + i * 0.06, 1.57, 0.05, Math.PI / 2), wire), mesh(at(new THREE.SphereGeometry(0.0075, 12, 8), 1.0 - 0.09 + i * 0.06, 1.563 + (i % 2) * 0.012, 0.062), brown));
  // a notice board on the end wall: what is left of last term
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'); g.fillStyle = '#27493c'; g.fillRect(0, 0, 1024, 640); let q = 21; const R = () => ((q = (q * 16807) % 2147483647) / 2147483647); for (const [x, y, w, h, col, a] of [[60, 60, 190, 260, '#e9e2d0', -0.03], [280, 90, 230, 170, '#d9c05a', 0.03], [290, 300, 200, 270, '#e4dfd6', -0.02], [540, 60, 200, 280, '#dfe4e8', 0.02], [770, 100, 190, 150, '#d98a8a', -0.04], [560, 380, 250, 190, '#e9e2d0', 0.03], [80, 370, 170, 200, '#c9d8c0', 0.02], [840, 300, 140, 250, '#e4dfd6', 0.01]]) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 + 4, -h / 2 + 6, w, h); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = 'rgba(30,28,50,.72)'; g.fillRect(-w / 2 + 20, -h / 2 + 24, w * 0.6, 12); g.fillStyle = 'rgba(30,28,50,.42)'; for (let k = 54; k < h - 24; k += 17) g.fillRect(-w / 2 + 20, -h / 2 + k, (w - 40) * (0.55 + 0.45 * R()), 5); g.fillStyle = '#b3262e'; g.beginPath(); g.arc(0, -h / 2 + 10, 7, 0, 7); g.fill(); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; end.add(mesh(at(new THREE.PlaneGeometry(1.5, 0.94), 0.75, 1.92, 0.032), mat({ map: t, roughness: 0.9 }), { cast: false }), mesh(merge([[0, 0.49, 1.58, 0.05], [0, -0.49, 1.58, 0.05]].map(([x, y, w, h]) => at(rbox(w, h, 0.05, 0.004), 0.75 + x, 1.92 + y, 0.026)).concat([-0.77, 0.77].map((x) => at(rbox(0.05, 0.98, 0.05, 0.004), 0.75 + x, 1.92, 0.026)))), tex.teak)); }
  // outside
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), outside()); sky.rotation.y = -Math.PI / 2; sky.position.set(9.5, 2.4, -5); right.add(sky);
  return { root, left, end, right, ceil, back, sky, floor, mats: { lime, oil, floorM, line } };
}
function tile(p, s) { for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) if (p[k]) { p[k].repeat.set(1 / s, 1 / s); } return p; }

/** What the windows show: a town at dusk, at night, in the morning. Roofs with water tanks, a few lit windows. */
function outside() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 710; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 710); let s = 7; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const row = (base, amp, col, win) => { let x = -30; while (x < 2060) { const w = 60 + R() * 120, h = base + R() * amp; g.fillStyle = `rgb(${col},0,0)`; g.fillRect(x, 710 - h, w, h); g.fillRect(x + w * 0.1, 710 - h - 12, w * 0.8, 3); if (R() > 0.35) { const tx = x + w * (0.15 + R() * 0.5); g.fillRect(tx, 710 - h - 40, 26, 26); g.fillRect(tx + 3, 710 - h - 14, 3, 14); g.fillRect(tx + 20, 710 - h - 14, 3, 14); g.beginPath(); g.ellipse(tx + 13, 710 - h - 40, 13, 5, 0, 0, 7); g.fill(); } if (R() > 0.6) g.fillRect(x + w * 0.8, 710 - h - 70, 2, 70);
      if (win) for (let yy = 710 - h + 16; yy < 700; yy += 30) for (let xx = x + 12; xx < x + w - 16; xx += 24) if (R() > 0.74) { g.fillStyle = `rgb(${col},${120 + R() * 135},${R() > 0.75 ? 255 : 0})`; g.fillRect(xx, yy, 9, 13); } x += w + R() * 26; } };
  row(200, 90, 120, false); row(110, 100, 255, true); const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  return new THREE.ShaderMaterial({ uniforms: { t: { value: t }, top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, near: { value: new THREE.Color() }, lamps: { value: 1 } }, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D t; uniform vec3 top, low, near; uniform float lamps; varying vec2 vUv; void main(){ vec3 k = texture2D(t, vUv).rgb; vec3 c = mix(low, top, smoothstep(.22, .85, vUv.y)); float far_ = smoothstep(.2, .45, k.r) * (1. - smoothstep(.6, .9, k.r)); float n = smoothstep(.6, .95, k.r); c = mix(c, mix(low, near, .45), far_); c = mix(c, near, n); c += lamps * k.g * k.g * mix(vec3(1.5, .85, .38), vec3(.75, .95, 1.1), k.b) * n; gl_FragColor = vec4(c, 1.); }' });
}
