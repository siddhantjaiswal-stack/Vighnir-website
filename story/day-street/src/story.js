// The day as tables. p counts sections: 0 first screen, 1 desk, 2 Moment, 3 bench, 4 kettle, 5 stairs, 6 power cut, 7 call,
// 8 answer, 9 dial, 10 the answers, 11 the end; 2.5 is the middle of section 2.
import * as THREE from 'three';
import { FL, TOP } from './world/hostel.js';
import { RADIO, KETTLE, STAIR, DESK } from './world/sets.js';
import { STALL } from './world/stall.js';
import { BENCH } from './world/college.js';

/** Where the phone stands: foot, turn, how far it leans back, against what. */
export const STAND = {
  radio: { p: [2.126, DESK.y, -3.668], yaw: -0.08, lean: 0.33, sur: { gloss: 0.6, rough: 0.1 } }, jar: { p: [STALL.x + 0.128, STALL.top, STALL.z + 0.186], yaw: -0.05, lean: 0.27, sur: { gloss: 0.62, rough: 0.16 } }, bottle: { p: [BENCH.x - 0.042, BENCH.top, BENCH.z - 0.13], yaw: Math.PI / 2 - 0.04, lean: 0.34, sur: { gloss: 0.35, rough: 0.2 } },
  tin: { p: [KETTLE.x - 0.2, KETTLE.y + 0.0022, KETTLE.z + 0.232], yaw: 0.08, lean: 0.27, sur: { gloss: 0.3, rough: 0.12, lift: 0.0016 } }, step: { p: [STAIR.x + 0.012, STAIR.y, STAIR.z - 0.02], yaw: 0, lean: 0.27, sur: { gloss: 0.42, rough: 0.14 } },
};
const mid = (s, h = 0.072) => [s.p[0], s.p[1] + h, s.p[2] - Math.sin(s.lean) * h];
const PHONE_H = 0.1514;
/** Camera on a leash: looks at `at` from the side `yaw`, from above by `pitch`; `hf` = how much of the picture's height the phone fills. */
const cam = (p, at, yaw, pitch, size, fov, sx, sy, ease) => { const d = size < 1 ? PHONE_H / (size * 2 * Math.tan((fov * Math.PI) / 360)) : size - 1; return { p, at, pos: [at[0] + Math.sin(yaw) * Math.cos(pitch) * d, at[1] + Math.sin(pitch) * d, at[2] + Math.cos(yaw) * Math.cos(pitch) * d], fov, sx, sy, ease }; };
const free = (p, pos, at, fov, sx = 0, sy = 0) => ({ p, pos, at, fov, sx, sy });
const R = STAND.radio, J = STAND.jar, B = STAND.bottle, K = STAND.tin, S = STAND.step;

/** How dark the calm part is on the phone page, where the words stand on top of everything. */
export const CALM_TALL = [[0, 0.35], [1.7, 0.4], [1.9, 0.2], [2.12, 0.72], [2.9, 0.72], [3.0, 0.3], [3.13, 0.66], [3.88, 0.66], [4.0, 0.3], [4.12, 0.78], [4.88, 0.78], [5.06, 0.35], [5.9, 0.35], [6.3, 0.1], [9.9, 0.1], [10.76, 0.2], [10.87, 0.72], [12, 0.72]].map(([p, y]) => ({ p, y }));

export const WIDE = [
  // it opens on the street before sunrise, one window lit, and goes in through the cut wall
  free(-0.8, [6.6, 7.4, 28.5], [6.6, 7.2, -1], 38, 0.36, -0.03), free(-0.7, [6.5, 7.4, 27.6], [6.5, 7.2, -1], 38, 0.36, -0.03), free(-0.34, [3.0, 8.5, 6.6], [2.4, 8.0, -3.4], 40, 0.24, 0),
  cam(0, mid(R), 0.02, 0.04, 0.62, 44, 0.12, -0.12), cam(0.5, mid(R), 0.06, 0.05, 0.63, 44, 0.12, -0.12),
  free(0.82, [2.64, DESK.y + 0.3, -3.1], [2.32, DESK.y + 0.045, -3.6], 36, 0.12, 0.02), cam(1.08, mid(R), 0.26, 0.15, 0.7, 42, 0.14, -0.06), cam(1.57, mid(R), 0.2, 0.13, 0.72, 42, 0.14, -0.06),
  // out: the whole street, the house to the right, the sky left for the words; then down to the stall and close at once
  free(1.67, [2.7, 7.95, 0.6], [2.4, 7.75, -3.6], 42, 0.06, 0), free(1.79, [7.0, 7.4, 29.6], [7.2, 7.1, -1], 38, 0.22, -0.04), free(1.93, [8.4, 7.2, 28.6], [8.8, 6.9, -1], 38, 0.22, -0.04), free(2.04, [16.2, 1.72, 2.3], [16.95, 1.12, -0.5], 40, 0.3, -0.04),
  cam(2.12, mid(J), 0.1, 0.24, 0.6, 42, 0.46, -0.04), cam(2.86, mid(J), 0.0, 0.22, 0.64, 42, 0.46, -0.04),
  free(2.94, [19.6, 2.3, 7.2], [21.5, 2.5, -2], 38), free(3.02, [30.2, 2.7, 4.4], [30.4, 1.8, -2.8], 38), free(3.07, [34.3, 2.3, -0.9], [32.2, 1.4, -2.4], 38, 0.2, 0),
  cam(3.13, mid(B), Math.PI / 2 - 0.08, 0.6, 0.62, 42, 0.52, 0.02), cam(3.86, mid(B), Math.PI / 2 - 0.02, 0.58, 0.64, 42, 0.52, 0.02),
  free(3.94, [30.6, 3.4, 6.4], [27, 3.2, -2], 38), free(4.03, [15.4, 5.4, 8.6], [10.8, 4.7, -1.2], 38, -0.24, 0), cam(4.13, mid(K), -0.05, 0.26, 0.56, 42, -0.67, -0.2), cam(4.86, mid(K), 0.0, 0.23, 0.58, 42, -0.67, -0.2),
  free(4.94, [6.6, 5.2, 2.4], [5.1, 5.0, -3], 40, -0.2, 0), free(5.03, [4.6, 5.7, -1.5], [4.75, 5.4, -3.6], 42, -0.24, 0), cam(5.12, mid(S), -0.1, 0.27, 0.6, 42, -0.58, -0.08), cam(5.86, mid(S), -0.04, 0.24, 0.62, 42, -0.58, -0.08),
  free(5.92, [4.6, 6.3, 6.2], [4.4, 6.5, -3.4], 42, 0.1, 0), free(6.0, [3.4, 7.8, 2.4], [2.6, 7.8, -3.4], 42, 0.14, 0), cam(6.1, mid(R), 0.05, 0.08, 0.72, 42, 0.16, -0.06), cam(6.86, mid(R), 0.0, 0.08, 0.74, 42, 0.16, -0.06),
  cam(7.08, mid(R), -0.02, 0.06, 0.62, 42, 0.18, -0.12), cam(7.88, mid(R), 0.02, 0.06, 0.68, 42, 0.16, -0.1), free(8.08, [1.93, DESK.y + 0.3, -2.62], [1.93, DESK.y + 0.13, -3.75], 42, 0.06, -0.5), free(8.88, [1.93, DESK.y + 0.28, -2.7], [1.93, DESK.y + 0.13, -3.75], 42, 0.06, -0.5),
  free(9.08, [2.21, DESK.y + 0.13, -3.25], [2.2, DESK.y + 0.076, -3.7], 38, 0.32, -0.06), free(9.77, [2.21, DESK.y + 0.12, -3.29], [2.2, DESK.y + 0.076, -3.7], 38, 0.32, -0.06),
  free(9.86, [2.6, 8.6, 1.6], [2.4, 8.2, -3], 42), free(9.97, [6.2, 15.2, 5.6], [6.4, 15.8, -6], 42, 0.1, -0.14), free(10.14, [6.4, 15.2, 5.6], [6.5, 15.9, -6], 42, 0.1, -0.4), free(10.56, [6.9, 15.2, 5.4], [6.7, 16.1, -6], 42, 0.1, -0.5),
  // and it closes on the street at sunrise, before it goes in again
  free(10.67, [7.6, 7.6, 27.6], [7.6, 7.3, -1], 38, 0.24, 0), free(10.74, [6.6, 7.8, 23.5], [6.4, 7.5, -1], 38, 0.22, 0), free(10.8, [2.7, 8.3, 1.6], [2.4, 7.9, -3.4], 42, 0.2, 0), free(10.86, [2.2, DESK.y + 0.15, -3.14], [2.2, DESK.y + 0.07, -3.7], 40, 0.42, -0.1), free(12, [2.21, DESK.y + 0.15, -3.16], [2.2, DESK.y + 0.07, -3.7], 40, 0.42, -0.1),
];
export const TALL = [
  free(-0.8, [6.6, 7.4, 37], [6.6, 7.2, -1], 46, 0, -0.42), free(-0.7, [6.5, 7.4, 36], [6.5, 7.2, -1], 46, 0, -0.42), free(-0.34, [2.6, 8.5, 6.6], [2.2, 8.0, -3.4], 46, 0, -0.3),
  cam(0, mid(R), 0, 0.06, 0.76, 44, 0, -0.58), cam(0.5, mid(R), 0.05, 0.06, 0.76, 44, 0, -0.58),
  free(0.82, [2.6, DESK.y + 0.4, -3.0], [2.3, DESK.y + 0.02, -3.62], 44, 0, -0.1), cam(1.08, mid(R), 0.1, 0.12, 0.76, 44, 0, -0.34), cam(1.57, mid(R), -0.02, 0.1, 0.78, 44, 0, -0.34),
  free(1.67, [2.3, 8.0, 0.8], [2.1, 7.7, -3.6], 48), free(1.79, [7.2, 7.4, 37], [7.4, 7.2, -1], 46, 0, -0.4), free(1.93, [8.6, 7.2, 36], [9.0, 7.0, -1], 46, 0, -0.4), free(2.03, [16.2, 1.9, 3.0], [16.9, 1.2, -0.5], 46, 0, -0.24),
  cam(2.1, mid(J, 0.05), -0.06, 0.4, 0.36, 44, 0.42, -0.34), cam(2.2, mid(J), 0.04, 0.24, 0.72, 44, 0.06, -0.34), cam(2.86, mid(J), 0, 0.22, 0.76, 44, 0.06, -0.34),
  free(2.94, [19.4, 2.4, 9], [21, 3, -2], 46), free(3.02, [30, 2.7, 5.6], [30.6, 1.9, -2.6], 46), free(3.07, [34.3, 2.3, -1.2], [32.2, 1.4, -2.4], 46),
  free(3.13, [BENCH.x + 0.44, BENCH.top + 0.42, BENCH.z - 0.112], [BENCH.x + 0.13, BENCH.top, BENCH.z - 0.112], 44, 0, -0.26), free(3.42, [BENCH.x + 0.42, BENCH.top + 0.4, BENCH.z - 0.114], [BENCH.x + 0.13, BENCH.top, BENCH.z - 0.114], 44, 0, -0.26), cam(3.54, mid(B), Math.PI / 2 - 0.06, 0.46, 0.7, 44, 0.12, -0.32), cam(3.86, mid(B), Math.PI / 2 - 0.02, 0.48, 0.72, 44, 0.12, -0.32),
  free(3.94, [30, 3.6, 9], [27, 3.6, -2], 46), free(4.03, [14.6, 5.6, 9.6], [10.8, 4.9, -1.2], 46), free(4.12, [KETTLE.x - 0.03, KETTLE.y + 0.33, KETTLE.z + 0.6], [KETTLE.x - 0.02, KETTLE.y + 0.1, KETTLE.z], 44, 0, -0.28), free(4.34, [KETTLE.x - 0.05, KETTLE.y + 0.32, KETTLE.z + 0.56], [KETTLE.x - 0.03, KETTLE.y + 0.1, KETTLE.z], 44, 0, -0.28), cam(4.48, mid(K), 0.0, 0.3, 0.72, 44, -0.1, -0.34), cam(4.86, mid(K), 0.04, 0.28, 0.74, 44, -0.1, -0.34),
  free(4.94, [6.2, 5.4, 3.4], [5.1, 5.1, -3], 46), free(5.03, [4.8, 5.8, -1.3], [4.75, 5.5, -3.6], 46), cam(5.09, mid(S), 0.06, 0.24, 0.42, 44, -0.42, -0.36), cam(5.16, mid(S), 0.05, 0.22, 0.44, 44, -0.4, -0.36), cam(5.28, mid(S), 0.04, 0.08, 0.74, 44, 0, -0.38), cam(5.86, mid(S), 0, 0.04, 0.76, 44, 0, -0.38),
  free(5.92, [4.4, 6.4, 7.4], [4.2, 6.6, -3.4], 46, 0, -0.1), free(6.0, [2.9, 7.85, 2.6], [2.5, 7.85, -3.4], 46, 0, -0.1), cam(6.1, mid(R), 0.05, 0.08, 0.76, 44, 0, -0.38), cam(6.86, mid(R), 0, 0.08, 0.78, 44, 0, -0.38),
  cam(7.08, mid(R), -0.02, 0.06, 0.7, 44, 0, -0.42), cam(7.88, mid(R), 0.02, 0.06, 0.74, 44, 0, -0.42), free(8.08, [2.06, DESK.y + 0.42, -2.4], [2.06, DESK.y + 0.1, -3.75], 48, 0, -0.5), free(8.88, [2.06, DESK.y + 0.4, -2.48], [2.06, DESK.y + 0.1, -3.75], 48, 0, -0.5),
  cam(9.08, mid(R), 0.1, 0.13, 0.56, 44, -0.3, -0.36), cam(9.77, mid(R), 0.06, 0.12, 0.58, 44, -0.3, -0.36),
  free(9.86, [2.4, 8.6, 2], [2.3, 8.2, -3], 48), free(9.97, [5.5, 15.3, 6.0], [5.6, 15.7, -6], 48, 0, 0.0), free(10.14, [5.5, 15.3, 6.0], [5.6, 15.8, -6], 48, 0, -0.5), free(10.56, [5.7, 15.3, 5.8], [5.7, 16.0, -6], 48, 0, -0.62),
  free(10.67, [6.6, 7.6, 35], [6.6, 7.2, -1], 46, 0, -0.3), free(10.74, [5.8, 7.8, 28], [5.6, 7.4, -1], 46, 0, -0.26), free(10.8, [2.6, 8.3, 2.2], [2.3, 7.9, -3.4], 48, 0, -0.3), free(10.86, [2.2, DESK.y + 0.22, -2.86], [2.21, DESK.y + 0.08, -3.7], 44, 0, -0.56), free(12, [2.2, DESK.y + 0.22, -2.88], [2.21, DESK.y + 0.08, -3.7], 44, 0, -0.56),
];

const c = (h) => new THREE.Color(h);
/** The hours. dir: towards the sun. sun: its colour and strength; sky: top, horizon, glow; env: which probe and how strong; occ: how dark that probe's place is. */
export const HOURS = [
  { p: -0.8, dir: [-0.7, 0.13, -0.7], sun: '#ffa676', I: 6.5, top: '#3f5c9c', hor: '#b7a3b6', glow: '#ffac7c', G: 2.0, env: 1.1, expo: 1.45, tube: 0, own: 1.5, lit: 0.34, fog: 0.005, burn: 0.1, cut: 0.1 },
  { p: -0.34, dir: [-0.68, 0.2, -0.72], sun: '#ffa676', I: 6.5, top: '#4c679f', hor: '#c3a6b0', glow: '#ffb088', G: 1.7, env: 1.2, expo: 1.42, tube: 0, own: 1.1, lit: 0.3, fog: 0.006, burn: 0.3, cut: 0.05 },
  { p: 0, dir: [-0.62, 0.3, -0.76], sun: '#ffae84', I: 7.5, top: '#5f78ab', hor: '#d3b1ad', glow: '#ffbd96', G: 1.2, env: 1.7, expo: 1.5, tube: 0, own: 0, lit: 0.22, fog: 0.006, burn: 0.45 },
  { p: 0.5, dir: [-0.6, 0.34, -0.75], sun: '#ffb184', I: 7.5, top: '#5a6c9c', hor: '#f0b79c', glow: '#ffc79a', G: 1.0, env: 1.5, expo: 1.3, tube: 0, own: 0, lit: 0.1, fog: 0.006, burn: 0.42 },
  { p: 1.1, dir: [-0.55, 0.4, -0.75], sun: '#ffd0a0', I: 7.5, top: '#6f94c4', hor: '#f2d8bd', glow: '#ffe2ba', G: 0.8, env: 1.7, expo: 1.4, tube: 0, own: 0, lit: 0, fog: 0.006, burn: 0.35 },
  { p: 1.6, dir: [-0.55, 0.45, -0.72], sun: '#ffd9ae', I: 5.4, top: '#5f93cf', hor: '#eadfcf', glow: '#fff0d8', G: 0.6, env: 1.0, expo: 0.95, tube: 0, own: 0, lit: 0, fog: 0.006, burn: 0.1 },
  { p: 1.78, dir: [-0.74, 0.42, 0.5], sun: '#ffd9ac', I: 9.0, top: '#4f86c6', hor: '#e9dccb', glow: '#fff0d8', G: 0.5, env: 0.7, expo: 0.95, tube: 0, own: 0, lit: 0, fog: 0.004, burn: 0 },
  { p: 2.2, dir: [-0.78, 0.34, 0.42], sun: '#ffeedb', I: 8.0, top: '#7fa9d2', hor: '#dfe4e6', glow: '#ffffff', G: 0.4, env: 0.95, expo: 1.08, tube: 0, own: 0, lit: 0, fog: 0.0065, burn: 0.5 },
  { p: 2.84, dir: [-0.74, 0.4, 0.44], sun: '#fff0de', I: 8.0, top: '#7fa9d2', hor: '#dfe4e6', glow: '#ffffff', G: 0.4, env: 0.95, expo: 1.08, tube: 0, own: 0, lit: 0, fog: 0.006, burn: 0.5 },
  { p: 3.0, dir: [-0.45, 0.68, 0.36], sun: '#fff4e6', I: 4.0, top: '#6ea3dc', hor: '#dbe6ec', glow: '#ffffff', G: 0.3, env: 1.0, expo: 0.95, tube: 0.5, own: 0, lit: 0, fog: 0.006, burn: 0.4 },
  { p: 3.22, dir: [-0.3, 0.55, 0.5], sun: '#fff3e2', I: 6.4, top: '#64a0e0', hor: '#d6e4ee', glow: '#ffffff', G: 0.2, env: 1.25, expo: 1.22, tube: 1.0, own: 0, lit: 0, fog: 0.005, burn: 0.5 },
  { p: 3.8, dir: [-0.27, 0.56, 0.5], sun: '#fff3e2', I: 6.4, top: '#64a0e0', hor: '#d6e4ee', glow: '#ffffff', G: 0.2, env: 1.25, expo: 1.22, tube: 1.0, own: 0, lit: 0, fog: 0.005, burn: 0.5 },
  { p: 3.9, dir: [0.05, 0.8, 0.55], sun: '#fff6ea', I: 6.4, top: '#5e9ce0', hor: '#d9e6ee', glow: '#ffffff', G: 0.2, env: 1.0, expo: 0.9, tube: 0.4, own: 0, lit: 0, fog: 0.005, burn: 0.1 },
  { p: 4.4, dir: [0.3, 0.8, 0.52], sun: '#fff3e0', I: 6.4, top: '#5b98dc', hor: '#e0e6e6', glow: '#fff6e4', G: 0.2, env: 1.0, expo: 0.8, tube: 0, own: 0, lit: 0, fog: 0.005, burn: 0.74 },
  { p: 4.86, dir: [0.4, 0.76, 0.5], sun: '#ffeed4', I: 6.2, top: '#5b94d6', hor: '#e6e2d8', glow: '#fff0d8', G: 0.3, env: 1.0, expo: 0.8, tube: 0, own: 0, lit: 0, fog: 0.005, burn: 0.72 },
  { p: 5.06, dir: [0.47, 0.42, -0.77], sun: '#ffbb70', I: 10.5, top: '#5f8ccb', hor: '#f2cfa6', glow: '#ffbe73', G: 1.2, env: 0.72, expo: 0.98, tube: 0, own: 0, lit: 0, fog: 0.006, burn: 0.25 },
  { p: 5.75, dir: [0.52, 0.34, -0.78], sun: '#ffa556', I: 9.5, top: '#5576b4', hor: '#ecb78c', glow: '#ff9d55', G: 1.4, env: 0.72, expo: 0.98, tube: 0.2, own: 0.2, lit: 0.1, fog: 0.006, burn: 0.25 },
  { p: 6.1, dir: [0.6, 0.1, -0.78], sun: '#ff7a3c', I: 0.5, top: '#2c3560', hor: '#b9767a', glow: '#e88860', G: 1.0, env: 1.0, expo: 1.15, tube: 0.9, own: 1.5, lit: 0.75, fog: 0.006, burn: 0.3 },
  { p: 6.28, dir: [0.62, 0.06, -0.78], sun: '#ff7a3c', I: 0.0, top: '#232b52', hor: '#7e5a6e', glow: '#b06a5c', G: 0.8, env: 0.9, expo: 1.15, tube: 1, own: 1.6, lit: 0.9, fog: 0.006, burn: 0.3 },
  { p: 6.3, dir: [0.62, 0.06, -0.78], sun: '#7a86b8', I: 0.0, top: '#141a38', hor: '#2c2a48', glow: '#3a3350', G: 0.4, env: 0.1, expo: 1.15, tube: 0, own: 0, lit: 0, fog: 0.006, burn: 0.1 },
  { p: 6.85, dir: [0.4, 0.5, 0.6], sun: '#8c9ad8', I: 0.0, top: '#0c1026', hor: '#1c1d38', glow: '#26233c', G: 0.3, env: 0.09, expo: 1.15, tube: 0, own: 0, lit: 0, fog: 0.006, burn: 0.1 },
  { p: 7.0, dir: [0.4, 0.6, 0.6], sun: '#8c9ad8', I: 0.0, top: '#080b1c', hor: '#1a1a34', glow: '#26233c', G: 0.3, env: 1.0, expo: 1.0, tube: 0.5, own: 0, lit: 0.8, fog: 0.006, burn: 0.1 },
  { p: 9.0, dir: [0.4, 0.6, 0.6], sun: '#8c9ad8', I: 0.0, top: '#060818', hor: '#15162e', glow: '#1e1c34', G: 0.3, env: 1.0, expo: 1.0, tube: 0.3, own: 0, lit: 0.55, fog: 0.006, burn: 0.1 },
  { p: 9.8, dir: [0.4, 0.6, 0.6], sun: '#8c9ad8', I: 0.0, top: '#060818', hor: '#17172f', glow: '#1e1c34', G: 0.3, env: 1.0, expo: 1.0, tube: 0.12, own: 0, lit: 0.4, fog: 0.006, burn: 0.1 },
  { p: 10.0, dir: [-0.5, 0.5, 0.6], sun: '#9fb0ee', I: 0.85, top: '#0a1030', hor: '#2a2a50', glow: '#25223e', G: 0.3, env: 1.0, expo: 1.35, tube: 0.1, own: 0, lit: 0.85, fog: 0.006, burn: 0, cut: 0.16 },
  { p: 10.2, dir: [-0.2, 0.7, 0.6], sun: '#8fa0e0', I: 0.22, top: '#070a1c', hor: '#1b1a35', glow: '#25223e', G: 0.3, env: 1.0, expo: 1.1, tube: 0.1, own: 0, lit: 0.34, fog: 0.006, burn: 0, cut: 0.13 },
  { p: 10.4, dir: [-0.4, 0.4, 0.4], sun: '#8fa0e0', I: 0.12, top: '#0a0e26', hor: '#262344', glow: '#4a3350', G: 0.5, env: 1.0, expo: 1.1, tube: 0.05, own: 0, lit: 0.12, fog: 0.006, burn: 0, cut: 0.13 },
  { p: 10.54, dir: [-0.62, 0.14, -0.76], sun: '#ff9d7a', I: 3.0, top: '#2c3462', hor: '#c98a90', glow: '#ffb38a', G: 1.1, env: 1.0, expo: 1.05, tube: 0, own: 0, lit: 0.08, fog: 0.006, burn: 0.1, cut: 0.05 },
  { p: 10.68, dir: [-0.7, 0.34, 0.6], sun: '#ffc795', I: 8.0, top: '#5f8cc4', hor: '#eccdb4', glow: '#ffdcb6', G: 0.8, env: 0.9, expo: 1.0, tube: 0, own: 0, lit: 0, fog: 0.005, burn: 0.1 },
  { p: 10.82, dir: [-0.58, 0.42, -0.72], sun: '#ffdcb4', I: 7.5, top: '#6c9ccf', hor: '#eee0cc', glow: '#ffecd0', G: 0.7, env: 1.7, expo: 1.4, tube: 0, own: 0, lit: 0, fog: 0.006, burn: 0.5 },
  { p: 12, dir: [-0.5, 0.5, -0.72], sun: '#ffe2c0', I: 8.5, top: '#6ea2d8', hor: '#ece6da', glow: '#fff2de', G: 0.6, env: 1.7, expo: 1.4, tube: 0, own: 0, lit: 0, fog: 0.006, burn: 0.6 },
].map((h) => ({ ...h, sun: c(h.sun), top: c(h.top), hor: c(h.hor), glow: c(h.glow), dir: new THREE.Vector3(...h.dir).normalize() }));

/** Probes: taken at hour `h` from the place `at`. `from`/`to`: the stretch in which the light goes over from the one before. */
export const PROBES = [
  { h: -0.8, at: [6.5, 5, 7], occ: 0.95, from: -9, to: -9 }, { h: 0.0, at: [1.95, 7.95, -3.35], occ: 0.36, soft: 0.55, from: -0.42, to: -0.24 }, { h: 1.2, at: [1.95, 7.95, -3.3], occ: 0.36, soft: 0.9, back: 0.03, from: 0.3, to: 1.05 }, { h: 1.9, at: [11, 5, 5], occ: 0.95, from: 1.62, to: 1.72 }, { h: 2.4, at: [16.7, 1.35, -0.15], occ: 0.8, from: 2.0, to: 2.15 },
  { h: 3.4, at: [32.9, 1.75, -2.4], occ: 0.4, from: 2.98, to: 3.09 }, { h: 3.95, at: [18, 5, 5], occ: 0.95, from: 3.8, to: 3.9 }, { h: 4.4, at: [9.7, 4.0, -0.6], occ: 0.55, from: 4.02, to: 4.14 }, { h: 5.4, at: [4.85, 5.62, -3.0], occ: 0.42, from: 4.88, to: 5.0 },
  { h: 6.2, at: [1.95, 7.95, -3.2], occ: 0.36, soft: 0.5, from: 5.84, to: 5.98 }, { h: 7.3, at: [2.05, 7.86, -3.42], occ: 0.36, soft: 0.25, from: 6.4, to: 6.8 }, { h: 10.2, at: [6, 15, 4], occ: 0.95, from: 9.84, to: 9.98 }, { h: 10.69, at: [7, 5, 7], occ: 0.95, from: 10.5, to: 10.63 }, { h: 11.4, at: [1.95, 7.95, -3.3], occ: 0.36, soft: 1.3, back: 0.06, from: 10.76, to: 10.83 },
];
/** Where each section's words stand on the picture: the heading comes first, while the camera is still on its way there; then the rest. [heading, all, end] */
export const WORDS = [[-9, -9, 0.6], [0.73, 0.73, 1.62], [1.7, 2.04, 2.89], [3.03, 3.03, 3.89], [4.03, 4.03, 4.89], [5.02, 5.02, 5.88], [6.0, 6.0, 6.86], [6.99, 6.99, 7.9], [8.04, 8.04, 8.9], [9.03, 9.03, 9.78], null, [10.84, 10.84, 13]];

/** Monotone curve through the keys: no overshoot, so the camera never swings past its goal. */
export function curve(keys, get) {
  const n = keys.length, x = keys.map((k) => k.p), y = keys.map(get), d = [], m = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) d[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]); for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (3 * (x[i + 1] - x[i - 1])) / ((2 * x[i + 1] - x[i] - x[i - 1]) / d[i - 1] + (x[i + 1] + x[i] - 2 * x[i - 1]) / d[i]);
  return (p) => { if (p <= x[0]) return y[0]; if (p >= x[n - 1]) return y[n - 1]; let i = 0; while (p > x[i + 1]) i++; const h = x[i + 1] - x[i], t = (p - x[i]) / h, t2 = t * t, t3 = t2 * t; return y[i] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + y[i + 1] * (-2 * t3 + 3 * t2) + m[i + 1] * h * (t3 - t2); };
}
export function cameraPath(keys) { const f = (g) => curve(keys, g); const P = [0, 1, 2].map((i) => f((k) => k.pos[i])), A = [0, 1, 2].map((i) => f((k) => k.at[i])), F = f((k) => k.fov), X = f((k) => k.sx), Y = f((k) => k.sy); return (p, out) => { out.pos.set(P[0](p), P[1](p), P[2](p)); out.at.set(A[0](p), A[1](p), A[2](p)); out.fov = F(p); out.sx = X(p); out.sy = Y(p); return out; }; }
const hc = { sun: new THREE.Color(), top: new THREE.Color(), hor: new THREE.Color(), glow: new THREE.Color(), dir: new THREE.Vector3() };
export function hour(p) { let i = 0; while (i < HOURS.length - 2 && p > HOURS[i + 1].p) i++; const a = HOURS[i], b = HOURS[i + 1], t = Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))); for (const k of ['sun', 'top', 'hor', 'glow']) hc[k].lerpColors(a[k], b[k], t); hc.dir.lerpVectors(a.dir, b.dir, t).normalize(); for (const k of ['I', 'G', 'env', 'expo', 'tube', 'own', 'lit', 'fog', 'burn', 'cut']) hc[k] = (a[k] ?? 0) + ((b[k] ?? 0) - (a[k] ?? 0)) * t; return hc; }

/** Middle of the calm, darkened part of the picture behind the words, laptop: height, and which side. */
export const CALM = [[0, 0.5], [1.7, 0.5], [2.1, 0.74], [3.9, 0.74], [4.1, 0.6], [4.86, 0.6], [5.1, 0.5], [7.9, 0.5], [8.1, 0.72], [8.9, 0.72], [9.1, 0.5], [10.72, 0.5], [10.87, 0.42], [12, 0.52]].map(([p, y]) => ({ p, y }));
export const SIDE = [[0, 0.18], [3.88, 0.18], [4.06, 0.83], [5.85, 0.83], [6.0, 0.18], [12, 0.18]].map(([p, y]) => ({ p, y }));
/** How shallow the focus is at each stop. */
export const DEPTH = [[-0.4, 0.5], [0, 1.05], [0.5, 1.05], [0.78, 0.62], [0.9, 0.62], [1.1, 1.0], [1.62, 1.05], [2.16, 0.95], [2.9, 0.9], [3.18, 0.62], [3.85, 0.62], [4.16, 0.4], [4.85, 0.4], [5.12, 0.9], [7.9, 1.0], [8.1, 0.6], [8.9, 0.6], [9.1, 1.0], [12, 0.9]].map(([p, y]) => ({ p, y }));
/** Where the focus lies: 1 = on the phone, a little more = between it and the thing behind it. */
export const REACH = [[0, 1], [3.1, 1], [3.25, 1.04], [3.85, 1.04], [4.16, 1.14], [4.85, 1.14], [5.1, 1], [12, 1]].map(([p, y]) => ({ p, y }));
/** The held pictures: with reduced motion, without WebGL, and while the world is still being built. Per section: [place in the story, from which part of the section on]. */
export const STOPS = [[[0.2, 0]], [[1.4, 0], [1.8, 0.62]], [[2.3, 0], [2.78, 0.42]], [[3.7, 0]], [[4.3, 0], [4.8, 0.5]], [[5.78, 0]], [[6.2, 0], [6.84, 0.45]], [[7.6, 0]], [[8.8, 0]], [[9.4, 0], [9.72, 0.55]], [[10.3, 0], [10.71, 0.84]], [[11.05, 0]]];
export const OPENING = -0.78;
export const stopAt = (p) => { const i = Math.min(11, Math.max(0, Math.floor(p))), s = STOPS[i], f = p - i; let r = s[0][0]; for (const [q, from] of s) if (f >= from) r = q; return r; };
