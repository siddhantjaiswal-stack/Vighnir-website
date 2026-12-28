export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const span = (x, a, b) => clamp((x - a) / (b - a));
export const smooth = (x, a = 0, b = 1) => { const t = span(x, a, b); return t * t * (3 - 2 * t); };
export const smoother = (x, a = 0, b = 1) => { const t = span(x, a, b); return t * t * t * (t * (t * 6 - 15) + 10); };
export const D2R = Math.PI / 180;
export function rng(seed = 1) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
