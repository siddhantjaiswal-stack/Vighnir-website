// What is heard where in day-street. Written by sound/tools/score.py from make/more/score.json (FULL-SCORE.md): change it there, not here.
// Levels in dB against levels.js, null = silent; two points at one place are a step.
/** The quiet thread of music between the scenes. false = the page without it; nothing else depends on it. */
export const MUSIC = true;
const HIGH = [0.66, 0.98, 1.12, 0.8, 0.86, 0.76, 0.88, 0.84, 0.88, 0.84, 2.2, 1]; // heights of the sections in screens
export const stops = null; // main.js knows the place on the page of stills too
/** Places: p, one whole number = one section. high: the real heights of the sections in screens. */
export default function map({ high = HIGH } = {}) {
  const CUT = 6.285; let sum = 0; const screens = [[0, 0], ...high.map((h, i) => [i + 1, (sum += Math.max(0.05, h))])];
  const tune = (list) => list.filter((q) => MUSIC || !q.music), cues = (all) => Object.fromEntries(Object.entries(all).map(([k, c]) => [k, { ...c, play: tune(c.play ?? []) }]));
  const score = {
    screens,
    beds: [
      { name: 'street-dawn', lp: [[-0.3, 12000], [0, 4500], [1.7, 3500], [10, 12000]], line: [[-0.8, 0], [0, -1], [0.6, -3], [1.3, -8], [1.7, null], [10.42, null], [10.70, 0], [10.9, -3], [11, -5], [11.7, -7], [12, null]] },
      { name: 'leaves', pan: -0.3, lp: [[1.6, 3000], [1.8, 14000], [2.9, 14000], [3.05, 3000], [3.85, 3000], [4, 14000], [5.8, 14000], [6, 3000], [9.8, 3000], [10, 14000]], line: [[-0.8, -4], [0, -8], [0.7, -6], [1.55, -8], [1.75, 0], [2.05, -13], [2.86, -13], [2.93, -6], [3.08, -13], [3.8, -13], [3.98, 0], [4.2, -9], [4.9, -5], [5.1, -3], [5.8, -3], [6.05, -13], [CUT, -13], [CUT, -13], [CUT, null], [9.78, null], [10.0, -3], [10.7, -2], [10.9, -5], [11.7, -7], [12, null]] },
      { name: 'day-air', lp: [[2.9, 12000], [3.08, 2000], [3.85, 2000], [3.98, 12000]], line: [[0.7, null], [1.2, -7], [1.62, -6], [1.75, 0], [2.15, -5], [2.9, -2], [3.08, -9], [3.85, -9], [3.98, 0], [4.15, -4], [4.86, -4], [5.0, -4], [5.8, -5], [5.97, -9], [CUT, -9], [CUT, -9], [CUT, null], [10.7, null], [10.84, -4], [11, -5], [11.7, -8], [12, null]] },
      { name: 'night-air', cut: [1.2, 2], line: [[CUT, null], [CUT, -3], [6.85, -4], [7.0, -9], [9.76, -9], [10.02, 0], [10.3, -2], [10.6, -4], [10.75, null]] },
      { name: 'night-room', line: [[2.98, null], [3.12, 0], [3.85, 0], [3.95, null], [5.92, null], [6.1, 0], [CUT, 0], [CUT, null], [6.97, null], [7.05, -3], [8.9, -3], [9.1, -9], [9.8, null]] },
      { name: 'tube-light-hum', line: [[2.98, null], [3.12, -2], [3.85, -2], [3.95, null], [5.94, null], [6.08, 1], [6.27, 2], [CUT, 2], [CUT, null]] },
      { name: 'fan-sock', lp: 700, id: 'fan-below', line: [[0, -8], [1.3, -8], [1.6, null]] },
      { name: 'fan-sock', pan: -0.3, id: 'fan-picture', line: [[2.60, null], [2.66, -4], [2.82, -4], [2.92, null]] },
      { name: 'fan-sock', pan: -0.5, id: 'fan-here', line: [[8.30, null], [8.40, -1], [8.58, -1], [8.60, null]] },
      { name: 'cups', pan: 0.3, line: [[1.98, null], [2.12, -2], [2.52, -2], [2.60, -13], [2.74, -13], [2.82, -2], [2.90, -4], [3.02, null]] },
      { name: 'stove', pan: 0.3, line: [[1.98, null], [2.12, -1], [2.55, -1], [2.62, -13], [2.72, -13], [2.82, -1], [2.9, -2], [3.0, null]] },
      { name: 'rain-tin', pan: 0.3, line: [[2.54, null], [2.60, -5], [2.72, -5], [2.82, null]] },
      { name: 'hall', lp: [[3.9, 12000], [4.0, 2500]], line: [[2.98, null], [3.10, -1], [3.80, -2], [3.92, null], [4.08, null], [4.16, -5], [4.84, -6], [4.94, null]] },
      { name: 'tank-fill', pan: 0.2, lp: [[9.7, 1200], [9.9, 12000]], line: [[4.92, null], [5.08, -8], [5.8, -8], [5.9, null], [9.8, null], [10.02, -1], [10.62, -2], [10.74, null]] },
      { name: 'wire-wind', pan: -0.2, line: [[9.8, null], [10.04, -4], [10.6, -5], [10.72, null]] },
      { name: 'floor-room', line: [[6.36, null], [6.48, -1], [6.84, -2], [6.95, null]] },
      { name: 'line-air', bus: 'line', line: [[7.25, null], [7.27, -4], [7.40, 0], [7.52, 0], [7.56, -8], [7.90, -8], [8.20, -8], [8.25, 0], [8.42, 0], [8.5, -8], [8.70, -8], [8.74, 0], [8.88, -4], [8.90, null]] },
      { name: 'radio-tune-band', bus: 'steady', gate: { after: 'radio-warm', at: 5.5, rise: 1.5 }, line: [[9.14, null], [9.30, 0], [9.36, 0], [9.60, -9], [9.76, -9], [9.95, null]] },
      { name: 'radio-tune-station', bus: 'steady', gate: { after: 'radio-warm', at: 1, rise: 1.6 }, lp: [[9.76, 9000], [9.90, 1500], [10.05, 900], [10.4, 900], [10.9, 9000]], line: [[9.34, null], [9.58, 0], [9.76, 0], [9.90, -5], [10.03, -13], [10.45, -14], [10.70, null], [10.88, null], [11.0, -4], [11.7, -5], [12, null]] },
      { name: 'metro', hand: true, pan: -0.2, out: 1.2, shape: [[1.68, 0], [1.76, 1], [1.88, 1], [1.97, 0.15]], rate: [[1.68, 1], [1.97, 0.8]], line: [[1.67, null], [1.70, 0], [1.96, 0], [1.99, null]] },
      { name: 'metro', hand: true, pan: 0.2, id: 'metro-far', out: 1.2, line: [[10.74, null], [10.78, -6], [10.90, -6], [10.94, null]] },
      { name: 'ballpoint-line', hand: true, pan: -0.1, line: [[3.12, null], [3.14, 1], [3.47, 1], [3.49, null]] },
      { name: 'screw', hand: true, line: [[4.38, null], [4.39, 1], [4.485, 1], [4.50, null]] },
    ],
    marks: tune([
      { at: 0.06, name: 'bird-sparrow', pan: -0.5, back: 'same' }, // on the window grille
      { at: 0.20, name: 'works-tool', db: -2, pan: 0.4, back: 'same' }, // the red screwdriver is laid beside the open radio
      { at: 0.36, name: 'lane-bell', db: -2, pan: -0.5, back: 'same' }, // the street
      { at: 0.50, name: 'bird-wings', db: -3, pan: -0.4, back: 'same' },
      { at: 0.60, name: 'thread-note-a', pan: 0.1, music: true },
      { at: 0.70, name: 'works-screw', pan: 0.2, back: 'same' }, // screws in the bottle cap
      { at: 0.77, name: 'works-screw', pan: 0.2, back: 'same' }, // screws in the bottle cap
      { at: 0.86, name: 'app-message', pan: 0.2, till: 1.3, alone: 0.7, with: [{ name: 'phone-buzz-wood', db: -4, pan: 0.2 }] }, // Devika
      { at: 0.98, name: 'works-vanes', pan: 0.3, back: 'same' }, // the tuning plates are turned with one finger
      { at: 1.10, name: 'touch-type', pan: 0.1 },
      { at: 1.19, name: 'msg-tick-out', db: 1, pan: 0.1 }, // "have it already"
      { at: 1.30, name: 'lane-roll', db: -1, pan: -0.5 }, // a shop opens
      { at: 1.40, name: 'set-glass', pan: -0.3, back: 'same' }, // the chai is finished
      { at: 1.50, name: 'cloth-bag', db: -1, pan: -0.2, back: 'same' }, // she goes: bag, dupatta
      { at: 1.59, name: 'house-door', db: 4, pan: 0.2, back: 'same' }, // room 214
      { at: 1.65, name: 'house-steps', pan: 0.1, back: 'same' }, // down the stairs
      { at: 1.91, name: 'lane-bell', db: 1, pan: 0.4, back: 'same' }, // a bicycle passes
      { at: 2.06, name: 'steel-set', db: -2, pan: 0.2, back: 'same' }, // the plate of poha is put down
      { at: 2.11, name: 'app-moment', pan: 0.2, till: 2.28, alone: 1.2, with: [{ name: 'phone-buzz-steel', db: -3, pan: 0.2 }] },
      { at: 2.23, name: 'spoon-ladle', db: -1, pan: 0.4, back: 'same' }, // the big karahi
      { at: 2.335, name: 'shutter-1', pan: 0.2, till: 2.46 },
      { at: 2.475, name: 'shutter-2', pan: 0.2, till: 2.62 },
      { at: 2.37, name: 'paper-land', pan: 0.2 }, // the picture lands on the phone
      { at: 2.51, name: 'paper-land', pan: 0.2 }, // the picture lands on the phone
      { at: 2.65, name: 'touch-thumb', db: 6, pan: 0.2, back: 'same' }, // friends' pictures: rain on a tram window, a fan with a sock (B)
      { at: 2.75, name: 'spoon-plate', db: 1, pan: -0.2, back: 'same' }, // she eats at last
      { at: 2.85, name: 'metro-doors', db: -5, pan: -0.1, back: 'same' },
      { at: 2.93, name: 'thread-note-b', music: true },
      { at: 2.98, name: 'lane-bell', db: -2, pan: 0.4, back: 'same' }, // the college gate
      { at: 3.04, name: 'tube-light-start', db: -5, pan: -0.1 },
      { at: 3.08, name: 'creak-cane', back: 'same' }, // the bench
      { at: 3.12, name: 'paper-turn', pan: -0.2, back: 'same' }, // the last page
      { at: 3.32, name: 'house-steps', db: -1, pan: 0.5, back: 'same' }, // somebody late, far down the hall
      { at: 3.52, name: 'touch-thumb', pan: 0.3, back: 'same' }, // Home glides up
      { at: 3.62, name: 'touch-thumb', pan: 0.3, back: 'same' }, // Home glides up
      { at: 3.70, name: 'works-tool', db: -3, pan: -0.1, back: 'same' }, // the ballpoint is dropped
      { at: 3.79, name: 'set-book', pan: -0.2, back: 'same' }, // the notebook shuts
      { at: 3.87, name: 'thread-note-c', music: true },
      { at: 4.00, name: 'cloth-flap', pan: 0.3, back: 'same' }, // the blue tarpaulin
      { at: 4.08, name: 'house-steps', db: -1, pan: -0.3, back: 'same' }, // the hostel corridor
      { at: 4.16, name: 'works-tool', pan: 0.4, back: 'same' }, // the screwdriver is taken from the newspaper
      { at: 4.25, name: 'paper-slide', db: -1, pan: -0.2, back: 'same' }, // the newspaper is pulled straight
      { at: 4.31, name: 'works-screw', pan: 0.1, back: 'same' }, // the wire back under its screw
      { at: 4.375, name: 'steel-lid', db: -3, back: 'same' }, // the base plate
      { at: 4.44, name: 'msg-tick-in', db: -3, pan: -0.4 }, // two comments on the Mini
      { at: 4.54, name: 'msg-tick-in', db: -3, pan: -0.4 }, // two comments on the Mini
      { at: 4.495, name: 'works-tool', pan: 0.3, back: 'same' },
      { at: 4.605, name: 'steel-heavy', back: 'same' }, // the kettle on its foot
      { at: 4.64, name: 'steel-lid', db: -5, back: 'same' },
      { at: 4.665, name: 'switch-on', back: 'switch-off', till: 4.8 }, // the orange lamp
      { at: 4.77, name: 'set-glass', pan: 0.2, back: 'same' }, // a glass is ready
      { at: 4.84, name: 'house-door', db: -1, pan: 0.5, back: 'same' }, // the next patient
      { at: 4.91, name: 'house-steps', pan: -0.2, back: 'same' }, // up the stairs
      { at: 4.97, name: 'thread-note-a', music: true },
      { at: 5.02, name: 'bird-dove', pan: 0.4, back: 'same' }, // pigeons in the jaali
      { at: 5.06, name: 'steel-set', pan: 0.2, back: 'same', echo: true }, // the first glass
      { at: 5.10, name: 'touch-type', pan: -0.3 },
      { at: 5.29, name: 'touch-type', pan: -0.3 },
      { at: 5.16, name: 'msg-tick-out', pan: -0.3 },
      { at: 5.35, name: 'msg-tick-out', pan: -0.3 },
      { at: 5.25, name: 'msg-tick-in', pan: -0.3 }, // the third is the voice note
      { at: 5.43, name: 'msg-tick-in', pan: -0.3 }, // the third is the voice note
      { at: 5.52, name: 'msg-tick-in', pan: -0.3 }, // the third is the voice note
      { at: 5.57, name: 'spoon-plate', db: -2, pan: 0.2, back: 'same', echo: true }, // the saucer on Shirin's glass
      { at: 5.65, name: 'bird-wings', pan: 0.4, back: 'same' }, // out of the jaali
      { at: 5.78, name: 'house-door', db: -1, pan: 0.4, back: 'same', echo: true }, // classes are over
      { at: 5.87, name: 'thread-note-b', music: true },
      { at: 5.93, name: 'house-dish', pan: -0.4, back: 'same' }, // the block cooks
      { at: 6.13, name: 'house-dish', db: 2, pan: 0.4, back: 'same' }, // the block cooks
      { at: 5.99, name: 'tube-light-start', db: -4, pan: 0.1 }, // her tube
      { at: 6.04, name: 'touch-type', pan: 0.1 },
      { at: 6.10, name: 'msg-tick-out', db: 4, pan: 0.1 },
      { at: 6.18, name: 'house-tap', db: 1, pan: 0.5 }, // pump and pipes: everything runs
      { at: 6.39, name: 'msg-tick-in', pan: 0.1, till: 6.39 + 0.06 },
      { at: 6.47, name: 'msg-tick-in', pan: 0.1, till: 6.47 + 0.06 },
      { at: 6.57, name: 'msg-tick-in', pan: 0.1, till: 6.78 },
      { at: 6.43, name: 'flame-torch', db: -3, pan: -0.4, lp: 2500, till: 6.7 }, // first window
      { at: 6.51, name: 'flame-match', db: -2, pan: -0.5, lp: 2500, till: 6.8 }, // a candle
      { at: 6.61, name: 'flame-torch', db: -5, pan: 0.3, lp: 2000 },
      { at: 6.68, name: 'house-door', pan: 0.4, back: 'same' }, // people come out on the balconies
      { at: 6.76, name: 'lane-bell', db: -2, pan: -0.4, back: 'same' }, // one hears the street again
      { at: 6.84, name: 'creak-cane', back: 'same' },
      { at: 6.92, name: 'tube-light-start', db: -5, pan: -0.4, lp: 1500 }, // the block comes back
      { at: 6.965, name: 'switch-on', pan: -0.2, back: 'switch-off', till: 7.0 }, // her lamp
      { at: 7.26, name: 'call-on', pan: 0.1, till: 7.5, after: 'app-ringback' },
      { at: 7.22, name: 'creak-cane', db: -2, pan: -0.1 }, // she sits up straight
      { at: 7.42, name: 'set-mug', db: -6, pan: 0.1, lp: 2500, till: 7.52, after: 'app-ringback' }, // at the other end of the line
      { at: 7.72, name: 'house-dish', db: -6, pan: -0.5, back: 'same' }, // the world goes on, she still says nothing
      { at: 7.84, name: 'creak-cane', db: -4, pan: -0.1 },
      { at: 7.95, name: 'paper-slide', db: -1, pan: 0.3, back: 'same' }, // the form with her marks
      { at: 8.10, name: 'paper-turn', db: -3, pan: 0.3, back: 'same' },
      { at: 8.18, name: 'creak-cane', db: -3, pan: -0.1 },
      { at: 8.31, name: 'creak-arm', pan: 0.1, back: 'same' }, // the lamp is turned: the day stands there, the fan (B) ticks
      { at: 8.44, name: 'steel-lid', db: -4, back: 'same' }, // the kettle catches the light
      { at: 8.80, name: 'ballpoint-tick', db: -2, pan: -0.1 }, // she writes it down
      { at: 8.90, name: 'call-end', till: 8.94 },
      { at: 8.95, name: 'switch-off', pan: -0.2, back: 'switch-on' },
      { at: 9.00, name: 'creak-cane', pan: -0.1, back: 'same' }, // she pulls the radio near
      { at: 9.06, name: 'works-knob', pan: 0.4, back: 'same' },
      { at: 9.24, name: 'works-knob', db: -2, pan: 0.4, back: 'same' }, // the needle walks
      { at: 9.38, name: 'touch-press', pan: -0.1 }, // the Story goes out
      { at: 9.49, name: 'app-message', db: -2, till: 9.72, with: [{ name: 'phone-buzz-wood', db: -9 }] }, // Shirin: WHAT
      { at: 9.60, name: 'creak-cot', pan: -0.5 }, // "coming to your side of the room": the other bed
      { at: 9.68, name: 'cloth-move', pan: -0.3 }, // blanket and all
      { at: 9.80, name: 'house-window', back: 'same' }, // the window is pushed open for the radio
      { at: 9.92, name: 'cloth-flap', pan: 0.4, back: 'same' }, // the washing on the terrace
      { at: 10.06, name: 'house-dish', pan: -0.4, back: 'same' }, // below us
      { at: 10.35, name: 'house-dish', db: -1, pan: 0.3, back: 'same' }, // below us
      { at: 10.13, name: 'lane-stick', pan: 0.4, back: 'same' }, // the watchman
      { at: 10.42, name: 'lane-stick', db: -3, pan: 0.6, back: 'same' }, // the watchman
      { at: 10.28, name: 'cloth-flap', db: -2, pan: 0.4, back: 'same' },
      { at: 10.49, name: 'bird-dove', db: -1, pan: -0.4, back: 'same' }, // the sky gets light
      { at: 10.56, name: 'lane-roll', pan: 0.5 }, // the first shop
      { at: 10.63, name: 'bird-sparrow', pan: -0.3, back: 'same' },
      { at: 10.69, name: 'bird-wings', pan: 0.3, back: 'same' }, // from the tanks
      { at: 10.83, name: 'lane-bell', pan: -0.4, back: 'same' },
      { at: 10.90, name: 'cloth-move', db: -2, pan: -0.2, back: 'same' }, // the curtain of the room
      { at: 11.03, name: 'bird-sparrow', db: -1, pan: -0.5, back: 'same' }, // on the grille, as at the start
      { at: 11.25, name: 'house-steps', db: -3, pan: 0.3, back: 'same' }, // the corridor
      { at: 11.55, name: 'lane-bell', db: -3, pan: -0.5, back: 'same' }, // the foot
      { at: 11.85, name: 'bird-wings', db: -4, pan: 0.4, back: 'same' },
    ]),
    runs: tune([
      { at: 1.80, name: 'scooter', pan: -0.4, span: [1.80 - 0.005, 2.3], till: 2.3 }, // on the street in front of the house
      { at: 1.975, name: 'metro-doors', db: -2, pan: -0.1, span: [1.975 - 0.005, 2.5], till: 2.5 }, // the train stands over the stall
      { at: 3.92, name: 'scooter', db: -2, pan: 0.4, span: [3.92 - 0.005, 4.3], till: 4.3 },
      { at: 4.667, name: 'kettle-boil', delay: 0.4, from: 4, then: 'kettle-click', span: [4.667 - 0.005, 5.02], till: 5.02, out: 0.6, line: [[4.86, 0], [5.0, -8]] },
      { at: 5.70, name: 'scooter', db: -6, pan: -0.5, span: [5.70 - 0.005, 6.1], till: 6.1 },
      { at: 6.985, name: 'app-ringback', pan: 0.1, till: 7.42, delay: 0.1, every: 3.05, times: 2, least: 1.1, span: [6.985 - 0.005, 7.26], out: 0.09 }, // Mansi calls: delay 0.1, every 3.05, times 2, least 1.1
      { at: 9.10, name: 'radio-warm', pan: 0.2, till: 9.4, span: [9.10 - 0.005, 9.95], bus: 'steady', out: 0.5, line: [[9.36, 0], [9.6, -6], [9.9, -14]] },
      { at: 10.20, name: 'scooter', db: -4, pan: -0.4, span: [10.20 - 0.005, 10.5], till: 10.5 },
      { at: 10.76, name: 'scooter', db: -2, pan: 0.4, span: [10.76 - 0.005, 11.2], till: 11.2 }, // the metro (H) far behind
    ]),
    life: [[-1, 1.5, ['bird-sparrow', 'lane-bell', 'house-dish', 'house-tap']], [2.1, 2.9, ['spoon-ladle', 'spoon-plate', 'lane-bell']], [3.15, 3.8, ['house-steps', ['creak-cane', -4, null], 'paper-turn'], 2500], [4.2, 4.85, ['house-door', 'house-steps', 'bird-dove']], [5.1, 5.8, ['bird-dove', 'bird-wings', 'house-dish']], [6.7, 8.9, ['house-dish', 'house-tap', 'lane-stick', 'creak-cane']], [10, 10.45, ['cloth-flap', 'lane-stick', 'house-dish']], [10.5, 99, ['bird-sparrow', 'bird-dove', 'bird-wings', 'lane-bell', 'cloth-flap']]],
    cuts: [{ at: CUT, name: 'power-cut', back: 'tube-light-start', backDb: -4 }], pauses: [[7.55, 7.70, 10], [8.62, 8.72, 10]],
    cues: { focus: { once: true, play: [{ name: 'works-knob', db: -8 }] }, sent: { play: [{ name: 'works-knob' }, { name: 'bird-wings', delay: 2.4, db: -3 }], lines: { 'radio-tune-station': [[0, -4], [0.15, null], [1.5, null], [1.9, 0], [13, 0], [15, -4]], 'radio-tune-band': [[0, null], [0.15, 0], [1.5, 0], [1.9, -10], [2.6, null]] } }, unsent: { play: [{ name: 'works-knob', db: -4 }] } },
  };
  return { ...score, cues: cues(score.cues) };
}
