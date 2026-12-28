// WebGL, and for the first moment while the world is being built.
import w0 from '../stills/w-first.webp'; import w1 from '../stills/w-letter.webp'; import w2 from '../stills/w-check.webp'; import w3 from '../stills/w-host.webp'; import w4 from '../stills/w-ask.webp'; import w5 from '../stills/w-nine.webp'; import w6 from '../stills/w-pune.webp'; import w7 from '../stills/w-others.webp'; import w8 from '../stills/w-floor.webp'; import w9 from '../stills/w-shirt.webp'; import w10 from '../stills/w-mini.webp'; import w11 from '../stills/w-club.webp'; import w12 from '../stills/w-end.webp'; import w13 from '../stills/w-taken.webp';
import t0 from '../stills/t-first.webp'; import t1 from '../stills/t-letter.webp'; import t2 from '../stills/t-check.webp'; import t3 from '../stills/t-host.webp'; import t4 from '../stills/t-ask.webp'; import t5 from '../stills/t-nine.webp'; import t6 from '../stills/t-pune.webp'; import t7 from '../stills/t-others.webp'; import t8 from '../stills/t-floor.webp'; import t9 from '../stills/t-shirt.webp'; import t10 from '../stills/t-mini.webp'; import t11 from '../stills/t-club.webp'; import t12 from '../stills/t-end.webp'; import t13 from '../stills/t-taken.webp';
export const NAMES = ['first', 'letter', 'check', 'host', 'ask', 'nine', 'pune', 'others', 'floor', 'shirt', 'mini', 'club', 'end', 'taken'];
/** where in its stop each photograph is taken, in screens */
export const TAKEN_AT = { first: ['first', 0.2], letter: ['letter', 0.26], check: ['host', 0.455], host: ['host', 0.94], ask: ['ask', 0.70], nine: ['nine', 0.72], pune: ['pune', 0.46], others: ['others', 0.20], floor: ['floor', 0.66], shirt: ['shirt', 0.34], mini: ['mini', 0.40], club: ['club', 0.50], end: ['end', 0], taken: ['end', 0] };
const W = [w0, w1, w2, w3, w4, w5, w6, w7, w8, w9, w10, w11, w12, w13], T = [t0, t1, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11, t12, t13];
export const wide = Object.fromEntries(NAMES.map((n, i) => [n, W[i]])), tall = Object.fromEntries(NAMES.map((n, i) => [n, T[i]]));
export const ALT = {
  first: 'A long wooden table in the evening under one low lamp. Across from you an empty cane chair stands in the light. On a line by the window hangs a creased white shirt. In front, on a pile of exam books, a phone with a message from Zoya: Talk to Nandini. She did my practice round.',
  letter: 'An interview call letter on the table. One line is marked: 10:00 am, Room 9. Somebody has written beside it: who sits there?',
  check: 'A slip headed Host check with two ticks, ID card and live selfie, beside an identity card with the number covered and a phone that says Live check done.',
  host: 'The far end of the table is somebody’s room now: a desk lamp, a shelf, a yellow dupatta over the chair. On the phone Nandini’s page: Verified host, Placement interviews, as they really go. Ten interviews said no. Room 9 said yes. Chat 199 rupees, voice call 299 rupees, video call 349 rupees, each for 30 minutes. Book a session.',
  ask: 'On the phone Nandini’s answer: Yes. Bring the question you’re most afraid of.',
  nine: 'The table from the side. It stands in two rooms at once: yours on the left under the hanging lamp, hers on the right with its own walls. Two phones, two chairs, one call.',
  pune: 'The two rooms have moved far apart. Between them lie a river, a town whose lamps stand in the water, and a night train with lit windows.',
  others: 'The table from above, set by somebody else: a pot of dal with red chillies, a spice box, onions. On the phone three hosts: Rukhsana, home chef, Joseph, music teacher, and Selvi, language tutor, with their prices.',
  floor: 'The lamp is off. All along the dark table, on both sides, other phones are lit. On yours, in the middle, an anonymous room on The Floor: interview at 10. who else is awake for no reason.',
  shirt: 'Dawn. The creased white shirt hangs in front of the window. Zoya writes: Hostel iron died in August. Ask Manpreet.',
  mini: 'The shirt lies on the table. A steel pot of hot water, held with tongs, glides over it, and the creases are gone where it has been. On the phone the same picture as a Mini by manpreet.',
  club: 'Morning. The table is long now and every place is taken: a dupatta, a jacket, a bag and a helmet on the chairs, breakfast, glasses of tea, phones. On your phone the Moments of Zoya, Jobin and Manpreet.',
  end: 'The long table in the morning sun. Every chair carries somebody’s things but one, at your end, in the sun.',
  taken: 'The free chair has turned towards you, and a glass of tea stands at its place.',
};
