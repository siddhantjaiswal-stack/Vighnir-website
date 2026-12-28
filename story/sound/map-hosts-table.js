// Levels in dB against levels.js, null = silent; two points at one place are a step.
/** The quiet thread of music between the scenes. false = the page without it; nothing else depends on it. */
export const MUSIC = true;
import { S } from '../hosts-table/story/stops.js';
export const stops = [['[data-s=first]', 0.2], ['[data-s=letter]', S.letter + 0.25], ['[data-s=host]', S.host + 0.7], ['[data-s=ask]', S.ask + 0.62], ['[data-s=nine]', S.nine + 0.15], ['[data-s=pune]', S.pune + 0.4], ['[data-s=others]', S.others + 0.2], ['[data-s=floor]', S.floor + 0.3], ['[data-s=shirt]', S.shirt + 0.06], ['[data-s=mini]', S.mini + 0.4], ['[data-s=club]', S.club + 0.16], ['[data-s=answers]', S.answers + 0.4], ['[data-s=end]', S.answers + 2.5]];
/** Places: screens of scroll. end: where the last section begins (stage.end in story/run.js). */
export default function map({ end = S.answers + 2.5 } = {}) {
  const { letter, host, ask, nine, pune, others, floor, shirt, mini, club, answers } = S, A = (k) => answers + k * (end - answers);
  const screens = [[0, 0], [end + 1.1, end + 1.1]];
  const tune = (list) => list.filter((q) => MUSIC || !q.music), cues = (all) => Object.fromEntries(Object.entries(all).map(([k, c]) => [k, { ...c, play: tune(c.play ?? []) }]));
  const score = {
    screens,
    beds: [
      { name: 'night-room', pan: -0.2, line: [[0, 0], [letter, -2], [host + 0.14, -4], [host + 0.60, -2], [nine, -2], [nine + 1.0, -4], [pune + 0.1, -13], [others - 0.02, -13], [others + 0.06, -3], [floor, -2], [shirt + 0.1, -4], [mini + 0.2, -10], [club, null]] },
      { name: 'day-air', pan: 0.3, lp: [[mini + 0.5, 1800], [club + 0.3, 6000], [answers, 9000]], line: [[0, -5], [letter + 0.2, -8], [ask, -10], [ask + 0.5, null], [shirt + 0.4, null], [mini + 0.5, -8], [club + 0.3, -3], [answers, -4], [end, -3], [end + 0.7, -7], [end + 1.1, null]] },
      { name: 'leaves', pan: 0.35, lp: [[pune, 2500], [pune + 0.2, 14000], [others, 14000], [others + 0.04, 2500], [club, 2500], [club + 0.2, 14000]], line: [[0, -6], [host, -9], [ask, -6], [nine + 0.9, -9], [pune + 0.2, 0], [others, -2], [others + 0.06, -11], [floor, -5], [shirt + 0.4, -4], [mini + 0.2, -8], [club + 0.3, -5], [answers, -2], [end, -3], [end + 0.7, -6], [end + 1.1, null]] },
      { name: 'night-air', lp: [[pune, 1800], [pune + 0.2, 14000], [others, 14000], [others + 0.04, 1800]], line: [[ask + 0.4, null], [nine, -8], [pune + 0.2, 0], [others - 0.02, -1], [others + 0.04, -10], [others + 0.70, -10], [others + 0.80, -3], [floor + 0.05, -2], [floor + 0.5, -4], [shirt + 0.3, null]] },
      { name: 'street-dawn', pan: 0.25, line: [[shirt - 0.06, null], [shirt + 0.15, 0], [mini + 0.2, -4], [club, -8], [club + 0.26, -13], [club + 0.64, -13], [answers, -8], [end, -5], [end + 0.7, -9], [end + 1.1, null]] },
      { name: 'line-air', bus: 'line', pan: [[nine + 0.36, 0.3], [nine + 0.42, -0.1], [nine + 0.56, -0.1], [nine + 0.62, 0.3], [pune, 0]], line: [[nine + 0.04, null], [nine + 0.06, -4], [nine + 0.18, 0], [nine + 0.36, 0], [nine + 0.40, -10], [nine + 0.58, -10], [nine + 0.62, 0], [nine + 0.98, -3], [others - 0.02, -3], [others - 0.005, null]] },
      { name: 'train-far', pan: [[pune + 0.08, -0.5], [pune + 0.66, 0.5]], line: [[pune + 0.04, null], [pune + 0.30, 0], [pune + 0.44, -1], [pune + 0.66, null]] },
      { name: 'stove', pan: -0.1, line: [[others + 0.07, null], [others + 0.12, 0], [others + 0.30, -1], [others + 0.36, null]] },
      { name: 'floor-room', line: [[floor + 0.02, null], [floor + 0.12, 0], [floor + 0.54, 0], [shirt + 0.02, null]] },
      { name: 'cups', pan: -0.1, line: [[club + 0.26, null], [club + 0.38, -1], [answers - 0.10, -3], [answers + 0.10, -11], [A(0.8), -12], [end - 0.10, -5], [end + 0.7, -9], [end + 1.1, null]] },
      { name: 'rain-tin', pan: 0.35, lp: 3500, line: [[club + 0.28, null], [club + 0.36, -4], [club + 0.52, -5], [club + 0.66, null]] },
      { name: 'clock-tick', pan: -0.1, shy: true, line: [[ask + 0.355, null], [ask + 0.38, 0], [ask + 0.53, 0], [ask + 0.54, null], [ask + 0.62, null], [ask + 0.66, -3], [ask + 0.75, -3], [ask + 0.765, null]] },
      { name: 'paper-finger', hand: true, pan: -0.25, line: [[letter + 0.13, null], [letter + 0.15, 0], [letter + 0.38, 0], [letter + 0.41, null]] },
      { name: 'pateela-cloth', hand: true, pan: [[mini + 0.12, -0.2], [mini + 0.62, 0.2]], line: [[mini + 0.12, null], [mini + 0.15, 0], [mini + 0.60, 0], [mini + 0.70, null]] },
      { name: 'wood-turn', hand: true, line: [[mini + 0.64, null], [mini + 0.68, 2], [club + 0.12, 0], [club + 0.20, null]] },
    ],
    marks: tune([
      { at: 0.05, name: 'bird-wings', db: 1, pan: 0.45, back: 'same', lp: 3000 }, // pigeons settle on the ledge outside the shutters
      { at: 0.15, name: 'cloth-move', db: -5, pan: 0.35, back: 'same' }, // the creased shirt stirs on the shutter
      { at: 0.27, name: 'lane-bell', db: -2, pan: 0.5, back: 'same', lp: 2500 }, // the lane under the window
      { at: 0.39, name: 'set-glass', db: -2, pan: -0.2, back: 'same' }, // the tea glass is put down, one bends over the notes
      { at: 0.52, name: 'creak-lamp', pan: 0.1, back: 'same' }, // the pendant goes over to the side
      { at: letter - 0.05, name: 'paper-slide', db: -2, pan: -0.1, back: 'same' }, // the notes are pushed aside
      { at: letter + 0.06, name: 'paper-turn', pan: -0.25, back: 'same' }, // the call letter is unfolded and laid flat
      { at: letter + 0.22, name: 'paper-mark', pan: -0.2 }, // the marker runs over "10:00 am, Room 9"
      { at: letter + 0.33, name: 'house-door', db: -4, pan: -0.5, back: 'same' }, // somebody next door
      { at: letter + 0.47, name: 'creak-cane', back: 'same' }, // one gets up and goes along the table
      { at: host + 0.03, name: 'paper-slide', pan: 0.05, back: 'same' }, // ID card and slip lie there
      { at: host + 0.09, name: 'set-phone', pan: 0.25, back: 'same' }, // her phone beside them
      { at: host + 0.14, name: 'shutter-2', db: -7, pan: 0.25 }, // the live selfie
      { at: host + 0.19, name: 'ballpoint-tick', pan: 0.15, back: 'same' }, // two ticks: the check
      { at: host + 0.34, name: 'ballpoint-tick', pan: 0.15, back: 'same' }, // two ticks: the check
      { at: host + 0.41, name: 'wood-floor-chair', db: -5, pan: 0.1, back: 'same' }, // the chair across
      { at: host + 0.45, name: 'switch-on', pan: 0.3, back: 'switch-off', till: host + 0.62 }, // only now her lamp
      { at: host + 0.51, name: 'creak-arm', db: -2, pan: 0.3, back: 'same' }, // the lamp's neck is bent down
      { at: host + 0.58, name: 'set-mug', db: -2, pan: 0.15, back: 'same' }, // her mug
      { at: host + 0.72, name: 'touch-thumb', pan: 0.3, back: 'same' }, // the host page glides up on the phone
      { at: host + 0.80, name: 'touch-thumb', pan: 0.3, back: 'same' }, // the host page glides up on the phone
      { at: host + 0.88, name: 'touch-thumb', pan: 0.3, back: 'same' }, // the host page glides up on the phone
      { at: ask + 0.13, name: 'touch-type', pan: -0.2 }, // the note for Nandini is written
      { at: ask + 0.23, name: 'touch-type', pan: -0.2 }, // the note for Nandini is written
      { at: ask + 0.35, name: 'msg-tick-out', db: 2, pan: -0.2, with: [{ name: 'touch-press', pan: -0.2 }] }, // Send request
      { at: ask + 0.55, name: 'app-message', pan: -0.2, till: ask + 0.68, alone: 0.7, with: [{ name: 'phone-buzz-wood', db: -3, pan: -0.2 }] }, // her yes
      { at: ask + 0.66, name: 'touch-thumb', pan: -0.2, back: 'same' }, // one reads it twice
      { at: ask + 0.70, name: 'house-dish', db: -3, pan: -0.5, back: 'same' }, // supper next door: hours go by
      { at: ask + 0.735, name: 'house-steps', db: -3, back: 'same', lp: 1200 }, // somebody on the floor above
      { at: nine + 0.04, name: 'call-on', pan: -0.2, till: nine + 0.3, after: 'app-ringback' },
      { at: nine + 0.18, name: 'creak-cane', db: -6, pan: 0.4 }, // she leans forward
      { at: nine + 0.31, name: 'paper-turn', db: -5, pan: -0.35 }, // your marks, on your side
      { at: nine + 0.70, name: 'ballpoint-tick', db: -2, pan: -0.35 }, // "Then say dengue. One word.": one underlines it twice
      { at: nine + 0.76, name: 'ballpoint-tick', db: -2, pan: -0.35 }, // "Then say dengue. One word.": one underlines it twice
      { at: nine + 0.87, name: 'set-mug', db: -3, pan: 0.4, back: 'same' }, // her side
      { at: nine + 0.96, name: 'house-window', pan: -0.3, back: 'same' }, // the room opens to the country
      { at: pune + 0.14, name: 'lane-stick', pan: -0.4, back: 'same' }, // a watchman on the road below
      { at: pune + 0.30, name: 'cloth-flap', db: -3, pan: 0.4, back: 'same' }, // wind over the river
      { at: pune + 0.58, name: 'house-dish', db: -4, pan: 0.5, back: 'same' }, // supper on her side
      { at: others - 0.01, name: 'call-end', till: others + 0.2 },
      { at: others + 0.02, name: 'creak-lamp', db: 2, pan: 0.1, back: 'same' }, // the lamp swings three times: three guests
      { at: others + 0.32, name: 'creak-lamp', db: 2, pan: 0.1, back: 'same' }, // the lamp swings three times: three guests
      { at: others + 0.58, name: 'creak-lamp', db: 2, pan: 0.1, back: 'same' }, // the lamp swings three times: three guests
      { at: others + 0.09, name: 'flame-gas', pan: -0.1 }, // the ring under the dal is lit
      { at: others + 0.15, name: 'steel-lid', db: -3, pan: -0.1 },
      { at: others + 0.22, name: 'spoon-ladle', pan: -0.05, back: 'same' }, // the ladle in the pot
      { at: others + 0.35, name: 'guitar-body', pan: -0.1, back: 'same' }, // the guitar is taken up
      { at: others + 0.62, name: 'paper-turn', pan: -0.1, back: 'same' }, // the Tamil notebook
      { at: others + 0.78, name: 'steel-set', db: -2, pan: 0.15, back: 'same' }, // and put down
      { at: floor - 0.02, name: 'switch-off', pan: 0.1, back: 'switch-on' }, // the lamp
      { at: floor + 0.05, name: 'phone-buzz-wood', pan: -0.3, lp: 1500 }, // phones wake along the table, each further off
      { at: floor + 0.16, name: 'phone-buzz-wood', db: -1, pan: 0.3, lp: 1500 }, // phones wake along the table, each further off
      { at: floor + 0.28, name: 'phone-buzz-wood', db: -2, pan: -0.4, lp: 1500 }, // phones wake along the table, each further off
      { at: floor + 0.41, name: 'phone-buzz-wood', db: -4, pan: 0.4, lp: 1500 }, // phones wake along the table, each further off
      { at: floor + 0.11, name: 'msg-tick-in', pan: 0.3 }, // two answers
      { at: floor + 0.21, name: 'msg-tick-in', pan: 0.3 }, // two answers
      { at: floor + 0.25, name: 'touch-type', db: -2, pan: 0.3 }, // you write
      { at: floor + 0.33, name: 'msg-tick-out', db: 2, pan: 0.3 }, // "noted. buying bananas"
      { at: floor + 0.37, name: 'lane-stick', db: -2, pan: 0.5, back: 'same' }, // the watchman again, nearer
      { at: floor + 0.48, name: 'house-tap', db: -2, pan: -0.5 }, // water in a pipe behind the wall
      { at: shirt - 0.03, name: 'bird-wings', pan: 0.4, back: 'same' }, // the first birds
      { at: shirt + 0.03, name: 'app-message', pan: 0.15, till: shirt + 0.12, with: [{ name: 'phone-buzz-wood', db: -5, pan: 0.15 }] }, // "So??"
      { at: shirt + 0.13, name: 'msg-tick-out', db: 3, with: [{ name: 'touch-press' }] },
      { at: shirt + 0.21, name: 'msg-tick-in' },
      { at: shirt + 0.27, name: 'bird-sparrow', pan: 0.45, back: 'same' }, // on the grille
      { at: shirt + 0.34, name: 'lane-bell', db: -2, pan: 0.5, back: 'same' }, // the milk comes
      { at: shirt + 0.42, name: 'cloth-move', db: 2, pan: 0.2, back: 'same' }, // the shirt is taken off its line
      { at: mini + 0.04, name: 'cloth-move', db: 2, back: 'same' }, // and laid on the table
      { at: mini + 0.12, name: 'steel-heavy', pan: -0.1, back: 'same', till: mini + 0.3 }, // the hot pot
      { at: mini + 0.28, name: 'bird-sparrow', db: -3, pan: 0.5, back: 'same' },
      { at: mini + 0.42, name: 'touch-press', db: 2, pan: 0.35 }, // the Mini gets a heart
      { at: mini + 0.53, name: 'house-dish', db: -3, pan: -0.5, back: 'same' }, // the house wakes up
      { at: mini + 0.61, name: 'steel-set', db: -2, pan: 0.2, back: 'same' }, // the pot is put away
      { at: mini + 0.66, name: 'wood-floor-table', db: -5, pan: -0.15, back: 'same' }, // the tables come together
      { at: club - 0.02, name: 'wood-floor-table', db: -2, pan: 0.2, back: 'same' }, // the tables come together
      { at: club + 0.02, name: 'app-moment', pan: 0.25, till: club + 0.18, alone: 1.2, with: [{ name: 'phone-buzz-wood', db: -3, pan: 0.25 }] }, // the phone calls for the Moment
      { at: club + 0.19, name: 'wood-floor-table', back: 'same', till: club + 0.5 }, // the last one meets
      { at: club + 0.25, name: 'shutter-1', pan: 0.25, till: club + 0.62 }, // yours goes in (the pictures open at club+0.26)
      { at: club + 0.28, name: 'shutter-2', pan: 0.25, till: club + 0.62 }, // yours goes in (the pictures open at club+0.26)
      { at: club + 0.31, name: 'paper-land', pan: 0.25 }, // your picture, then theirs
      { at: club + 0.38, name: 'cloth-bag', pan: -0.35, back: 'same' }, // a bag beside a chair
      { at: club + 0.42, name: 'steel-set', db: -2, pan: -0.2, back: 'same' }, // tumblers
      { at: club + 0.55, name: 'steel-set', db: -4, pan: 0.3, back: 'same' }, // tumblers
      { at: club + 0.46, name: 'wood-floor-chair', db: -4, pan: 0.25, back: 'same' },
      { at: club + 0.51, name: 'spoon-glass', pan: -0.1, back: 'same' }, // sugar
      { at: club + 0.64, name: 'creak-cane', pan: 0.3, back: 'same' }, // somebody sits down
      { at: A(0.03), name: 'bird-sparrow', db: -2, pan: 0.5, back: 'same' }, // the wall in the sun, the window beside it
      { at: A(0.57), name: 'bird-sparrow', db: -2, pan: 0.2, back: 'same' }, // the wall in the sun, the window beside it
      { at: A(0.21), name: 'house-dish', db: -3, pan: -0.4, back: 'same' }, // breakfast in the next room
      { at: A(0.79), name: 'house-dish', db: -3, pan: -0.5, back: 'same' }, // breakfast in the next room
      { at: A(0.30), name: 'lane-roll', db: -2, pan: 0.5 }, // a shop opens
      { at: A(0.39), name: 'cloth-flap', db: -4, pan: 0.4, back: 'same' }, // a curtain
      { at: A(0.86), name: 'cloth-flap', db: -3, pan: 0.4, back: 'same' }, // a curtain
      { at: A(0.48), name: 'bird-dove', pan: 0.5, back: 'same' },
      { at: A(0.65), name: 'lane-bell', db: -2, pan: 0.5, back: 'same' },
      { at: end - 0.30, name: 'wood-floor-chair', db: -2, pan: 0.2, back: 'same' }, // the free chair is pulled out
      { at: end - 0.16, name: 'spoon-plate', db: -3, back: 'same' }, // the table goes on eating
      { at: end - 0.04, name: 'set-glass', db: -4, pan: -0.2, back: 'same' },
      { at: end + 0.20, name: 'bird-wings', db: -4, pan: 0.5, back: 'same' }, // the foot
    ]),
    runs: tune([
      { at: 0.43, name: 'thread-a', span: [0.43 - 0.005, letter + 0.40], till: letter + 0.40, music: true }, // first phrase, plucked
      { at: letter + 0.42, name: 'thread-b', span: [letter + 0.42 - 0.005, host + 0.16], till: host + 0.16, music: true },
      { at: host + 0.92, name: 'thread-c', span: [host + 0.92 - 0.005, ask + 0.30], till: ask + 0.30, music: true },
      { at: ask - 0.03, name: 'scooter', db: -6, pan: 0.4, lp: 1800, span: [ask - 0.03 - 0.005, ask + 0.40], till: ask + 0.40 }, // below in the lane
      { at: nine - 0.085, name: 'app-ringback', pan: -0.2, till: nine + 0.16, every: 3.05, times: 2, least: 1.15, span: [nine - 0.085 - 0.005, nine + 0.04], out: 0.09 }, // nine o'clock: you call, your phone says Ringing…
      { at: pune + 0.46, name: 'scooter', db: -2, pan: 0.5, lp: 1500, span: [pune + 0.46 - 0.005, others], till: others }, // one light on the far bank
      { at: others + 0.38, name: 'guitar-try-1', pan: -0.1, span: [others + 0.38 - 0.005, others + 0.57], till: others + 0.57 }, // the learner: three notes, a wrong one, stops
      { at: others + 0.46, name: 'guitar-try-2', pan: -0.1, after: 'guitar-try-1', span: [others + 0.46 - 0.005, others + 0.60], till: others + 0.60 }, // begins again, five notes
      { at: others + 0.68, name: 'kettle-pour', db: -4, pan: 0.15, span: [others + 0.68 - 0.005, others + 0.85], till: others + 0.85 }, // filter coffee, from the tumbler into the bowl
      { at: floor + 0.53, name: 'thread-d', span: [floor + 0.53 - 0.005, shirt + 0.02], till: shirt + 0.02, music: true }, // reed, before dawn
      { at: shirt + 0.45, name: 'thread-e', span: [shirt + 0.45 - 0.005, mini + 0.30], till: mini + 0.30, music: true },
      { at: club + 0.34, name: 'kettle-boil', db: -5, pan: -0.3, lp: 5000, span: [club + 0.34 - 0.005, answers + 0.05], till: answers + 0.05, out: 0.8 }, // Zoya's kettle
      { at: club + 0.59, name: 'thread-f', span: [club + 0.59 - 0.005, A(0.12)], till: A(0.12), music: true },
      { at: A(0.12), name: 'scooter', db: -4, pan: 0.4, span: [A(0.12) - 0.005, A(0.35)], till: A(0.35) },
      { at: A(0.72), name: 'scooter', db: -4, pan: 0.5, span: [A(0.72) - 0.005, A(0.92)], till: A(0.92) },
      { at: A(0.81), name: 'thread-a', span: [A(0.81) - 0.005, end - 0.02], till: end - 0.02, music: true },
    ]),
    life: [[0, nine, ['house-dish', 'house-door', 'house-tap', 'lane-bell', 'creak-cane']], [pune, others, ['lane-stick', 'cloth-flap']], [others + 0.86, shirt - 0.06, ['lane-stick', 'house-tap', 'creak-cane']], [shirt + 0.1, club, ['bird-sparrow', 'lane-bell', 'house-dish']], [club + 0.3, 99, ['spoon-plate', 'spoon-glass', 'creak-cane', 'bird-sparrow', 'bird-wings', 'lane-bell']]],
    pauses: [[ask + 0.45, ask + 0.53, 10], [nine + 0.40, nine + 0.58, 10]],
    cues: { focus: { once: true, play: [{ name: 'creak-cane', db: -4 }] }, sent: { play: [{ name: 'wood-floor-chair', delay: 0.05, pan: 0.2 }, { name: 'set-glass', delay: 0.9 }, { name: 'thread-rest', delay: 1.7, music: true }], lines: { cups: [[0, -2], [8, -2], [11, -9]] } }, unsent: { play: [{ name: 'wood-floor-chair', db: -6 }] } },
  };
  return { ...score, cues: cues(score.cues) };
}
