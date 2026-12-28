// The shared materials of the page.
import * as T from 'three';
import { M } from '../gfx/materials.js';
import { SURF, paint } from '../gfx/surfaces.js';

export function stuff(renderer, small) {
  const S = {}; const get = (k) => (S[k] ??= paint(renderer, { ...SURF[k], size: small ? Math.min(1024, SURF[k].size) : SURF[k].size }));
  const lazy = {}, make = {
    desk: () => M({ surface: get('desk'), wear: .10, wearScale: .8, clearcoat: .25, clearcoatRoughness: .32 }),
    bench: () => M({ surface: get('bench'), wear: .12 }),
    counter: () => M({ surface: get('steel'), metalness: 1, wear: .10, wearScale: .7 }),
    mosaic: () => M({ surface: get('mosaic'), wear: .12, wearScale: .6 }),
    redoxide: () => M({ surface: get('redoxide'), wear: .14 }),
    wall: () => M({ surface: get('wall'), wear: .06 }, T.MeshStandardMaterial),
    concrete: () => M({ surface: get('concrete'), wear: .05 }, T.MeshStandardMaterial),
    bakelite: () => M({ surface: get('bakelite'), wear: .10, clearcoat: .55, clearcoatRoughness: .14, envMapIntensity: 1.25 }),
    cloth: () => M({ surface: get('cloth'), wear: .05 }, T.MeshStandardMaterial),
    knitRed: () => M({ surface: get('knit'), color: '#8e2f3a', wear: .05, sheen: .6, sheenRoughness: .6, sheenColor: new T.Color('#c06a6a') }),
    hair: () => M({ surface: get('hair'), wear: .06, specularIntensity: .7 }),
    skin: () => M({ color: '#8d5a40', roughness: .56, wear: .30, wearScale: 9, sheen: .5, sheenRoughness: .5, sheenColor: new T.Color('#c4714f') }),
    nail: () => M({ color: '#c08a76', roughness: .28, wear: .08, clearcoat: .4 }),
    knitGrey: () => M({ surface: get('knit'), color: '#8a8f9c', wear: .05 }, T.MeshStandardMaterial),
    steel: () => M({ color: '#c9cbcd', metalness: 1, roughness: .19, wear: .11, wearScale: 3.4 }),
    kettle: () => M({ color: '#d2d4d5', metalness: 1, roughness: .19, wear: .15, wearScale: 2.6, envMapIntensity: 2.3 }),
    steelDull: () => M({ color: '#a6a8a8', metalness: 1, roughness: .42, wear: .26, wearScale: 2.6 }),
    zinc: () => M({ color: '#9a9b95', metalness: 1, roughness: .5, wear: .34, wearScale: 3.2 }),
    chrome: () => M({ color: '#d8d9da', metalness: 1, roughness: .1, wear: .16, wearScale: 2 }),
    alu: () => M({ color: '#cfd0d0', metalness: 1, roughness: .32, wear: .2, wearScale: 4 }),
    vane: () => M({ color: '#8f9496', metalness: 1, roughness: .24, wear: .3, wearScale: 5 }),
    brass: () => M({ color: '#c79a4b', metalness: 1, roughness: .26, wear: .3, wearScale: 5 }),
    brassOld: () => M({ color: '#9c7238', metalness: 1, roughness: .38, wear: .36, wearScale: 4 }),
    copper: () => M({ color: '#b5602f', metalness: 1, roughness: .28, wear: .2, wearScale: 5, clearcoat: .6, clearcoatRoughness: .2 }),
    blackPlastic: () => M({ color: '#151516', roughness: .42, wear: .2, wearScale: 2.4 }),
    greyPlastic: () => M({ color: '#4a4c50', roughness: .5, wear: .2, wearScale: 2 }),
    whitePlastic: () => M({ color: '#d9d5c8', roughness: .4, wear: .2, wearScale: 2, clearcoat: .2 }),
    cream: () => M({ color: '#c9bd98', roughness: .38, wear: .24, wearScale: 1.6, clearcoat: .3, clearcoatRoughness: .3 }),
    rubber: () => M({ color: '#121212', roughness: .8, wear: .15 }),
    hole: () => M({ color: '#050404', roughness: .95, wear: 0 }, T.MeshStandardMaterial),
    paperOld: () => M({ color: '#a08457', roughness: .8, wear: .4, wearScale: 3 }, T.MeshStandardMaterial),
    cardboard: () => M({ color: '#8d6a42', roughness: .85, wear: .4, wearScale: 3 }, T.MeshStandardMaterial),
    wax: () => M({ color: '#caa04c', roughness: .45, wear: .3, wearScale: 4, clearcoat: .3 }),
    acetate: () => M({ color: '#a3130f', roughness: .12, wear: .14, wearScale: 2.4, clearcoat: 1, clearcoatRoughness: .08, emissive: '#3a0302', emissiveIntensity: .55 }),
    wireRed: () => M({ color: '#7d1a14', roughness: .7, wear: .2, wearScale: 6 }, T.MeshStandardMaterial),
    wireGreen: () => M({ color: '#24513a', roughness: .7, wear: .2, wearScale: 6 }, T.MeshStandardMaterial),
    wireYellow: () => M({ color: '#a9832a', roughness: .7, wear: .2, wearScale: 6 }, T.MeshStandardMaterial),
    wireBlack: () => M({ color: '#1a1a1c', roughness: .6, wear: .2, wearScale: 6 }, T.MeshStandardMaterial),
    chai: () => M({ color: '#a4683a', roughness: .30, wear: .05, clearcoat: .25, clearcoatRoughness: .12 }),
    chaiSide: () => M({ color: '#96592f', roughness: .85, wear: .05, specularIntensity: .15, envMapIntensity: .8 }),
    chaiFoam: () => M({ color: '#b9804e', roughness: .7, wear: .08, specularIntensity: .3 }),
    glass: () => glass({}),
    glassThick: () => glass({ body: .30, tint: '#9fb8ae' }),
  };
  return new Proxy({}, { get: (_, k) => (k === 'surf' ? get : (lazy[k] ??= make[k]?.() ?? (() => { throw new Error('no material ' + String(k)); })())) });
}

/** Clear glass without a second drawing of the world: what it mirrors is added, its edges darken and tint what is behind. */
export function glass({ tint = '#c7d6d0', body = .16, rough = .05, side = T.FrontSide, env = 1.3 } = {}) {
  return M({ color: tint, roughness: rough, transparent: true, opacity: body, depthWrite: false, premultipliedAlpha: true, wear: .12, wearScale: 1.6, side, envMapIntensity: env, ior: 1.5,
    extra: (f) => f.replace('#include <opaque_fragment>', `float fz=pow(1.-saturate(abs(dot(normal,geometryViewDir))),2.2);float bodyA=clamp(opacity*(.35+2.2*fz),0.,.85);gl_FragColor=vec4(totalSpecular+totalDiffuse*bodyA*.5,bodyA);`).replace('#include <premultiplied_alpha_fragment>', '') });
}
