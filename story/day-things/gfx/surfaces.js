// Every material of the page is painted here by the graphics card, once, at the start: colour, roughness (in alpha) and relief.
import * as T from 'three';
import noise from './noise.js';

const quad = new T.Mesh(new T.PlaneGeometry(2, 2));
const cam = new T.Camera();
const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';

/** surf: GLSL body that fills vec3 col, float ro, float h from vec2 p (in units of the surface, 10 cm = 1). */
export function paint(renderer, { size = 1024, w = size, h = size, span = [4, 4], surf, relief = 1, wrap = T.MirroredRepeatWrapping, uniforms = {} }) {
  const mk = (srgb) => { const rt = new T.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: wrap, wrapT: wrap, anisotropy: 8, colorSpace: srgb ? T.SRGBColorSpace : T.NoColorSpace }); return rt; };
  const head = `precision highp float;varying vec2 vUv;uniform vec2 span;uniform vec2 px;${Object.entries(uniforms).map(([k, u]) => `uniform ${u.t} ${k};`).join('')}${noise}
  void S(vec2 p,out vec3 col,out float ro,out float h){col=vec3(.5);ro=.5;h=0.;${surf}}`;
  const un = () => ({ span: { value: new T.Vector2(...span) }, px: { value: new T.Vector2(1 / w, 1 / h) }, ...Object.fromEntries(Object.entries(uniforms).map(([k, u]) => [k, { value: u.v }])) });
  const a = new T.ShaderMaterial({ vertexShader: vs, uniforms: un(), depthTest: false, fragmentShader: `${head}void main(){vec3 c;float r,h;S(vUv*span,c,r,h);gl_FragColor=vec4(max(c,0.),clamp(r,.02,1.));}` });
  const n = new T.ShaderMaterial({ vertexShader: vs, uniforms: un(), depthTest: false, fragmentShader: `${head}void main(){vec3 c;float r,h0,hx,hy;vec2 p=vUv*span,e=px*span;S(p,c,r,h0);S(p+vec2(e.x,0.),c,r,hx);S(p+vec2(0.,e.y),c,r,hy);
    vec3 N=normalize(vec3(-(hx-h0)/e.x*${relief.toFixed(4)},-(hy-h0)/e.y*${relief.toFixed(4)},1.));gl_FragColor=vec4(N*.5+.5,1.);}` });
  const A = mk(true), N = mk(false), old = renderer.getRenderTarget();
  quad.material = a; renderer.setRenderTarget(A); renderer.render(quad, cam);
  quad.material = n; renderer.setRenderTarget(N); renderer.render(quad, cam);
  renderer.setRenderTarget(old); a.dispose(); n.dispose();
  return { map: A.texture, normalMap: N.texture, span, free() { A.dispose(); N.dispose(); } };
}

/** Four different noises that repeat without a seam: fine wear for everything. */
export function wear(renderer) {
  const rt = new T.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4 });
  quad.material = new T.ShaderMaterial({ vertexShader: vs, depthTest: false, fragmentShader: `precision highp float;varying vec2 vUv;${noise}
   float tv(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    #define G(o) h21(mod(i+o,n)+.17)
    return mix(mix(G(vec2(0)),G(vec2(1,0)),f.x),mix(G(vec2(0,1)),G(vec2(1,1)),f.x),f.y);}
   float tf(vec2 u,float n){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*tv(u*n,n);n*=2.;a*=.5;}return s/.97;}
   void main(){float big=tf(vUv,4.);float fine=tf(vUv+.31,24.);float grain=tv(vUv*256.,256.)*.6+tv(vUv*128.,128.)*.4;
    float sm=smoothstep(.42,.7,tf(vUv+.7,6.))*.7+.3*tf(vUv+.2,32.);gl_FragColor=vec4(big,fine,grain,sm);}` });
  const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(quad, cam); renderer.setRenderTarget(old); quad.material.dispose();
  return rt.texture;
}

export const SURF = {
  // A hostel desk: brown laminate-and-ply that three batches of students have used. p.x along the grain.
  desk: { size: 2048, span: [8, 8], relief: .05, surf: `
    vec2 q=p;float bend=fbm(q*vec2(.22,.6))*1.6;float g=fbm(vec2(q.x*.35,q.y*7.+bend*3.));
    float rings=.5+.5*sin((q.y*2.1+bend*3.2+.25*fbm(q*vec2(.8,3.)))*9.);
    float pore=smoothstep(.55,.95,vn(vec2(q.x*2.6+7.*vn(q*vec2(.6,9.)),q.y*170.)))*smoothstep(.3,.8,vn(vec2(q.x*1.3,q.y*22.)))*.55;
    col=mix(vec3(.115,.052,.026),vec3(.235,.118,.058),g);col=mix(col,vec3(.075,.032,.016),rings*.32);
    col*=1.-.55*pore;col*=.82+.36*vn(q*vec2(9.,60.));
    ro=.34+.16*fbm(q*3.)+.16*pore;h=-.16*pore+.04*g;
    float sc=max(scratch((p-vec2(4.,4.))/3.2,22.,.0011),scratch((p-vec2(5.,5.4))/1.7,18.,.0014));col=mix(col,vec3(.32,.20,.12),sc*.4);ro+=sc*.2;h-=sc*.12;
    float worn=smoothstep(.56,.78,fbm(q*.9+4.));col=mix(col,col*1.45+vec3(.012,.008,.005),worn*.55);ro+=worn*.16;
    float ink=smoothstep(.73,.76,vn(q*vec2(1.6,1.9)+20.))*smoothstep(.5,.62,vn(q*9.));col=mix(col,vec3(.02,.03,.11),ink*.5);
    float smudge=smoothstep(.5,.8,fbm(q*2.3+9.));ro+=smudge*.12;
    /* the ring of the chai glass */
    vec2 rc=p-vec2(6.90,5.88);float rr=length(rc);float ring=smoothstep(.028,.008,abs(rr-.31-.006*sin(atan(rc.y,rc.x)*5.)))*(.45+.55*smoothstep(.3,.6,vn(rc*7.+2.)));
    vec2 rd=p-vec2(5.02,5.95);float r2=length(rd);ring=max(ring,.45*smoothstep(.02,.006,abs(r2-.31))*smoothstep(.45,.6,vn(rd*5.)));
    col=mix(col,vec3(.05,.02,.008),ring*.6);ro-=ring*.12;h+=ring*.1;` },
  // The top of a class bench: yellow-brown, scratched by everybody who ever sat there.
  bench: { size: 2048, span: [8, 8], relief: .06, surf: `
    vec2 q=p;float pl=floor(q.y/1.9);vec2 k=vec2(q.x+pl*3.7,q.y+pl*11.);float bend=fbm(k*vec2(.2,.5))*1.8;
    float g=fbm(vec2(k.x*.3,k.y*6.+bend*3.));float rings=.5+.5*sin((k.y*1.8+bend*3.4)*8.);
    float pore=smoothstep(.52,.95,vn(vec2(k.x*2.2+7.*vn(k*vec2(.6,8.)),k.y*150.)))*smoothstep(.3,.8,vn(vec2(k.x*1.2,k.y*20.)))*.6;
    col=mix(vec3(.30,.165,.075),vec3(.47,.285,.14),g);col=mix(col,vec3(.22,.11,.05),rings*.28);col*=.9+.12*h11(pl+3.);
    col*=1.-.5*pore;ro=.42+.18*fbm(q*3.)+.15*pore;h=-.15*pore+.05*g;
    float seam=smoothstep(.022,.008,abs(fract(q.y/1.9)-.0)*1.9)+smoothstep(.022,.008,abs(fract(q.y/1.9)-1.)*1.9);col*=1.-.85*clamp(seam,0.,1.);h-=seam*.5;
    float sc=max(scratch((p-vec2(4.,4.))/3.,18.,.0022),max(scratch((p-vec2(3.,3.))/1.6,12.,.003),scratch((p-vec2(5.6,3.4))/1.5,10.,.0034)));
    col=mix(col,vec3(.16,.08,.035),sc*.75);h-=sc*.8;ro+=sc*.2;
    float dirt=smoothstep(.45,.8,fbm(q*1.3+3.));col*=1.-.3*dirt;ro+=.1*dirt;` },
  // Steel counter: wiped a thousand times in circles.
  steel: { size: 2048, span: [8, 8], relief: .006, surf: `
    float br=vn(vec2(p.x*2.,p.y*190.))*.6+vn(vec2(p.x*5.,p.y*420.))*.4;float sm=fbm(p*.9+3.);
    float swirl=0.;for(float i=0.;i<5.;i++){vec2 c=h22(vec2(i,8.))*8.;float r=length(p-c);swirl+=smoothstep(.5,1.,vn(vec2(r*70.,atan(p.y-c.y,p.x-c.x)*2.)))*smoothstep(2.6,.4,r);}
    float sc=scratch((p-vec2(4.))/3.4,18.,.0012);
    col=vec3(.47,.478,.485)*(.93+.06*br)-vec3(.07)*sm;ro=.15+.05*br+.15*sm+.03*swirl+sc*.12;h=br*.22+swirl*.10-sc*.5;
    float drop=smoothstep(.75,.78,vn(p*3.1+30.))*smoothstep(.6,.7,vn(p*7.));ro=mix(ro,.09,drop*.6);` },
  // Mosaic floor: marble chips in grey cement, ground flat and polished by feet.
  mosaic: { size: 2048, span: [8, 8], relief: .012, surf: `
    vec2 q=p+.05*vec2(vn(p*6.),vn(p*6.+9.));vec3 v=voro(q*4.6);vec3 v2=voro(q*11.+5.);
    float edge=v.y-v.x;float in1=smoothstep(.10+.16*v.z,.15+.16*v.z,edge)*step(.22,v.z);float in2=smoothstep(.12,.2,v2.y-v2.x)*step(.55,v2.z);
    vec3 cem=vec3(.40,.385,.35)*(.86+.24*fbm(p*5.));vec3 chip=v.z<.45?vec3(.80,.77,.70):(v.z<.66?vec3(.17,.16,.155):(v.z<.86?vec3(.50,.27,.19):vec3(.58,.51,.36)));
    vec3 chip2=v2.z<.78?vec3(.74,.70,.62):vec3(.21,.19,.175);chip*=.86+.24*vn(p*22.);
    col=mix(cem,chip2,in2*.9);col=mix(col,chip,in1);
    ro=mix(.46,.27,max(in1,in2*.8))+.16*fbm(p*1.6);h=.4*max(in1,in2);
    vec2 t=abs(fract(p/4.+.13)-.5)*4.;float joint=smoothstep(1.985,1.992,max(t.x,t.y));col=mix(col,vec3(.12,.11,.10),joint*.8);h-=joint;ro+=joint*.3;
    float dirt=smoothstep(.45,.85,fbm(p*.8+7.));col*=1.-.28*dirt;ro+=.14*dirt;` },
  // Red oxide cement on the hostel stairs: polished once, worn pale where feet go.
  redoxide: { size: 2048, span: [8, 8], relief: .010, surf: `
    float f=fbm(p*.9),k=fbm(p*5.+4.);col=mix(vec3(.150,.036,.026),vec3(.225,.066,.045),f);col*=.86+.26*k;
    float worn=smoothstep(.46,.78,fbm(p*vec2(.55,1.0)+11.));col=mix(col,vec3(.275,.145,.112),worn*.5);
    float speck=smoothstep(.62,.8,fbm3(p*31.))*.6;col=mix(col,vec3(.30,.20,.165),speck*.28);
    ro=.27+.26*worn+.14*k;h=.35*k;` },
  // Hostel wall: oil paint below, whitewash above. The line is at p.y = 3.
  wall: { size: 1024, span: [12, 12], relief: .035, surf: `
    float b=fbm(p*2.2),f=fbm(p*14.);float e=p.y-3.35+.012*vn(vec2(p.x*7.,1.));float low=smoothstep(.012,-.012,e);
    vec3 up=vec3(.70,.69,.64)*(.90+.14*b);vec3 lo=vec3(.235,.40,.385)*(.86+.2*b);float line=smoothstep(.05,.04,abs(e+.02));
    float damp=smoothstep(.55,.8,fbm(p*vec2(.6,.35)+8.));up=mix(up,vec3(.52,.48,.39),damp*.45);
    col=mix(up,lo,low);col=mix(col,vec3(.10,.155,.155),line);
    float rub=smoothstep(.45,.75,fbm(p*vec2(.5,1.6)+3.))*low;col=mix(col,col*1.22+.012,rub*.7);
    ro=mix(.92,.42+.2*b,low);h=f*.6*mix(1.,.5,low)+b*.4;` },
  concrete: { size: 1024, span: [8, 8], relief: .05, surf: `
    float b=fbm(p*1.5),f=fbm(p*11.);col=vec3(.46,.45,.43)*(.72+.42*b)*(.9+.18*f);float hole=smoothstep(.78,.83,vn(p*7.));col*=1.-.4*hole;
    float st=smoothstep(.5,.8,fbm(p*vec2(2.4,.25)+3.));col*=1.-.28*st;ro=.86;h=f*.5-hole*.9;` },
  // Bakelite: dark brown, clouds in it, a skin of old polish.
  bakelite: { size: 1024, span: [4, 4], relief: .006, surf: `
    float a=fbm(p*vec2(1.1,2.6)+fbm(p*1.7)*1.8),b=fbm(p*5.+a*3.);col=mix(vec3(.034,.0135,.0075),vec3(.104,.040,.018),smoothstep(.32,.72,a));
    col=mix(col,vec3(.155,.064,.029),smoothstep(.55,.8,b)*.35);float sc=scratch((p-vec2(2.))/1.7,20.,.0009)*.35;
    ro=.17+.10*fbm(p*2.)+.10*smoothstep(.5,.8,fbm(p*5.+2.))+sc*.2;h=fbm(p*3.)*.5-sc*.1;col+=sc*.02;` },
  // Old radio cloth: gold and brown threads.
  cloth: { size: 512, span: [2, 2], relief: .02, surf: `
    vec2 q=p*26.;vec2 f=fract(q),i=floor(q);float o=mod(i.x+i.y,2.);float a=sin(f.x*3.1416),b=sin(f.y*3.1416);float t=mix(a*(.55+.45*b),b*(.55+.45*a),o);
    vec3 c1=vec3(.36,.235,.10),c2=vec3(.16,.09,.04);col=mix(c1,c2,o)*(.35+.75*t)*(.8+.4*h21(i));float gl=step(.93,h21(i+4.));col=mix(col,vec3(.62,.46,.18)*t,gl);ro=.8-.3*gl;h=t*.5;` },
  // Dark hair, combed along p.y.
  hair: { size: 1024, span: [2, 2], relief: .05, surf: `
    float w=.10*sin(p.y*3.+2.*vn(p*1.5))+.05*vn(p*vec2(3.,1.));float a=vn(vec2((p.x+w)*150.,p.y*2.)),b=vn(vec2((p.x+w)*48.,p.y*1.2)),c=vn(vec2((p.x+w)*14.,p.y*.8));
    float t=a*.45+b*.35+c*.2;col=mix(vec3(.006,.0045,.004),vec3(.050,.032,.023),smoothstep(.3,.8,t));ro=.42+.22*a;h=t;` },
  // Knitted cotton: the sock, the blanket.
  knit: { size: 512, span: [2, 2], relief: .03, surf: `
    vec2 q=p*vec2(16.,20.);float c=fract(q.x);float s=abs(c-.5);q.y+=s*1.1;float r=fract(q.y);float t=smoothstep(0.,.35,r)*smoothstep(1.,.6,r)*smoothstep(0.,.12,c)*smoothstep(1.,.88,c)*(1.-smoothstep(.0,.1,.06-s));
    col=vec3(.34+.66*t);ro=.95;h=t*.6;` },
};
