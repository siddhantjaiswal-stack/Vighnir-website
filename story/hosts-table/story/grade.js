// How the picture is developed at each place: exposure, warmth, and the black cloths that keep light away from the words.
import { S } from './stops.js';
import { track } from './track.js';

/** The two hard cuts of the page fall into a blink of darkness: the country goes, somebody else's table is there; the lamp goes out, one sits among phones. */
export const CUTS = [S.others - 0.012, S.others + 0.868];
const blink = (P) => CUTS.reduce((k, c) => k * Math.min(1, Math.max(0, (Math.abs(P - c) - 0.004) / 0.045)), 1);

export function grade(look, P, end, tall, claimed = 0) {
  const ans = S.answers;
  look.exposure = blink(P) * track(P, [[0, 1.2], [S.host, 1.1], [S.nine + 0.2, 1.1], [S.nine + 0.46, 1.45], [S.pune + 0.62, 1.45], [S.others + 0.02, 1.2], [S.floor + 0.02, 1.5], [S.shirt - 0.08, 1.5], [S.shirt + 0.1, 2.0], [S.shirt + 0.44, 2.0], [S.mini + 0.12, 1.85], [S.mini + 0.6, 1.8], [S.club + 0.16, 1.12], [ans - 0.04, 1.75], [end - 0.54, 1.75], [end - 0.20, 1.22]]);
  look.warmth = track(P, [[0, 0.1], [S.floor, 0], [S.shirt, -0.2], [S.mini, 0], [S.club, 0.1]]);
  look.vignette = track(P, [[0, 0.42], [S.floor, 0.40], [S.club, 0.20], [ans, 0.05], [end - 0.54, 0.05], [end - 0.18, 0.2]]); look.bloom = track(P, [[0, 0.09], [S.club, 0.05]]); look.lift = track(P, [[0, 0.10], [S.shirt, 0.10], [S.club, 0]]);
  // three cloths, from the left, the right and above: [how far in, how dense, how soft its edge]
  const no = (z) => [z, 0, 1], { L, R, T } = look;
  if (tall) {
    L.set(...no(0.3)); R.set(...no(0.3));
    T.set(...track(P, [[0, [0.43, 0.80, 0.8]], [0.38, [0.43, 0.80, 0.8]], [S.letter + 0.04, [0.31, 0.92, 1]], [S.letter + 0.46, [0.31, 0.92, 1]], [S.host + 0.04, [0.30, 0.88, 1]], [S.host + 0.50, [0.30, 0.88, 1]], [S.host + 0.58, [0.30, 0.80, 1]], [S.nine + 0.22, [0.30, 0.80, 1]], [S.nine + 0.44, [0.30, 0.80, 0.8]], [S.pune - 0.1, [0.30, 0.80, 0.8]], [S.pune + 0.1, [0.24, 0.35, 1]], [S.others - 0.02, [0.24, 0.5, 1]], [S.others + 0.01, [0.39, 0.975, 0.40]], [S.floor - 0.03, [0.39, 0.975, 0.40]], [S.floor + 0.02, [0.30, 0.70, 1]], [S.shirt + 0.02, [0.33, 0.82, 0.8]], [S.shirt + 0.46, [0.33, 0.82, 0.8]], [S.mini + 0.06, [0.27, 0.90, 1]], [S.mini + 0.7, [0.27, 0.90, 1]], [S.club + 0.08, [0.28, 0.86, 1]], [ans - 0.18, [0.28, 0.86, 1]], [ans - 0.09, [0.26, 0, 1]], [end - 0.34, [0.40, 0, 0.5]], [end - 0.20, [0.525, 0.92, 0.42]]]));
    T.z = Math.max(0.05, T.z); if (claimed) T.x -= 0.20 * claimed; T.x -= Math.max(0, P - end);
  } else {
    L.set(...track(P, [[0, [0.34, 0.80, 1]], [0.46, [0.34, 0.80, 1]], [S.letter + 0.02, no(0.34)], [S.host - 0.09, no(0.43)], [S.host - 0.01, [0.43, 0.90, 1]], [S.host + 0.50, [0.43, 0.90, 1]], [S.host + 0.58, [0.40, 0.90, 0.95]], [S.ask - 0.03, [0.40, 0.90, 0.95]], [S.ask + 0.06, no(0.3)], [S.others - 0.02, no(0.36)], [S.others + 0.01, [0.40, 0.93, 0.5]], [S.floor - 0.03, [0.40, 0.93, 0.5]], [S.floor, no(0.3)], [S.shirt - 0.09, no(0.3)], [S.shirt - 0.01, [0.32, 0.72, 1]], [S.shirt + 0.50, [0.32, 0.72, 1]], [S.mini + 0.02, [0.33, 0.88, 1]], [S.mini + 0.70, [0.33, 0.88, 1]], [S.club + 0.08, [0.32, 0.80, 1]], [ans - 0.18, [0.32, 0.80, 1]], [ans - 0.09, no(0.28)], [end - 0.34, no(0.3)], [end - 0.18, [0.36, 0.86, 1]]]));
    R.set(...track(P, [[0.42, no(0.42)], [S.letter - 0.05, [0.42, 0.86, 1]], [S.host - 0.01, [0.42, 0.86, 1]], [S.host + 0.07, no(0.40)], [S.ask - 0.09, no(0.32)], [S.ask, [0.32, 0.80, 1]], [S.nine + 0.26, [0.32, 0.80, 1]], [S.nine + 0.42, [0.24, 0.30, 1]], [S.pune - 0.06, [0.24, 0.30, 1]], [S.pune + 0.06, no(0.24)]]));
    T.set(...track(P, [[S.floor - 0.02, no(0.22)], [S.floor + 0.03, [0.24, 0.75, 1]], [S.shirt - 0.10, [0.24, 0.75, 1]], [S.shirt + 0.02, no(0.22)]]));
  }
  if (claimed) look.exposure *= 1 + 0.10 * claimed;
}
