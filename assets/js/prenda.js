/* Motor 3D de las prendas: WebGL2 sin librerías. Carga la tela simulada (assets/3d/*.cx) y dibuja costuras, franjas,
   botones y logo con la posición de reposo de cada punto. Se explica en docs/prenda.md. */
const VS_COMUN = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aR; layout(location=2) in vec3 aN; layout(location=3) in float aC;
uniform mat4 uVP, uLuz; uniform vec2 uGiro; uniform float uT, uBrisa; uniform int uParte;
vec3 gira(vec3 v){ return vec3(uGiro.x*v.x+uGiro.y*v.z, v.y, -uGiro.y*v.x+uGiro.x*v.z); }
vec3 mueve(){ vec3 p=aP; if(uParte<2){ float suelto=uParte==0?smoothstep(1.25,.74,aR.y)+smoothstep(.22,.5,abs(aR.x)):smoothstep(.9,.1,aR.y);
  p.z+=sin(uT*1.5+aR.y*7.+aR.x*5.)*.0035*suelto*uBrisa; p.x+=sin(uT*1.1+aR.y*5.)*.0022*suelto*uBrisa; } return p; }`;
const VS = VS_COMUN + `
out vec3 vR, vN, vW; out vec4 vL; out float vC;
void main(){ vec3 w=gira(mueve()); vR=aR; vN=gira(aN); vW=w; vC=aC; vL=uLuz*vec4(w+vN*.004,1.); gl_Position=uVP*vec4(w,1.); }`;
const VS_S = VS_COMUN + `
out vec3 vR; void main(){ vR=aR; gl_Position=uLuz*vec4(gira(mueve()),1.); }`;
/* Cortes de la tela (dobladillo, puños, escote): los usan el color y la sombra */
const CORTES = `
uniform int uParte, uCuello, uCorta; uniform float uManga, uLargo, uHolgura, uTapa; uniform vec4 uCose; // avance, arriba, abajo, modo (0 color, 1 aparece)
const vec3 S=vec3(.172,1.388,-.004), C=vec3(.312,1.135,.008), M=vec3(.392,.905,.062);
float brazo(vec3 r, out vec3 eje){ r.x=abs(r.x); vec3 d=(uCorta==1?vec3(.375,1.170,.008):C)-S; float l=length(d), t=dot(r-S,d)/dot(d,d); eje=S+d*max(t,0.); if(uCorta==1||t<1.) return t*l; vec3 e=M-C; float m=length(e), u=max(0.,dot(r-C,e)/dot(e,e)); eje=C+e*u; return l+u*m; }
/* costura de la sisa: >0 es manga */
float sisa(vec3 r, float t, vec3 eje){ float ax=abs(r.x), R=(uCorta==1?.084:.081-.054*t)+uHolgura; return mix((ax-(uCorta==1?.207:.206)-uHolgura)-(length(vec3(ax,r.yz)-eje)-R), ax-(.183+(1.44-r.y)*.140), smoothstep(1.17,1.25,r.y)); }
float escote(vec3 r){ vec3 q=(r-vec3(0.,1.492,.012))/vec3(.084,.070,.098); q.xz*=1.-clamp((r.y-1.468)*6.,0.,.35); q.y=min(q.y,0.); float d=(length(q)-1.)*.078; if(uCuello==1&&r.z>-.01) d=min(d,(1.345+abs(r.x)*1.75-r.y)*.496); return d; }
float ruido(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float frente(vec3 r){ float a=atan(r.x,r.z+.0001); return mix(uCose.y+.03,uCose.z-.03,uCose.x)+.010*abs(fract(a*7.)*2.-1.); }`;
const FS_S = `#version 300 es
precision highp float; precision highp int; in vec3 vR; ${CORTES}
void main(){ if(uParte==0){ vec3 e; float t=brazo(vR,e); if(vR.y<uLargo||escote(vR)<0.||(t>uManga&&sisa(vR,t,e)>0.)) discard; } if(uParte==1&&(vR.y<uLargo||vR.y>uTapa)) discard; if(uParte<2&&uCose.w>.5&&vR.y<frente(vR)) discard; if(uParte==2&&uCose.w>.5&&uCose.x<.06) discard; }`;
const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 vR, vN, vW; in vec4 vL; in float vC; out vec4 sal;
uniform sampler2DShadow uSombra; uniform sampler2D uL1, uL2; uniform vec3 uOjo, uSol, uCielo, uHilo;
uniform vec3 uC[4], uA[4]; uniform ivec2 uPat; uniform ivec4 uDet; // uDet: cierre, bolsillo, reflectivo, puño
uniform vec4 uR1, uR2; uniform ivec3 uLogo; // rectángulos del logo (pecho y espalda); activo1, activo2, bordado
${CORTES}
float alt; // relieve acumulado
float linea(float d, float g){ float w=max(fwidth(d),1e-6); return 1.-smoothstep(g-w,g+w,abs(d)); }
float paso(float d){ float w=max(fwidth(d)*.75,1e-6); return smoothstep(-w,w,d); }
float hilv(float d, float s){ float f=fwidth(s*160.); return linea(d,.00085)*mix(smoothstep(.12,.2,fract(s*160.))*smoothstep(.88,.8,fract(s*160.)),.6,clamp(f*1.6-.3,0.,1.)); }
/* costura: surco + pespunte paralelo */
vec4 cose(float d, float s){ float g=linea(d,.0011), p=hilv(abs(d)-.0052,s); alt-=g*.0016; alt+=p*.0005; return vec4(g,p,0.,0.); }
vec3 dibujo(int k, vec3 r, vec3 c1, vec3 c2, vec3 c3, float esManga, float tm, vec3 eje, float lat){
  vec3 c=mix(c1,c2,esManga); float x=r.x, y=r.y, ax=abs(x);
  if(k==1){ float d=y-(1.292+ax*.22+(r.z>0.?0.:.02)); c=mix(c,c3,paso(d)*(1.-esManga)); c=mix(c,c3,esManga*(1.-paso(tm-.055))); }
  else if(k==2){ float z=r.z-eje.z; float f=0.; { float zz=abs(z)<.01025?z:abs(z)-.0205; f=paso(.0052-abs(zz)); } vec3 fuera=vec3(ax,y,r.z)-eje; f*=step(0.,fuera.x+fuera.y*.4)*esManga; c=mix(c,c3,f);
    float sb=max(0.,y-1.15); float p=paso(ax-(.166-.030*cos((y-1.0)*7.5)+sb*sb*3.4)); c=mix(c,c3,p*(1.-esManga)*step(y,1.27)); }
  else if(k==3){ float g=smoothstep(1.24,.86,y); if(esManga>.5) g=smoothstep(.02,uManga*.98,tm); float yy=esManga>.5?tm:y, n=fract(yy*62.), a=fwidth(yy*62.); float t=smoothstep(n-a,n+a,g*1.06-.03); c=mix(c,c3,mix(t,g,clamp(a*1.5-.2,0.,1.))); }
  else if(k==4){ float f=paso(.030-abs(y-1.185))+paso(.0045-abs(y-1.236))+paso(.0045-abs(y-1.134)); c=mix(c,c3,clamp(f,0.,1.)*(1.-esManga)); f=paso(.018-abs(tm-.10)); c=mix(c,c3,f*esManga*step(.01,tm)); }
  else if(k==5){ vec2 q=vec2(atan(x,r.z)*.17,y); if(esManga>.5) q=vec2(lat*.075,tm); q*=26.; q.x+=.5*mod(floor(q.y),2.); vec2 h=fract(q)-.5; float a=(h.x+h.y)*.707,b=(h.x-h.y)*.707; float f=max(paso(.045-abs(a))*step(abs(b),.27),paso(.045-abs(b))*step(abs(a),.27)); c=mix(c,c3,f); }
  else if(k==6){ float s=(r.z>0.?1.:-1.); float d=x*s*1.0-(y-1.12)*.62; float f=paso(.047-abs(d)); float g=paso(.0055-abs(d+.068)); c=mix(c,c3,max(f,g)*(1.-esManga)); }
  return c; }
vec4 decal(sampler2D t, vec4 q, vec3 r, float s){ vec2 u=vec2((r.x*s-q.x)/q.z,(r.y-q.y)/q.w)*.5+.5; vec2 dx=dFdx(u),dy=dFdy(u); if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return vec4(0.); return textureGrad(t,vec2(u.x,1.-u.y),dx*.7,dy*.7); }
float sombra(vec3 N){ vec3 q=vL.xyz/vL.w*.5+.5; float b=.0016+.004*(1.-max(dot(N,uSol),0.)), s=0.; float g=ruido(gl_FragCoord.xy)*6.28; vec2 e=vec2(cos(g),sin(g))*.0040, o=vec2(-e.y,e.x); q.z-=b; s=texture(uSombra,vec3(q.xy+e,q.z))+texture(uSombra,vec3(q.xy-e,q.z))+texture(uSombra,vec3(q.xy+o,q.z))+texture(uSombra,vec3(q.xy-o,q.z)); e=(e+o)*.36; o=vec2(-e.y,e.x); s+=texture(uSombra,vec3(q.xy+e,q.z))+texture(uSombra,vec3(q.xy-e,q.z))+texture(uSombra,vec3(q.xy+o,q.z))+texture(uSombra,vec3(q.xy-o,q.z)); return s*.125; }
void main(){
  vec3 r=vR, eje=S; float tm=0., esManga=0., dentro=gl_FrontFacing?0.:1., brillo=0., re=0.; alt=0.; vec3 N=normalize(vN); vec3 c, prev;
  bool nuevo=true; float borde=0.;
  if(uParte<2){ float f=frente(r); nuevo=r.y>f; borde=(uCose.x>0.&&uCose.x<1.)?1.-smoothstep(.0012,.0034,abs(r.y-f)):0.;
    if(!nuevo&&uCose.w>.5){ float baja=f-r.y, l=fract(r.y*105.+sin(atan(r.x,r.z)*3.)*.15); if(baja>.34*(1.-uCose.x*.3)||l>mix(.34,.06,baja/.34)||ruido(floor(vec2(r.y*105.,atan(r.x,r.z)*5.)))<baja*2.6) discard; } }
  else { nuevo=uCose.x>.07; if(!nuevo&&uCose.w>.5) discard; }
  if(uParte==0){
    float dn=escote(r), dh=r.y-uLargo; tm=brazo(r,eje); float ax=abs(r.x), ds=sisa(r,tm,eje);
    esManga=paso(ds); if(dn<0.||dh<0.||(ds>0.&&tm>uManga)) discard;
    float dp=ds>-.01?uManga-tm:1.; bool fr=r.z>0.; float ang=atan(r.z-eje.z,length(r.xy*vec2(sign(r.x),1.)-eje.xy)*(ax>eje.x?1.:-1.));
    vec3 c3=nuevo?uC[2]:uA[2]; c=dibujo(nuevo?uPat.x:uPat.y,r,nuevo?uC[0]:uA[0],nuevo?uC[1]:uA[1],c3,esManga,tm,eje,ang);
    float cu=0.; if(uCuello<2){ cu=paso(.0175-dn); float a=atan(r.x,r.z)*(uCuello==1&&fr?0.:1.)*95.+(uCuello==1&&fr?r.y*620.:0.); alt+=cu*(.0008+.0005*sin(a)*clamp(1.5-fwidth(a),0.,1.)); } 
    float pn=uDet.w==1?.052:.0; float pu=pn>0.?paso(pn-dp):0.; if(pn>0.){ float a=ang*30.; alt+=pu*.0008*sin(a)*clamp(1.5-fwidth(a),0.,1.); }
    c=mix(c,c3,max(cu,pu));
    vec4 q=vec4(0.); q=max(q,cose(ds,r.y+r.z)); if(uCuello<2) q=max(q,cose(dn-.0175,r.x+r.z)); q=max(q,vec4(0.,max(hilv(dh-.021,r.x+r.z),hilv(dh-.0245,r.x+r.z)),0.,0.)); if(pn>0.) q=max(q,cose(dp-pn,ang*.06)); else q=max(q,vec4(0.,hilv(dp-.019,ang*.09),0.,0.));
    if(ax>.15&&ds<0.&&r.y<1.2) q=max(q,vec4(linea(r.z-.002,.0009),0.,0.,0.));
    if(ax>.06&&r.y>1.36&&ds<0.) q=max(q,vec4(linea(r.z+.012,.0009),0.,0.,0.));
    if(uPat.x==1){ float d=r.y-(1.292+ax*.22+(fr?0.:.02)); if(ds<0.) q=max(q,cose(d,r.x)); }
    if(fr&&uDet.x>0){ float x=r.x;
      if(uDet.x==1&&r.y>1.245){ float m=paso(.0165-abs(x)); alt+=m*.0012; q=max(q,cose(abs(x)-.0165,r.y)*step(1.255,r.y)); float am=alt; vec4 hz=cose(r.y-1.249,x); alt=mix(am,alt,m); q=max(q,hz*m); }
      if(uDet.x==2) { alt+=paso(.0175-abs(x))*.0010; q=max(q,cose(abs(x)-.0175,r.y)); }
      if(uDet.x==3) { float d=x-.078+max(0.,r.y-1.3)*.18; alt+=paso(-d)*.0012; q=max(q,cose(d,r.y)); }
      if(uDet.x==4){ float m=paso(.0062-abs(x)), z=step(.5,fract(r.y*230.+step(0.,x)*.5)); float a=clamp(1.4-fwidth(r.y*230.),0.,1.); c=mix(c,mix(vec3(.05),vec3(.32),z*a+.4*(1.-a)),m); brillo=max(brillo,m*.6); alt+=m*(z*a*.0006-.001); q=max(q,cose(abs(x)-.0135,r.y)); }
      if(uDet.x<4){ float sep=uDet.x==1?.052:.088, y0=uDet.x==1?1.268:uLargo+.085, cx=uDet.x==3?.050:0.; float px=uDet.x==3?abs(x+.004)-cx:x; float yy=r.y-y0; float n=floor(yy/sep+.5); if(yy>-.02&&(uDet.x!=1||n<3.)&&(uDet.x!=3||r.y<1.34)&&r.y<1.41){ vec2 b=vec2(px,yy-n*sep); float l=length(b), m=paso(.0062-l); c=mix(c,mix(c,vec3(.93,.92,.89),.86),m); alt+=m*(.0022-.0009*smoothstep(.0035,.0048,l)); vec2 o=abs(b)-.0014; c=mix(c,vec3(.12),paso(.0007-length(o))*m); brillo=max(brillo,m*.55); q*=1.-m; } } }
    if(fr&&uDet.y>0){ vec2 b=uDet.y==1?vec2(r.x-.088,r.y-1.215):vec2(abs(r.x)-.104,r.y-(uLargo+.108)), h=uDet.y==1?vec2(.046,.053):vec2(.063,.068); vec2 e=abs(b)-h; float d=length(max(e,0.))+min(max(e.x,e.y),0.); float corte=(b.y>0.)?0.:max(0.,abs(b.x)+(-b.y)-h.x-h.y+.018)*.7; d=max(d,corte>0.?corte:-1.); alt+=paso(-d)*.0014; q=max(q,vec4(linea(d,.0010)*.8,hilv(d+.0045,b.x+b.y),0.,0.)); q=max(q,vec4(0.,hilv(b.y-h.y+.018,b.x)*step(d,-.004),0.,0.)); }
    if(uDet.z==1){ float f=max(paso(.026-abs(r.y-.985)),paso(.026-abs(r.y-.865)))*(1.-esManga); f=max(f,(paso(.022-abs(tm-.225))+paso(.022-abs(tm-.375)))*esManga); vec2 u=vec2(r.x+r.z,r.y+tm*esManga)*300.; float g=.5+.5*sin(u.x)*sin(u.y); c=mix(c,vec3(.60,.62,.64)+.08*g*clamp(1.5-fwidth(u.x),0.,1.),f); re=f; brillo=max(brillo,f*.8); alt+=f*.0006; }
    vec4 l=vec4(0.); if(fr&&uLogo.x==1) l=decal(uL1,uR1,r,1.); if(!fr&&uLogo.y==1) l=decal(uL2,uR2,r,-1.); l.a*=1.-dentro; if(l.a>.004&&ds<0.){ vec3 lc=l.rgb/max(l.a,.001); lc=lc*lc; float bd=float(uLogo.z)*l.a; if(uLogo.z==1){ float s=(r.x+r.y*1.35)*900., a=clamp(1.6-fwidth(s),0.,1.); lc*=.90+.16*sin(s)*a; alt+=l.a*(.0014+.0003*sin(s)*a); brillo=max(brillo,l.a*.30); } c=mix(c,lc,l.a*(nuevo?1.:0.)); q*=1.-l.a; }
    float lum=dot(c,vec3(.3,.6,.1)); c=mix(c,c*.35,q.x*.75*(1.-re)); c=mix(c,lum>.35?c*.72:c*1.5+.035,q.y*.75);
  } else if(uParte==1){
    float dh=r.y-uLargo; if(dh<0.||r.y>uTapa) discard; vec3 k1=uC[3],k0=uA[3]; float ax=abs(r.x); float lx=ax-(.176-(.94-r.y)*.02);
    if(uPat.x==2||uPat.x==3||uPat.x==6){ float f=paso(.0065-abs(r.z-.014))+paso(.0065-abs(r.z+.014)); f*=step(.135,ax); k1=mix(k1,uC[2],clamp(f,0.,1.)); }
    c=nuevo?k1:k0; vec4 q=cose(r.z*step(.1,ax)+(1.-step(.1,ax)),r.y); q=max(q,vec4(0.,hilv(dh-.028,r.x+r.z),0.,0.)); if(uDet.z==1){ float f=paso(.026-abs(r.y-.40)); c=mix(c,vec3(.62,.64,.66),f); brillo=f*.8; re=f; }
    if(r.z>0.){ float d=(ax-.098)*.75+(r.y-.985)*.62; if(r.y<1.03&&r.y>.86&&ax>.09) q=max(q,cose(d-.012,r.y)); q=max(q,vec4(linea(r.x,.0010)*step(.80,r.y),0.,0.,0.)); }
    c=mix(c,c*.35,q.x*.7*(1.-re)); float lum=dot(c,vec3(.3,.6,.1)); c=mix(c,lum>.35?c*.72:c*1.5+.035,q.y*.7);
  } else {
    c=nuevo?uC[2]:uA[2]; float s=r.y; float e=min(min(r.x,1.-r.x)*.38,uCuello==2?1.-s:1.-s)*.09; float q=hilv(e-.0045,r.x*.38); float lum=dot(c,vec3(.3,.6,.1)); c=mix(c,lum>.35?c*.72:c*1.5+.035,q*.7); dentro*=.4;
  }
  // tejido
  vec2 tj=(uParte==2?vec2(r.x*.40,r.y*.09):vec2(r.x+r.z*.6,r.y))*1500.; float fd=clamp(1.3-max(fwidth(tj.x),fwidth(tj.y))*.5,0.,1.); float pt=sin(tj.x)*sin(tj.y+sin(tj.x*.5)*.8); alt+=pt*.00010*fd; c*=1.+pt*.05*fd;
  // relieve → normal
  vec3 dx=dFdx(vW), dy=dFdy(vW); if(dentro>.5) N=-N; vec3 a1=cross(dy,N), a2=cross(N,dx); float det=dot(dx,a1); vec3 gr=sign(det)*(dFdx(alt)*a1+dFdy(alt)*a2); vec3 B=normalize(max(abs(det),1e-12)*N-clamp(1.,0.,1.)*gr); N=normalize(mix(N,B,.85));
  vec3 V=normalize(uOjo-vW); float nl=dot(N,uSol), s=sombra(N), nv=max(dot(N,V),0.);
  float cav=mix(1.,.55+.45*smoothstep(-.9,.5,vC),.85); float ao=cav*(1.-dentro*.62);
  vec3 luz=vec3(1.,.965,.92)*1.95*pow(clamp((nl+.10)/1.10,0.,1.),1.25)*mix(.06,1.,s);
  float ar=N.y*.5+.5; luz+=mix(uCielo*.55+.16,uCielo*.35+.72,ar)*.62*ao;
  vec3 R2=normalize(vec3(-.75,.25,-.55)); luz+=vec3(.9,.95,1.)*.55*pow(clamp(dot(N,R2)*.5+.5,0.,1.),3.)*ao;
  vec3 k=c*luz*.44; float fr=pow(1.-nv,3.2); k+=(c*.5+.04)*fr*.42*ao*(.35+.65*s); // vello de la tela a contraluz
  vec3 Hh=normalize(uSol+V); k+=brillo*pow(max(dot(N,Hh),0.),28.)*s*.9+re*(.16+.35*pow(nv,6.));
  k+=c*pow(max(dot(N,Hh),0.),9.)*.10*s;
  if(borde>0.) k=mix(k,uHilo*1.5,borde); if(!nuevo&&uCose.w>.5) k=uHilo*(.55+.6*max(nl,0.));
  k=k/(1.+max(k.r,max(k.g,k.b))*.10); sal=vec4(pow(clamp(k,0.,1.),vec3(1./2.2)),1.); }`;
const VS_P = `#version 300 es
layout(location=0) in vec2 aQ; uniform mat4 uVP, uLuz; uniform vec4 uPl; uniform int uSuelo; out vec4 vL; out vec2 vQ; void main(){ vQ=aQ; vec3 w=uSuelo==1?vec3(aQ.x*1.1,uPl.x,aQ.y*1.1):vec3(aQ.x*2.4,aQ.y*2.4+.8,uPl.y); vL=uLuz*vec4(w,1.); gl_Position=uVP*vec4(w,1.); }`;
const FS_P = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; in vec4 vL; in vec2 vQ; out vec4 sal; uniform sampler2DShadow uSombra; uniform float uFuerza; uniform vec3 uTono;
void main(){ vec3 q=vL.xyz/vL.w*.5+.5; float s=0., g=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.28; for(int i=0;i<18;i++){ float a=float(i)*2.4+g, l=sqrt((float(i)+.5)/18.)*.030; s+=texture(uSombra,vec3(q.xy+vec2(cos(a),sin(a))*l,q.z-.002)); } float a=(1.-s/18.)*uFuerza*smoothstep(1.,.55,length(vQ)); sal=vec4(uTono*a,a); }`;

/* ---------- Matrices ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const mirar = (o, c) => { const z = unit(resta(o, c)), x = unit(cruz([0, 1, 0], z)), y = cruz(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -punto(x, o), -punto(y, o), -punto(z, o), 1]); };
export const lineal = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

/* ---------- Archivo .cx ---------- */
async function leer(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url);
  const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), l = b[0] | b[1] << 8 | b[2] << 16 | b[3] << 24, cab = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + l))), out = {}; let o = 4 + l;
  const plano = (n) => { const v = new Int32Array(n); let a = 0; for (let i = 0; i < n; i++) { const z = b[o + i] << 8 | b[o + n + i]; a = (a + (z >>> 1 ^ -(z & 1))) << 16 >> 16; v[i] = a; } o += n * 2; return v; };
  for (const { id, n, m } of cab.partes) {
    const f = [0, 1, 2, 3, 4, 5].map(() => plano(n)), cav = new Int8Array(b.buffer, o, n); o += n;
    const ind = new Uint16Array(m); let a = 0; for (let i = 0; i < m; i++) { const z = b[o + i] << 8 | b[o + m + i]; a = (a + (z >>> 1 ^ -(z & 1))) << 16 >> 16; ind[i] = a; } o += m * 2;
    const V = new Float32Array(n * 10); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const r0 = f[k][i] / 12000; V[i * 10 + 3 + k] = r0; V[i * 10 + k] = f[k + 3][i] / 12000 + (id === 'tela' ? r0 : 0); }
    for (let t = 0; t < m; t += 3) { const [A, B, C] = [ind[t] * 10, ind[t + 1] * 10, ind[t + 2] * 10], u = [V[B] - V[A], V[B + 1] - V[A + 1], V[B + 2] - V[A + 2]], w = [V[C] - V[A], V[C + 1] - V[A + 1], V[C + 2] - V[A + 2]], N = cruz(u, w); for (const q of [A, B, C]) for (let k = 0; k < 3; k++) V[q + 6 + k] += N[k]; }
    for (let i = 0; i < n; i++) { const q = i * 10 + 6, h = Math.hypot(V[q], V[q + 1], V[q + 2]) || 1; V[q] /= h; V[q + 1] /= h; V[q + 2] /= h; V[i * 10 + 9] = cav[i] / 127; }
    out[id] = { V, ind, m };
  }
  return out;
}

const MANGA = { corta: [.215, .755, 1, 0], larga: [.515, .745, 0, .002], casaca: [.520, .775, 0, .013] }, BAJO = { pantalon: .055, short: .555 };
const CUELLO = { redondo: 0, v: 1, polo: 2, alto: 3 }, CIERRE = { nada: 0, polo: 1, botones: 2, chef: 3, cierre: 4 }, BOLSILLO = { nada: 0, pecho: 1, bajos: 2 };
const PATRON = { liso: 0, bloque: 1, franjas: 2, degrade: 3, rayas: 4, puntada: 5, diagonal: 6 };

/** Devuelve null si no hay WebGL2 o si lo dibuja el procesador (salvo `forzar`). */
export function crear(lienzo, { base, version = '', forzar = false, alPerder = () => {} }) {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !forzar, preserveDrawingBuffer: false });
  if (!gl) return null;
  const inf = gl.getExtension('WEBGL_debug_renderer_info'); if (!forzar && inf && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(inf.UNMASKED_RENDERER_WEBGL))) return null;
  const programa = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); p[t] = h; } gl.linkProgram(p); return p; };
  const progs = [programa(VS, FS), programa(VS_S, FS_S), programa(VS_P, FS_P)]; let U = null;
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const listo = () => { if (U) return true; if (par && !progs.every((p) => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR))) return false;
    U = progs.map((p) => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]) || gl.getShaderInfoLog(p[gl.VERTEX_SHADER]) || gl.getProgramInfoLog(p)); const c = {}; return new Proxy(c, { get: (o, k) => k in o ? o[k] : (o[k] = gl.getUniformLocation(p, k)) }); }); return true; };
  const TS = 1536, ts = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, ts); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, TS, TS);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, ts, 0); gl.drawBuffers([gl.NONE]);
  const texturas = [1, 2].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; });
  const vaoP = gl.createVertexArray(); gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const cache = {}, mallas = {};
  const pedir = (n) => cache[n] ||= leer(`${base}assets/3d/${n}.cx${version}`).then((d) => { mallas[n] = {}; for (const [id, { V, ind, m }] of Object.entries(d)) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 1, 36]].forEach(([l, t, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, t, gl.FLOAT, false, 40, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW); mallas[n][id] = { v, m }; } gl.bindVertexArray(null); }).catch((e) => { delete cache[n]; throw e; });
  const E = { cfg: null, ant: null, cose: 1, modo: 0, giro: 0, incl: .04, x: 0, y: 0, zoom: 1, foco: null, marco: null, zs: null, centro: 1.1, suave: 1, t: 0, brisa: 1, logo: [0, 0, 0], r1: [.082, 1.235, .042, .042], r2: [0, 1.22, .11, .11], pared: .17, suelo: 0, cielo: [1, 1, 1], tono: [0, 0, 0], hilo: lineal('#ff5f00') };
  const plano = (c) => new Float32Array(['cuerpo', 'manga', 'detalle', 'abajo'].flatMap((k) => c.lin[k]));
  const sol = unit([.52, .68, .62]);
  function dibujar() {
    const c = E.cfg; if (!c || !listo()) return false; const [m, b] = [c.arriba && mallas[c.arriba], c.abajo && mallas[c.abajo]]; if ((c.arriba && !m) || (c.abajo && !b)) return false;
    const partes = []; if (b) partes.push([1, b.tela]); if (m) { partes.push([0, m.tela]); const k = m[c.cuello]; if (k) partes.push([2, k]); }
    const A = 1.53, Z = b ? BAJO[c.abajo] : MANGA[c.arriba][1] - .02; E.zs = E.zs == null ? Z : E.zs + (Z - E.zs) * E.suave; E.centro = (A + E.zs) / 2; const cen = E.foco ?? E.centro;
    const w = lienzo.width, h = lienzo.height, asp = w / h, fov = .40, [mx, my, mw, mh] = E.marco || [w / 2, h / 2, w, h], dist = Math.max((A - E.zs) * 1.09 * h / mh, 1.0 * h / mw) / (2 * Math.tan(fov / 2)) / E.zoom + .15; E.x = mx / w * 2 - 1; E.y = 1 - my / h * 2;
    const ojo = [0, cen + Math.sin(E.incl) * dist, Math.cos(E.incl) * dist], f = 1 / Math.tan(fov / 2), n = .1, q = 30, P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -E.x, -E.y, (q + n) / (n - q), -1, 0, 0, 2 * q * n / (n - q), 0]), VP = mul(P, mirar(ojo, [0, cen, 0]));
    const R = .98, LV = mirar([sol[0] * 3, .8 + sol[1] * 3, sol[2] * 3], [0, .8, 0]), LP = new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 2.6, 0, 0, 0, -3 / 2.6, 1]), L = mul(LP, LV), g = [Math.cos(E.giro), Math.sin(E.giro)];
    const [man, lar, cor, hol] = MANGA[c.arriba] || [0, 0, 0, 0], cose = [E.cose, A, Z, E.modo];
    const comun = (u, p) => { gl.uniformMatrix4fv(u.uLuz, false, L); gl.uniform2fv(u.uGiro, g); gl.uniform1f(u.uT, E.t); gl.uniform1f(u.uBrisa, E.brisa); gl.uniform1i(u.uParte, p); gl.uniform1i(u.uCuello, CUELLO[c.cuello] ?? 0); gl.uniform1i(u.uCorta, cor); gl.uniform1f(u.uManga, man); gl.uniform1f(u.uHolgura, hol); gl.uniform1f(u.uTapa, c.arriba ? lar - .006 : 9); gl.uniform1f(u.uLargo, p === 1 ? BAJO[c.abajo] : lar); gl.uniform4fv(u.uCose, cose); };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, TS, TS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(progs[1]); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
    for (const [p, k] of partes) { comun(U[1], p); gl.bindVertexArray(k.v); gl.drawElements(gl.TRIANGLES, k.m, gl.UNSIGNED_SHORT, 0); } gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ts); texturas.forEach((t, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    if (E.pared || E.suelo) { gl.useProgram(progs[2]); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const u = U[2]; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uLuz, false, L); gl.uniform1i(u.uSombra, 0); gl.uniform3fv(u.uTono, E.tono); gl.uniform4f(u.uPl, Z - .01, -.46, 0, 0); gl.bindVertexArray(vaoP); if (E.pared) { gl.uniform1i(u.uSuelo, 0); gl.uniform1f(u.uFuerza, E.pared); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.disable(gl.BLEND); gl.depthMask(true); }
    gl.useProgram(progs[0]); const u = U[0]; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1i(u.uSombra, 0); gl.uniform1i(u.uL1, 1); gl.uniform1i(u.uL2, 2); gl.uniform3fv(u.uOjo, ojo); gl.uniform3fv(u.uSol, sol); gl.uniform3fv(u.uCielo, E.cielo); gl.uniform3fv(u.uHilo, E.hilo);
    const a = E.ant || c; gl.uniform3fv(u.uC, plano(c)); gl.uniform3fv(u.uA, plano(a)); gl.uniform2i(u.uPat, PATRON[c.patron] || 0, PATRON[a.patron] || 0); gl.uniform4i(u.uDet, CIERRE[c.cierre] || 0, BOLSILLO[c.bolsillo] || 0, c.reflectivo ? 1 : 0, c.puno ? 1 : 0); gl.uniform4fv(u.uR1, E.r1); gl.uniform4fv(u.uR2, E.r2); gl.uniform3iv(u.uLogo, E.logo);
    for (const [p, k] of partes) { comun(u, p); gl.bindVertexArray(k.v); gl.drawElements(gl.TRIANGLES, k.m, gl.UNSIGNED_SHORT, 0); } gl.bindVertexArray(null); return true;
  }
  lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); alPerder(); });
  return {
    estado: E, dibujar, listo,
    /** Cambia la prenda. Resuelve cuando la tela está cargada. */
    async poner(cfg) { const c = { ...cfg, lin: Object.fromEntries(Object.entries(cfg.colores).map(([k, v]) => [k, lineal(v)])) }; await Promise.all([c.arriba, c.abajo].filter(Boolean).map(pedir)); E.ant = E.cfg; E.cfg = c; },
    precargar: pedir,
    logo(i, fuente, rect, bordado) { E.logo[i] = fuente ? 1 : 0; E.logo[2] = bordado ? 1 : 0; if (rect) E[i ? 'r2' : 'r1'] = rect; if (!fuente) return; gl.bindTexture(gl.TEXTURE_2D, texturas[i]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fuente); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); },
  };
}
