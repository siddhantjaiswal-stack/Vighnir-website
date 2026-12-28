// Nana’s radio: Bakelite case, paper dial, valves, a tuning capacitor. It exists twice: in pieces, and whole.
import { T, V, box, cyl, lathe, rrect, hole, cut, tube, planar, boxUV, put, join, mesh, group, thread, rng } from './shape.js';
import { M } from '../gfx/materials.js';
import { glass } from './stuff.js';
import { drawDial } from '../phone/paper.js';

export const RW = 3.1, RH = 1.95, RD = 1.15;
const WIN = { x: .53, y: .36, w: 1.72, h: .70 };

export function screw(m) { // M3, brass, 12 mm, one slot
  const half = (s) => { const sh = new T.Shape(); const a = .2; sh.absarc(0, 0, .03, a, Math.PI - a, false); sh.closePath(); const g = cut(sh, .014, { bevel: .003, seg: 2 }); return put(g, 0, 0, 0, -Math.PI / 2, s ? Math.PI : 0, 0); };
  const head = join([half(0), half(1), put(cyl(.03, .029, .012, 28), 0, -.004, 0)]);
  const body = join([put(cyl(.0125, .0125, .115, 14), 0, -.066, 0), thread(.0135, .1, .0085, .0032, 12), put(new T.ConeGeometry(.0125, .02, 14), 0, -.132, 0, Math.PI, 0, 0)]);
  return mesh(join([head, body]), m.brass);
}

export function knob(m) {
  const g = lathe([[0, .2], [.17, .2, .02], [.19, .17, .02], [.2, .06, .02], [.265, .045, .02], [.265, 0, .01], [0, 0]], 144, 5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), r = Math.hypot(x, z), a = Math.atan2(z, x); if (r > .16 && y > .05 && y < .19) { const k = 1 + .028 * Math.cos(a * 36); p.setX(i, x * k); p.setZ(i, z * k); } }
  g.computeVertexNormals(); planar(g, [4, 4], 'x', 'z', 1.3, .7);
  const cap = lathe([[0, .212], [.135, .212, .012], [.14, .2]], 48);
  return group(mesh(g, m.bakelite), mesh(cap, m.brass), mesh(put(box(.012, .008, .09, .003), 0, .213, -.075), m.hole));
}

function dialMaterial() {
  const tex = drawDial(), u = { uLit: { value: 0 }, uFlick: { value: 1 } };
  const mat = M({ map: tex, roughness: .72, wear: .16, wearScale: 2, extra: (f, s) => { Object.assign(s.uniforms, u); return f.replace('uniform float uTime;', 'uniform float uTime;uniform float uLit,uFlick;')
    .replace('#include <emissivemap_fragment>', `{vec2 q=vMapUv;vec2 a=(q-vec2(.17,.86))*vec2(2.2,1.15),b=(q-vec2(.83,.86))*vec2(2.2,1.15);float g=.36+1.35*exp(-dot(a,a)*7.)+1.35*exp(-dot(b,b)*7.);vec3 t=texture2D(map,q).rgb;
      totalEmissiveRadiance+=t*t*vec3(1.,.455,.115)*g*uLit*uFlick*1.10;}`); } }, T.MeshStandardMaterial);
  return { mat, u };
}
function dial(m, dm) { // paper, needle, glass; its own origin in the middle, facing +z
  const paper = mesh(new T.PlaneGeometry(WIN.w + .06, WIN.h + .06), dm.mat, { cast: false });
  const needle = group(mesh(box(.012, WIN.h * .92, .008, .003), M({ color: '#c3261a', roughness: .35, emissive: '#5a0c04', emissiveIntensity: .25 })), mesh(put(box(.05, .035, .02, .005), 0, -WIN.h * .43, -.002), m.brassOld)); needle.position.set(0, 0, .035);
  const gl = mesh(put(box(WIN.w + .05, WIN.h + .05, .02, .008), 0, 0, .075), glass({ body: .07, rough: .04, env: 1.0 }), { cast: false }); gl.renderOrder = 5;
  const g = group(paper, needle, gl); g.userData.needle = needle; g.userData.x = (t) => { needle.position.x = (t - .5) * (WIN.w * .84); }; g.userData.x(.62); return g;
}

function valve(m, tall = .62) {
  const r = .115, gl = lathe([[r * .9, .06, .02], [r, .14, .06], [r, tall - .1, .09], [.05, tall - .005, .05], [.018, tall + .035, .012], [0, tall + .045]], 40, 8);
  const inside = join([put(cyl(.062, .062, tall * .5, 6), 0, tall * .47, 0), put(cyl(.088, .088, .008, 24), 0, tall * .74, 0), put(cyl(.088, .088, .008, 24), 0, tall * .21, 0), ...[0, 1, 2, 3].map((i) => put(cyl(.005, .005, tall * .62, 6), Math.cos(i * 1.57 + .4) * .075, tall * .46, Math.sin(i * 1.57 + .4) * .075))]);
  const getter = lathe([[0, tall + .03], [.03, tall + .012, .01], [.085, tall - .055, .05], [.1, tall - .12]], 32); getter.scale(.985, 1, .985);
  const v = mesh(gl, glass({ body: .13, tint: '#b8c4c0', env: 1.7 }), { cast: false }); v.renderOrder = 4;
  const base = join([lathe([[0, .075], [.12, .075, .015], [.125, 0, .01], [0, 0]], 32)]);
  return group(mesh(base, m.blackPlastic), mesh(inside, m.zinc), mesh(getter, M({ color: '#8d9299', metalness: 1, roughness: .16, side: T.DoubleSide, wear: .3, wearScale: 6 }), { cast: false }), v);
}

function capacitor(m) { // two gangs, half open
  const st = [], ro = [], n = 11, gap = .033;
  const half = new T.Shape(); half.absarc(0, 0, .255, 0, Math.PI, false); half.lineTo(-.03, -.03); half.lineTo(.03, -.03); half.closePath();
  const rect = rrect(.36, .15, .03); const w = n * gap;
  for (const off of [-w / 2 - .04, w / 2 + .04]) for (let i = 0; i < n; i++) { const x = off + (i - (n - 1) / 2) * gap; st.push(put(cut(rect, .009, { bevel: .002, seg: 1, curve: 5 }), x + gap / 2, .10, -.04, 0, Math.PI / 2, 0)); ro.push(put(cut(half, .009, { bevel: .002, seg: 1, curve: 22 }), x, 0, 0, 0, Math.PI / 2, 0)); }
  const rotor = group(mesh(join(ro), m.vane), mesh(put(cyl(.03, .03, w * 2 + .5, 24), .06, 0, 0, 0, 0, Math.PI / 2), m.brass)); rotor.position.set(0, .31, 0); rotor.rotation.x = .62;
  const stator = mesh(join(st), m.vane, { at: [0, .30, -.02] });
  const L = w * 2 + .22; const frame = join([put(box(L, .03, .5, .008), 0, .04, 0), ...[-L / 2, 0, L / 2].map((x) => put(box(.022, .44, .5, .01), x, .25, 0)), put(box(L, .02, .05, .006), 0, .47, -.22), put(box(L, .02, .05, .006), 0, .47, .22)]);
  const trims = join([-.2, .2].map((x) => put(cyl(.045, .045, .03, 24), x, .49, .22)));
  const g = group(mesh(frame, m.zinc), stator, rotor, mesh(trims, m.brass)); g.userData.rotor = rotor; return g;
}
function coil(m, r = .085, h = .42, turns = 34) {
  const pts = [[r, .05]]; const p = (h * .62) / turns; for (let i = 0; i < turns; i++) { const y = h * .2 + i * p; pts.push([r + .004, y], [r + .013, y + p * .3], [r + .013, y + p * .7], [r + .004, y + p * .97]); }
  const w = new T.LatheGeometry(pts.map((q) => new T.Vector2(...q)), 40); const former = lathe([[r * .72, h, .004], [r * .98, h, .004], [r, 0, .004], [0, 0]], 40);
  return group(mesh(former, m.cardboard), mesh(w, m.copper), mesh(put(cyl(r * .5, r * .5, .05, 20), 0, h - .035, 0), m.rubber));
}
function transformer(m) {
  const pl = []; for (let i = 0; i < 15; i++) pl.push(put(box(.62, .5, .017, .003, 1), 0, .25, (i - 7) * .0205));
  return group(mesh(join(pl), m.steelDull), mesh(put(boxUV(box(.36, .3, .5, .05), [1, 1]), 0, .25, 0), m.wax), mesh(join([put(box(.7, .02, .2, .004), 0, .01, 0), put(box(.4, .05, .52, .01), 0, .25, 0)]), m.paperOld));
}

export function radio(m) {
  const dm = dialMaterial();
  // the case
  const face = rrect(RW, RH, [.42, .42, .12, .12]); face.holes.push(rrect(WIN.w, WIN.h, .07, WIN.x, WIN.y, T.Path));
  for (let i = 0; i < 8; i++) face.holes.push(rrect(.86, .095, .045, -.93, .64 - i * .178, T.Path));
  for (const x of [-.02, 1.08]) face.holes.push(hole(x, -.47, .05));
  const front = boxUV(put(cut(face, .11, { bevel: .028, seg: 4, curve: 24 }), 0, 0, RD / 2 - .11), [4, 4]);
  const ringShape = rrect(RW, RH, [.42, .42, .12, .12]); ringShape.holes.push(rrect(RW - .18, RH - .18, [.34, .34, .05, .05], 0, 0, T.Path));
  const shell = boxUV(put(cut(ringShape, RD - .09, { bevel: .03, seg: 4, curve: 24 }), 0, 0, -RD / 2), [4, 4]);
  const caseG = () => { const line = rrect(WIN.w + .05, WIN.h + .05, .09, WIN.x, WIN.y).getPoints(14).map((p) => V(p.x, p.y, RD / 2 - .004)); line.pop();
    return group(mesh(front, m.bakelite), mesh(shell, m.bakelite), mesh(tube(line, .017, 220, 8, true), m.brass), mesh(boxUV(put(box(1.1, 1.6, .03, .01), -.93, 0, RD / 2 - .14), [2, 2]), m.cloth),
      mesh(join([-1.2, 1.2].flatMap((x) => [-.35, .35].map((z) => put(cyl(.07, .08, .05, 20), x, -RH / 2 - .02, z)))), m.rubber),
      mesh(put(box(.5, .1, .012, .005), .53, -.47, RD / 2 + .002), m.brassOld)); };

  // in pieces: the empty case stands behind, the works in front
  const shellG = caseG(); shellG.add(mesh(put(lathe([[.40, .02], [.40, .05, .01], [.30, .26, .06], [.14, .30, .02], [.14, .44, .02], [0, .44]], 48), 0, 0, 0, -Math.PI / 2, 0, 0), m.steelDull, { at: [-.93, .0, RD / 2 - .16] }));
  const works = new T.Group();
  const trayS = rrect(2.35, .78, .04); for (const [x, y, r] of [[-.95, .1, .04], [.2, -.2, .05], [.62, -.2, .05], [.9, .22, .03]]) trayS.holes.push(hole(x, y, r));
  works.add(mesh(join([put(cut(trayS, .025, { bevel: .006, seg: 2 }), 0, .30, 0, -Math.PI / 2, 0, 0), put(box(2.35, .3, .025, .008), 0, .16, .38), put(box(2.35, .3, .025, .008), 0, .16, -.38), put(box(.025, .3, .74, .008), -1.165, .16, 0), put(box(.025, .3, .74, .008), 1.165, .16, 0)]), m.zinc));
  const cap = capacitor(m); cap.position.set(-.42, .32, -.02); works.add(cap);
  [[.28, -.2, .66], [.66, -.2, .6], [.66, .14, .5]].forEach(([x, z, t]) => { const v = valve(m, t); v.position.set(x, .32, z); works.add(v); });
  const tr = transformer(m); tr.position.set(1.02, .32, -.1); tr.rotation.y = Math.PI / 2; tr.scale.setScalar(.86); works.add(tr);
  [[-1.02, .16, .42], [-1.02, -.16, .34]].forEach(([x, z, h]) => { const c = coil(m, .085, h); c.position.set(x, .32, z); works.add(c); });
  works.add(mesh(join([put(box(.2, .42, .2, .02), .25, .53, .17)]), m.alu), mesh(put(cyl(.02, .02, .02, 12), .25, .75, .17), m.brass));
  const wires = [[m.wireRed, [[-1.0, .36, .26], [-.9, .62, .36], [-.7, .42, .4], [-.5, .36, .34]]], [m.wireYellow, [[1.0, .5, .24], [.86, .72, .34], [.62, .44, .36], [.4, .36, .32]]], [m.wireGreen, [[-1.1, .34, -.3], [-.8, .56, -.36], [-.2, .4, -.36], [.1, .36, -.32]]], [m.wireBlack, [[1.12, .36, .1], [1.42, .3, .3], [1.62, .03, .5], [1.9, .025, .42], [2.1, .025, .62]]], [m.wireRed, [[1.12, .34, .16], [1.36, .3, .4], [1.5, .03, .66], [1.75, .025, .68], [1.92, .025, .92]]]];
  wires.forEach(([mt, p]) => works.add(mesh(tube(p, .0155, 60, 8), mt)));
  works.add(mesh(join([[2.1, .62], [1.92, .92]].map(([x, z]) => put(cyl(.006, .008, .06, 8), x + .02, .025, z + .02, 0, .6, Math.PI / 2))), m.copper));
  const d1 = dial(m, dm); d1.position.set(0, .56, .50); d1.rotation.x = -.12; works.add(d1);
  works.add(mesh(put(box(WIN.w + .16, WIN.h + .16, .03, .02), 0, .56, .47, -.12, 0, 0), m.zinc), mesh(join([-.92, .92].map((x) => put(box(.05, .36, .1, .01), x, .34, .43))), m.zinc));
  works.add(mesh(join([-.92, .92].flatMap((x) => [.24, .88].map((y) => put(cyl(.022, .022, .02, 14), x * .985, y, .545 - (y - .56) * .12, Math.PI / 2, 0, 0)))), m.brass));

  // whole
  const whole = caseG(); const d2 = dial(m, dm); d2.position.set(WIN.x, WIN.y, RD / 2 - .14); whole.add(d2);
  whole.add(mesh(put(box(RW - .2, RH - .2, .03, .02), 0, 0, -RD / 2 + .02), m.cardboard));
  const knobs = [-.02, 1.08].map((x) => { const k = knob(m); k.rotation.set(Math.PI / 2, 0, 0); k.position.set(x, -.47, RD / 2 + .005); whole.add(k); return k; });
  const lampL = new T.Group(); whole.add(lampL);
  return { shell: shellG, works, whole, dials: [d1, d2], lit: dm.u.uLit, flick: dm.u.uFlick, knobs, needle: (t) => { d1.userData.x(t); d2.userData.x(t); }, rotor: cap.userData.rotor, WIN };
}

export function screwdriver(m) {
  const g = lathe([[0, 0], [.07, 0, .03], [.128, .05, .04], [.135, .3, .1], [.115, .56, .1], [.135, .74, .05], [.10, .82, .03], [.055, .86, .01], [0, .86]], 120, 6), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), r = Math.hypot(x, z); if (r < .06) continue; const a = Math.atan2(z, x); const k = 1 - .085 * Math.pow(Math.abs(Math.cos(a * 4)), 5) * Math.min(1, Math.max(0, (y - .03) / .08)) * Math.min(1, Math.max(0, (.8 - y) / .1)); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals();
  const shaft = join([put(cyl(.031, .031, .92, 24), 0, 1.3, 0), put(box(.062, .16, .03, .006), 0, 1.8, 0), put(box(.072, .1, .016, .004), 0, 1.88, 0)]);
  return group(mesh(g, m.acetate), mesh(shaft, m.chrome), mesh(lathe([[.03, .85], [.06, .85, .01], [.056, .93, .01], [.031, .935]], 32), m.steelDull));
}

export function bottleCap(m, n = 8, seed = 3) {
  const g = new T.CylinderGeometry(1, 1, 1, 168, 10, true), p = g.attributes.position; // skirt with 21 folds, open to the top
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), t = p.getY(i) + .5; const f = Math.pow(Math.abs(Math.sin(a * 10.5)), .7); const r = .128 + .02 * Math.pow(t, .8) + .014 * t * f + .012 * Math.pow(t, 4) * f; p.setXYZ(i, Math.cos(a) * r, .008 + t * .058, Math.sin(a) * r); }
  g.computeVertexNormals(); const inner = g.clone(); inner.scale(.985, 1, .985); const mat = M({ color: '#b9babb', metalness: 1, roughness: .3, wear: .34, wearScale: 5, side: T.DoubleSide });
  const out = group(mesh(g, mat), mesh(lathe([[0, 0], [.118, 0, .01], [.129, .012]], 64), mat), mesh(lathe([[0, .008], [.112, .008, .004], [.122, .014]], 48), M({ color: '#7f6f52', roughness: .6, wear: .4, wearScale: 6 })));
  const R = rng(seed), screws = []; for (let i = 0; i < n; i++) { const s = screw(m); const a = i * 2.4 + R(), r = .035 + .055 * R(); s.position.set(Math.cos(a) * r, .035 + .016 * i * .8, Math.sin(a) * r); s.rotation.set(Math.PI / 2 + (R() - .5) * .8, R() * 6.28, (R() - .5) * .9, 'YXZ'); out.add(s); screws.push(s); }
  out.userData.screws = screws; return out;
}

/** A cutting-chai glass: thick fluted wall, heavy foot. Glass bends the light so that the tea seems to reach its outside: it is therefore drawn as wide as the wall,
 *  with the same flutes, on a foot of clear glass, flat on top with a thin paler edge where it climbs the wall. level: 0…1 of the way up; fill(k) while it is poured. */
export function chaiGlass(m, level = .3, { h = .86 } = {}) {
  const flute = (g, by = 1) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x), r = Math.hypot(x, z); if (r < .16) continue; const w = Math.min(1, Math.max(0, (y - .03) / .05)) * Math.min(1, Math.max(0, (h * .64 - y) / .05)); const k = 1 - .05 * by * w * Math.pow(Math.abs(Math.sin(a * 6)), .6); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; };
  const outer = flute(lathe([[0, 0], [.235, 0, .03], [.25, .05, .02], [.265, h * .62, .03], [.312, h - .012, .008], [.304, h, .010], [.284, h, .010], [.279, h - .012]], 144, 5));
  const inner = lathe([[0, .10], [.2, .10, .04], [.222, h * .6, .03], [.279, h - .012]], 96), rim = lathe([[.313, h - .030, .004], [.314, h - .006, .010], [.297, h + .004, .010], [.279, h - .006, .010], [.278, h - .030]], 144, 5);
  const a = mesh(outer, m.glassThick, { cast: true }), b = mesh(inner, glass({ body: .10, side: T.BackSide, env: .9 }), { cast: false }), e = mesh(rim, glass({ body: .55, tint: '#dfe9e4', rough: .04, env: 1.6 }), { cast: false }), foot = mesh(lathe([[0, .012], [.225, .012, .02], [.238, .05, .02], [.236, .088]], 96, 5), glass({ body: .42, tint: '#a8bfb5', env: 1.5 }), { cast: false }); b.renderOrder = 2; foot.renderOrder = 2; a.renderOrder = 3; e.renderOrder = 4;
  // the tea: rings from the foot to the level, moved when the level changes
  const Y0 = .088, Y1 = h * .80, R = (y) => (y < h * .60 ? .250 + .0125 * (y - .05) / (h * .57) : .2625 + .043 * (y - h * .60) / (h * .4)) - .004, N = 22, S = 144, body = new T.CylinderGeometry(1, 1, 1, S, N, true), bp = body.attributes.position;
  const side = mesh(body, m.chaiSide, { cast: true }), top = mesh(lathe([[0, 0], [.95, 0, .02], [1, .016]], S, 4), m.chai, { cast: false }), lip = mesh(lathe([[.945, .003], [.972, .008, .006], [.998, .019]], S, 4), m.chaiFoam, { cast: false }), froth = mesh(join(Array.from({ length: 7 }, (_, i) => { const t = i * 2.4 + .4 * Math.sin(i * 7), q = .95 - .07 * Math.abs(Math.sin(i * 3.1)), r = .006 + .008 * Math.abs(Math.sin(i * 5.3)); return put(new T.SphereGeometry(r, 10, 6, 0, 6.3, 0, 1.5), Math.cos(t) * q * .27, 0, Math.sin(t) * q * .27); })), m.chaiFoam, { cast: false });
  const set = (k) => { const on = k > .01, y1 = Y0 + (Y1 - Y0) * Math.max(.012, k); side.visible = top.visible = lip.visible = froth.visible = on; if (!on) return y1; for (let i = 0; i <= N; i++) { const y = Y0 + (y1 - Y0) * (1 - i / N), base = Math.min(1, .90 + .10 * Math.min(1, (y - Y0) / .03)); for (let j = 0; j <= S; j++) { const q = i * (S + 1) + j, t = j / S * Math.PI * 2, r = R(y) * base; bp.setXYZ(q, Math.sin(t) * r, y, Math.cos(t) * r); } } flute(body); bp.needsUpdate = body.attributes.normal.needsUpdate = true; body.computeBoundingSphere(); const r = R(y1) * (y1 < h * .6 ? .972 : .998); top.position.y = lip.position.y = froth.position.y = y1; top.scale.set(r, 1, r); lip.scale.set(r, 1, r); return y1; };
  const o = group(b, foot, side, top, lip, froth, a, e); set(level); let last = level; o.userData.fill = (k) => { if (Math.abs(k - last) > .004 || (k === 0) !== (last === 0)) { last = k; set(k); } return Y0 + (Y1 - Y0) * k; }; return o;
}
