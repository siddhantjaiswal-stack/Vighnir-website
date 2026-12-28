// One family of materials: physical, lit by two surroundings that melt into each other as the hours pass, with fine wear on everything.
import * as T from 'three';
import noise from './noise.js';

export const U = { envB: { value: null }, envMix: { value: 0 }, wear: { value: null }, time: { value: 0 } };

const C = T.ShaderChunk;
C.envmap_common_pars_fragment = C.envmap_common_pars_fragment.replace('uniform samplerCube envMap;', 'uniform samplerCube envMap;\nuniform samplerCube envB;\nuniform float envMix;');
C.envmap_physical_pars_fragment = C.envmap_physical_pars_fragment
  .replace('textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD )', 'mix(textureLod(envMap,worldNormal,ENVMAP_MAX_LOD),textureLod(envB,worldNormal,ENVMAP_MAX_LOD),envMix)')
  .replace('textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) )', 'mix(textureLod(envMap,reflectVec,roughnessToMip(roughness)),textureLod(envB,reflectVec,roughnessToMip(roughness)),envMix)');

// Shadows that are sharp where a thing touches and soft further away (search for what blocks the light, then blur by its distance).
C.envmap_physical_pars_fragment = C.envmap_physical_pars_fragment.replaceAll('* envMapIntensity', '* envMapIntensity * uWr.z');
const first = C.shadowmap_pars_fragment.indexOf('float getShadow( sampler2D shadowMap'), second = C.shadowmap_pars_fragment.indexOf('float getShadow( sampler2D shadowMap', first + 9);
const at = C.shadowmap_pars_fragment.lastIndexOf('#else', second), end = C.shadowmap_pars_fragment.lastIndexOf('#endif', C.shadowmap_pars_fragment.indexOf('getSunShadow'));
if (first < 0 || second < 0 || at < first || end < second) throw new Error('three changed its shadow code');
export const TAPS = { value: 24 };
C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.slice(0, at) + `#else
 #ifndef SHADOW_TAPS
 #define SHADOW_TAPS 24
 #endif
 float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 vec2 vogel(int i,int n,float a){float r=sqrt((float(i)+.5)/float(n)),t=float(i)*2.39996323+a;return vec2(cos(t),sin(t))*r;}
 float sdepth(sampler2D m,vec2 uv){return textureLod(m,uv,0.).r;}
 float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
  if(shadowIntensity<.001)return 1.;
  vec3 c=shadowCoord.xyz/shadowCoord.w;c.z+=shadowBias;
  if(c.x<.002||c.x>.998||c.y<.002||c.y>.998||c.z>1.)return 1.;
  float a=ign(gl_FragCoord.xy)*6.2831853;float R=shadowRadius/shadowMapSize.x;float sum=0.,n=0.;
  for(int i=0;i<10;i++){float d=sdepth(shadowMap,c.xy+vogel(i,10,a)*R);if(d<c.z-.0002){sum+=d;n+=1.;}}
  if(n<.5)return 1.;
  #ifdef SHADOW_PERSPECTIVE
  float pen=(c.z-sum/n)*40.;
  #else
  float pen=(c.z-sum/n)*9.;
  #endif
  float r=clamp(R*pen,1.1/shadowMapSize.x,R);float s=0.;
  for(int i=0;i<SHADOW_TAPS;i++){vec2 u=c.xy+vogel(i,SHADOW_TAPS,a)*r;s+=step(c.z-r*.10,sdepth(shadowMap,u));}
  s/=float(SHADOW_TAPS);
  vec2 e=smoothstep(vec2(.0),vec2(.05),c.xy)*smoothstep(vec2(1.),vec2(.95),c.xy);
  return mix(1.,s,shadowIntensity*e.x*e.y);
 }
 ` + C.shadowmap_pars_fragment.slice(end);

/** M({map, normalMap, uv:[sx,sy,ox,oy], wear:.2, …}): map.alpha is roughness when `packed`. */
export function M(o = {}, cls = T.MeshPhysicalMaterial) {
  const { surface, wear = .16, wearScale = 1.1, packed, extra, ...rest } = o;
  if (surface) { rest.map = surface.map; rest.normalMap = surface.normalMap; }
  const m = new cls({ roughness: .5, metalness: 0, ...rest });
  if (surface && rest.normalScale === undefined && m.normalScale) m.normalScale.set(1, 1);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { envB: U.envB, envMix: U.envMix, tWear: U.wear, uTime: U.time, uWr: { value: new T.Vector3(wear, wearScale, rest.envMapIntensity ?? 1) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;varying vec3 vObjN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vObj=position;vObjN=normal;\n #ifdef USE_INSTANCING\n vObj+=instanceMatrix[3].xyz*7.;\n #endif`);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;varying vec3 vObjN;uniform sampler2D tWear;uniform float uTime;uniform vec3 uWr;\n vec4 wearAt(vec3 p,vec3 n){n=abs(n);n/=n.x+n.y+n.z;return texture2D(tWear,p.zy)*n.x+texture2D(tWear,p.xz)*n.y+texture2D(tWear,p.xy)*n.z;}');
    f = f.replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;${surface || packed ? 'roughnessFactor*=sampledDiffuseColor.a*2.;' : ''}
      vec4 wr=wearAt(vObj*uWr.y*.35,vObjN);roughnessFactor=clamp(roughnessFactor+uWr.x*(wr.a*.75+wr.g*.45-.42),.035,1.);diffuseColor.rgb*=1.+uWr.x*.7*(wr.r-.5);`);
    if (surface || packed) f = f.replace('#include <map_fragment>', '#ifdef USE_MAP\nvec4 sampledDiffuseColor=texture2D(map,vMapUv);diffuseColor.rgb*=sampledDiffuseColor.rgb;\n#endif');
    if (extra) f = extra(f, s) ?? f;
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => [!!(surface || packed), extra?.toString() ?? ''].join('|');
  return m;
}
export { noise };
