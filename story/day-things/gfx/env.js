// The surroundings each hour is lit by: a painted dome (sky or ceiling, wall, ground) with its windows, tubes and lamps as bright panels.
import * as T from 'three';

const MAXP = 6;
const frag = `precision highp float;varying vec3 vD;uniform vec3 top,mid,low,floorC;uniform float hz;uniform vec4 pa[${MAXP}];uniform vec4 pb[${MAXP}];uniform vec3 pc[${MAXP}];
void main(){vec3 d=normalize(vD);float e=d.y;vec3 c=e>0.?mix(mid,top,smoothstep(0.,hz,e)):mix(low,floorC,smoothstep(0.,.35,-e));c=mix(mix(low,mid,.5),c,smoothstep(0.,.06,abs(e)));
 for(int i=0;i<${MAXP};i++){float w=pa[i].z;if(w<=0.)continue;float az=pa[i].x,el=pa[i].y;vec3 f=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));vec3 r=normalize(cross(vec3(0.,1.,0.001),f));vec3 u=cross(f,r);
  float k=dot(d,f);if(k<=0.)continue;vec2 q=vec2(dot(d,r),dot(d,u))/k;float s=pb[i].x;vec2 a=smoothstep(vec2(w,pa[i].w)+s,vec2(w,pa[i].w)-s,abs(q));float m=a.x*a.y;
  if(pb[i].y>0.){float n=pb[i].y;float b=abs(fract((q.x/w*.5+.5)*n)-.5)*2.;m*=smoothstep(.93,.80,b);}
  c=mix(c,pc[i],m);}
 gl_FragColor=vec4(c,1.);}`;

const D = Math.PI / 180;
/** panel: [azimuth (0 = behind the camera, 180 = in front of it, 90 = right), height, half width, half height, softness, bars, colour, strength] */
export const ENVS = {
  dawn: { top: [.10, .11, .17], mid: [.20, .17, .20], low: [.05, .035, .03], floor: [.035, .018, .011], hz: .7, p: [[152, 14, .52, .62, .03, 7, '#ffb79e', 3.1], [152, 34, .5, .2, .06, 0, '#9fb2e6', 1.4], [-60, 30, 1.0, .6, .4, 0, '#6e83b8', .42]] },
  sunny: { top: [.30, .33, .38], mid: [.42, .40, .36], low: [.14, .09, .06], floor: [.10, .05, .028], hz: .7, p: [[150, 20, .52, .66, .03, 7, '#ffe9cb', 6.5], [-50, 34, 1.1, .7, .4, 0, '#c8d6ee', .9]] },
  white: { top: [.15, .19, .24], mid: [1.20, 1.26, 1.33], low: [.26, .26, .27], floor: [.17, .17, .175], hz: .34, p: [[-140, 30, 1.0, .34, .3, 0, '#ffffff', 2.6], [118, 10, .16, 1.0, .05, 0, '#2a2c30', .5], [-60, 4, .30, .6, .1, 0, '#3a3d42', .5], [20, 60, .8, .8, .3, 0, '#27405c', .5]] },
  tube: { top: [.26, .29, .28], mid: [.30, .33, .31], low: [.17, .13, .09], floor: [.13, .085, .05], hz: .8, p: [[180, 62, 1.5, .035, .012, 0, '#f2fff6', 16], [20, 66, 1.5, .035, .012, 0, '#f2fff6', 13], [-88, 16, .75, .5, .04, 4, '#e9f1f7', 1.7]] },
  noon: { top: [.40, .47, .58], mid: [.80, .74, .62], low: [.50, .44, .35], floor: [.42, .37, .29], hz: .7, p: [[62, 34, .75, .75, .06, 0, '#fff2d8', 7.0], [-90, 10, 1.1, .9, .2, 0, '#d8cdb6', .85], [180, 8, 1.6, .5, .2, 0, '#8fa7a0', .5]] },
  gold: { top: [.17, .19, .27], mid: [.36, .25, .17], low: [.14, .055, .03], floor: [.12, .035, .02], hz: .6, p: [[74, 12, .62, .5, .06, 0, '#ffb45c', 7.5], [-95, 24, 1.0, .7, .3, 0, '#9fb0d2', .55]] },
  dusk: { top: [.020, .026, .046], mid: [.026, .032, .054], low: [.008, .008, .011], floor: [.006, .004, .004], hz: .7, p: [[152, 14, .5, .6, .03, 7, '#3d5388', .55]] },
  lamp: { top: [.028, .020, .015], mid: [.040, .025, .016], low: [.05, .028, .014], floor: [.055, .026, .012], hz: .8, p: [[-122, 34, .20, .16, .05, 0, '#ffc98a', 15], [152, 14, .5, .6, .03, 7, '#33456e', .20]] },
  dial: { top: [.010, .010, .014], mid: [.014, .012, .014], low: [.011, .006, .004], floor: [.010, .005, .003], hz: .8, p: [[152, 14, .5, .6, .03, 7, '#40557f', .30], [165, 2, .5, .12, .1, 0, '#ff9d3c', .5]] },
  clear: { top: [.80, .84, .90], mid: [1.02, .98, .90], low: [.24, .16, .11], floor: [.19, .10, .058], hz: .7, p: [[150, 20, .52, .66, .03, 7, '#fff4e2', 7.5], [-50, 34, 1.1, .7, .4, 0, '#e3ebf5', 1.6]] },
};

export function envMaker(renderer) {
  const gen = new T.PMREMGenerator(renderer); const scene = new T.Scene();
  const v3 = () => new T.Vector3();
  const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fragmentShader: frag, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    uniforms: { top: { value: v3() }, mid: { value: v3() }, low: { value: v3() }, floorC: { value: v3() }, hz: { value: .6 }, pa: { value: Array.from({ length: MAXP }, () => new T.Vector4()) }, pb: { value: Array.from({ length: MAXP }, () => new T.Vector4()) }, pc: { value: Array.from({ length: MAXP }, v3) } } });
  scene.add(new T.Mesh(new T.SphereGeometry(10, 48, 32), mat));
  const done = {};
  return (name) => {
    if (done[name]) return done[name];
    const e = ENVS[name], u = mat.uniforms, c = new T.Color();
    u.top.value.set(...e.top); u.mid.value.set(...e.mid); u.low.value.set(...e.low); u.floorC.value.set(...e.floor); u.hz.value = e.hz;
    for (let i = 0; i < MAXP; i++) { const p = e.p[i]; if (!p) { u.pa.value[i].set(0, 0, 0, 0); continue; } u.pa.value[i].set(p[0] * D, p[1] * D, p[2], p[3]); u.pb.value[i].set(p[4], p[5], 0, 0); c.set(p[6]); u.pc.value[i].set(c.r, c.g, c.b).multiplyScalar(p[7]); }
    const old = renderer.getRenderTarget(); const rt = gen.fromScene(scene, 0, .1, 30); renderer.setRenderTarget(old);
    return (done[name] = rt.texture);
  };
}
