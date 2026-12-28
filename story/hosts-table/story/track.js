// Values along the scroll. keys: [[place, value], …], value a number or a list of numbers.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const soft = (t) => t * t * (3 - 2 * t);
export const step = (P, a, b) => soft(clamp((P - a) / (b - a)));
export function track(P, keys, ease = smooth) {
  if (P <= keys[0][0]) return keys[0][1]; const L = keys.length - 1; if (P >= keys[L][0]) return keys[L][1]; let i = 0; while (P > keys[i + 1][0]) i++;
  const [a, A] = keys[i], [b, B] = keys[i + 1], t = ease(clamp((P - a) / Math.max(1e-6, b - a))); return typeof A === 'number' ? A + (B - A) * t : A.map((v, k) => v + (B[k] - v) * t);
}
export const seg = (P, keys) => { if (P <= keys[0][0]) return [0, 0, 0]; const L = keys.length - 1; if (P >= keys[L][0]) return [L, L, 0]; let i = 0; while (P > keys[i + 1][0]) i++; return [i, i + 1, clamp((P - keys[i][0]) / Math.max(1e-6, keys[i + 1][0] - keys[i][0]))]; };
