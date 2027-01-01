import { swing } from '../shared/follow.ts';
// The world: renderer, light, the round table with its five sets, and one function that puts everything where it belongs at story time t.
import * as T from 'three';
import { M, U } from './gfx/materials.js';
import { envMaker } from './gfx/env.js';
import { wear } from './gfx/surfaces.js';
import { Lens, FILM } from './gfx/post.js';
import { stuff } from './things/stuff.js';
import { clamp, lerp, smooth, smoother, span, D2R } from './gfx/util.js';
import { LOOKS } from './story/looks.js';
import { KEYS } from './story/keys.js';
import { R, STEP } from './sets/table.js';
import * as S from './sets/sets.js';
import { idCard } from './things/house.js';
import { screens, SW, SH } from './phone/screens.js';
import { bring } from './phone/real.js';
import { canvas } from './phone/paper.js';
import { PW, PH, PD } from './phone/model.js';

const CUT = 7.51, BACK = 8.50; // the power goes; the power is back
const V = (a) => new T.Vector3(...a), C = (h) => new T.Color(h);
const mixA = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));

export async function makeWorld(cv, { small }) {
  const renderer = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.BasicShadowMap; renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.info.autoReset = true;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .25, 130); U.wear.value = wear(renderer); const env = envMaker(renderer);
  const black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true; const P = {}; const kit = { screens: screens(P), black, expo: { value: 1 }, small }; const m = stuff(renderer, small);

  // sky
  const sky = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: C('#000') }, b: { value: C('#000') }, g: { value: 1 } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 a,b;uniform float g;void main(){float e=normalize(d).y;vec3 c=mix(b,a,smoothstep(-.02,.42,e));c=mix(c,b*.35,smoothstep(0.,-.25,e));gl_FragColor=vec4(c*g,1.);}' });
  const dome = new T.Mesh(new T.SphereGeometry(90, 32, 24), sky); dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);

  // lights
  const key = new T.DirectionalLight('#fff', 1); key.castShadow = true; const sm = small ? 1024 : 2048; key.shadow.mapSize.set(sm, sm); key.shadow.bias = -.00025; key.shadow.normalBias = .014; Object.assign(key.shadow.camera, { left: -5.2, right: 5.2, top: 5.2, bottom: -5.2, near: 1, far: 46 }); scene.add(key, key.target);
  const lampL = new T.SpotLight('#ffc27a', 0, 0, .82, .55, 1.5); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -.0012; lampL.shadow.normalBias = .012; lampL.shadow.radius = 22; lampL.shadow.camera.near = .35; lampL.shadow.camera.far = 14; scene.add(lampL, lampL.target);
  const glow = new T.SpotLight('#cfd2ff', 0, 7, 1.25, 1, 1.4); scene.add(glow, glow.target);

  const stage = new T.Group(); stage.position.z = -R; scene.add(stage);
  // the desk is built before the page shows itself, the other four pieces of the table while the first words are read
  const sets = [], phones = {}, order = ['desk', 'counter', 'bench', 'corridor', 'stairs']; let dk, ct, bn, co, sr;
  function build(i) {
    if (sets[i]) return sets[i]; const s = S[order[i]](m, kit); const arm = new T.Group(); arm.rotation.y = i * STEP; s.g.position.z = R; arm.add(s.g); s.arm = arm; stage.add(arm); sets[i] = s; Object.assign(phones, s.phones); if (i === 0) dk = s; if (i === 1) ct = s; if (i === 2) bn = s; if (i === 3) co = s; if (i === 4) sr = s; return s;
  }
  build(0);
  // what lies across the joint between two pieces of the table, so that the way from hour to hour leads past something
  const joint = {}; function lay(i) { if (joint[i]) return joint[i]; const arm = new T.Group(); arm.rotation.y = (i + .5) * STEP; const g = new T.Group(); g.position.z = R; arm.add(g); if (i === 0) { const c = idCard(m); c.position.set(-.05, 0, 1.0); c.rotation.y = .22; c.scale.setScalar(1.28); g.add(c); } stage.add(arm); return (joint[i] = arm); }

  // pictures taken inside the world
  const lens = new Lens(renderer, { ao: !small, taps: small ? 30 : 64 });
  const live = new T.WebGLRenderTarget(480, 1024, { type: T.HalfFloatType, samples: 4, generateMipmaps: false }); const eye = new T.PerspectiveCamera(40, 1, .1, 130);
  const ldr = new T.WebGLRenderTarget(540, 720, { depthBuffer: false }); const filmM = new T.ShaderMaterial({ depthTest: false, uniforms: { t: { value: live.texture }, g: { value: 1 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;uniform sampler2D t;uniform float g;' + FILM + 'void main(){vec3 c=film(texture2D(t,vUv).rgb*g);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}' });
  function toCanvas(rt) { const w = rt.width, h = rt.height, d = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, d); const [c, x] = canvas(w, h), im = x.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(d.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(im, 0, 0); return c; }
  function look(set, pos, at, fov, aspect) { eye.fov = fov; eye.aspect = aspect; eye.updateProjectionMatrix(); const g = build(set).g; g.updateWorldMatrix(true, false); eye.position.copy(g.localToWorld(V(pos))); eye.up.set(0, 1, 0); eye.lookAt(g.localToWorld(V(at))); eye.updateMatrixWorld(); }
  function through(hide = []) { const was = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false)); const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(live); renderer.clear(); renderer.render(scene, eye); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = auto; hide.forEach((o, i) => (o.visible = was[i])); }
  function snap(gain) { lens.fsq.material = filmM; filmM.uniforms.g.value = gain; renderer.setRenderTarget(ldr); lens.fsq.render(renderer); renderer.setRenderTarget(null); return toCanvas(ldr); }

  let W = 1, H = 1, tall = false, dpr = 1, dt = 1 / 60, last = 0, shown = '';
  const st = { t: 0, look: { ...LOOKS.dawn }, scrim: [0, 0, 1, 0], scrimC: [0, 0, 0], reply: 0, focus: 0 };

  function stateAt(t) {
    let i = KEYS.findIndex((k) => t < k.t[1]); if (i < 0) i = KEYS.length - 1; const b = KEYS[i], a = t < b.t[0] ? KEYS[i - 1] ?? b : b; const e = a === b ? 0 : b.hard ? (t < b.hard ? 0 : 1) : b.flow ? (tall ? span(t, a.t[1], b.t[0]) : smoother(t, 11.45, b.t[0])) : smoother(t, a.t[1], b.t[0]);
    return { a, b, e, inside: a === b ? span(t, b.t[0], b.t[1]) : 0 };
  }
  const probe = new T.PerspectiveCamera(30, 1, .25, 130); const fits = new Map();
  /** A phone's camera for a stop where the words are long: the handset begins under their last line, and is as small as it must be to show enough of its glass. */
  function fit(k) {
    const w = st.words?.[k.fit]; if (!tall || !w) return k.m; if (fits.has(k)) return fits.get(k); const [pos, at, fov, sx, sy] = k.m, own = H < 780 ? .035 : 0, o = phones[order[k.set % 5]].obj;
    stage.updateMatrixWorld(true); o.updateWorldMatrix(true, false); const rest = new T.Matrix4().makeRotationY(-k.set * STEP).setPosition(stage.position).multiply(stage.matrixWorld.clone().invert()).multiply(o.matrixWorld); // where the handset is when its piece of the table is in front
    aim(probe, pos, at, fov, 0, 0); const line = (y) => [-1, 1].map((x) => (.5 - new T.Vector3(x * PW / 2, y, PD / 2).applyMatrix4(rest).project(probe).y / 2) * H - H * (.5 + own)), top = Math.min(...line(PH / 2)), foot = Math.min(...line(-PH / 2)), from = w.foot + 16;
    const r = clamp((w.seen - from) / ((k.part ?? .68) * (foot - top)), .45, 1), f = 2 * Math.atan(Math.tan(fov * D2R / 2) / r) / D2R, y = Math.max(sy, (from - H / 2 - r * top) / H - own), m = [pos, at, f, sx, y]; fits.set(k, m);
    const begin = H * (.5 + own + y) + r * top, part = (w.seen - 22 - begin) / (r * (foot - top)), lift = Math.max(0, Math.round((.892 - (part * PH - .0245) / (PH - .049)) * SH * 2.6)); /* .892: where the last line of the chat ends on the glass */ if (k.t[0] > 1.5 && lift !== (P.lift ?? 0)) { P.lift = lift; const d = phones.desk; if (d.name.startsWith('book')) d.redraw(); }
    return m;
  }
  const phoneAt = (set) => { const o = phones[order[set % 5]].obj; o.updateWorldMatrix(true, false); return new T.Vector3(0, .1, .05).applyMatrix4(o.matrixWorld); };

  /** Everything that happens, as a function of story time. */
  function pose(t, time, quiet) {
    const atWindow = t > 7 && t < BACK; dk.stand(atWindow); bn?.stand(tall); co?.stand(tall);
    const { a, b, e, inside } = stateAt(t); const A = LOOKS[a.look], B = LOOKS[b.look]; const turning = a.set !== b.set;
    // light may change faster than the camera: the power cut and the lamp are switches
    let le = e; if (a.look === 'evening' && b.look === 'cut') le = t < CUT ? 0 : 1; if (a.look === 'cut' && b.look === 'lamp') le = t < BACK ? 0 : 1; if (a.look === 'lamp' && b.look === 'dial') le = smooth(t, 10.30, 10.36);
    // the table
    const turn = lerp(a.set, b.set, e); stage.rotation.y = -turn * STEP; const near = (i) => { let d = Math.abs(((turn - i) % 5 + 5) % 5); d = Math.min(d, 5 - d); return d; };
    const atRest = Math.abs(turn - Math.round(turn)) < .004; for (let i = 0; i < 5; i++) { const v = atRest ? near(i) < .5 : near(i) < .999; if (v) build(i); if (sets[i]) sets[i].g.visible = v; } if (joint[0] || (turn > .02 && turn < .98)) lay(0).visible = turn > .02 && turn < .98;
    // surroundings
    const Aenv = env(A.env), Benv = env(B.env); scene.environment = Aenv; U.envB.value = Benv; U.envMix.value = le; scene.environmentIntensity = lerp(A.ei, B.ei, le);
    const ka = A.key, kb = B.key; const az = lerp(ka[0] < 0 && kb[0] > 0 ? ka[0] + 360 : ka[0], kb[0] < 0 && ka[0] > 0 ? kb[0] + 360 : kb[0], le) * D2R, el = lerp(ka[1], kb[1], le) * D2R; key.color.copy(C(ka[2])).lerp(C(kb[2]), le); key.intensity = lerp(ka[3], kb[3], le); key.shadow.radius = lerp(ka[4], kb[4], le) * (key.shadow.mapSize.x / 2048) * 1.0;
    const mid = V([.6, .4, 0]); st.sun = [az, el]; key.target.position.copy(mid); key.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(22).add(mid);
    sky.uniforms.a.value.copy(C(A.sky[0])).lerp(C(B.sky[0]), le); sky.uniforms.b.value.copy(C(A.sky[1])).lerp(C(B.sky[1]), le); sky.uniforms.g.value = 1.15 / lerp(A.expo, B.expo, le);
    const L = st.look; for (const k of ['expo', 'glow', 'vig', 'sat', 'lift']) L[k] = lerp(A[k], B[k], le); L.tint = mixA(A.tint, B.tint, le); kit.expo.value = L.expo;

    // the lens
    const ca = tall ? fit(a) : a.c, cb = tall ? fit(b) : b.c; let pos = mixA(ca[0], cb[0], e), at = mixA(ca[1], cb[1], e); let fov = lerp(ca[2], cb[2], e), sx = lerp(ca[3], cb[3], e), sy = lerp(ca[4], cb[4], e);
    if (turning) { const back = Math.sin(Math.PI * e); pos = [lerp(pos[0], 0, back * .8), pos[1] + back * 1.5, pos[2] + back * 3.6]; at = [lerp(at[0], 0, back * .8), at[1] - back * .2, at[2] - back * 1.2]; }
    const drift = (tall ? .05 : .10); if (a === b) { pos[0] += (inside - .5) * drift * 2; pos[1] += (inside - .5) * .06; } else { pos[0] += lerp(.5, -.5, e) * drift * 2; pos[1] += lerp(.5, -.5, e) * .06; }
    if (st.sway) { const p = swing({ x: pos[0], z: pos[2] }, { x: at[0], z: at[2] }, st.sway); pos = [p.x, pos[1], p.z]; }
    aim(cam, pos, at, fov, sx, sy);
    stage.updateMatrixWorld(true);
    const fp = (k) => { const f = (tall && k.fm) || k.f; return f === 'phone' ? phoneAt(k.set) : V(f); }; const dist = (p) => Math.max(.6, -p.clone().applyMatrix4(cam.matrixWorldInverse).z); L.focus = lerp(dist(fp(a)), dist(fp(b)), turning ? e : smoother(e, .1, .9)); if (turning) L.focus = lerp(L.focus, dist(V([0, .2, 1.0])), Math.pow(Math.sin(Math.PI * e), 3) * .85); const held = (k) => (((tall && k.fm) || k.f) === 'phone' ? 1 : 0); L.hold = lerp(held(a), held(b), turning ? e : smoother(e, .1, .9)); L.blur = lerp(a.b, b.b, e) * (tall ? .8 : 1); L.smear = 0 ;

    // ── the desk, morning and night
    if (dk.g.visible) {
      const night = t > 5, whole = t > 10.33; const { rad } = dk; rad.whole.visible = whole; rad.shell.visible = rad.works.visible = !whole; dk.kn.forEach((o) => (o.visible = !whole)); dk.sd.visible = t < 13; dk.cap.userData.screws.forEach((s) => (s.visible = !whole)); dk.nb.visible = t > 12; dk.file.visible = t < 12; dk.lam.rotation.y = t < 5 || t > 13.2 ? 2.5 : -.35;
      const lit = t < 10.36 ? 0 : smooth(t, 10.42, 10.62); const swell = lit * (1 + .035 * Math.sin(time * 1.7) + .02 * Math.sin(time * 4.3)); const quiet2 = tall ? .10 : .72, under = lerp(1, quiet2, (tall ? smooth(t, 11.40, 11.66) : smooth(t, 11.26, 11.40)) * (1 - smooth(t, 12.86, 13.0))); rad.lit.value = t > 13.2 ? .75 : swell * under; dk.dialL.intensity = (t > 13.2 ? .5 : 5.2 * under) * swell; rad.needle(t < 10.3 ? .62 : st.needle ?? lerp(.30, .115, smooth(t, 10.40, 11.0)));
      rad.knobs[1].rotation.y = -lerp(0, 2.4, smooth(t, 10.40, 10.66));
      // the morning's window
      const sw = t < 5, sc = t > 13.05; dk.sunW.visible = sw; dk.sunC.visible = sc; const G = sw ? dk.sunW : dk.sunC; if (sw || sc) { const c = smooth(t, .0, 1.7); const aim = sw ? V([lerp(2.25, 1.35, c), lerp(.95, .70, c), .2]) : V([1.7, .95, 0]); const d = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); G.position.copy(aim).addScaledVector(d, 9); G.lookAt(G.parent.localToWorld(aim.clone())); }
      dk.day.visible = t > 9.44 && t < 10.33; dk.laptop.userData.screen.emissiveIntensity = smooth(t, 9.6, 9.9) * .5; dk.fn.userData.blades.rotation.z = time * .4 + .3;
      const lampOn = t > BACK && t < 10.36 ? smooth(t, BACK, 8.56) * (1 - smooth(t, 10.30, 10.36)) : 0; const wide = smooth(t, 9.52, 9.74); lampL.intensity = lampOn * lerp(40, 88, wide); dk.lam.userData.bulb.emissiveIntensity = lampOn * 14; dk.lam.userData.inside.emissiveIntensity = lampOn * 1.5; lampL.angle = lerp(.66, 1.36, wide); lampL.penumbra = lerp(.5, .75, wide);
      const head = dk.lam.userData.head; head.updateWorldMatrix(true, false); lampL.position.set(0, .16, 0).applyMatrix4(head.matrixWorld); lampL.target.position.set(lerp(.62, -.75, wide), 0, lerp(.45, .2, wide)); lampL.target.updateMatrixWorld();
      // windows of the block opposite: one more for every line in the room, and at nine only one
      const seen = farWindows(), wc = C(LOOKS[b.look].win), CAME = [7.60, 7.80, 7.98, 8.16], KIND = [0, 1, 0, 2]; dk.wins.forEach((w, i) => { const u = w.userData.u; if (t < CUT && t > 5) { u.pane.value.set(w.userData.lit > .45 ? '#ffd48a' : '#1b1f2a'); u.on.value = 0; } else if (t > CUT && t < BACK) { const k = seen.indexOf(i); u.pane.value.set('#0a0d14'); u.kind.value = KIND[k] ?? 0; u.on.value += ((k >= 0 && t > CAME[k] ? 1 : 0) - u.on.value) * (quiet ? 1 : .09); } else if (t < 13.2 && t > 5) { const on = i === seen.nine && t < 10.33; u.pane.value.set(on ? '#ffb45e' : '#0a0d14'); if (on) u.pane.value.multiplyScalar(2.4); u.on.value = 0; } else { u.pane.value.copy(wc); u.on.value = 0; } });
    } else { lampL.intensity = 0; }
    lampL.shadow.autoUpdate = lampL.intensity > 0;
    // ── the stall
    if (ct?.g.visible) { const { strap } = ct; strap.children.forEach((s) => { if (s.userData.a !== undefined) s.rotation.z = .07 * Math.sin(time * 1.3 + s.userData.a) + .25 * (st.speed ?? 0); }); }
    // ── the bench: the third try is written by the scroll
    if (bn?.g.visible) { const w = span(t, 3.70, 4.16), u = bn.nb.userData; u.write.value = lerp(.08, .7, w); const tip = u.tip(w), X = tip.x * u.w, Z = (tip.y - .5) * u.h, y = .10 + .085 * Math.pow(Math.max(0, 1 - tip.x * 2.6), 2) + .02; const up = tip.up ? .05 : 0; const rest = smooth(t, 4.16, 4.24), start = 1 - smooth(t, 3.62, 3.70); const wob = Math.sin(w * 160) * .03; bn.pn.position.set(lerp(X, 1.95, Math.max(rest, start * .5)), lerp(y + up, .16, rest) + start * .25, lerp(Z, .55, rest)); bn.pn.rotation.set(lerp(.62 + wob, 1.52, rest), lerp(.55, -.5, rest), 0, 'YXZ'); }
    // ── the stairs: a biscuit is lifted, dipped, held a moment too long
    if (sr?.g.visible) { sr.stand(tall); sr.dunk(span(t, 6.44, 7.02)); }
    // ── the kettle
    if (co?.g.visible) kettleAt(t, time);
    // ── phones
    const show = (p, n, now) => { if (!quiet && phones[p]) phones[p].show(n, now); };
    show('desk', t < .10 && time - (st.born ??= time) < 1.7 ? 'list0' : t < .47 ? 'list1' : t < 1.42 ? 'host' : t < 1.66 ? 'book0' : t < 7 ? 'book1' : t < 7.485 ? 'persona' : t < 7.80 ? 'floor1' : t < 7.98 ? 'floor2' : t < 8.16 ? 'floor3' : t < BACK ? 'floor4' : t < 8.74 ? 'ring' : t < 9.44 ? 'call' : t < 10.24 ? 'call2' : t < 11.0 ? 'story' : t < 11.05 ? 'late0' : t < 11.13 ? 'late1' : t < 13.2 ? 'late2' : st.joined ? 'joined' : 'dawn');
    phones.desk.u.sOn.value = t > 10.22 && t < 11.2 ? Math.max(1 - smooth(t, 10.22, 10.26), smooth(t, 10.60, 10.66)) : t > 11.2 && t < 13.2 ? 1 - (tall ? smooth(t, 11.5, 11.66) : smooth(t, 11.30, 11.40)) : t > 13.2 ? (st.joined ? 1 : .62) : 1;
    show('counter', t < 2.24 ? 'call0' : t < 2.52 ? 'moment' : t < 2.72 ? 'cam1' : t < 2.90 ? 'cam2' : t < 3.02 ? 'grid0' : 'grid1'); show('bench', t < 4.40 ? 'home0' : 'home1'); show('corridor', t < 5.865 ? 'mini0' : 'mini1'); show('stairs', 'ask' + (t < 6.46 ? 1 : t < 6.60 ? 2 : t < 6.72 ? 3 : t < 6.84 ? 4 : 5));
    // the light a phone throws on what is near it
    const cur = phones[order[Math.round(turn) % 5]]; cur.obj.updateWorldMatrix(true, false); glow.position.set(0, .1, .1).applyMatrix4(cur.obj.matrixWorld); glow.target.position.set(0, -.3, 2).applyMatrix4(cur.obj.matrixWorld); glow.target.updateMatrixWorld(); const dark = b.look === 'cut' && t > CUT ? 4.2 : ['lamp', 'dial', 'evening'].includes(b.look) ? .4 : 0; glow.intensity = 5.5 * dark * cur.u.sOn.value * (tall ? 1 - smooth(t, 11.24, 11.36) : 1); glow.color.set('#b9b4ff');
    // two shutters and three cuts: the light is gone for a blink of the clock, so nobody who stops there is left in the dark
    st.dip = 1; if (!quiet) { const was = st.was ?? t, over = (x) => (was < x) !== (t < x); if (over(2.70) || over(2.885)) st.shut = time; if (over(CUT)) st.dark = [time, .16, .75]; if (over(BACK)) st.dark = [time, .10, .40]; st.was = t;
      const s = time - (st.shut ?? -9); if (s < .3) L.expo *= 1 - .92 * Math.exp(-Math.pow((s - .06) / .05, 2)); if (st.dark) { const [at, a, b] = st.dark; st.dip = Math.max(.02, smooth(time - at, a, b)); L.expo *= st.dip; if (time - at > b) st.dark = null; } }
  }

  function aim(c, pos, at, fov, sx, sy) {
    if (tall && H < 780) sy += .035; c.fov = fov; c.aspect = W / H; if (!tall && c.aspect < 1.5) c.fov = 2 * Math.atan(Math.tan(fov * D2R / 2) * Math.min(1.35, 1.6 / c.aspect)) / D2R; if (tall && c.aspect > .5) c.fov *= lerp(1, .96, clamp((c.aspect - .5) * 5));
    c.position.set(...pos); c.up.set(0, 1, 0); c.lookAt(...at); c.setViewOffset(W, H, -sx * W, -sy * H, W, H); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
  }
  let picked = [], pickedFor = ''; /** Four windows of the block opposite that the lens really sees while the power is gone, and the one that is lit at nine. */
  function farWindows() {
    const id = W + 'x' + H; if (pickedFor === id) return picked; pickedFor = id; // the desk stands in front of the lens (the table has turned once): its own places are the world's places
    const at = (key) => { aim(probe, ...(tall ? key.m : key.c)); return dk.wins.map((w, i) => { const v = w.position.clone().project(probe); return { i, x: v.x, y: v.y }; }); }, near = (l, x, y) => l.map((v) => ({ ...v, d: Math.hypot(v.x - x, v.y - y) })).sort((a, b) => a.d - b.d)[0].i;
    const l = at(KEYS.find((q) => q.look === 'cut')); picked = []; for (const [x, y] of tall ? [[-.90, -.08], [.76, -.02], [-.90, -.42], [.76, -.40]] : [[-.86, .52], [-.10, .56], [-.86, -.16], [-.02, -.14]]) { const i = near(l.filter((v) => !picked.includes(v.i)), x, y), w = dk.wins[i], u = w.userData.u; picked.push(i); let best = 9; for (const X of [.16, .28, .40, .60, .72, .84]) for (const Y of [.14, .24, .38]) { const v = w.position.clone().add(new T.Vector3((X - .5) * 1.15, (Y - .5) * 1.5, 0)).project(probe), d = Math.hypot(v.x - x, (v.y - y) * .6); if (tall && d < best) { best = d; u.spot.value.set(X, Y); } } if (!tall) u.spot.value.set(-1, 0); }
    picked.nine = near(at(KEYS.filter((q) => q.look === 'lamp').at(-1)), tall ? .7 : .62, tall ? .1 : .25); return picked;
  }

  const YAW = .75;
  function kettleAt(t, time) {
    const u = span(t, 4.92, 5.60), k = co.k, d = k.userData; const off = 1 - smoother(u, .22, .36), wire = smooth(u, .06, .20); d.loose.rotation.y = lerp(1.5, 0, wire); d.loose.position.set(lerp(-.52, -.34, wire), lerp(-.14, .02, wire), lerp(-.22, -.12, wire));
    d.plate.position.set(1.62 * off, 1.80 * smoother(off, .0, 1) - .55 * Math.sin(Math.PI * off), .55 * off); d.plate.rotation.set(0, off * 1.2, 0);
    const T0 = [.38, .47, .56], dur = .085; let tip = null; d.screws.forEach((s, i) => { const q = smooth(u, T0[i], T0[i] + dur); const come = smooth(u, T0[i] - .03, T0[i]); s.position.copy(s.userData.at); s.position.y -= (1 - q) * .20 + (1 - come) * .5; s.rotation.y = q * 18; s.visible = u > T0[i] - .03 || u >= .999; if (u > T0[i] - .03 && u < T0[i] + dur + .02) tip = { s, q, come }; });
    const f = smoother(u, .66, .80), ang = Math.PI * (1 - f), cy = lerp(.95, 1.04, f) + .85 * Math.sin(Math.PI * f); const c = new T.Vector3(lerp(-.05, -.25, f), cy, lerp(.62, .35, f)); k.rotation.set(ang, YAW, 0, 'YXZ'); const off2 = new T.Vector3(0, .92, 0).applyEuler(k.rotation); k.position.copy(c).sub(off2);
    d.sw.rotation.x = lerp(.28, -.28, smooth(u, .83, .85)); d.lamp.emissiveIntensity = 9 * smooth(u, .85, .865); 
    // and then it pours: up, over the glass, back on its foot
    const up = smoother(t, 5.53, 5.62) * 1, gone = smoother(t, 5.80, 5.93), tilt = smoother(t, 5.57, 5.635) * (1 - smoother(t, 5.775, 5.84)); if (up > 0) { const a = .80 * tilt, G = co.gl.position, ca = Math.cos(a), sa = Math.sin(a), along = 1.40 * sa + 1.335 * ca + .06, high = 1.40 * ca - 1.335 * sa; const P1 = new T.Vector3(G.x - Math.sin(YAW) * along, G.y + 1.12 - high, G.z - Math.cos(YAW) * along); k.position.lerp(P1, up); k.position.y += .5 * Math.sin(Math.PI * up) * (1 - tilt); k.rotation.set(a, YAW, 0, 'YXZ'); k.position.add(new T.Vector3(-1.9, 2.6, -.6).multiplyScalar(gone)); /* lifted out of the picture: the glass and the comment have it to themselves */ }
    const full = span(t, 5.635, 5.785), run = t > 5.63 && t < 5.79; co.gl.userData.fill(full * .94); co.pour.visible = run; if (run) { const G = co.gl.position, y0 = G.y + 1.12, y1 = G.y + .09 + .60 * full * .97, start = smooth(t, 5.63, 5.645), stop = smooth(t, 5.775, 5.79); co.pour.position.set(G.x, lerp(y0, y1, stop), G.z); co.pour.scale.set(1 + .08 * Math.sin(time * 31), Math.max(.01, (y0 - y1) * (start - stop)), 1 + .08 * Math.sin(time * 27)); }
    co.st.userData.k.value = .40 * smooth(t, 5.70, 5.84);
    k.updateWorldMatrix(true, true); if (tip) { const p = tip.s.getWorldPosition(new T.Vector3()); co.g.worldToLocal(p); co.sd.position.set(p.x, p.y + .02 + (1 - tip.come) * .5 + 1.93, p.z); co.sd.rotation.set(Math.PI, -tip.q * 18, 0, 'YXZ'); } else { co.sd.rotation.set(0, .55, Math.PI / 2, 'YXZ'); co.sd.position.set(.35, .15, 2.15); }
  }

  const holes = { full: [0, 0, 1, 1], small: [393 / 1206, 1 - 918 / 2622, 420 / 1206, 918 / 2622] }; // where the living picture shows: the whole phone, or the small film over the comments
  function livePictures(t) {
    if (t > 2.45 && t < 2.94 && ct?.g.visible) { const two = t > 2.705; if (two) { ct.self.visible = true; look(1, [.05, 60.02, 3.3], [.0, 59.98, 0], 45, SW / SH); } else look(1, [.15, 2.2, 2.5], [.62, .1, .47], 52, SW / SH); through([phones.counter.obj]); ct.self.visible = false; const q = phones.counter.u; q.sVid.value = live.texture; q.sCam.value.set(...holes.full); q.sVidGain.value = LOOKS.white.expo * 1.05; }
    if (t > 4.5 && t < 6.36 && co?.g.visible) { const w = smoother(t, 5.50, 5.62); const v = smoother(t, 5.795, 5.875); look(3, mixA(mixA([-.75, 3.3, 3.6], [.55, 2.35, 5.0], w), [.62, 1.62, 3.0], v), mixA(mixA([-.10, .75, .35], [.42, .92, .55], w), [.98, .62, 1.25], v), lerp(lerp(40, 38, w), 40, v), SW / SH); through([phones.corridor.obj]); const q = phones.corridor.u; q.sVid.value = live.texture; q.sCam.value.set(...(phones.corridor.name === 'mini1' ? holes.small : holes.full)); q.sVidGain.value = LOOKS.noon.expo; }
  }
  /** The pictures the story needs, taken once, one step at a time so that nobody feels it. */
  const small1 = [540, 720], gainOf = (k) => LOOKS[k].expo * 1.05;
  function photo(t, prepare, hide, gain) { live.setSize(...small1); pose(t, 0, true); prepare(); scene.updateMatrixWorld(true); renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(live); renderer.render(scene, eye); through(hide()); return snap(gain); }
  const steps = [
    () => bring(['book', 'moments', 'closed', 'lockTime', 'lockNote', 'status']).then(fresh), () => env('sunny'), () => env('white'), () => build(1), () => lay(0), () => build(2), () => bring().then(fresh), () => build(3),
    () => { P.wall = photo(.3, () => look(0, [2.3, 1.75, 3.3], [1.78, .62, .6], 34, .75), () => [phones.desk.obj], gainOf('dawn')); },
    () => build(4), () => { P.dial = photo(10.7, () => look(0, [1.9, 1.5, 2.35], [1.62, 1.32, 0], 40, .75), () => [phones.desk.obj], gainOf('dial')); }, () => live.setSize(512, 1110),
    ...[[2.6, 1], [3.9, 2], [5.3, 3], [6.8, 4], [9.9, 0]].map(([t, i]) => () => { pose(t, 0, true); cam.updateMatrixWorld(true); lens.render(scene, cam, { ...st.look, scrim: [0, 0, 1, 0], scrimC: [0, 0, 0], keepScreen: true }, 0); void i; }),
    ...['gold', 'dusk', 'clear', 'lamp'].map((k) => () => env(k)), () => { pose(7.55, 0, true); lens.render(scene, cam, { ...st.look, scrim: [0, 0, 1, 0], scrimC: [0, 0, 0] }, 0); }, () => { pose(13.6, 0, true); lens.render(scene, cam, { ...st.look, scrim: [0, 0, 1, 0], scrimC: [0, 0, 0] }, 0); },
    () => fresh(),
  ]; let step = 0;
  const fresh = () => Object.values(phones).forEach((p) => p.redraw());
  const work = () => { if (step >= steps.length) return false; steps[step++](); return true; };

  const api = {
    st, renderer, scene, cam, sets, P, phones, KEYS,
    resize(w, h, ratio) { W = w; H = h; dpr = ratio; tall = w / h < .8; fits.clear(); if (!tall && P.lift) { P.lift = 0; if (phones.desk.name.startsWith('book')) phones.desk.redraw(); } renderer.setPixelRatio(1); renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false); lens.setSize(Math.round(w * ratio), Math.round(h * ratio), 4); },
    get tall() { return tall; },
    draw(t, now) {
      while (t > 1.8 && work()); dt = Math.min(.1, (now - last) / 1000 || .016); last = now; const time = now / 1000; U.time.value = time; st.speed = lerp(st.speed ?? 0, (t - st.t) / dt, .4); st.t = t; pose(t, time); Object.values(phones).forEach((p) => p.tick(dt));
      livePictures(t); Object.assign(L0, st.look, { scrim: st.scrim, scrimC: st.scrimC, cap: st.cap * (st.dip ?? 1), capC: st.capC }); lens.render(scene, cam, L0, time);
    },
    async ready() { await bring(['list', 'tab', 'status']); },
    work, get done() { return step >= steps.length; },
  };
  const L0 = {}; return api;
}
