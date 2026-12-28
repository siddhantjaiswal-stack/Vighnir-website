// The scroll, measured in screens. Every stop: how long it lasts and where the camera stands, for a wide picture and for an upright one.
export const LEN = { first: 0.62, letter: 0.52, host: 0.98, ask: 0.86, nine: 1.10, pune: 0.66, others: 0.88, floor: 0.78, shirt: 0.56, mini: 0.74, club: 0.90 };
export const ORDER = Object.keys(LEN);
export const S = {}; { let a = 0; for (const k of ORDER) { S[k] = a; a += LEN[k]; } S.answers = a; }
// when the words are up, in screens from the start of their stop. One title goes as the next one comes: the reader is never left alone with a picture
export const WORDS = { first: [-1, 0.50], letter: [-0.07, 0.505], ask: [0.03, 0.845], pune: [-0.035, 0.625], others: [0.0, 0.845], floor: [0.0, 0.745], shirt: [0.0, 0.52], mini: [-0.005, 0.70], club: [-0.005, 0.73] };

// vp: where the optical axis meets the picture (-1..1), so uprights stay upright. ap: lens radius; focus: metres.
const K = (pos, look, o = {}) => ({ pos, look, fov: 45, vp: [0, 0], up: [0, 1, 0], focus: 1, ap: 0.002, ...o }), DOWN = [0, 0, -1];
/** level, along the table (yaw to the right in degrees) */
const seat = (x, y, z, o = {}) => { const a = ((o.yaw ?? 0) * Math.PI) / 180; return K([x, y, z], [x + Math.sin(a), y, z - Math.cos(a)], { focus: 0.36, ap: 0.0011, ...o }); };
export const CAMS = {
  wide: {
    first: seat(0.03, 1.10, 1.40, { vp: [0.12, 0.34], focus: 0.42, ap: 0.0010 }),
    letter: K([-0.06, 1.33, 0.62], [-0.06, 0.75, 0.57], { fov: 38, up: DOWN, focus: 0.58, ap: 0.003 }),
    check: K([0.0, 1.21, -0.622], [0.0, 0.75, -0.625], { fov: 38, up: DOWN, vp: [0.40, 0], focus: 0.46, ap: 0.0016 }),
    host: seat(0.05, 1.11, 1.40, { vp: [0.13, 0.34] }),
    ask: seat(0.237, 1.10, 1.40, { vp: [-0.32, 0.34] }),
    nine: K([4.0, 1.30, 0], [0, 1.30, 0], { fov: 34, vp: [0, -0.12], focus: 4.0, ap: 0.003 }),
    pune: K([10.6, 1.75, 0], [0, 1.75, 0], { fov: 36, vp: [0, -0.10], focus: 10, ap: 0 }),
    others: K([0.20, 1.36, 0.32], [0.20, 0.75, 0.32], { fov: 38, up: DOWN, vp: [0.64, 0], focus: 0.42, ap: 0.0010 }),
    floor: seat(0.0, 1.10, 1.40, { vp: [0, 0.22], focus: 0.6, ap: 0.0010 }),
    shirt: seat(0.0, 1.10, -0.50, { yaw: 24, fov: 46, vp: [0.16, 0.26], focus: 0.44, ap: 0.0010 }),
    mini: K([-0.02, 1.26, 0.98], [0.02, 0.76, 0.16], { fov: 40, vp: [0.16, 0.0], focus: 0.6, ap: 0.0012 }),
    club: seat(-0.10, 1.13, 1.48, { vp: [0.16, 0.34], focus: 0.9, ap: 0.0012 }),
    answers: K([-0.10, 2.05, -1.4], [-2.3, 2.05, -1.4], { fov: 34, focus: 2.2, ap: 0.002 }),
    end: K([-0.70, 1.55, 4.95], [-0.05, 1.10, 0.9], { fov: 38, vp: [0.26, 0.32], focus: 3.0, ap: 0.004 }),
  },
};
CAMS.tall = {
  first: seat(0.045, 1.075, 1.40, { fov: 52, vp: [-0.25, -0.05], focus: 0.42, ap: 0.0009 }),
  letter: K([-0.255, 1.42, 0.60], [-0.255, 0.75, 0.55], { fov: 44, up: DOWN, vp: [0, -0.24], focus: 0.67, ap: 0.002 }),
  check: K([0.0, 1.27, -0.622], [0.0, 0.75, -0.625], { fov: 44, up: DOWN, vp: [0, -0.35], focus: 0.52, ap: 0.0015 }),
  host: seat(0.089, 1.075, 1.40, { fov: 52, vp: [0.25, -0.05] }),
  ask: seat(0.092, 1.085, 1.42, { fov: 52, vp: [0.25, -0.03] }),
  nine: K([0.0, 2.35, 3.05], [0, 0.90, -0.2], { fov: 46, vp: [0, -0.21], focus: 3.0, ap: 0.002 }),
  pune: seat(0.0, 1.75, 3.05, { fov: 56, vp: [0, 0.066], focus: 12, ap: 0 }),
  others: K([0.13, 1.385, 0.40], [0.13, 0.75, 0.40], { fov: 44, up: DOWN, vp: [0.40, -0.54], focus: 0.46, ap: 0.0010 }),
  floor: seat(0.045, 1.176, 1.40, { fov: 52, vp: [0.0, 0.36], focus: 0.6 }),
  shirt: seat(0.0, 1.075, -0.50, { yaw: 32, fov: 52, vp: [0.0, -0.20], focus: 0.45 }),
  mini: K([0.0, 1.40, 1.02], [0.0, 0.76, 0.12], { fov: 50, vp: [0, -0.10], focus: 0.7, ap: 0.0012 }),
  club: seat(0.0, 1.176, 1.44, { fov: 52, vp: [0.0, 0.45], focus: 0.9 }),
  answers: K([-0.10, 2.24, -1.4], [-2.3, 2.24, -1.4], { fov: 36, focus: 2.2, ap: 0.002 }),
  end: seat(-0.42, 2.02, 4.95, { yaw: 7.5, fov: 58, vp: [0.02, 0.06], focus: 3.0, ap: 0.003 }),
};
/** where the phone stands on its books: x, z of its middle, turn, how far it leans back, a thicker book below */
export const PLACE = {
  wide: { first: [0.183, 1.06, -0.10], ask: [0.183, 1.06, 0.10], stage: [0.02, 0.86, 1.15], others: [0.20, 0.32, 0.03, Math.PI / 2, 0, 0.064], floor: [0.0, 1.06, 0], shirt: [0.105, -0.826, -0.26], mini: [0.112, 0.665, -0.10, 0.42], club: [0.038, 1.12, -0.08] },
  tall: { first: [0.038, 1.06, 0.02], ask: [0.040, 1.075, 0.06], stage: [0.10, 0.95, 0.10], others: [0.13, 0.40, -0.03, Math.PI / 2, 0, 0.064], floor: [0.045, 1.06, 0], shirt: [0.164, -0.798, -0.45], mini: [0.045, 0.735, -0.04, 0.44, 0.06], club: [0.0, 1.10, 0] },
};
/** the empty chair, the shirt on its line, the lamp over it: where they are in the first picture */
export const FIRST = { wide: { chair: [0.56, -1.46, -0.62], shirt: [1.22, 1.24, -2.2], lamp: [0.32, -1.02], dawn: [1.12, 1.13, -2.2] }, tall: { chair: [0.60, -2.0, -0.55], shirt: [-0.05, 1.22, -3.2], lamp: [0.62, -1.95], dawn: [1.187, 1.24, -2.588] } };
/** the other hosts' tables are seen from above: how far their things are moved, how the guitar lies (x, z, turn), where the lamp hangs */
export const SET = { wide: { at: [0, 0], guitar: [-0.061, 0.607, -0.30], lamp: [-0.10, -0.10] }, tall: { at: [0.065, 0.065], guitar: [-0.031, 0.585, -0.30], lamp: [-0.12, -0.10] } };
/** her check, on her end of the table: [x, z, turn] */
export const CHECK = { wide: { slip: [-0.048, 0.034, -0.04], id: [-0.082, -0.056, 0.05], her: [0.084, -0.004, 0.06] }, tall: { slip: [0.0, -0.080, -0.03], id: [-0.045, 0.006, 0.05], her: [0.046, 0.050, -0.05] } };
