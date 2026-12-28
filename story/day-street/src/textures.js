// Surfaces, painted by the graphics card once at the start: colour and roughness in one picture, relief in a second. No files.
import * as THREE from 'three';

const LIB = /* glsl */`precision highp float; in vec2 vUv; layout(location=0) out vec4 oCol; layout(location=1) out vec4 oHeight; uniform float uN;
float h1(vec2 p){ p = mod(p, 512.); vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p){ return vec2(h1(p), h1(p + 37.7)); }
float vn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); 
  return mix(mix(h1(mod(i,per)), h1(mod(i+vec2(1,0),per)), f.x), mix(h1(mod(i+vec2(0,1),per)), h1(mod(i+1.,per)), f.x), f.y); }
float fbm(vec2 p, float per, int o){ float a = .5, s = 0., n = 0.; for (int i = 0; i < o; i++) { s += a * vn(p + float(i) * 17., per); n += a; p *= 2.; per *= 2.; a *= .5; } return s / n; }
float vn2(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(mod(i,per)), h1(mod(i+vec2(1,0),per)), f.x), mix(h1(mod(i+vec2(0,1),per)), h1(mod(i+1.,per)), f.x), f.y); }
float fb2(vec2 q, vec2 per, int o){ vec2 p = q * per; float a = .5, s = 0., n = 0.; for (int i = 0; i < o; i++) { s += a * vn2(p, per); n += a; p *= 2.; per *= 2.; a *= .5; } return s / n; }
/** Grain of a sawn board as height lines of a stretched hill: long arches in the middle, straight lines at the edges. x runs along the board and closes. */
vec3 board(vec2 p, float n, float rings){ float pl = floor(p.y * n), u = fract(p.y * n) - .5, h = h1(vec2(pl, 3.)), k = h1(vec2(pl, 7.)); float x = p.x + h; float w = u + (k - .5) * .7 + .07 * sin(6.2832 * (x + k)) + .05 * (fb2(vec2(x, p.y), vec2(2., n * 2.), 3) - .5); float f = 5.5 * w * w + .32 * cos(6.2832 * (x * 1. + k)) + .5 * (fb2(vec2(x, p.y), vec2(3., 10.), 4) - .5) + .1 * fb2(vec2(x, p.y), vec2(9., 60.), 3); float r = fract(f * rings); return vec3(smoothstep(0., .8, r) * (1. - smoothstep(.86, 1., r)), h, k); }
float line(vec2 p, vec2 o, float an, float bend, float len, float wd){ vec2 d = p - o; d = vec2(cos(an)*d.x + sin(an)*d.y, -sin(an)*d.x + cos(an)*d.y); return (1. - smoothstep(wd * .3, wd, abs(d.y + bend * d.x * d.x))) * (1. - smoothstep(len * .75, len, abs(d.x))); }
vec3 voro(vec2 p, float per){ vec2 i = floor(p), f = fract(p); float d1 = 9., d2 = 9.; float id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), c = mod(i + g, per); vec2 r = g + h2(c) * .9 + .05 - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; id = h1(c + 5.); } else if (d < d2) d2 = d; } return vec3(sqrt(d1), sqrt(d2), id); }
float crack(vec2 p, float per, float w){ vec2 q = p + (fbm(p * 2., per * 2., 4) - .5) * 1.2; vec3 v = voro(q, per); return 1. - smoothstep(0., w, v.y - v.x); }
void put(vec3 c, float rough, float h){ oCol = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), clamp(rough, 0., 1.)); oHeight = vec4(h, 0., 0., 1.); }
`;
// every one returns a multiplier round 1 (paint colour comes from the material) or a full colour
const PAINT = {
  plaster: /* glsl */`vec2 p = vUv; float big = fbm(p*3., 3., 5), fine = fbm(p*48., 48., 4), cr = crack(p*2., 2., .014) * smoothstep(.5,.62,fbm(p*2.+9.,2.,3));
    float trowel = fbm(vec2(p.x*6., p.y*18.) + big*2., 6., 4); vec3 c = vec3(.86 + .16*big + .05*(fine-.5)); c *= mix(vec3(1.), vec3(.97,.95,.9), smoothstep(.45,.75,fbm(p*5.+3.,5.,4))); c *= 1. - .2*cr;
    put(c, .86 + .1*fine, .5*trowel + .22*fine - .3*cr);`,
  concrete: /* glsl */`vec2 p = vUv; float big = fbm(p*4., 4., 5), fine = fbm(p*70., 70., 3); float streak = fbm(vec2(p.x*22., p.y*2.), 22., 4); vec3 v = voro(p*26., 26.); float pit = (1. - smoothstep(.04,.16,v.x)) * step(.72, v.z);
    float seam = 1. - smoothstep(0., .003, abs(fract(p.y*2.) - .5)); vec3 c = vec3(.7 + .32*big + .08*(fine-.5)); c *= 1. - .22*smoothstep(.5,.85,streak); c *= 1. - .4*pit; c *= 1. - .28*seam;
    put(c, .8 + .15*fine, .25*fine + .3*big - .8*pit - .5*seam);`,
  terrazzo: /* glsl */`vec2 p = vUv; vec2 t = p*2.; vec2 tf = fract(t); float id = h1(floor(t)+3.); vec3 c = vec3(.63,.6,.53) * (.93+.12*id); float g = 0.;
    for (int k = 0; k < 3; k++) { float s = float(56 + k*46); vec3 v = voro(p*s + float(k)*7., s); float m = smoothstep(.44-.05*float(k), .34-.05*float(k), v.x) * step(.42, v.z); vec3 col = v.z < .52 ? vec3(.27,.245,.225) : v.z < .78 ? vec3(.8,.77,.69) : v.z < .92 ? vec3(.5,.36,.27) : vec3(.4,.43,.37); c = mix(c, col*(.9+.2*h1(vec2(v.z*91.,2.))), m*.9); g = max(g, m); }
    float e = min(min(tf.x, 1.-tf.x), min(tf.y, 1.-tf.y)); float j = 1. - smoothstep(.004, .009, e); c *= 1. - .55*j; float wear = fbm(p*4.,4.,5); c *= .9 + .16*wear;
    put(c, .26 + .3*wear + .4*j, .05*g - .7*j + .06*id);`,
  redoxide: /* glsl */`vec2 p = vUv; float big = fbm(p*3.,3.,6), f = fbm(p*30.,30.,4), cr = crack(p*3.,3.,.01)*smoothstep(.45,.6,fbm(p*3.+4.,3.,3)); vec3 c = mix(vec3(.24,.055,.035), vec3(.42,.12,.075), big) * (.92 + .16*f); c = mix(c, vec3(.42,.3,.24), .35*smoothstep(.6,.85,fbm(p*6.+2.,6.,4))); c *= 1. - .5*cr; put(c, .3 + .4*big*f + .3*cr, .1*f - .5*cr);`,
  // relief next to nothing: old varnish is smooth, the grain is colour under it
  wood: /* glsl */`vec2 p = vUv; vec3 g = board(p, 4., 3.2); float fib = fb2(p, vec2(5., 170.), 4), pore = smoothstep(.6, .85, fb2(p + .37, vec2(26., 330.), 2)); vec3 c = mix(vec3(.34,.165,.07), vec3(.15,.062,.026), g.x * .62); c *= .8 + .4 * fib; c *= .84 + .32 * g.y; c = mix(c, c * vec3(1.12, .96, .86), g.z); c *= 1. - .22 * pore;
    float e = min(fract(p.y*4.), 1. - fract(p.y*4.)); float seam = 1. - smoothstep(.0, .008, e), ease = 1. - smoothstep(.0, .03, e); c *= 1. - .62*seam; float wear = fb2(p, vec2(5., 7.), 5), hand = smoothstep(.5, .72, wear); c = mix(c, c * 1.22 + .008, hand * .45);
    float sc = max(max(line(p, vec2(.3, .62), .16, .3, .16, .0014), line(p, vec2(.72, .31), -.34, .2, .1, .0012)), line(p, vec2(.55, .9), .5, -.6, .07, .0011)); c = mix(c, vec3(.42, .25, .14), sc * .4);
    put(c, .3 + .1 * fib + .22 * hand + .08 * pore + .25 * sc + .3 * seam, .012 * fib - .04 * sc - .3 * seam - .06 * ease);`,
  bench: /* glsl */`vec2 p = vUv; vec3 g = board(p, 3., 3.4); float fib = fb2(p, vec2(6., 190.), 4); vec3 c = mix(vec3(.44,.25,.115), vec3(.24,.12,.05), g.x * .55); c *= .82 + .36 * fib; c *= .88 + .24 * g.y; float wear = fb2(p, vec2(6., 6.), 5); c = mix(c, c * 1.2 + .015, smoothstep(.48, .75, wear) * .5);
    float sc = 0.; for (int i = 0; i < 9; i++) { float a = h1(vec2(float(i), 1.)); sc = max(sc, line(p, h2(vec2(float(i), 2.)), (a - .5) * 1.1, (h1(vec2(float(i), 5.)) - .5) * 1.4, .04 + .1 * h1(vec2(float(i), 4.)), .0011 + .0008 * a) * (.4 + .6 * a)); } c = mix(c, vec3(.13, .066, .03), sc * .55);
    float e = min(fract(p.y*3.), 1. - fract(p.y*3.)); c *= 1. - .5 * (1. - smoothstep(0., .005, e)); put(c, .4 + .1 * fib + .22 * wear + .1 * sc, .015 * fib - .07 * sc);`,
  steel: /* glsl */`vec2 p = vUv; float a = fbm(vec2(p.x*5., p.y*420.), 420., 3), b = fbm(vec2(p.x*2., p.y*90.)+5., 90., 3), sm = fbm(p*4.,4.,5); float sc = 0.; for (int i = 0; i < 18; i++) { float t = h1(vec2(float(i),6.))*6.28; vec2 d = p - h2(vec2(float(i),7.)); d = vec2(cos(t)*d.x+sin(t)*d.y, -sin(t)*d.x+cos(t)*d.y); sc = max(sc, (1.-smoothstep(.0004,.0012,abs(d.y+d.x*d.x*.6))) * step(abs(d.x), .02+.1*h1(vec2(float(i),8.)))); }
    vec3 c = vec3(.92 + .08*a - .04*smoothstep(.5,.85,sm)); put(c, .52 + .35*a + .14*smoothstep(.45,.85,sm) + .08*sc, .16*a + .1*b - .1*sc);`,
  asphalt: /* glsl */`vec2 p = vUv; vec3 v = voro(p*90.,90.); float big = fbm(p*3.,3.,5); vec3 c = vec3(.16,.155,.15)*(.7+.6*big); c = mix(c, vec3(.34,.32,.3)*(.6+.8*v.z), smoothstep(.42,.25,v.x)*.6); c = mix(c, vec3(.42,.34,.26), smoothstep(.55,.85,fbm(p*5.+8.,5.,5))*.55); put(c, .85, .5*(1.-v.x) + .3*big);`,
  paver: /* glsl */`vec2 p = vUv*vec2(6.,12.); p.x += .5*mod(floor(p.y),2.); vec2 i = floor(p), f = fract(p); vec2 e = min(f, 1.-f)*vec2(1.,.5); float m = smoothstep(.01,.045,min(e.x,e.y)); float id = h1(mod(i,vec2(6.,12.))); float n = fbm(vUv*50.,50.,4); vec3 c = mix(vec3(.2,.16,.13), mix(vec3(.46,.4,.34), vec3(.44,.3,.24), step(.62,id))*(.82+.3*id), m); c *= .75+.45*fbm(vUv*4.,4.,5); c *= .9+.2*n; put(c, .88, m*.8 + .2*n + .2*id*m);`,
  cloth: /* glsl */`vec2 p = vUv*160.; float a = sin(p.x*6.2832), b = sin(p.y*6.2832); float w = max(a*step(0.,sin((p.x+p.y)*3.14159)), b); float n = fbm(vUv*8.,8.,5); put(vec3(.84+.1*w+.14*n), .92, .3*w + .3*n);`,
  metalpaint: /* glsl */`vec2 p = vUv; float n = fbm(p*46.,46.,4) + .12*fbm(p*3.,3.,3), chip = smoothstep(.84,.86,n), rim = smoothstep(.825,.84,n)-chip; float worn = fbm(p*4.+7.,4.,5); float f = fbm(p*40.,40.,3); vec3 c = vec3(.86+.12*f+.12*worn); c = mix(c, vec3(.34,.17,.1)*(.7+.5*f), chip); c = mix(c, vec3(.55,.42,.34), rim*.5); put(c, .55 + .35*chip + .12*f, -.7*chip + .1*f);`,
  leather: /* glsl */`vec2 p = vUv; float a = fbm(p*60.,60.,4), sw = fbm(p*vec2(6.,9.)+fbm(p*5.,5.,3)*2.,90.,5); vec3 c = vec3(.82+.4*sw); put(c, .8 + .5*fbm(p*9.,9.,5), .12*a);`,
  paper: /* glsl */`vec2 p = vUv; float f = fbm(p*vec2(90.,120.),360.,3), b = fbm(p*3.,3.,5); put(vec3(.95+.05*f-.06*b), .95, .3*f + .5*b);`,
  noise: /* glsl */`vec2 p = vUv; oCol = vec4(fbm(p*4.,4.,6), fbm(p*8.+3.,8.,6), fbm(p*32.,32.,4), h1(floor(p*uN))); oHeight = vec4(0.);`,
};
const RELIEF = { plaster: 1.4, concrete: 1.8, terrazzo: 0.5, redoxide: 0.6, wood: 1.2, bench: 1.3, steel: 0.35, asphalt: 2.4, paver: 3, cloth: 1.6, metalpaint: 1.6, leather: 0.7, paper: 0.35 };

export function paintSurfaces(renderer, phone) {
  const out = {}; const quad = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const vs = 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const normalMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, uniforms: { t: { value: null }, k: { value: 1 }, n: { value: 1 } }, depthTest: false, depthWrite: false,
    fragmentShader: 'precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform float k, n; void main(){ vec2 e = vec2(1. / n, 0.); float a = texture(t, vUv - e.xy).r - texture(t, vUv + e.xy).r, b = texture(t, vUv - e.yx).r - texture(t, vUv + e.yx).r; o = vec4(normalize(vec3(a * k * 3., b * k * 3., 1.)) * .5 + .5, 1.); }' });
  const mesh = new THREE.Mesh(quad, normalMat); mesh.frustumCulled = false; const old = renderer.getRenderTarget();
  for (const [name, body] of Object.entries(PAINT)) {
    const big = ['wood', 'bench', 'plaster', 'concrete', 'terrazzo', 'steel'].includes(name); const n = name === 'noise' ? 512 : (name === 'wood' || name === 'bench' ? 2048 : big ? 1024 : 512) / (phone && big ? 2 : 1);
    const rt = new THREE.WebGLRenderTarget(n, n, { count: 2, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    rt.textures[1].format = THREE.RedFormat; rt.textures[1].type = THREE.HalfFloatType; const t = rt.textures[0]; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = phone ? 4 : 8;
    for (const x of rt.textures) x.wrapS = x.wrapT = THREE.RepeatWrapping;
    mesh.material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: LIB + `void main(){ ${body} }`, uniforms: { uN: { value: n } }, depthTest: false, depthWrite: false });
    renderer.setRenderTarget(rt); renderer.render(mesh, cam); mesh.material.dispose();
    if (RELIEF[name]) { const nr = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); nr.texture.wrapS = nr.texture.wrapT = THREE.RepeatWrapping; nr.texture.anisotropy = 4;
      normalMat.uniforms.t.value = rt.textures[1]; normalMat.uniforms.k.value = RELIEF[name]; normalMat.uniforms.n.value = n; mesh.material = normalMat; renderer.setRenderTarget(nr); renderer.render(mesh, cam); out[name + 'N'] = nr.texture; }
    out[name] = t;
  }
  normalMat.dispose(); renderer.setRenderTarget(old); return out;
}

/** A picture drawn by hand on a canvas (dial, newspaper, notebook, notices). */
export function canvasTexture(w, h, draw, { mip = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = aniso; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.userData = { g, w, h }; return t;
}
