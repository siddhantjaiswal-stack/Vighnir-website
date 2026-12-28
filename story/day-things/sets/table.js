// The round table: five pieces of one ring, each of its own stuff. Origin of a piece = the middle of its stage; the ring's hub is R behind it.
import { T, cut, planar, put, mesh, box } from '../things/shape.js';
export const R = 12, RIM = 16.6, HUB = 4.5, STEP = Math.PI * 2 / 5;

export function piece(mat, { thick = .34, y = 0, span = [8, 8], gap = .012, rim = RIM } = {}) {
  const s = new T.Shape(), a = STEP / 2 - gap / 10, n = 48; const at = (r, t) => [Math.sin(t) * r, Math.cos(t) * r - R];
  s.moveTo(...at(HUB, -a)); s.lineTo(...at(rim, -a)); for (let i = 1; i <= n; i++) s.lineTo(...at(rim, -a + 2 * a * i / n)); s.lineTo(...at(HUB, a)); s.closePath();
  const g = cut(s, thick, { bevel: .035, seg: 3, curve: 1, crease: .5 }); // shape's y is our z
  put(g, 0, 0, 0, Math.PI / 2, 0, 0); g.translate(0, y, 0); planar(g, span, 'x', 'z', 4, 4);
  return mesh(g, mat, { cast: false });
}
/** Back wall between the two seams. */
export function wallShape(z, h, x0 = null, x1 = null) { const w = Math.tan(STEP / 2) * (R + z); const s = new T.Shape(); s.moveTo(x0 ?? -w, -1); s.lineTo(x1 ?? w, -1); s.lineTo(x1 ?? w, h); s.lineTo(x0 ?? -w, h); s.closePath(); s.userData = { w }; return s; }
export function wall(mat, z, h, holes = [], { thick = .5, x0 = null, x1 = null, span = [12, 12], ox = 6 } = {}) { const s = wallShape(z, h, x0, x1); s.holes.push(...holes); const g = cut(s, thick, { bevel: .02, seg: 2 }); g.translate(0, 0, z - thick); planar(g, span, 'x', 'y', ox, 0); return mesh(g, mat, { cast: false }); }
