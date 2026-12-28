// One phone, carefully: metal band, glass with a soft edge, buttons, lenses. Its screen is drawn by screens.js and kept true to its colours through the film curve.
import { T, V, box, cyl, rrect, cut, mesh, group, join, put, lathe } from '../things/shape.js';
import { M } from '../gfx/materials.js';
import { FILM } from '../gfx/post.js';
import { SW, SH } from './screens.js';

export const PW = .742, PH = 1.556, PD = .084; const R = .118, IN = .0245;
const geo = {};
function shapes() {
  if (geo.body) return geo;
  geo.body = put(cut(rrect(PW, PH, R), PD, { bevel: .014, seg: 4, curve: 20 }), 0, 0, -PD / 2);
  geo.edge = put(cut(rrect(PW - .012, PH - .012, R - .006), .012, { bevel: .0055, seg: 4, curve: 20 }), 0, 0, PD / 2 - .0052);
  const s = new T.ShapeGeometry(rrect(PW - IN * 2, PH - IN * 2, R - IN), 20); const p = s.attributes.position, uv = s.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (PW - IN * 2) + .5, p.getY(i) / (PH - IN * 2) + .5); geo.screen = s;
  geo.buttons = join([put(box(.016, .17, .036, .007), PW / 2 + .002, .27, 0), put(box(.016, .1, .036, .007), -PW / 2 - .002, .36, 0), put(box(.016, .1, .036, .007), -PW / 2 - .002, .22, 0), put(box(.016, .055, .036, .007), -PW / 2 - .002, .5, 0)]);
  geo.back = join([put(cut(rrect(.33, .33, .085), .02, { bevel: .007 }), -PW / 2 + .2, PH / 2 - .2, -PD / 2 - .016)]);
  geo.lens = join([[-.075, .075], [.075, .0], [-.075, -.075]].map(([x, y]) => put(lathe([[0, .02], [.05, .02, .003], [.058, 0]], 32), -PW / 2 + .2 + x, PH / 2 - .2 + y, -PD / 2 - .014, -Math.PI / 2, 0, 0)));
  return geo;
}
let mats;
export function phone(kit, { scale = 2.6 } = {}) {
  const g = shapes(); mats ??= { band: M({ color: '#5d5964', metalness: 1, roughness: .27, wear: .12, wearScale: 3 }), glass: M({ color: '#020203', roughness: .06, wear: .05, clearcoat: 0 }), back: M({ color: '#231f33', roughness: .34, wear: .16, wearScale: 2, clearcoat: .4 }) };
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.round(SW * scale); c.height = Math.round(SH * scale); const x = c.getContext('2d'); x.setTransform(scale, 0, 0, scale, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.premultiplyAlpha = true; return { c, x, t, name: '' }; };
  const A = mk(), B = mk(); const u = { sA: { value: A.t }, sB: { value: B.t }, sMix: { value: 0 }, sOn: { value: 1 }, sVid: { value: kit.black }, sCam: { value: new T.Vector4(0, 0, 1, 1) }, sExpo: kit.expo, sVidGain: { value: 1 }, sDim: { value: 1 } };
  const scr = M({ color: '#010102', roughness: .075, wear: .03, specularIntensity: .75, extra: (f, s) => { Object.assign(s.uniforms, u); return f.replace('uniform float uTime;', 'uniform float uTime;uniform sampler2D sA,sB,sVid;uniform float sMix,sOn,sExpo,sVidGain,sDim;uniform vec4 sCam;varying vec2 vS;vec4 face(sampler2D t){vec2 x=dFdx(vS),y=dFdy(vS);return .25*(texture2D(t,vS+.125*x+.375*y,-1.)+texture2D(t,vS-.375*x+.125*y,-1.)+texture2D(t,vS-.125*x-.375*y,-1.)+texture2D(t,vS+.375*x-.125*y,-1.));}' + FILM)
    .replace('#include <emissivemap_fragment>', `{vec4 a=sMix<=0.?face(sA):sMix>=1.?face(sB):mix(face(sA),face(sB),sMix);vec2 q=(vS-sCam.xy)/sCam.zw;vec3 v=film(texture2D(sVid,q).rgb*sVidGain);vec3 k=a.rgb+v*(1.-a.a);totalEmissiveRadiance+=unfilm(k)/sExpo*sOn*sDim;}`); } });
  // face(): four finer looks at the picture for every point, so that small letters keep their shape on a screen that is not a sharp one
  const old = scr.onBeforeCompile; scr.onBeforeCompile = (s, r) => { old(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=uv;'); }; scr.customProgramCacheKey = () => 'screen'; scr.uniformsHeld = u;
  const face = mesh(g.screen, scr, { cast: false, take: false }); face.position.z = PD / 2 + .0072;
  const o = group(mesh(g.body, mats.band), mesh(g.edge, mats.glass, { cast: false }), face, mesh(g.buttons, mats.band), mesh(g.back, mats.back), mesh(g.lens, mats.glass)); o.add(mesh(put(cut(rrect(PW - .02, PH - .02, R - .01), .006, { bevel: .002 }), 0, 0, -PD / 2 - .002), mats.back, { cast: false }));
  let front = A, back = B, want = ''; const api = {
    obj: o, u, get name() { return want; },
    /** show(name): paints into the hidden canvas and melts over; now = at once. */
    show(name, now) { if (name === want) return; want = name; const d = kit.screens[name]; if (!d) throw new Error('no screen ' + name); [front, back] = [back, front]; const s = front; s.x.setTransform(scale, 0, 0, scale, 0, 0); s.x.globalAlpha = 1; s.x.clearRect(0, 0, SW, SH); d(s.x); s.t.needsUpdate = true; api.to = front === B ? 1 : 0; if (now) u.sMix.value = api.to; },
    redraw() { const n = want; want = ''; if (n) api.show(n, true); },
    tick(dt) { const d = (api.to ?? 0) - u.sMix.value; if (d) u.sMix.value = Math.abs(d) < .02 ? api.to : u.sMix.value + d * Math.min(1, dt * 40); },
    to: 0,
  };
  return api;
}
