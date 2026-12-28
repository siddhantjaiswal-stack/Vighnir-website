export default /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 h22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float fbm3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s/.875;}
vec3 voro(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;vec2 id=vec2(0);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=h22(n+g);vec2 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=n+g;}else if(d<b)b=d;}
 return vec3(sqrt(a),sqrt(b),h21(id+.5));}
float scratch(vec2 p,float n,float w){float s=0.;for(float i=0.;i<n;i++){vec2 c=h22(vec2(i,3.7))*2.-1.;float a=h11(i*1.7)*6.283;vec2 q=p-c;q=vec2(cos(a)*q.x+sin(a)*q.y,-sin(a)*q.x+cos(a)*q.y);
 q.y+=.004*sin(q.x*7.+i);float l=.04+.26*h11(i+9.);float k=smoothstep(w*(.5+h11(i+4.)),0.,abs(q.y))*smoothstep(l,l*.6,abs(q.x));s=max(s,k*(.35+.65*h11(i+2.)));}return s;}
`;
