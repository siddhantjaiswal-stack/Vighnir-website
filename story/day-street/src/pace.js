// How the scroll walks through the story. The places p (camera, light, app, sound) stay where they are; here stands how much of a
// section's height each stretch of it gets: travelling goes quickly, and what has to be read stands still for the longest part.
// Per section: [part of the section's height, place in the section]. No line = evenly.
export const PACE = {
  2: [[0, 0], [0.1, 0.12], [0.2, 0.3], [0.32, 0.57], [0.87, 0.86], [1, 1]],
  3: [[0, 0], [0.09, 0.12], [0.36, 0.5], [0.87, 0.86], [1, 1]],
  4: [[0, 0], [0.09, 0.12], [0.56, 0.74], [0.88, 0.86], [1, 1]],
  5: [[0, 0], [0.09, 0.12], [0.38, 0.54], [0.88, 0.86], [1, 1]],
  6: [[0, 0], [0.09, 0.1], [0.24, 0.32], [0.42, 0.6], [0.88, 0.86], [1, 1]],
  7: [[0, 0], [0.09, 0.12], [0.36, 0.46], [0.9, 0.9], [1, 1]],
  8: [[0, 0], [0.07, 0.1], [0.31, 0.65], [0.39, 0.76], [0.9, 0.88], [1, 1]],
  9: [[0, 0], [0.08, 0.1], [0.48, 0.48], [0.51, 0.62], [0.61, 0.78], [1, 1]],
};
const line = (t, x, a, b) => { let i = 0; while (i < t.length - 2 && x > t[i + 1][a]) i++; const p = t[i], q = t[i + 1]; return p[b] + ((x - p[a]) / (q[a] - p[a])) * (q[b] - p[b]); };
/** Part f of section i → place in the story; and back. */
export const pace = (i, f) => i + (PACE[i] ? line(PACE[i], f, 0, 1) : f);
export const unpace = (p) => { const i = Math.min(11, Math.max(0, Math.floor(p))); return PACE[i] ? i + line(PACE[i], p - i, 1, 0) : p; };
