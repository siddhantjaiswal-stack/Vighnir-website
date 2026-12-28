// Levels in dB against levels.js, null = silent; two points at one place are a step.
/** The quiet thread of music between the scenes. false = the page without it; nothing else depends on it. */
export const MUSIC = true;
const PACE = [[0, 0], [0.34, 0.26], [0.70, 0.51], [1.78, 1.31], [2.16, 1.56], [3.24, 2.34], [3.62, 2.59], [4.50, 3.19], [4.88, 3.44], [5.50, 3.87], [5.90, 4.27], [5.98, 4.33], [6.36, 4.58], [7.12, 5.12], [7.50, 5.36], [8.42, 6.03], [8.60, 6.11], [9.34, 6.62], [9.46, 6.68], [9.96, 7.18], [10.22, 7.60], [10.36, 7.67], [11.26, 8.24]]; // story/pace.json
export const stops = [['#hero', 0.1], ['#s1', 1.5], ['#s2', 2.45], ['#s3', 4.0], ['#s4', 5.7], ['#s5', 6.7], ['#s6', 7.9], ['#s7', 8.8], ['#s8', 9.62], ['#s9', 11.1], ['#answers', 12], ['#join', 13.9]];
/** Places: the story time t. pace: story/pace.json; ans: where the answers begin and end, in screens after the stage. */
export default function map({ pace = PACE, ans = [0.4, 2.5] } = {}) {
  const CUT = 7.51, last = pace.at(-1)[1], screens = [...pace, [11.7, last + Math.max(0.05, ans[0])], [13.0, last + Math.max(0.1, ans[1])], [13.9, last + Math.max(0.1, ans[1]) + 0.52]];
  const tune = (list) => list.filter((q) => MUSIC || !q.music), cues = (all) => Object.fromEntries(Object.entries(all).map(([k, c]) => [k, { ...c, play: tune(c.play ?? []) }]));
  const score = {
    screens,
    beds: [
      { name: 'street-dawn', pan: -0.2, lp: [[2, 4500], [13, 12000]], line: [[0, -1], [0.7, -3], [1.6, -8], [2.0, null], [12.9, null], [13.3, -1], [13.9, -4]] },
      { name: 'leaves', pan: -0.4, lp: [[12.8, 3000], [13.1, 14000]], line: [[0, -8], [1.7, -7], [2.0, null], [4.6, null], [4.9, -5], [5.9, -6], [6.3, -3], [7.1, -4], [7.4, null], [11.3, null], [11.7, -9], [12.9, -7], [13.4, -4], [13.9, -6]] },
      { name: 'day-air', lp: [[3.4, 12000], [3.5, 2000], [4.6, 2000], [4.9, 3500], [6.0, 3500], [6.2, 12000]], line: [[1.8, null], [2.2, -4], [3.2, -3], [3.6, -9], [4.5, -9], [4.88, -5], [5.98, -5], [6.36, -3], [7.12, -5], [7.5, -10], [CUT, -10], [CUT, null], [13.2, null], [13.9, -6]] },
      { name: 'night-air', pan: -0.3, cut: [1.2, 2], line: [[CUT, null], [CUT, -3], [8.45, -3], [8.6, -9], [10.3, -8], [11.26, -4], [13.0, -6], [13.4, null]] },
      { name: 'night-room', line: [[3.4, null], [3.62, -2], [4.5, -2], [4.7, null], [7.2, null], [7.45, 0], [CUT, 0], [CUT, null], [8.50, null], [8.7, -3], [10.25, -4], [10.5, -9], [11.3, -10], [13.0, -11], [13.3, null]] },
      { name: 'tube-light-hum', line: [[3.4, null], [3.62, -1], [4.5, -1], [4.7, null], [7.12, null], [7.36, 3], [7.50, 4], [CUT, 4], [CUT, null]] },
      { name: 'fan-sock', lp: 700, id: 'fan-below', line: [[0, -8], [1.4, -8], [1.7, null]] },
      { name: 'fan-sock', pan: -0.3, id: 'fan-picture', line: [[3.05, null], [3.10, -4], [3.24, -4], [3.36, null]] },
      { name: 'fan-sock', pan: -0.5, id: 'fan-here', line: [[9.54, null], [9.60, 0], [9.69, 0], [9.70, null]] },
      { name: 'metro', pan: [[2.02, -0.3], [2.55, 0.3]], rate: [[2.02, 1], [2.55, 0.9]], line: [[2.00, null], [2.14, -4], [2.40, -8], [2.55, null]] },
      { name: 'stove', pan: -0.3, line: [[1.9, null], [2.16, -3], [2.96, -3], [3.05, -13], [3.24, -13], [3.45, null]] },
      { name: 'cups', pan: 0.3, line: [[1.9, null], [2.14, -4], [2.96, -3], [3.06, -10], [3.26, -8], [3.5, null]] },
      { name: 'rain-tin', pan: 0.3, line: [[3.00, null], [3.05, -5], [3.16, -5], [3.28, null]] },
      { name: 'hall', lp: [[4.7, 12000], [4.9, 2500]], line: [[3.4, null], [3.62, -2], [4.5, -3], [4.86, -7], [5.9, -9], [6.2, null]] },
      { name: 'floor-room', line: [[7.62, null], [7.84, -1], [8.36, -1], [8.48, null]] },
      { name: 'line-air', bus: 'line', line: [[8.73, null], [8.75, -4], [8.84, 0], [8.90, 0], [8.93, -8], [9.50, -8], [9.58, 0], [9.67, 0], [9.71, -10], [9.94, -10], [9.98, 0], [10.18, -4], [10.21, null]] },
      { name: 'radio-tune-band', bus: 'steady', gate: { after: 'radio-warm', at: 5.5, rise: 1.5 }, line: [[10.44, null], [10.60, 0], [10.72, 0], [10.98, -9], [11.26, -9], [11.6, null]] },
      { name: 'radio-tune-station', bus: 'steady', gate: { after: 'radio-warm', at: 1, rise: 1.6 }, lp: [[11.26, 9000], [11.7, 1800], [12.9, 1800], [13.4, 9000]], line: [[10.66, null], [10.94, 0], [11.26, 0], [11.7, -4], [12.9, -5], [13.4, -4], [13.9, -4]] },
      { name: 'wood-turn', hand: true, line: [[1.76, null], [1.82, 0], [2.12, 0], [2.18, null]] },
      { name: 'wood-turn', hand: true, line: [[3.22, null], [3.28, 0], [3.58, 0], [3.64, null]] },
      { name: 'wood-turn', hand: true, line: [[4.48, null], [4.54, 0], [4.84, 0], [4.90, null]] },
      { name: 'wood-turn', hand: true, line: [[5.96, null], [6.02, 0], [6.32, 0], [6.38, null]] },
      { name: 'wood-turn', hand: true, line: [[7.10, null], [7.16, 0], [7.40, 0], [7.46, null]] },
      { name: 'ballpoint-line', hand: true, line: [[3.68, null], [3.70, 2], [4.14, 2], [4.16, null]] },
      { name: 'screw', hand: true, line: [[5.17, null], [5.18, 2], [5.35, 2], [5.36, null]] },
    ],
    marks: tune([
      { at: 0.05, name: 'bird-sparrow', pan: -0.5, back: 'same' }, // outside the bars whose shadow lies on the radio
      { at: 0.15, name: 'works-tool', pan: 0.4, back: 'same' }, // the screwdriver is laid down
      { at: 0.27, name: 'lane-bell', db: -3, pan: -0.5, back: 'same' },
      { at: 0.38, name: 'works-knob', db: -2, pan: 0.3, back: 'same' }, // the loose knob is tried: dead
      { at: 0.52, name: 'touch-thumb', pan: 0.1, back: 'same' }, // Devika's page
      { at: 0.66, name: 'thread-note-a', music: true },
      { at: 0.80, name: 'set-glass', pan: 0.4, back: 'same' }, // the chai
      { at: 0.94, name: 'house-dish', db: -2, pan: -0.5, back: 'same' },
      { at: 1.06, name: 'touch-thumb', pan: 0.1, back: 'same' },
      { at: 1.17, name: 'works-screw', pan: 0.1, back: 'same' }, // the lens is in the bottle cap
      { at: 1.24, name: 'works-screw', pan: 0.1, back: 'same' }, // the lens is in the bottle cap
      { at: 1.33, name: 'works-vanes', pan: 0.3, back: 'same' }, // the dial and its plates
      { at: 1.43, name: 'app-message', pan: 0.1, till: 1.78, alone: 0.7, with: [{ name: 'phone-buzz-wood', db: -4, pan: 0.1 }] }, // Devika
      { at: 1.57, name: 'touch-type', pan: 0.1 },
      { at: 1.66, name: 'msg-tick-out', pan: 0.1 }, // "have it already"
      { at: 1.75, name: 'cloth-bag', db: -1, pan: -0.4, back: 'same' }, // bag, file, gone
      { at: 1.86, name: 'lane-roll', db: -1, pan: -0.5 }, // the table turns (H) into the street
      { at: 1.95, name: 'thread-note-b', music: true },
      { at: 2.13, name: 'steel-set', db: -3, pan: 0.3, back: 'same' }, // the plate
      { at: 2.25, name: 'app-moment', pan: -0.2, till: 2.50, alone: 1.2, with: [{ name: 'phone-buzz-steel', db: -3, pan: -0.2 }] },
      { at: 2.58, name: 'spoon-ladle', pan: 0.4, back: 'same' }, // the kadhai behind
      { at: 2.70, name: 'shutter-1', pan: -0.2, till: 2.86 },
      { at: 2.885, name: 'shutter-2', pan: -0.2, till: 3.02 },
      { at: 2.74, name: 'paper-land', pan: -0.2 }, // the picture lands
      { at: 2.925, name: 'paper-land', pan: -0.2 }, // the picture lands
      { at: 3.08, name: 'touch-thumb', db: 6, pan: -0.2, back: 'same' }, // rain on a tram window, the fan with the sock (B)
      { at: 3.20, name: 'spoon-plate', pan: 0.3, back: 'same' }, // she eats
      { at: 3.32, name: 'lane-bell', db: -1, pan: 0.5, back: 'same' },
      { at: 3.42, name: 'thread-note-c', music: true },
      { at: 3.50, name: 'tube-light-start', db: -4 },
      { at: 3.60, name: 'creak-cane', pan: -0.2, back: 'same' }, // the bench
      { at: 3.67, name: 'paper-turn', pan: -0.1, back: 'same' }, // then the pen (H)
      { at: 3.92, name: 'house-steps', db: -2, pan: 0.5, back: 'same' }, // far in the hall
      { at: 4.18, name: 'works-tool', db: -4, pan: 0.2, back: 'same' }, // the pen is put down
      { at: 4.28, name: 'touch-thumb', pan: 0.3, back: 'same' }, // Home
      { at: 4.40, name: 'touch-thumb', pan: 0.3, back: 'same' }, // Home
      { at: 4.50, name: 'set-book', pan: 0.2, back: 'same' }, // the books are packed
      { at: 4.60, name: 'thread-note-a', music: true },
      { at: 4.70, name: 'house-steps', pan: -0.3, back: 'same' }, // the hostel corridor
      { at: 4.82, name: 'bird-dove', pan: 0.5, back: 'same' }, // noon
      { at: 4.93, name: 'works-tool', pan: 0.4, back: 'same' }, // taken from the newspaper
      { at: 5.03, name: 'works-screw', back: 'same' }, // the wire goes back
      { at: 5.16, name: 'steel-lid', db: -3, back: 'same' }, // the base plate
      { at: 5.39, name: 'works-tool', db: -2, pan: 0.4, back: 'same' },
      { at: 5.464, name: 'steel-heavy', pan: -0.1, back: 'same' }, // the kettle on its foot
      { at: 5.491, name: 'switch-on', pan: -0.1, back: 'switch-off', till: 5.53 }, // the orange lamp
      { at: 5.82, name: 'spoon-glass', pan: 0.1, back: 'same' }, // sugar
      { at: 5.89, name: 'steel-heavy', db: -3, pan: -0.1, back: 'same' }, // back on its foot
      { at: 5.93, name: 'msg-tick-in', pan: 0.3 }, // a comment
      { at: 6.04, name: 'house-door', pan: -0.4, back: 'same' }, // the next patient
      { at: 6.14, name: 'thread-note-b', music: true },
      { at: 6.25, name: 'house-steps', pan: 0.3, back: 'same' }, // down to the landing
      { at: 6.35, name: 'steel-set', pan: -0.3, back: 'same', echo: true }, // two glasses
      { at: 6.43, name: 'steel-set', db: -2, back: 'same', echo: true }, // two glasses
      { at: 6.47, name: 'msg-tick-in', pan: 0.3 }, // the last one is the voice note
      { at: 6.73, name: 'msg-tick-in', pan: 0.3 }, // the last one is the voice note
      { at: 6.85, name: 'msg-tick-in', pan: 0.3 }, // the last one is the voice note
      { at: 6.54, name: 'touch-type', pan: 0.3 },
      { at: 6.61, name: 'msg-tick-out', pan: 0.3 },
      { at: 6.67, name: 'bird-dove', pan: -0.5, back: 'same' },
      { at: 6.79, name: 'lane-bell', db: -3, pan: -0.5, back: 'same' },
      { at: 6.95, name: 'spoon-plate', db: -1, back: 'same', echo: true }, // the saucer with the biscuits
      { at: 7.05, name: 'bird-wings', pan: -0.4, back: 'same' },
      { at: 7.17, name: 'thread-note-c', music: true },
      { at: 7.25, name: 'house-dish', pan: -0.4, back: 'same' }, // the block cooks
      { at: 7.38, name: 'house-dish', db: 2, pan: 0.4, back: 'same' }, // the block cooks
      { at: 7.31, name: 'tube-light-start', db: -4 },
      { at: 7.44, name: 'touch-type' },
      { at: 7.485, name: 'msg-tick-out', db: 5 },
      { at: 7.68, name: 'flame-torch', db: -3, pan: -0.5, lp: 2500, till: 7.95 }, // the first window
      { at: 7.80, name: 'msg-tick-in' },
      { at: 7.98, name: 'msg-tick-in' },
      { at: 8.16, name: 'msg-tick-in' },
      { at: 7.85, name: 'flame-match', db: -2, pan: -0.4, lp: 2500, till: 8.1 }, // second window
      { at: 7.93, name: 'house-door', db: -1, pan: 0.4, back: 'same' },
      { at: 8.03, name: 'flame-torch', db: -5, pan: 0.3, lp: 2000 },
      { at: 8.09, name: 'lane-bell', db: -3, pan: -0.4, back: 'same' }, // the street without its machines
      { at: 8.21, name: 'flame-match', db: -6, pan: 0.5, lp: 2000 },
      { at: 8.30, name: 'set-glass', pan: 0.3, back: 'same' }, // the chai on the sill
      { at: 8.40, name: 'creak-cane', back: 'same' },
      { at: 8.47, name: 'tube-light-start', db: -5, pan: -0.4, lp: 1500 }, // the block comes back
      { at: 8.50, name: 'switch-on', pan: -0.3, back: 'switch-off', till: 8.6 }, // her lamp
      { at: 8.74, name: 'call-on', till: 8.91, after: 'app-ringback' },
      { at: 8.82, name: 'creak-cane', db: -2, pan: -0.1 },
      { at: 9.12, name: 'house-dish', db: -6, pan: -0.5, back: 'same' }, // the world goes on
      { at: 9.24, name: 'creak-cane', db: -4, pan: -0.1 }, // she still says nothing
      { at: 9.37, name: 'paper-slide', db: -1, pan: 0.3, back: 'same' }, // the form with her marks
      { at: 9.47, name: 'paper-turn', db: -3, pan: 0.3, back: 'same' },
      { at: 9.535, name: 'creak-arm', pan: -0.2, back: 'same' }, // the lamp is bent up
      { at: 9.60, name: 'steel-lid', db: -4, pan: -0.3, back: 'same' }, // the kettle
      { at: 9.86, name: 'creak-cane', db: -5 },
      { at: 10.04, name: 'ballpoint-tick', db: -1, pan: -0.1 }, // she writes it down
      { at: 10.12, name: 'set-mug', db: -7, pan: 0.1, lp: 2500 }, // in Hyderabad
      { at: 10.21, name: 'call-end', till: 10.29 },
      { at: 10.26, name: 'creak-cane', back: 'same' },
      { at: 10.31, name: 'switch-off', pan: -0.3, back: 'switch-on' },
      { at: 10.38, name: 'works-knob', db: 2, pan: 0.2, back: 'same' }, // the knob turns
      { at: 10.60, name: 'works-knob', db: -1, pan: 0.4, back: 'same' }, // the needle walks
      { at: 10.86, name: 'works-knob', db: -1, pan: 0.4, back: 'same' }, // the needle walks
      { at: 10.76, name: 'touch-press', pan: -0.4 }, // the Story goes out
      { at: 11.00, name: 'app-message', db: -2, pan: -0.4, till: 11.2, with: [{ name: 'phone-buzz-wood', db: -9, pan: -0.4 }] }, // Shirin: WHAT
      { at: 11.14, name: 'creak-cot', pan: -0.6 }, // "coming to your side of the room"
      { at: 11.22, name: 'cloth-move', pan: -0.4 },
      { at: 11.33, name: 'set-phone', pan: -0.3, back: 'same' }, // the phone goes dark, face down
      { at: 11.52, name: 'creak-cot', db: -2, pan: -0.5, back: 'same' }, // two on one bed
      { at: 11.70, name: 'lane-stick', db: -2, pan: 0.5, back: 'same' },
      { at: 12.40, name: 'lane-stick', db: -4, pan: 0.6, back: 'same' },
      { at: 11.84, name: 'house-tap', db: -3, pan: 0.4 },
      { at: 12.12, name: 'cloth-move', db: -3, pan: -0.3, back: 'same' }, // the blanket
      { at: 12.26, name: 'house-window', db: -4, pan: -0.4, back: 'same' }, // a leaf moves in the wind
      { at: 12.54, name: 'creak-cot', db: -5, pan: -0.5, back: 'same' },
      { at: 12.68, name: 'house-dish', db: -5, pan: 0.4, back: 'same' }, // the mess kitchen begins
      { at: 12.82, name: 'bird-dove', db: -2, pan: -0.5, back: 'same' },
      { at: 12.94, name: 'bird-sparrow', db: -1, pan: -0.5, back: 'same' }, // first light
      { at: 13.14, name: 'lane-roll', db: -1, pan: -0.5 },
      { at: 13.36, name: 'bird-wings', pan: -0.4, back: 'same' }, // the sun comes up
      { at: 13.60, name: 'lane-bell', db: -1, pan: -0.5, back: 'same' },
      { at: 13.84, name: 'bird-sparrow', db: -1, pan: -0.5, back: 'same' }, // as at the start
    ]),
    runs: tune([
      { at: 2.04, name: 'scooter', db: -4, pan: 0.5, span: [2.04 - 0.005, 2.5], till: 2.5 },
      { at: 2.46, name: 'metro-doors', db: -3, pan: 0.2, span: [2.46 - 0.005, 3.0], till: 3.0 }, // the train stops overhead
      { at: 5.492, name: 'kettle-boil', pan: -0.1, delay: 0.3, from: 2, then: 'kettle-click', span: [5.492 - 0.005, 5.53], till: 5.53, out: 0.25, leave: true },
      { at: 5.635, name: 'kettle-pour', pan: 0.1, span: [5.635 - 0.005, 5.79], till: 5.79, out: 0.15 },
      { at: 8.51, name: 'app-ringback', till: 8.87, delay: 0.1, every: 3.05, times: 2, least: 1.1, span: [8.51 - 0.005, 8.74], out: 0.09 }, // Mansi calls: delay 0.4, every 3.05, times 2, least 1.15
      { at: 10.42, name: 'radio-warm', pan: 0.1, till: 10.7, span: [10.42 - 0.005, 11.4], bus: 'steady', out: 0.5, line: [[10.72, 0], [10.98, -6], [11.3, -14]] },
      { at: 11.98, name: 'scooter', db: -7, pan: -0.5, lp: 2500, span: [11.98 - 0.005, 12.3], till: 12.3 },
    ]),
    life: [[0, 1.6, ['bird-sparrow', 'lane-bell', 'house-dish', 'works-screw']], [2.3, 3.2, ['spoon-ladle', 'spoon-plate', 'lane-bell']], [3.7, 4.45, ['house-steps', ['creak-cane', -4, null]], 2500], [4.95, 5.95, ['bird-dove', 'house-door']], [6.45, 7.1, ['bird-dove', 'bird-wings', 'house-dish']], [7.9, 9.5, ['house-dish', 'house-tap', 'lane-stick', 'creak-cane']], [9.5, 9.75, [['house-dish', 0], 'house-tap', ['lane-stick', 0], 'creak-cane']], [9.75, 10.2, ['house-dish', 'house-tap', 'lane-stick', 'creak-cane']], [11.4, 12.8, ['lane-stick', 'creak-cot', 'house-tap']], [12.85, 99, ['bird-sparrow', 'bird-dove', 'bird-wings', 'lane-bell', 'cloth-flap']]],
    cuts: [{ at: CUT, name: 'power-cut', back: 'tube-light-start', backDb: -4 }], pauses: [[8.93, 9.06, 10], [9.72, 9.80, 10]],
    // the phone really shows "Got it. You're on the list." (phone/screens.js, joined): a message of the app
    cues: { focus: { once: true, play: [{ name: 'works-knob', db: -8 }] }, sent: { play: [{ name: 'works-knob', pan: 0.3 }, { name: 'app-message', delay: 1.5, db: -2, with: [{ name: 'phone-buzz-wood', db: -4 }] }, { name: 'bird-wings', delay: 2.6, db: -3 }], lines: { 'radio-tune-station': [[0, -4], [0.15, null], [1.2, null], [1.6, 0], [13, 0], [15, -4]], 'radio-tune-band': [[0, null], [0.15, 0], [1.2, 0], [1.6, -10], [2.3, null]] } }, unsent: { play: [{ name: 'works-knob', db: -4 }] } },
  };
  return { ...score, cues: cues(score.cues) };
}
