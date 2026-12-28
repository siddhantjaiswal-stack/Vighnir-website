// The lens: depth of field, contact shade, a breath of glow, film curve, grain.
import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const P = (frag, uniforms, defines = {}) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'precision highp float;varying vec2 vUv;\n' + frag, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false });
const lin = 'uniform float near,far;float linz(float d){float z=d*2.-1.;return 2.*near*far/(far+near-z*(far-near));}\n';
export const FILM = /* glsl */`
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 unfilm(vec3 y){y=clamp(y,0.,.93);vec3 A=2.43*y-2.51,B=.59*y-.03,C=.14*y;return (-B-sqrt(max(B*B-4.*A*C,0.)))/(2.*A);}`;

export class Lens {
  constructor(renderer, { ao = true, taps = 64 } = {}) {
    this.r = renderer; this.ao = ao; this.fsq = new FullScreenQuad(); this.size = new T.Vector2();
    const u = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
    this.mAO = P(lin + `uniform sampler2D tD;uniform vec2 px;uniform float tanV,asp;
      vec3 vp(vec2 uv){float z=linz(textureLod(tD,uv,0.).r);return vec3((uv*2.-1.)*vec2(asp,1.)*tanV*z,-z);}
      float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){vec3 p=vp(vUv);if(-p.z>60.){gl_FragColor=vec4(1.);return;}
       vec3 r=vp(vUv+vec2(px.x,0.)),l=vp(vUv-vec2(px.x,0.)),t=vp(vUv+vec2(0.,px.y)),b=vp(vUv-vec2(0.,px.y));
       vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));
       float R=.55,a=ign(gl_FragCoord.xy)*6.2831853,o=0.;float sr=R/(tanV*-p.z)*.5;
       for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float an=float(i)*2.39996+a;vec2 uv=vUv+vec2(cos(an)/asp,sin(an))*sr*k*k;vec3 q=vp(uv)-p;float d2=dot(q,q);float c=max(dot(q,n)-.012,0.)/(sqrt(d2)+1e-3);o+=c*smoothstep(R*R*1.6,0.,d2)*(.6+.8*k);}
       gl_FragColor=vec4(vec3(clamp(1.-o/14.*1.9,0.,1.)),1.);}`, { ...u({ tD: null, px: new T.Vector2(), tanV: 1, asp: 1, near: 1, far: 1 }) });
    this.mAOb = P(lin + `uniform sampler2D tA,tD;uniform vec2 px;void main(){float z=linz(textureLod(tD,vUv,0.).r),s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 uv=vUv+vec2(x,y)*px;float q=linz(textureLod(tD,uv,0.).r);float k=exp(-abs(q-z)*14./max(1.,z*.2));s+=k*texture2D(tA,uv).r;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`, u({ tA: null, tD: null, px: new T.Vector2(), near: 1, far: 1 }));
    const coc = lin + `uniform float focus,aper,maxC,hold;float cocAt(float d){float z=linz(d),q=aper*(1./focus-1./z);return clamp(sign(q)*max(0.,abs(q)-hold),-maxC,maxC);}\n`;
    this.mHalf = P(coc + `uniform sampler2D tC,tD,tA;uniform vec2 px;uniform float useA;
      void main(){vec3 c=vec3(0.);float w=0.,m=0.;float c0=cocAt(textureLod(tD,vUv,0.).r);m=c0;for(int i=0;i<4;i++){vec2 o=(vec2(float(i&1),float(i>>1))-.5)*px;vec3 s=min(texture2D(tC,vUv+o).rgb,vec3(24.));float k=1./(1.+max(s.r,max(s.g,s.b)));float q=cocAt(textureLod(tD,vUv+o,0.).r);m=min(m,q);k*=q<c0-.8?.3:1.;c+=s*k;w+=k;}
      c/=w;c*=mix(1.,texture2D(tA,vUv).r,useA);gl_FragColor=vec4(c,m);}`, u({ tC: null, tD: null, tA: null, px: new T.Vector2(), focus: 5, aper: 0, hold: 0, maxC: 20, near: 1, far: 1, useA: 1 }));
    this.mBlur = P(`uniform sampler2D tH;uniform vec2 px;uniform float maxC;
      float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){vec4 c0=texture2D(tH,vUv);float cs=abs(c0.a);vec3 col=c0.rgb;float tot=1.,nearC=0.,nn=0.;float a=ign(gl_FragCoord.xy)*6.2831853;
       for(int i=0;i<TAPS;i++){float k=(float(i)+.5)/float(TAPS);float r=sqrt(k)*maxC;float an=float(i)*2.39996323+a;vec4 s=textureLod(tH,vUv+vec2(cos(an),sin(an))*r*px,0.);float ss=abs(s.a);if(s.a>c0.a+.3)ss=clamp(ss,0.,cs*1.6);
        float m=smoothstep(r-.9,r+.9,ss);col+=mix(col/tot,s.rgb,m);tot+=1.;if(s.a<-.6){nearC+=smoothstep(r-1.,r+1.,ss);}nn+=1.;}
       gl_FragColor=vec4(col/tot,clamp(nearC/nn*2.2,0.,1.));}`, u({ tH: null, px: new T.Vector2(), maxC: 20 }), { TAPS: taps });
    this.mFill = P(`uniform sampler2D tH;uniform vec2 px;void main(){vec4 s=vec4(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture2D(tH,vUv+vec2(x,y)*px*1.1);gl_FragColor=s/9.;}`, u({ tH: null, px: new T.Vector2() }));
    this.mDown = P(`uniform sampler2D t;uniform vec2 px;void main(){vec4 s=texture2D(t,vUv)*4.;s+=texture2D(t,vUv+px*vec2(1,1));s+=texture2D(t,vUv+px*vec2(-1,1));s+=texture2D(t,vUv+px*vec2(1,-1));s+=texture2D(t,vUv+px*vec2(-1,-1));gl_FragColor=vec4(min(s.rgb/8.,vec3(24.)),1.);}`, u({ t: null, px: new T.Vector2() }));
    this.mUp = P(`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 s=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);s+=w*texture2D(t,vUv+vec2(x,y)*px).rgb;}gl_FragColor=vec4(mix(texture2D(b,vUv).rgb,s/16.,k),1.);}`, u({ t: null, b: null, px: new T.Vector2(), k: .62 }));
    this.mOut = P(coc + FILM + `uniform sampler2D tC,tD,tB,tA,tG;uniform float expo,glow,useA,time,vig,sat,lift,smear,cap;uniform vec3 capC;uniform vec4 scrim;uniform vec3 scrimC,tint;uniform vec2 res;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec3 c=texture2D(tC,vUv).rgb*mix(1.,texture2D(tA,vUv).r,useA);float q=abs(cocAt(textureLod(tD,vUv,0.).r));vec4 b=texture2D(tB,vUv);
       c=mix(c,b.rgb,max(smoothstep(.35,1.3,q),b.a));
       if(smear>.002){vec3 s=c*2.;float n=2.;float j=h(gl_FragCoord.xy)-.5;for(int i=-5;i<=5;i++){float o=(float(i)+j)/5.;s+=texture2D(tB,vUv+vec2(o*smear,0.)).rgb;n+=1.;}c=mix(c,s/n,smoothstep(.002,.012,smear));}
       c=mix(c,texture2D(tG,vUv).rgb,glow);c*=expo*tint;
       vec2 v=(vUv-.5)*vec2(min(1.25,res.x/res.y*.8),1.);c*=1.-vig*smoothstep(.25,.95,length(v)*1.25);
       float sc=scrim.x*(scrim.w<.5?smoothstep(scrim.y,scrim.z,vUv.x):scrim.w<1.5?smoothstep(scrim.y,scrim.z,vUv.y):smoothstep(scrim.y,scrim.z,vUv.x)*smoothstep(.24,.54,vUv.y));
       c=film(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=c*(1.-lift)+lift*vec3(.75,.7,.95);
       c=mix(c,scrimC,sc);c=mix(c,capC,cap*smoothstep(.845,.95,vUv.y));
       c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
       float g=h(gl_FragCoord.xy+fract(time*7.13)*vec2(311.,173.))+h(gl_FragCoord.xy*1.7+fract(time*3.71)*vec2(97.,211.))-1.;c+=g*(.007+.011*(1.-l));
       gl_FragColor=vec4(c,1.);}`, u({ tC: null, tD: null, tB: null, tA: null, tG: null, expo: 1, glow: .06, useA: 1, time: 0, vig: .3, sat: 1, lift: 0, smear: 0, cap: 0, capC: new T.Vector3(), scrim: new T.Vector4(0, .6, 0, 0), scrimC: new T.Vector3(), tint: new T.Vector3(1, 1, 1), res: new T.Vector2(), focus: 5, aper: 0, hold: 0, maxC: 20, near: 1, far: 1 }));
  }
  setSize(w, h, samples = 4) {
    this.size.set(w, h); for (const k of ['rt', 'aoA', 'aoB', 'half', 'blur', 'fill']) this[k]?.dispose(); this.mips?.forEach((m) => { m.a.dispose(); m.b.dispose(); });
    const HF = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
    this.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples, depthBuffer: true, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); this.rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    this.aoA = new T.WebGLRenderTarget(hw, hh, { depthBuffer: false }); this.aoB = new T.WebGLRenderTarget(hw, hh, { depthBuffer: false });
    this.half = new T.WebGLRenderTarget(hw, hh, HF); this.blur = new T.WebGLRenderTarget(hw, hh, HF); this.fill = new T.WebGLRenderTarget(hw, hh, HF);
    this.mips = []; let a = hw, b = hh; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push({ w: a, h: b, a: new T.WebGLRenderTarget(a, b, HF), b: new T.WebGLRenderTarget(a, b, HF) }); }
  }
  pass(mat, to) { this.fsq.material = mat; this.r.setRenderTarget(to); this.fsq.render(this.r); }
  /** look: {focus, blur, hold (1 = a phone is what one looks at: all of its glass stays sharp, also its far corner), expo, glow, vig, sat, lift, scrim:[strength,from,to,vertical], scrimC, tint, smear} */
  render(scene, cam, k, time) {
    const { x: w, y: h } = this.size, r = this.r, hw = this.half.width, hh = this.half.height;
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam);
    const D = this.rt.depthTexture, C = this.rt.texture, nf = (m) => { m.uniforms.near.value = cam.near; m.uniforms.far.value = cam.far; };
    if (this.ao) { const a = this.mAO.uniforms; nf(this.mAO); a.tD.value = D; a.px.value.set(1 / hw, 1 / hh); a.tanV.value = Math.tan(cam.fov * Math.PI / 360); a.asp.value = w / h; this.pass(this.mAO, this.aoA);
      const b = this.mAOb.uniforms; nf(this.mAOb); b.tA.value = this.aoA.texture; b.tD.value = D; b.px.value.set(1 / hw, 1 / hh); this.pass(this.mAOb, this.aoB); }
    const maxC = h * .021, aper = k.blur * h * .5 * .16, hold = h * .0016 * (k.hold ?? 0); // in half-size pixels
    const H = this.mHalf.uniforms; nf(this.mHalf); H.tC.value = C; H.tD.value = D; H.tA.value = this.aoB.texture; H.useA.value = this.ao ? 1 : 0; H.px.value.set(1 / w, 1 / h); H.focus.value = k.focus; H.aper.value = aper; H.hold.value = hold; H.maxC.value = maxC; this.pass(this.mHalf, this.half);
    const B = this.mBlur.uniforms; B.tH.value = this.half.texture; B.px.value.set(1 / hw, 1 / hh); B.maxC.value = maxC; this.pass(this.mBlur, this.blur);
    const F = this.mFill.uniforms; F.tH.value = this.blur.texture; F.px.value.set(1 / hw, 1 / hh); this.pass(this.mFill, this.fill);
    let src = this.fill, sw = hw, sh = hh; for (const m of this.mips) { const d = this.mDown.uniforms; d.t.value = src.texture; d.px.value.set(1 / sw, 1 / sh); this.pass(this.mDown, m.a); src = m.a; sw = m.w; sh = m.h; }
    let up = this.mips.at(-1).a; for (let i = this.mips.length - 2; i >= 0; i--) { const m = this.mips[i], q = this.mUp.uniforms; q.t.value = up.texture; q.b.value = m.a.texture; q.px.value.set(1 / this.mips[i + 1].w, 1 / this.mips[i + 1].h); this.pass(this.mUp, m.b); up = m.b; }
    const o = this.mOut.uniforms; nf(this.mOut); o.tC.value = C; o.tD.value = D; o.tB.value = this.fill.texture; o.tA.value = this.aoB.texture; o.useA.value = this.ao ? 1 : 0; o.tG.value = up.texture; o.focus.value = k.focus; o.aper.value = aper; o.hold.value = hold; o.maxC.value = maxC;
    o.expo.value = k.expo; o.glow.value = k.glow; o.vig.value = k.vig; o.sat.value = k.sat; o.lift.value = k.lift; o.time.value = time; o.scrim.value.set(...k.scrim); o.scrimC.value.set(...k.scrimC); o.cap.value = k.cap ?? 0; o.capC.value.set(...(k.capC ?? k.scrimC)); o.tint.value.set(...k.tint); o.res.value.set(w, h); o.smear.value = k.smear ?? 0;
    this.pass(this.mOut, null);
  }
}
