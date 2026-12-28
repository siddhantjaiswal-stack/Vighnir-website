// The sets of the world: what is in them, where they stand, and which light is baked into them.
import { yourRoom, herRoom, kitchen, music, flat, zoya, jobin, manpreet, empty } from './rooms.js';
import { hostel, HOSTEL_LIGHTS, tower, oldHouse, perch, perchClub, lap, town, trees, poles, PLACE, HER_AT, bayX, FL } from './block.js';
import { shirtDry } from './shirt.js';
const at = (n) => [bayX(PLACE[n][0]), PLACE[n][1] * FL, 0], dusk = { up: 0.7, horizon: 1.1, below: 0.12 };
export const LANE = [300, 0, 0];
export const SETS = [
  { name: 'you', build: yourRoom, seed: 3, at: at('you'), light: { sky: dusk, spots: [{ p: [-0.25, 2.0, -0.42], i: 2.2, r: 0.5 }] } }, // channel t: the street through the window
  { name: 'her', build: herRoom, seed: 5, at: HER_AT, turn: Math.PI, light: { sky: dusk, spots: [{ p: [-0.75, 2.1, 2.3], i: 2.4, r: 0.35 }] } },
  { name: 'kitchen', build: kitchen, seed: 7, at: [LANE[0] - 2.3, 0, 0], light: { sky: dusk } }, { name: 'music', build: music, seed: 8, at: LANE, light: { sky: dusk } }, { name: 'flat', build: flat, seed: 9, at: [LANE[0] + 2.3, 0, 0], light: { sky: dusk } },
  { name: 'zoya', build: zoya, seed: 11, at: at('zoya'), light: { sky: dusk } }, { name: 'jobin', build: jobin, seed: 12, at: at('jobin'), light: { sky: dusk } }, { name: 'manpreet', build: manpreet, seed: 13, at: at('manpreet'), light: { sky: dusk } },
  { name: 'empty', build: empty, seed: 14, at: at('empty'), light: { sky: dusk, spots: [{ p: [-4.2, 3.2, 9], i: 60, r: 0.25 }] } },
  { name: 'hostel', build: hostel, seed: 21, at: [0, 0, 0], light: { sky: { up: 0.75, horizon: 0.9, below: 0.1, front: [-0.35, 0, 0.93] }, spots: HOSTEL_LIGHTS, spill: 0.9993 } },
  { name: 'tower', build: tower, seed: 22, at: [HER_AT[0], 0, HER_AT[2]], turn: Math.PI, light: { sky: { up: 0.75, horizon: 0.9, below: 0.1 }, spots: [{ p: [8, 7, 14], i: 40, r: 0.4 }, { p: [-9, 7, 14], i: 40, r: 0.4 }], spill: 0.9993 } },
  { name: 'lane', build: oldHouse, seed: 23, at: LANE, light: { sky: { up: 1.0, horizon: 0.5, below: 0.05 }, spots: [{ p: [-4.4, 4.4, 2.6], i: 16, r: 0.3 }, { p: [7.5, 4.6, 2.6], i: 16, r: 0.3 }] } },
  { name: 'lap', build: lap, seed: 28, at: [0, 0, 0], light: { sky: { up: 0.35, horizon: 1, below: 0.1, front: [0, 0, -1] }, spots: [{ p: [0.8, 0.7, -1.6], i: 1.6, r: 0.4 }] } },
  { name: 'perch', build: perch, seed: 24, at: [0, 0, 0], light: { sky: { up: 0.8, horizon: 0.7, below: 0.1 }, spots: [{ p: [-1.6, 1.5, 0.9], i: 5, r: 0.3 }] } },
  { name: 'perch2', build: perchClub, seed: 25, at: [0, 0, 0], light: { sky: { up: 0.8, horizon: 0.7, below: 0.1 }, spots: [{ p: [2.6, 1.9, 1.5], i: 6, r: 0.3 }] } },
  { name: 'dry', build: shirtDry, seed: 26, at: at('you'), light: { sky: { up: 0.4, horizon: 1, below: 0.05, front: [0, 0, 1] }, spots: [{ p: [-0.05, 1.35, -1.55], i: 1, r: 0.12 }] } },
  { name: 'town', build: town, seed: 31, at: [0, 0, 0] }, { name: 'trees', build: trees, seed: 32, at: [0, 0, 0] }, { name: 'poles', build: poles, seed: 33, at: [0, 0, 0] },
];
