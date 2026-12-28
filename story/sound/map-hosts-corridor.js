// Levels in dB against levels.js, null = silent; two points at one place are a step.
/** The quiet thread of music between the scenes. false = the page without it; nothing else depends on it. */
export const MUSIC = true;
const PACE = [[0, 1.0], [0.5, 0.72], [1.36, 1.2], [2.0, 0.66], [2.88, 1.35], [3.8, 0.62], [4.55, 1.3], [5.58, 0.8], [5.95, 1.8], [6.95, 0.85], [7.35, 1.35], [8.05, 0.85], [8.35, 1.05], [10.05, 0.8], [10.32, 1.45], [11.58, 0.66], [12.22, 1.45], [13.05, 0.8], [13.35, 1.2], [14.35, 0.6], [15.15, 0]], UNIT = 0.52; // from main.js
const STAGE = PACE.map(([t]) => [t, PACE.reduce((s, [a, k], i) => (a < t ? s + (Math.min(t, PACE[i + 1][0]) - a) * k * UNIT : s), 0)]), LAST = STAGE.at(-1)[1];
/** The page without WebGL: every .s carries its own time in data-k. */
export const stops = (page) => [...[...page.querySelectorAll('.s')].map((e) => [e, +e.dataset.k]), ['#answers', 15.6], ['#waitlist', 17], ['footer', 18]];
/** Places: the story time t. While the answers are read the sound's place runs from 15.15 to 16.2. read: how many screens that is. */
export default function map({ read = 1.2 } = {}) {
  const A = (k) => +(15.15 + 1.05 * k).toFixed(4), screens = [...STAGE, [16.2, LAST + read], [17, LAST + read + 0.73], [18, LAST + read + 1.25]];
  const tune = (list) => list.filter((q) => MUSIC || !q.music), cues = (all) => Object.fromEntries(Object.entries(all).map(([k, c]) => [k, { ...c, play: tune(c.play ?? []) }]));
  const score = {
    screens,
    beds: [
      { name: 'day-air', lp: [[0.7, 12000], [1.18, 1500], [2.0, 1500], [2.4, 12000]], line: [[0, 0], [0.4, -1], [1.18, -8], [2.0, -8], [2.4, -2], [3.6, -7], [4.6, null]] },
      { name: 'leaves', pan: -0.3, lp: [[0.7, 14000], [1.18, 1500], [2.0, 1500], [2.4, 14000]], line: [[0, -5], [0.9, -4], [1.18, -13], [2.05, -13], [2.4, -2], [2.9, -1], [3.8, -2], [4.5, -6], [5.6, -8], [5.95, null], [6.95, null], [7.3, -13], [7.95, -13], [8.1, -5], [8.35, -9], [10.05, -9], [10.3, null], [11.6, null], [12.0, -5], [13.05, -5], [13.4, -8], [14.4, -6], [15.0, -3], [16.2, -4], [17, -4], [18, null]] },
      { name: 'tank-fill', pan: -0.2, lp: [[0.7, 12000], [1.1, 1200], [2.0, 1200], [2.4, 12000]], line: [[0, -3], [0.7, -2], [1.1, -12], [1.9, null], [14.4, null], [14.9, -3], [16.2, -5], [16.9, -12], [17.2, null]] },
      { name: 'wire-wind', pan: 0.2, line: [[0.5, null], [0.8, -4], [1.1, null], [2.15, null], [2.4, -1], [2.8, -2], [2.95, null], [3.75, null], [3.95, -1], [4.45, -2], [4.7, -9], [4.88, -8], [4.97, 0], [5.06, -3], [5.12, -3], [5.19, 0], [5.28, -9], [5.65, null], [6.95, null], [7.2, -3], [8.0, -4], [8.15, null]] },
      { name: 'night-air', line: [[2.2, null], [2.8, -4], [3.6, -4], [4.3, 0], [4.9, -1], [5.42, -2], [5.9, -11], [6.95, -11], [7.35, 0], [8.05, 0], [8.35, -5], [10.05, -5], [10.35, -11], [11.6, -11], [11.9, -2], [13.05, -2], [13.4, -3], [14.3, -3], [14.6, 0], [16.2, -2], [17, -2], [17.8, -4], [18, null]] },
      { name: 'night-room', line: [[0.7, null], [1.2, 0], [2.0, 0], [2.3, null], [2.7, null], [2.9, -6], [3.6, -5], [3.9, null], [5.65, null], [5.95, -1], [6.95, -2], [7.2, null], [10.05, null], [10.35, 0], [11.55, -2], [11.75, null], [13.1, null], [13.4, -1], [14.35, -2], [14.6, null]] },
      { name: 'tube-light-hum', line: [[0.7, null], [1.18, -2], [2.0, -4], [2.3, null], [11.75, null], [11.95, -9], [12.9, -10], [13.16, null]] },
      { name: 'line-air', bus: 'line', pan: [[6.18, -0.35], [6.26, 0.2], [6.56, 0.2], [6.64, -0.35], [6.95, 0]], line: [[5.92, null], [5.94, -4], [6.04, 0], [6.28, 0], [6.34, -10], [6.58, -10], [6.66, 0], [6.95, -3], [8.03, -3], [8.05, null]] },
      { name: 'train-far', pan: [[7.2, -0.6], [8.1, 0.2]], line: [[6.95, null], [7.25, -6], [7.60, 1], [7.95, -6], [8.10, null]] },
      { name: 'stove', pan: 0.25, line: [[8.15, null], [8.28, -1], [8.62, -2], [8.86, null]] },
      { name: 'rain-tin', pan: 0.4, lp: 3500, line: [[12.62, null], [12.72, -4], [12.98, -4], [13.15, null]] },
      { name: 'floor-room', line: [[13.34, null], [13.46, 0], [14.30, 0], [14.45, null]] },
      { name: 'paper-finger', hand: true, pan: -0.1, line: [[1.22, null], [1.24, -1], [1.34, -1], [1.36, null]] },
      { name: 'pateela-cloth', hand: true, lp: 3000, pan: 0.3, twin: true, id: 'pateela-phone', line: [[11.02, null], [11.04, -4], [11.57, -4], [11.62, null]] },
      { name: 'pateela-cloth', id: 'pateela-room', hand: true, twin: true, line: [[11.02, null], [11.04, -4], [11.57, -4], [11.62, null]] },
    ],
    marks: tune([
      { at: 0.08, name: 'bird-wings', pan: -0.3, back: 'same' }, // pigeons leave the water tanks
      { at: 0.24, name: 'lane-bell', pan: 0.4, back: 'same' }, // the lane between the houses
      { at: 0.40, name: 'cloth-flap', pan: -0.1, back: 'same' }, // washing under a window
      { at: 1.02, name: 'house-window', db: 2, pan: 0.2, back: 'same' }, // the iron window leaf as we go in
      { at: 1.20, name: 'paper-turn', pan: -0.1, back: 'same' }, // the call letter, a finger goes along the line (H)
      { at: 1.28, name: 'msg-tick-in', pan: 0.35 }, // Zoya
      { at: 1.44, name: 'msg-tick-in', pan: 0.35 }, // Zoya
      { at: 1.36, name: 'msg-tick-out', db: 2, pan: 0.35 },
      { at: 1.62, name: 'paper-mark', db: -1, pan: -0.1 }, // the yellow line
      { at: 1.95, name: 'house-dish', db: -1, pan: -0.5, back: 'same' }, // the room next door
      { at: 2.14, name: 'house-window', back: 'same' }, // out again
      { at: 2.62, name: 'bird-wings', db: -3, pan: 0.3, back: 'same' }, // off the wire
      { at: 2.84, name: 'cloth-flap', pan: 0.2, back: 'same' }, // her balcony
      { at: 2.89, name: 'paper-slide', pan: -0.1, back: 'same' }, // the sheet on its board
      { at: 2.95, name: 'ballpoint-tick', pan: -0.15, back: 'same' }, // three ticks
      { at: 3.02, name: 'ballpoint-tick', pan: -0.15, back: 'same' }, // three ticks
      { at: 3.09, name: 'ballpoint-tick', pan: -0.15, back: 'same' }, // three ticks
      { at: 3.17, name: 'set-phone', db: -1, pan: -0.35, back: 'same' }, // the phone is put back: Verified host
      { at: 3.25, name: 'switch-on', pan: -0.1, back: 'switch-off', lp: 3000, till: 3.8 }, // then her lamp
      { at: 3.38, name: 'set-mug', db: -3, pan: -0.1, back: 'same', lp: 2500 }, // behind the glass door
      { at: 3.54, name: 'touch-thumb', pan: -0.35, back: 'same' }, // her page
      { at: 3.68, name: 'touch-thumb', pan: -0.35, back: 'same' }, // her page
      { at: 4.10, name: 'lane-bell', db: -4, pan: -0.4, back: 'same' }, // a road between the towns
      { at: 4.34, name: 'house-dish', db: -3, pan: 0.4, back: 'same' }, // supper somewhere
      { at: 4.52, name: 'house-window', back: 'same' }, // your own window
      { at: 4.65, name: 'set-phone', pan: -0.25, back: 'same' }, // the phone on the sill
      { at: 4.73, name: 'touch-type', pan: -0.25 }, // the note
      { at: 4.81, name: 'touch-type', pan: -0.25 }, // the note
      { at: 4.90, name: 'msg-tick-out', db: 2, pan: -0.25, with: [{ name: 'touch-press', pan: -0.25 }] },
      { at: 5.25, name: 'app-message', pan: -0.2, till: 5.6, alone: 0.7, with: [{ name: 'phone-buzz-wood', db: -3, pan: -0.2 }] }, // her yes
      { at: 5.45, name: 'touch-thumb', pan: -0.2, back: 'same' },
      { at: 5.61, name: 'house-door', db: -2, pan: -0.5, back: 'same' }, // hours go by
      { at: 5.66, name: 'switch-on', db: -3, pan: 0.45, back: 'switch-off' }, // her desk lamp comes in
      { at: 5.92, name: 'call-on', pan: -0.3, till: 6.24, after: 'app-ring' },
      { at: 6.12, name: 'creak-cane', db: -5, pan: -0.45 }, // her room
      { at: 6.25, name: 'paper-turn', db: -5, pan: 0.4 }, // your marks, on your side
      { at: 6.72, name: 'ballpoint-tick', db: -2, pan: 0.4 }, // the word is underlined
      { at: 6.78, name: 'ballpoint-tick', db: -2, pan: 0.4 }, // the word is underlined
      { at: 6.90, name: 'set-mug', db: -4, pan: -0.45, back: 'same' },
      { at: 7.02, name: 'house-window', back: 'same' }, // the wall between the rooms opens
      { at: 7.20, name: 'lane-stick', pan: 0.5, back: 'same' }, // a watchman in your town
      { at: 7.66, name: 'cloth-flap', db: -4, pan: 0.3, back: 'same' }, // wind
      { at: 7.88, name: 'lane-bell', db: -5, pan: -0.5, back: 'same' }, // in hers
      { at: 8.05, name: 'call-end', till: 8.1 },
      { at: 8.12, name: 'window-on', db: 2, pan: 0.4, back: 'same' }, // tiled, cluttered, bare
      { at: 8.75, name: 'window-on', db: 2, pan: 0.3, back: 'same' }, // tiled, cluttered, bare
      { at: 9.07, name: 'window-on', db: 3, pan: 0.4, back: 'same' }, // tiled, cluttered, bare
      { at: 8.19, name: 'flame-gas', pan: 0.25 },
      { at: 8.38, name: 'steel-lid', db: -3, pan: 0.25 },
      { at: 8.52, name: 'spoon-ladle', pan: 0.25, back: 'same' },
      { at: 8.67, name: 'house-window', db: -2, pan: 0.4, back: 'same' }, // the wooden shutters go by
      { at: 8.85, name: 'guitar-body', pan: 0.15, back: 'same' },
      { at: 9.24, name: 'cloth-bag', pan: 0.3, back: 'same' }, // two suitcases
      { at: 9.40, name: 'paper-turn', db: -1, pan: 0.35, back: 'same' }, // the bus timetable
      { at: 9.60, name: 'steel-set', db: -1, pan: 0.3, back: 'same' }, // the tiffin box beside the phone
      { at: 9.76, name: 'touch-thumb', pan: 0.3, back: 'same' }, // Explore hosts
      { at: 9.92, name: 'touch-thumb', pan: 0.3, back: 'same' }, // Explore hosts
      { at: 10.18, name: 'house-steps', db: -2, pan: -0.4, back: 'same' }, // the stairs, home
      { at: 10.71, name: 'app-message', pan: 0.35, till: 10.92, with: [{ name: 'phone-buzz-wood', db: -5, pan: 0.35 }] }, // "So??"
      { at: 10.78, name: 'msg-tick-out', db: 2, pan: 0.3 },
      { at: 10.84, name: 'msg-tick-in', pan: 0.3 },
      { at: 10.36, name: 'cloth-move', pan: 0.2, back: 'same' }, // the eye goes to the shirt
      { at: 10.52, name: 'creak-cane', db: -1, back: 'same' }, // one leans back and looks
      { at: 11.02, name: 'steel-heavy', pan: 0.2, back: 'same', till: 11.25 }, // on the phone and in the room
      { at: 11.22, name: 'house-tap', db: -4, pan: -0.5 },
      { at: 11.40, name: 'touch-press', db: 2, pan: 0.3 }, // a heart
      { at: 11.56, name: 'cloth-move', pan: -0.1, back: 'same' }, // the shirt falls smooth
      { at: 11.68, name: 'tube-light-start', db: -4, lp: 3500 }, // your tube
      { at: 11.88, name: 'house-window', back: 'same' },
      { at: 12.06, name: 'house-dish', db: -1, pan: 0.4, back: 'same' }, // the wall lives
      { at: 12.255, name: 'app-moment', till: 12.48, alone: 1.2, with: [{ name: 'phone-buzz-wood', db: -3 }] }, // "Your Moment is open"
      { at: 12.40, name: 'shutter-1', till: 12.9 },
      { at: 12.43, name: 'shutter-2', till: 12.9 },
      { at: 12.46, name: 'paper-land' },
      { at: 12.51, name: 'window-on', pan: 0.45, back: 'same', till: 13.0 }, // Zoya, Jobin, Manpreet
      { at: 12.60, name: 'window-on', pan: 0.5, back: 'same', till: 13.0 }, // Zoya, Jobin, Manpreet
      { at: 12.69, name: 'window-on', pan: 0.2, back: 'same', till: 13.0 }, // Zoya, Jobin, Manpreet
      { at: 12.88, name: 'spoon-glass', db: -2, pan: 0.4, back: 'same' },
      { at: 12.82, name: 'cloth-flap', pan: 0.2, back: 'same' }, // Manpreet's terrace
      { at: 12.94, name: 'house-dish', pan: -0.3, back: 'same' },
      { at: 13.16, name: 'switch-off', db: -2, back: 'switch-on' }, // your light
      { at: 13.29, name: 'creak-cot', pan: -0.1, back: 'same' }, // one lies down
      { at: 13.37, name: 'msg-tick-in', pan: 0.3 },
      { at: 13.53, name: 'msg-tick-in', pan: 0.3 },
      { at: 13.69, name: 'msg-tick-in', pan: 0.3 },
      { at: 13.44, name: 'window-on', db: 2, pan: -0.5, lp: 1800 }, // a far window for each line
      { at: 13.60, name: 'window-on', db: 2, pan: 0.5, lp: 1800 }, // a far window for each line
      { at: 13.76, name: 'window-on', db: 2, pan: 0.1, lp: 1800 }, // a far window for each line
      { at: 13.80, name: 'touch-type', db: -1, pan: 0.3 },
      { at: 13.86, name: 'msg-tick-out', db: 3, pan: 0.3 },
      { at: 14.06, name: 'lane-stick', pan: -0.4, back: 'same' }, // the watchman
      { at: 14.18, name: 'house-tap', db: -2, pan: 0.5 },
      { at: 14.30, name: 'creak-cot', db: -1, back: 'same' }, // one turns over
      { at: 14.42, name: 'window-on', db: -1, pan: -0.5 }, // all windows
      { at: 14.55, name: 'window-on', db: -3, pan: 0.4 }, // all windows
      { at: 14.70, name: 'window-on', db: -3, pan: -0.1 }, // all windows
      { at: 14.80, name: 'window-on', db: -2, pan: 0.6 }, // all windows
      { at: 14.97, name: 'window-on', db: -1, pan: -0.3 }, // all windows
      { at: 14.63, name: 'house-dish', db: -2, pan: 0.3, back: 'same' }, // and what goes on behind them
      { at: 14.88, name: 'house-dish', db: -1, pan: -0.4, back: 'same' }, // and what goes on behind them
      { at: 15.05, name: 'cloth-flap', db: -1, pan: 0.3, back: 'same' },
      { at: A(0.08), name: 'house-dish', db: -1, pan: 0.5, back: 'same' }, // behind the lit windows on the right
      { at: A(0.62), name: 'house-dish', db: -1, pan: 0.3, back: 'same' }, // behind the lit windows on the right
      { at: A(0.20), name: 'lane-stick', pan: -0.4, back: 'same' },
      { at: A(0.42), name: 'house-door', pan: 0.4, back: 'same' },
      { at: A(0.52), name: 'lane-bell', db: -3, pan: -0.5, back: 'same' },
      { at: A(0.72), name: 'house-tap', db: -1, pan: 0.4 },
      { at: A(0.84), name: 'cloth-flap', pan: 0.4, back: 'same' }, // the towel on the bars
      { at: A(0.95), name: 'house-window', pan: 0.3, back: 'same' }, // a leaf is pulled to
      { at: 16.45, name: 'window-on', db: -3, pan: 0.5, back: 'same' }, // a neighbour
      { at: 16.68, name: 'house-steps', pan: 0.4, back: 'same' }, // somebody comes along the corridor, to that door
      { at: 16.88, name: 'creak-cane', db: -4, pan: 0.5, back: 'same' }, // your room, next to it
      { at: 17.2, name: 'lane-stick', db: -2, pan: -0.4, back: 'same' },
      { at: 17.55, name: 'house-dish', db: -2, pan: 0.3, back: 'same' }, // the whole wall
      { at: 17.85, name: 'house-door', db: -2, pan: -0.3, back: 'same' }, // the whole wall
      { at: 13.94, name: 'window-on', db: 2, pan: -0.2, lp: 1800 }, // a far window for each line
    ]),
    runs: tune([
      { at: 0.52, name: 'thread-a', span: [0.52 - 0.005, 1.25], till: 1.25, music: true },
      { at: 0.66, name: 'scooter', db: -2, pan: -0.4, span: [0.66 - 0.005, 1.3], till: 1.3 }, // passes below as we cross
      { at: 2.06, name: 'thread-b', span: [2.06 - 0.005, 2.95], till: 2.95, music: true },
      { at: 2.36, name: 'scooter', db: -6, pan: 0.4, span: [2.36 - 0.005, 2.95], till: 2.95 }, // far below, the wire (B) sings beside us
      { at: 3.86, name: 'thread-c', span: [3.86 - 0.005, 4.62], till: 4.62, music: true },
      { at: 5.70, name: 'app-ring', db: -2, pan: 0.4, till: 6.17, every: 3.11, times: 2, least: 1.15, with: [{ name: 'phone-buzz-call', db: -9, pan: 0.4 }], span: [5.70 - 0.005, 5.92], out: 0.09 }, // her room slides in, her phone rings (whoever presses Join rings the other one)
      { at: 7.42, name: 'scooter', db: -2, pan: 0.5, lp: 1500, span: [7.42 - 0.005, 8.05], till: 8.05 }, // a light on the river road
      { at: 8.89, name: 'guitar-try-1', pan: 0.1, span: [8.89 - 0.005, 9.60], till: 9.60, line: [[8.97, 0], [9.2, -5]] }, // the learner in the second window, with the distance down to -5 at 9.2
      { at: 9.28, name: 'guitar-try-2', db: -5, pan: -0.4, after: 'guitar-try-1', span: [9.28 - 0.005, 9.95], till: 9.95 }, // he begins again while we stand at the third
      { at: 9.66, name: 'scooter', pan: -0.5, span: [9.66 - 0.005, 10.3], till: 10.3 }, // through this lane, near
      { at: 10.04, name: 'thread-d', span: [10.04 - 0.005, 10.62], till: 10.62, music: true },
      { at: 11.62, name: 'thread-e', span: [11.62 - 0.005, 12.23], till: 12.23, music: true },
      { at: 12.64, name: 'kettle-boil', db: -5, pan: 0.4, lp: 4000, span: [12.64 - 0.005, 13.1], till: 13.1, out: 0.8 },
      { at: 13.03, name: 'thread-f', span: [13.03 - 0.005, 13.42], till: 13.42, music: true },
      { at: 14.48, name: 'thread-a', span: [14.48 - 0.005, 15.2], till: 15.2, music: true },
      { at: A(0.30), name: 'scooter', db: -4, pan: 0.3, span: [A(0.30) - 0.005, A(0.80)], till: A(0.80) },
      { at: 16.25, name: 'thread-b', span: [16.25 - 0.005, 16.98], till: 16.98, music: true },
    ]),
    life: [[0, 0.7, ['lane-bell', 'bird-wings', 'cloth-flap']], [1.2, 2.0, ['house-dish', 'house-door', 'house-tap', 'creak-cane']], [2.4, 5.6, ['cloth-flap', 'bird-wings', 'lane-bell']], [7.2, 10.1, ['lane-stick', 'house-dish', 'cloth-flap']], [10.3, 11.6, ['house-dish', 'house-door', 'house-tap', 'creak-cane']], [11.9, 13.3, ['house-dish', 'house-door', 'house-tap', 'window-on', 'lane-stick', 'cloth-flap']], [13.3, 14.4, ['house-dish', 'house-door', 'house-tap', ['window-on', 1], 'lane-stick', ['creak-cot', -1]]], [14.4, 99, ['house-dish', 'house-door', 'house-tap', 'window-on', 'lane-stick', 'cloth-flap']]],
    pauses: [[5.06, 5.17, 10], [6.34, 6.60, 10]],
    cues: { focus: { once: true, play: [{ name: 'house-steps', db: -6 }] }, sent: { play: [{ name: 'switch-on', delay: 0.05, pan: 0.2, with: [{ name: 'window-on', db: -4 }] }, { name: 'house-window', delay: 0.7 }, { name: 'cloth-bag', delay: 1.2, db: -2, lp: 3000 }, { name: 'thread-rest', delay: 1.9, music: true }] }, unsent: { play: [{ name: 'switch-off', delay: 0.05 }] } },
  };
  return { ...score, cues: cues(score.cues) };
}
