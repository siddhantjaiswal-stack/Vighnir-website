// Desk, counter, bench, corridor, stairs. Everything is placed in units of 10 cm around the point the lens looks at.
import { T, V, box, cyl, lathe, loft, rrect, hole, cut, tube, planar, boxUV, put, join, mesh, group, rng } from '../things/shape.js';
import { M, U } from '../gfx/materials.js';
import { piece, wall, wallShape, R, STEP } from './table.js';
import { radio, screwdriver, bottleCap, chaiGlass, knob, screw } from '../things/radio.js';
import * as H from '../things/house.js';
import { phone, PH, PD } from '../phone/model.js';
import { canvas, texOf, hand, ink } from '../phone/paper.js';

const unseen = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); // only its shade is seen
const place = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; };
/** Stand a phone so that its foot is at (x, z) and it leans back by `lean`. */
export const lean = (p, x, z, ry, a = .24, y = 0) => { const h = PH / 2; p.obj.rotation.set(-a, ry, 0, 'YXZ'); const up = V(0, 1, 0).applyEuler(p.obj.rotation), back = V(0, 0, 1).applyEuler(p.obj.rotation); p.obj.position.set(x, y, z).addScaledVector(up, h).add(V(0, PD / 2 * Math.sin(a) + .004, 0)); return p; };
/** Soft dark where a thing meets the table (the lens' own contact shade does the rest). */
let blobT; function contact(w, d, x, z, k = .55, y = .004, ry = 0) { if (!blobT) { const [c, q] = canvas(128, 128); const g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.72)'); g.addColorStop(.8, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); blobT = texOf(c); } const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: blobT, transparent: true, opacity: k, depthWrite: false, color: 0x000000 })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, y, z); m.renderOrder = 1; return m; }

const foot = (x, z, ry, y = .006) => contact(1.02, .34, x, z - .02, .85, y, ry);

// ─────────────────────────────── the desk
export function desk(m, kit) {
  const g = new T.Group(), WZ = -3.6; g.add(piece(m.desk));
  const W0 = .15, W1 = 5.0, B0 = 1.25, B1 = 7.4; const open = new T.Path(); open.moveTo(W0, B0); open.lineTo(W0, B1); open.lineTo(W1, B1); open.lineTo(W1, B0); open.closePath();
  const wl = wall(m.wall, WZ, 9, [open], { thick: .9 }); wl.castShadow = true; g.add(wl);
  const green = M({ color: '#2f5a50', roughness: .4, wear: .35, wearScale: 1.4, clearcoat: .3 }); // painted window frame and bars
  const fr = []; const w = W1 - W0, h = B1 - B0, cx = (W0 + W1) / 2, cy = (B0 + B1) / 2; fr.push(put(box(.16, h, .3, .02), W0 + .08, cy, WZ - .3), put(box(.16, h, .3, .02), W1 - .08, cy, WZ - .3), put(box(w, .16, .3, .02), cx, B0 + .08, WZ - .3), put(box(w, .16, .3, .02), cx, B1 - .08, WZ - .3), put(box(.12, h, .2, .02), cx, cy, WZ - .3));
  for (let i = 1; i < 10; i++) if (i !== 5) fr.push(put(cyl(.042, .042, h, 12), W0 + w * i / 10, cy, WZ - .42)); for (const y of [2.9, 4.7, 6.3]) fr.push(put(box(w, .09, .035, .01), cx, y, WZ - .42)); const grille = mesh(join(fr), green); g.add(grille);
  g.add(mesh(boxUV(put(box(w + .7, .14, .62, .03), cx, B0 - .07, WZ + .16), [8, 8]), m.concrete));
  // the block opposite: flats, ledges, two black water tanks
  const far = new T.Group(); g.add(far); const FZ = -23, fw = [], R0 = rng(8); const wallC = M({ color: '#b99c86', roughness: .95, wear: .3, wearScale: .25 }, T.MeshStandardMaterial); far.add(mesh(put(box(26, 18, 2, .05), 3.5, -3.6, FZ), wallC, { cast: false }));
  far.add(mesh(join([0, 1, 2, 3].map((i) => put(box(26.2, .22, 2.8, .03), 3.5, 4.4 - i * 3.1, FZ))), wallC, { cast: false }));
  const tankM = M({ color: '#17181a', roughness: .6, wear: .3 }); for (const [x, s] of [[1.6, 1], [4.4, .86], [10, 1]]) far.add(mesh(put(lathe([[0, 2.5], [.3, 2.5, .05], [.34, 2.3, .05], [1.05, 2.0, .3], [1.1, 1.6, .05], [1.06, 1.2, .05], [1.1, .8, .05], [1.06, .4, .05], [1.05, 0]], 40), x, 5.3, FZ + .1, 0, 0, 0, s), tankM, { cast: false }), mesh(put(box(2.6 * s, .16, 1.6), x, 5.35, FZ), wallC, { cast: false }));
  // its windows: two wings, a bar across. With the mains the whole pane is lit; without, one small flame, a phone or a torch low down in a dark room
  const winG = new T.PlaneGeometry(1.15, 1.5), wins = [], winF = `varying vec2 vUv;uniform vec3 pane,warm;uniform float on,kind,seed,uTime;uniform vec2 spot;
   void main(){vec2 p=vUv;float bar=max(max(smoothstep(.040,.030,abs(p.x-.5)),smoothstep(.026,.018,abs(p.y-.64))),max(smoothstep(.035,.045,.08-min(p.x,1.-p.x)),smoothstep(.02,.03,.05-min(p.y,1.-p.y))));float t=uTime+seed*9.;
    float fl=.86+.10*sin(t*7.3)*sin(t*3.1+1.)+.08*sin(t*13.7+2.);vec2 at=kind<.5?vec2(.30+.25*fract(seed*7.),.17):kind<1.5?vec2(.70,.20):vec2(.5+.30*sin(t*.55),.42+.16*sin(t*.83+1.));if(spot.x>0.)at=spot+(kind>1.5?vec2(.05*sin(t*.55),.05*sin(t*.83+1.)):vec2(0.));vec2 q=(p-at)*vec2(1.15,1.5);float d=length(q);
    float z=spot.x>0.?1.8:1.;float core=smoothstep(.055,.01,length(q*vec2(1.6,.8))/z)/z,halo=exp(-d*d*9.);vec3 c=pane;
    if(kind<.5)c+=on*(warm*core*11.+warm*halo*.17*fl);else if(kind<1.5)c+=on*(vec3(.55,.68,1.)*smoothstep(.10,.06,max(abs(q.x)*1.7,abs(q.y)))*2.2+vec3(.35,.45,.8)*halo*.07);else c+=on*(vec3(1.,.95,.84)*smoothstep(.07,.02,d/z)*9./(z*z)+vec3(1.,.93,.8)*exp(-d*d*22.)*.30);
    gl_FragColor=vec4(c*(1.-.80*bar),1.);}`;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) { const u = { pane: { value: new T.Color('#0b0d12') }, warm: { value: new T.Color('#ff9a3c') }, on: { value: 0 }, spot: { value: new T.Vector2(-1, 0) }, kind: { value: 0 }, seed: { value: R0() }, uTime: U.time }; const q = new T.Mesh(winG, new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: winF })); q.position.set(-7.6 + c * 2.45, 3.05 - r * 3.1, FZ + 1.02); q.userData = { lit: R0(), r, c, u }; far.add(q); wins.push(q); }
  // radio, tools, tea
  const rad = radio(m); place(rad.shell, 1.05, .99, -.62, -.05); place(rad.works, 1.98, 0, .74, -.30); place(rad.whole, 1.05, .99, -.62, -.05); g.add(rad.shell, rad.works, rad.whole);
  g.add(contact(3.7, 1.9, 1.1, -.6, .5));
  const cap = bottleCap(m); place(cap, .84, .002, 1.32, .4); g.add(cap, contact(.44, .44, .85, 1.33, .6));
  const sd = screwdriver(m); place(sd, 1.62, .128, 2.06, 1.02, 0, 0); sd.rotation.set(0, .22, Math.PI / 2, 'YXZ'); sd.position.set(2.34, .128, 1.80); g.add(sd);
  const tea = chaiGlass(m, .46); place(tea, 2.95, 0, 1.92, .3); g.add(tea, contact(.8, .8, 2.95, 1.92, .5));
  const kn = [knob(m)]; place(kn[0], 3.45, .0, 1.25, .4); g.add(...kn); { const k = knob(m); k.rotation.set(Math.PI / 2, 0, 0); k.position.set(-.02, -.47, 1.15 / 2 + .005); rad.shell.add(k); } // one knob is off, one still sits on the case: a radio, at first sight
  const p = phone(kit), pf = foot(.33, .36, .10); g.add(p.obj, pf);
  // the window sill, where the phone stands while the power is gone, with a glass beside it
  const SX = 3.72, sf = foot(SX, WZ + .10, .03, B0 + .004), sg = chaiGlass(m, .94); place(sg, SX + .74, B0, WZ + .20, .7); sg.scale.setScalar(.94); const beside = mesh(boxUV(put(box(5, 12, .9, .02), 8.55, 4, WZ - .45), [12, 12]), m.wall, { cast: false }); const sill = group(beside, sf, sg, contact(.8, .7, SX + .74, WZ + .20, .6, B0 + .003)); g.add(sill);
  const stand = (atWindow) => { sill.visible = atWindow; pf.visible = !atWindow; if (atWindow) lean(p, SX, WZ + .10, .03, .205, B0); else lean(p, .33, .36, .10, .235); }; stand(false);
  // what stands and lies at the left: lamp, file, books
  const lam = H.lamp(m); place(lam, -1.75, 0, -1.25, -.35); g.add(lam);
  const file = group(mesh(box(2.3, .05, 3.1, .02), M({ color: '#274b8f', roughness: .3, wear: .3, clearcoat: .4 })), mesh(put(box(2.1, .03, 2.96, .008), .06, .03, .02), M({ color: '#e6e2d6', roughness: .9, wear: .15 })), mesh(put(box(2.32, .012, 3.12, .006), 0, .058, 0), M({ color: '#3f6cc0', roughness: .2, transparent: true, opacity: .55, wear: .2, clearcoat: .6 }), { cast: false })); place(file, -2.35, .03, 1.25, .22); g.add(file);
  const nb = H.notebook(m); place(nb, -1.52, 0, 2.06, .12); nb.userData.write.value = 1; g.add(nb);
  // the day comes back at nine
  const day = new T.Group(); const ket = H.kettle(m), kb = H.kettleBase(m), fn = H.fan(m), nt = H.note(), lt = H.laptop(m); place(ket, -2.66, .12, -.30, .92); place(kb, -2.66, 0, -.30); place(fn, -4.18, 0, -.95, .36); fn.scale.setScalar(.90); place(nt, -.96, .56, -1.24, .06, -.16); place(lt, 3.95, 0, -1.55, -.46); lt.scale.setScalar(.86); day.add(ket, kb, fn, nt, lt); g.add(day);
  // the other window, never in the picture: its bars cut the morning sun into the light that creeps over the desk
  const gobo = (hw, hh, nv, nh) => { const sh = new T.Shape(); sh.moveTo(-14, -14); sh.lineTo(14, -14); sh.lineTo(14, 14); sh.lineTo(-14, 14); sh.closePath(); const o = new T.Path(); o.moveTo(-hw, -hh); o.lineTo(-hw, hh); o.lineTo(hw, hh); o.lineTo(hw, -hh); o.closePath(); sh.holes.push(o); const gs = [new T.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: false })]; for (let i = 1; i < nv; i++) gs.push(put(box(.075, hh * 2.1, .075, .01), -hw + 2 * hw * i / nv, 0, .05)); for (let i = 1; i < nh; i++) gs.push(put(box(hw * 2.1, .11, .06, .01), 0, -hh + 2 * hh * i / nh, .05)); const q = mesh(join(gs), unseen, { take: false }); q.frustumCulled = false; return q; };
  const sunW = gobo(2.0, 1.55, 7, 3), sunC = gobo(3.4, 2.3, 9, 3); g.add(sunW, sunC);
  const dialL = new T.PointLight('#ff9a3a', 0, 9, 1.8); dialL.position.set(1.65, .42, 1.05); g.add(dialL);
  return { g, stand, sunW, sunC, phones: { desk: p }, rad, cap, sd, sg, tea, lam, file, nb, day, ket, fn, wins, far, dialL, kn, laptop: lt };
}

// ─────────────────────────────── the stall by the metro
export function counter(m, kit) {
  const g = new T.Group(); g.add(piece(m.counter)); const back = new T.Group(); g.add(back);
  const con = m.concrete; back.add(mesh(boxUV(cyl(1.55, 1.55, 40, 64).translate(4.9, 6, -15), [8, 8]), con, { cast: false }));
  const [c, x] = canvas(512, 128); for (let i = -2; i < 10; i++) { x.fillStyle = i % 2 ? '#e2b21c' : '#17181a'; x.beginPath(); x.moveTo(i * 64, 128); x.lineTo(i * 64 + 64, 128); x.lineTo(i * 64 + 128, 0); x.lineTo(i * 64 + 64, 0); x.fill(); } const hz = texOf(c, { repeat: true }); hz.repeat.set(2, 1);
  back.add(mesh(new T.CylinderGeometry(1.58, 1.58, 1.5, 64, 1, true).translate(4.9, -.6, -15), M({ map: hz, roughness: .6, wear: .3 }), { cast: false }));
  back.add(mesh(boxUV(put(box(90, 3, 9, .2), 0, 13.5, -17), [8, 8]), con, { cast: false }), mesh(boxUV(put(box(7.5, 2.4, 5, .3), 4.9, 11.2, -15), [8, 8]), con, { cast: false }), mesh(boxUV(cyl(1.55, 1.55, 40, 48).translate(-16, 6, -34), [8, 8]), con, { cast: false }));
  // street far behind: shutters, a parked scooter's lamp, awnings. Only shapes; the lens melts them
  const Rr = rng(5), cols = ['#8fa6b0', '#c9b9a0', '#a77f5e', '#6f8f86', '#d6cdb8', '#3f4c55', '#b5564a', '#e0d9c8']; for (let i = 0; i < 22; i++) { const w = 3 + Rr() * 4, h = 3 + Rr() * 9; back.add(mesh(put(box(w, h, 1, .05), -40 + i * 3.9, h / 2 - 5, -46 - Rr() * 8), M({ color: cols[Math.floor(Rr() * 8)], roughness: .9, wear: .3, wearScale: .2 }, T.MeshStandardMaterial), { cast: false })); }
  back.add(mesh(put(box(120, .2, 60, .05), 0, -8, -40), M({ color: '#8d8c88', roughness: .95, wear: .3, wearScale: .1 }, T.MeshStandardMaterial), { cast: false }));
  for (let i = 0; i < 5; i++) back.add(mesh(put(box(5 + Rr() * 3, .12, 2.6, .04), -22 + i * 10, 1.4 + Rr() * 1.2, -43, .35, 0, 0), M({ color: ['#2f6fb0', '#c8482e', '#3f7f5a', '#d9a62a', '#2f6fb0'][i], roughness: .7, wear: .2 }), { cast: false }));
  const pl = H.plateOfPoha(m, { small: kit.small }); place(pl, .48, 0, .86, .5); g.add(pl, contact(2.3, 2.3, .48, .88, .55));
  const can = H.canister(m); place(can, -1.22, 0, -.72, 0); g.add(can, contact(1.75, 1.75, -1.2, -.7, .5));
  const wok = H.kadhai(m, { small: kit.small }); place(wok, 3.55, .80, -2.15, -.5); wok.scale.setScalar(.82); g.add(wok, contact(3.0, 2.8, 3.55, -2.12, .72)); const st = H.steam({ w: 2.4, h: 3.4, strength: .46 }); st.position.set(3.5, 1.45, -2.1); g.add(st); const st2 = H.steam({ w: 1.0, h: 1.6, strength: .30 }); st2.position.set(.48, .34, .8); g.add(st2);
  
  const p = phone(kit); lean(p, -1.0, .33, .20, .215); g.add(p.obj, foot(-1.0, .33, .20));
  // the strap of the metro, at the seam towards college
  const strap = new T.Group(); const am = STEP / 2; const q = (r, o) => [Math.sin(am) * r + Math.cos(am) * o, Math.cos(am) * r - R - Math.sin(am) * o];
  const steelRod = mesh(put(cyl(.09, .09, 9, 24), 0, 4.47, 0, 0, 0, Math.PI / 2), m.steel, { cast: false }); strap.add(steelRod); for (const X of [-2.3, -.75, .8, 2.35]) { const s = group(mesh(put(box(.18, 1.2, .035, .012), 0, -.62, 0), m.greyPlastic, { cast: false }), mesh(put(cut((() => { const a = rrect(.9, .82, [.1, .1, .3, .3]); a.holes.push(rrect(.66, .56, [.05, .05, .2, .2], 0, .02, T.Path)); return a; })(), .1, { bevel: .035 }), 0, -1.58, -.05), m.whitePlastic, { cast: false })); s.position.set(X, 4.42, 0); s.rotation.z = .05 * Math.sin(X * 3); s.userData.a = X; strap.add(s); } const [sx, sz] = q(12.8, 0); strap.position.set(sx, 0, sz); strap.rotation.y = am; g.add(strap);
  // for the second picture: the plate held up in front of the face, seen by the phone's front camera
  const self = new T.Group(); self.visible = false; const RR = rng(41);
  self.add(mesh(put(lathe([[0, .0], [.80, 0, .08], [.93, .14, .05], [1.03, .17, .01]], 96), 0, 0, 0, -Math.PI / 2 + .10, 0, .0), m.steel));
  self.children[0].position.y = -.24; self.children[0].scale.setScalar(1.16);
  { const [c, x] = canvas(640, 256); x.fillStyle = '#000'; x.textAlign = 'center'; x.font = '640 96px "Inter Variable"'; x.fillText('SHREE POHA', 320, 108); x.fillText('17', 320, 210); const d = x.getImageData(0, 0, 640, 256).data; x.clearRect(0, 0, 640, 256); for (let y = 3; y < 256; y += 9) for (let X = 3; X < 640; X += 9) if (d[(y * 640 + X) * 4 + 3] > 120) { x.fillStyle = 'rgba(14,15,18,.95)'; x.beginPath(); x.arc(X + RR() * 1.6, y + RR() * 1.6, 3.7, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(X + 2.1, y + 3.0, 1.5, 0, 7); x.fill(); } // names are punched into steel plates, dot by dot
    const n = mesh(new T.PlaneGeometry(1.15, .46), new T.MeshBasicMaterial({ map: texOf(c), transparent: true, depthWrite: false, opacity: .92 }), { cast: false, take: false }); n.position.set(.02, -.20, .085); n.rotation.set(.10, 0, -.12); self.add(n); }
  // behind it: hair, a bun made in a hurry, and the bright street round their edge. Far out of focus, as a front camera sees it
  { const [c, x] = canvas(700, 800), hair = (g) => { x.beginPath(); x.ellipse(350, 330, 188 + g, 236 + g, 0, 0, 7); x.fill(); x.save(); x.translate(372, 78); x.rotate(.2); x.beginPath(); x.ellipse(0, 0, 78 + g, 56 + g, 0, 0, 7); x.fill(); x.restore(); }, wisps = (w) => { x.lineWidth = w; x.lineCap = 'round'; const Q = rng(12); for (let i = 0; i < 22; i++) { const a = -2.75 + i * .112, X = 350 + Math.cos(a) * 184, Y = 330 + Math.sin(a) * 232, l = 16 + 44 * Q(); x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a) * l * .7, Y + Math.sin(a) * l * .9, X + Math.cos(a + (Q() - .5) * 1.8) * l * 1.3, Y + Math.sin(a) * l * .7 + 8); x.stroke(); } }, kurta = () => { x.beginPath(); x.moveTo(-40, 800); x.quadraticCurveTo(10, 640, 220, 590); x.lineTo(480, 590); x.quadraticCurveTo(690, 640, 740, 800); x.fill(); };
    x.filter = 'blur(12px)'; x.fillStyle = '#a56f1c'; kurta(); x.filter = 'blur(7px)'; x.fillStyle = x.strokeStyle = 'rgba(255,236,204,.95)'; hair(8); wisps(7); x.filter = 'blur(7px)'; const g = x.createLinearGradient(0, 20, 0, 420); g.addColorStop(0, '#3a2318'); g.addColorStop(.4, '#1d1210'); g.addColorStop(1, '#120c0b'); x.fillStyle = x.strokeStyle = g; hair(0); wisps(3.2); x.filter = 'blur(5px)'; x.lineWidth = 4; for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(150,96,62,${.10 + .16 * RR()})`; const u = (i / 25 - .5) * 2; x.beginPath(); x.moveTo(372 + u * 40, 122); x.quadraticCurveTo(350 + u * 160, 150 + 50 * Math.abs(u), 350 + u * 186, 330); x.stroke(); } for (let i = 0; i < 6; i++) { x.strokeStyle = `rgba(150,96,62,${.10 + .10 * RR()})`; x.beginPath(); x.ellipse(372 + 6 * RR(), 84 + 6 * RR(), 70 - i * 6, 46 - i * 3, .2 + .5 * RR(), 3.3 + RR(), 5.6 + RR()); x.stroke(); } x.filter = 'none';
    const b = new T.Mesh(new T.PlaneGeometry(3.5, 4), new T.MeshBasicMaterial({ map: texOf(c), transparent: true })); b.position.set(-.05, -.08, -1.05); b.renderOrder = 1; self.add(b); }
  // what the lens leaves of the street behind her
  { const [c, x] = canvas(512, 700); const bg = x.createLinearGradient(0, 0, 0, 700); bg.addColorStop(0, '#f6f8f8'); bg.addColorStop(.5, '#dfe2de'); bg.addColorStop(1, '#8d8f8b'); x.fillStyle = bg; x.fillRect(0, 0, 512, 700); x.filter = 'blur(24px)'; [['#8a8f90', 96, 60, 70, 700], ['#7c2f28', 322, 240, 74, 200], ['#2f5f56', 400, 200, 90, 330], ['#d7b23a', 180, 150, 60, 44], ['#5b6468', 190, 360, 120, 160]].forEach(([k, X, Y, w, h]) => { x.fillStyle = k; x.fillRect(X, Y, w, h); }); x.filter = 'none'; const b = new T.Mesh(new T.PlaneGeometry(9, 12.3), new T.MeshBasicMaterial({ map: texOf(c) })); b.position.set(0, .2, -4.4); self.add(b); }
  self.position.set(0, 60, 0); g.add(self);
  return { g, phones: { counter: p }, st, st2, strap, self, plate: pl };
}

// ─────────────────────────────── the back bench
export function bench(m, kit) {
  const g = new T.Group(), WZ = -3.9; g.add(piece(m.bench)); g.add(wall(m.wall, WZ, 9, [], { ox: 2 }));
  const [c, x] = canvas(2048, 1024), Rr = rng(12); x.fillStyle = '#1d2a26'; x.fillRect(0, 0, 2048, 1024); for (let i = 0; i < 90; i++) { x.save(); x.translate(Rr() * 2048, Rr() * 1024); x.rotate((Rr() - .5) * .7); const q = x.createLinearGradient(-300, 0, 300, 0); q.addColorStop(0, 'rgba(190,205,195,0)'); q.addColorStop(.5, `rgba(190,205,195,${.05 * Rr()})`); q.addColorStop(1, 'rgba(190,205,195,0)'); x.fillStyle = q; x.fillRect(-300, -50, 600, 100); x.restore(); } x.strokeStyle = 'rgba(226,232,226,.55)'; x.lineWidth = 5; x.beginPath(); x.moveTo(1250, 780); x.lineTo(1250, 330); x.moveTo(1220, 750); x.lineTo(1850, 750); x.stroke(); x.beginPath(); for (let i = 0; i <= 100; i++) { const X = 1250 + i * 5.6, Y = 750 - 330 * Math.exp(-Math.pow((i - 38) / 20, 2)); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke();
  g.add(mesh(put(new T.PlaneGeometry(7.6, 3.4), -.3, 3.05, WZ + .10), M({ map: texOf(c), roughness: .75, wear: .1 }, T.MeshStandardMaterial), { cast: false }));
  const fr = []; fr.push(put(box(7.8, .14, .12, .03), -.3, 1.32, WZ + .1), put(box(7.8, .12, .12, .03), -.3, 4.78, WZ + .1), put(box(.12, 3.5, .12, .03), -4.14, 3.05, WZ + .1), put(box(.12, 3.5, .12, .03), 3.54, 3.05, WZ + .1), put(box(7.6, .05, .3, .02), -.3, 1.26, WZ + .24)); g.add(mesh(boxUV(join(fr), [8, 8]), m.bench, { cast: false }));
  const row = (z, y) => mesh(boxUV(join([put(box(9, .28, .18, .05), 0, y, z), put(box(9, .75, .14, .04), 0, y - .55, z + .02)]), [8, 8]), m.bench, { cast: true }); g.add(row(-2.55, .95));
  const nb = H.notebook(m); place(nb, -.42, 0, .55, .07); const nbC = contact(4.2, 2.9, -.5, .66, .4); g.add(nb, nbC); const pn = H.pen(m); pn.rotation.order = 'YXZ'; nb.add(pn);
  const gb = H.geometryBox(m); place(gb, 2.3, 0, -.62, -.16); const prop = H.books(m); place(prop, 2.42, .2, -.72, .05); const pile = group(gb, prop, contact(2.5, 1.4, 2.3, -.6, .55)); g.add(pile);
  const sd = screwdriver(m); sd.rotation.set(0, .3, Math.PI / 2, 'YXZ'); sd.position.set(3.2, .13, .95); g.add(sd);
  const p = phone(kit), pf = foot(0, 0, 0); g.add(p.obj, pf); /* narrow pictures: the phone and the books stand behind the page, not beside it */ const stand = (tall) => { const [x, z, r] = tall ? [.62, -.92, -.03] : [2.05, .24, -.13]; lean(p, x, z, r, .22); pf.position.set(x, .006, z - .02); pf.rotation.z = r; pile.position.set(tall ? -1.62 : 0, 0, tall ? -1.16 : 0); }; stand(false);
  // the tube light, on the wall over the board
  const tm = M({ color: '#ffffff', emissive: '#eafff2', emissiveIntensity: 7, roughness: .4, wear: 0 }); g.add(mesh(put(cyl(.13, .13, 5.6, 20), -.4, 5.35, WZ + .42, 0, 0, Math.PI / 2), tm, { cast: false }), mesh(put(box(6.1, .16, .26, .04), -.4, 5.58, WZ + .3), m.whitePlastic, { cast: false }));
  return { g, stand, phones: { bench: p }, nb, pn, tube: tm };
}

// ─────────────────────────────── the corridor at noon
export function corridor(m, kit) {
  const g = new T.Group(), WZ = -3.7; g.add(piece(m.mosaic)); const wl = wall(m.wall, WZ, 9, [], { ox: 9 }); wl.position.y = -1.0; g.add(wl);
  g.add(mesh(boxUV(put(box(13, .9, .12, .03), 0, .45, WZ + .06), [8, 8]), M({ color: '#5a2219', roughness: .4, wear: .4, wearScale: 1.2 }), { cast: false }));
  // what throws the shade: pillars and a parapet out of the picture on the right
  const cast = new T.Group(); cast.add(mesh(put(box(14, .6, 30, .05), -2.05, 8, 0), m.concrete), mesh(put(box(1.1, 16, 1.1, .1), 6.6, 6, -3.4), m.concrete)); cast.traverse((o) => { if (o.isMesh) { o.material = unseen; o.receiveShadow = false; } }); g.add(cast);
  const nw = H.news(); place(nw, -.05, .012, .62, .16); g.add(nw);
  const k = H.kettle(m); g.add(k); const kb = H.kettleBase(m); place(kb, -.25, .02, .35, .4); const cord = mesh(tube([[-.8, .06, .1], [-1.5, .05, -.3], [-2.4, .05, -.1], [-3.3, .05, -1.2], [-3.6, .5, -3.2], [-3.55, 1.2, -3.5]], .045, 120, 10), m.wireBlack); g.add(kb, cord); g.add(mesh(put(box(.8, .8, .1, .04), -3.55, 1.6, WZ + .06), m.whitePlastic), contact(2.1, 2.1, -.25, .37, .6, .03));
  const sd = screwdriver(m); g.add(sd);
  const mx = H.mixer(m); place(mx, 0, 0, 0, -.5); const mxG = group(mx, contact(1.8, 1.7, 0, .05, .6)); g.add(mxG); const fn = H.fan(m); place(fn, 3.25, 0, -2.1, -.35); g.add(fn, contact(1.6, 1.4, 3.25, -2.1, .55)); const tr = H.torch(m); place(tr, -2.65, 0, -1.9, .5); g.add(tr, contact(2.2, .6, -2.85, -1.8, .5, .004, .5));
  const cap = bottleCap(m, 2, 9); place(cap, -1.45, .02, 1.35); cap.scale.setScalar(1.3); g.add(cap);
  const p = phone(kit), pf = foot(0, 0, 0, .035); g.add(p.obj, pf); const stand = (tall) => { const [x, z] = tall ? [1.42, -.35] : [1.78, .10]; lean(p, x, z, -.10, .20); pf.position.set(x, .035, z - .02); mxG.position.set(x + .16, 0, z - .88); }; stand(false);
  const st = H.steam({ w: .5, h: 1.3, strength: 0 }); st.position.set(1.0, .76, 1.25); g.add(st);
  // the glass that gets the chai, and the chai on its way
  const gl = chaiGlass(m, 0); place(gl, 1.0, .02, 1.25, .3); g.add(gl, contact(.86, .86, 1.0, 1.26, .6, .035)); const pour = mesh(lathe([[.021, 0], [.013, -.35], [.016, -1]], 16), m.chai, { cast: false }); pour.visible = false; g.add(pour);
  // a pair of chappals at the seam towards the stairs
  const am = STEP / 2; const ch = new T.Group(); for (const s of [-1, 1]) { const sole = new T.Shape(); sole.moveTo(-.28, -1.1); sole.bezierCurveTo(-.42, -.5, -.3, -.1, -.42, .5); sole.bezierCurveTo(-.46, 1.25, .46, 1.3, .44, .5); sole.bezierCurveTo(.36, -.1, .36, -.5, .28, -1.1); sole.bezierCurveTo(.2, -1.42, -.2, -1.42, -.28, -1.1); const o = group(mesh(put(cut(sole, .17, { bevel: .05, seg: 4 }), 0, .17, 0, Math.PI / 2, 0, 0), M({ color: '#2c5b8c', roughness: .8, wear: .4, wearScale: 2 })), mesh(tube([[-.36, .16, -.05], [-.22, .42, .3], [0, .3, .68], [.22, .42, .3], [.36, .16, -.05]], .055, 50, 10), m.rubber)); o.position.set(s * .55, 0, s * .16); o.rotation.y = s * -.12 + .3; ch.add(o); } ch.position.set(Math.sin(am) * 12.35 - Math.cos(am) * 1.2, 0, Math.cos(am) * 12.35 - R + Math.sin(am) * 1.2); ch.rotation.y = am + Math.PI + .5; ch.scale.setScalar(.86); g.add(ch);
  return { g, stand, gl, pour, mx: mxG, phones: { corridor: p }, k, kb, sd, st, fn, cap, tr };
}

// ─────────────────────────────── the stairs
export function stairs(m, kit) {
  const g = new T.Group(); g.add(piece(m.redoxide)); const w = Math.tan(STEP / 2) * (R - 1) + 1; const RISE = 1.62, RUN = 2.7;
  const tan = Math.tan(STEP / 2), slab = (z0, z1, y, hh, bv, inset = 0) => { const q = new T.Shape(), a = (R + z0) * tan - inset, b = (R + z1) * tan - inset; q.moveTo(-a, z0); q.lineTo(a, z0); q.lineTo(b, z1); q.lineTo(-b, z1); q.closePath(); const o = cut(q, hh, { bevel: bv, seg: 4, curve: 1, crease: .7 }); put(o, 0, 0, 0, Math.PI / 2, 0, 0); o.translate(0, y, 0); return boxUV(o, [8, 8]); };
  for (let i = 0; i < 4; i++) { const y = RISE * (i + 1), z = -.95 - RUN * i; g.add(mesh(slab(z, Math.max(z - RUN - .2, -R + 1), y, y + .3, .05), m.redoxide), mesh(slab(z + .13, z - .03, y, .10, .045), m.redoxide)); } void w;
  // the wall between the stairs and the room: the table turns through it as through an open door
  for (const side of [1, -1]) { const am = STEP / 2 * side, L = 7.2, o = new T.Group(); o.add(mesh(boxUV(put(box(.34, 10, L, .03), 0, 4.9, -L / 2), [12, 12]), m.wall, { cast: false }), mesh(boxUV(put(box(.40, 1.15, L + .03, .03), 0, .57, -L / 2 + .015), [8, 8]), M({ color: '#5a2219', roughness: .4, wear: .4, wearScale: 1.2 }), { cast: false })); if (side > 0) o.add(mesh(put(box(.05, .82, .62, .03), .195, 2.55, -.72), m.whitePlastic, { cast: false }), mesh(join([0, 1, 2].map((k) => put(box(.05, .20, .10, .02), .225, 2.62, -.90 + k * .18, 0, 0, k === 1 ? .2 : -.2))), m.cream, { cast: false })); const r = R - 1.15; o.position.set(Math.sin(am) * r, 0, Math.cos(am) * r - R); o.rotation.y = am; g.add(o); }
  const t1 = H.steelGlass(m, { chai: true }), t2 = H.steelGlass(m, { chai: true }), sc = H.saucer(m); place(t1, -.42, 0, .42); place(t2, .40, 0, -.16); place(sc, .40, 1.026, -.16, 0, .02, .02); const b1 = H.biscuit(), b2 = new T.Group(), dry = H.biscuit('R'), wet = H.biscuit('L'); b2.add(dry, wet); place(b1, .37, 1.075, -.13, .35, .05, .02); const c1 = contact(.95, .95, -.42, .44, .6), c2 = contact(.95, .95, .40, -.14, .6); g.add(b1, b2, t1, t2, sc, c1, c2);
  const st = H.steam({ w: .5, h: 1.2, strength: .34, col: '#ffe2b8' }); st.position.set(-.42, .9, .42); g.add(st);
  const p = phone(kit); lean(p, 1.42, -.58, -.10, .215); g.add(p.obj, foot(1.42, -.58, -.10));
  // the railing: iron, out of the picture on the right, but its shade falls over the steps
  const rail = new T.Group(); for (let i = -4; i < 9; i++) rail.add(mesh(put(cyl(.07, .07, 5.6, 12), 5.6, 2.0 + Math.max(0, -(i * .85 - 1)) * .6, i * .85 - 1.2), unseen)); rail.add(mesh(tube([[5.6, 4.7, 6], [5.6, 4.7, -.6], [5.6, 7.4, -5], [5.6, 10, -9]], .13, 60, 12), unseen)); rail.traverse((o) => { if (o.isMesh) o.receiveShadow = false; }); g.add(rail);
  const bag = group(mesh(put(box(1.5, 1.75, .8, .32, 6), 0, .86, 0), M({ color: '#34414f', roughness: .85, wear: .4, wearScale: 2 })), mesh(put(box(1.1, .8, .3, .12, 5), 0, .55, .42), M({ color: '#2b3643', roughness: .85, wear: .4 })), mesh(tube([[-.3, 1.65, 0], [-.2, 2.0, 0], [.2, 2.0, 0], [.3, 1.65, 0]], .05, 30, 8), m.blackPlastic), mesh(tube([[-.66, .9, .36], [-.60, 1.38, .37], [-.3, 1.60, .33], [.3, 1.60, .33], [.60, 1.38, .37], [.66, .9, .36]], .018, 80, 8), m.steelDull), mesh(tube([[-.46, .86, .54], [0, .885, .565], [.46, .86, .54]], .016, 40, 8), m.steelDull), mesh(put(box(.05, .16, .02, .008), .44, .78, .565), m.wireRed), mesh(tube([[-.52, 1.5, -.3], [-.86, 1.1, -.1], [-.88, .4, .12], [-.70, .06, .32], [-.4, .04, .62]], .04, 50, 8), m.blackPlastic)); place(bag, 3.85, 0, -.35, -.4); g.add(bag, contact(2, 1.4, 3.85, -.3, .5));
  // the piece that falls makes one ring in the tea
  const ripple = new T.Mesh(new T.RingGeometry(.86, 1, 60).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#f2cf9c', transparent: true, opacity: 0, depthWrite: false })); g.add(ripple);
  const stand = (tall) => { const [ax, az, bx, bz] = tall ? [.74, .50, .16, -.72] : [-.42, .42, .40, -.16]; if (stand.is === tall) return; stand.is = tall; t1.position.set(ax, 0, az); st.position.set(ax, .9, az); c1.position.set(ax, .004, az + .02); t2.position.set(bx, 0, bz); sc.position.set(bx, 1.026, bz); b1.position.set(bx - .03, 1.075, bz + .03); c2.position.set(bx, .004, bz + .02); stand.at = [ax, az, bx, bz]; }; stand(false);
  /** One biscuit goes for a swim and comes back half. a: 0 on the saucer … 1 back again (half) */
  const dunk = (a) => { const [ax, az, bx, bz] = stand.at, S = (x, y) => { const q = Math.min(1, Math.max(0, (a - x) / (y - x))); return q * q * q * (q * (q * 6 - 15) + 10); }, go = S(0, .24), down = S(.30, .42) - S(.48, .58), fall = S(.665, .72), back = S(.76, 1), away = go * (1 - back);
    const turn = S(.18, .32) * (1 - S(.76, .86)); const x = bx + .07 + (ax - bx - .07) * away, z = bz + (az - bz) * away, y = 1.125 + .05 * away + .05 * Math.sin(Math.PI * go) - .23 * down - .045 * S(.40, .5) * (1 - back); b2.position.set(x, y, z); b2.rotation.set(.06 * (1 - away), -.32 * (1 - away) - .45 * away, -.10 * (1 - away) + (Math.PI / 2 - .12) * turn, 'YXZ');
    const soak = S(.36, .44); wet.material.color.setRGB(.82 * (1 - .50 * soak), .70 * (1 - .58 * soak), .60 * (1 - .64 * soak)); wet.material.roughness = .82 - .45 * soak; const hang = S(.60, .665); wet.rotation.z = -.38 * hang; wet.position.set(.02 * hang, -.03 * hang, 0); wet.visible = fall < .02; chip.visible = !wet.visible; if (chip.visible) { chip.position.set(ax - .03, .90 + (1.02 - .90) * (1 - fall) - .012 * Math.sin(Math.PI * S(.72, .80)), az + .04); chip.rotation.set(.24 * fall, .6, (Math.PI / 2 - .10) * (1 - fall) + .16 * fall, 'YXZ'); }
    const r = S(.70, .90); ripple.position.set(ax, .872, az); ripple.scale.setScalar(.06 + .23 * r); ripple.material.opacity = r > 0 && r < 1 ? .55 * (1 - r) : 0; };
  const chip = H.biscuit('L'); chip.geometry.computeBoundingBox(); chip.geometry.translate(.14, 0, 0); chip.material.color.setRGB(.42, .31, .24); dry.material.color.setRGB(.82, .70, .60); b1.material.color.setRGB(.82, .70, .60); chip.material.roughness = .4; g.add(chip); dunk(0);
  return { g, stand, dunk, phones: { stairs: p }, st };
}
