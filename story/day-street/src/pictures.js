// The second camera: it stands in the same world and takes the photographs that the app then shows.
import * as THREE from 'three';
import { V } from './geo.js';
import { STALL } from './world/stall.js';
import { KETTLE, DESK, RADIO } from './world/sets.js';
import { selfieSet } from './world/hand.js';
import { chaiGlass } from './world/things.js';
let n = 0;
export async function takePictures(pic, world, look) {
  const W = 600, H = 1300; const keep = pic.ratio; pic.ratio = 1; pic.size(W, H); const cv = pic.renderer.domElement; world.noPhone = true; const b = pic.pFinal.u; b.uBurnK.value = 0; b.uWordsK.value = 0;
  const snap = (p, pos, at, fov, { aper = 0.8, x = {}, focus, set } = {}) => { world.state(p, x); set?.(); pic.camera.position.set(...pos); pic.camera.lookAt(...at); pic.lens(fov, 0, 0); pic.camera.updateMatrixWorld(); const P = V(...pos), A = V(...at); world.sun(P, A); pic.shared.uFocus.value = focus ?? P.distanceTo(A); pic.shared.uAper.value = aper; pic.render(); const c = document.createElement('canvas'); c.width = W; c.height = H; c.dataset.id = 's' + n++; c.getContext('2d').drawImage(cv, 0, 0); return c; };
  const S = STALL, T = S.top; const plate = snap(2.4, [S.x - 0.03, T + 0.27, S.z + 0.42], [S.x - 0.045, T + 0.012, S.z + 0.21], 44);
  const M = world.M, her = selfieSet(M, world.small), at = V(S.x - 3.0, T + 0.5, S.z + 1.35); her.position.copy(at); pic.scene.add(her); const selfie = snap(2.4, [at.x + 0.03, at.y - 0.02, at.z + 0.47], [at.x, at.y - 0.03, at.z], 46, { aper: 1.7 }); pic.scene.remove(her);
  world.corr.mixer.visible = false; const kettle = []; const chai = chaiGlass(M, 0.62); chai.position.set(KETTLE.x - 0.036, KETTLE.y + 0.004, KETTLE.z + 0.15); chai.visible = false; pic.scene.add(chai); for (const k of [0, 0.12, 0.27, 0.4, 0.5, 0.7, 0.92, 1]) kettle.push(snap(4.4, [KETTLE.x + 0.04, KETTLE.y + 0.42, KETTLE.z + 0.5], [KETTLE.x + 0.015, KETTLE.y + 0.13, KETTLE.z], 40, { x: { kettle: k }, set: () => { chai.visible = k === 1; } })); pic.scene.remove(chai);
  world.corr.mixer.visible = true; const dial = snap(9.62, [RADIO.x - 0.03, DESK.y + 0.13, RADIO.z + 0.42], [RADIO.x, DESK.y + 0.075, RADIO.z + 0.06], 36, { aper: 0.6 });
  // walk once through the whole day in small: whatever the graphics card has to prepare, it prepares now and not while somebody scrolls
  const cam = { pos: V(0, 0, 0), at: V(0, 0, 0) }; world.noPhone = false; for (const p of [-0.75, -0.3, 0.2, 0.86, 1.92, 2.5, 3.03, 3.6, 4.05, 4.5, 5.05, 5.6, 6.2, 6.7, 7.5, 8.7, 9.5, 10.3, 10.76, 11.5]) { look(p, cam); world.state(p); pic.camera.position.copy(cam.pos); pic.camera.lookAt(cam.at); pic.lens(cam.fov, cam.sx, cam.sy); pic.camera.updateMatrixWorld(); world.sun(cam.pos, cam.at); pic.render(); await new Promise((r) => setTimeout(r, 0)); }
  pic.ratio = keep; return { plate, selfie, kettle, dial };
}
