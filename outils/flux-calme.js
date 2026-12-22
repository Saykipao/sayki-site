/* =====================================================================
   FLUX (version calme) — l'eau de Sayki, posée derrière la mise en page du site.
   Simulation de fluide écrite pour Sayki (« stable fluids ») :
   - pigments d'aurore qui se mélangent lentement au noir, comme une aquarelle ;
   - l'eau claire : dans les sections sombres, le noir se retire par une lente vague,
     laisse voir le papier et le grand mot écrit dessous, puis l'encre revient ;
   - les sections claires (films, services) sont du papier que l'eau découvre :
     pas de ligne droite entre le noir et le blanc, le passage se fait par l'eau.
   Tout est ralenti : l'eau suit la page presque exactement, elle ne la déchire pas.
   ===================================================================== */
(function(){
var root=document.documentElement;
if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
var MOB=matchMedia('(max-width:899px)').matches||matchMedia('(hover:none)').matches;
var canvas=document.createElement('canvas'); canvas.id='flux'; canvas.setAttribute('aria-hidden','true'); document.body.insertBefore(canvas,document.body.firstChild);
var params={alpha:false,depth:false,stencil:false,antialias:false,preserveDrawingBuffer:false};
var gl=canvas.getContext('webgl2',params), isGL2=!!gl;
if(!gl) gl=canvas.getContext('webgl',params)||canvas.getContext('experimental-webgl',params);
if(!gl){ canvas.remove(); return; }
var halfFloat, linear=true;
if(isGL2){ gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float'); halfFloat=gl.HALF_FLOAT; }
else { var hf=gl.getExtension('OES_texture_half_float'); linear=!!gl.getExtension('OES_texture_half_float_linear'); halfFloat=hf&&hf.HALF_FLOAT_OES; }
function fmtOK(internal,format,type){ var t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D,0,internal,4,4,0,format,type,null); var f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  var ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE; gl.deleteFramebuffer(f); gl.deleteTexture(t); gl.bindFramebuffer(gl.FRAMEBUFFER,null); return ok; }
var RGBA={internal:isGL2?gl.RGBA16F:gl.RGBA, format:gl.RGBA, type:halfFloat};
if(!halfFloat||!fmtOK(RGBA.internal,RGBA.format,RGBA.type)){ RGBA={internal:isGL2?gl.RGBA8:gl.RGBA,format:gl.RGBA,type:gl.UNSIGNED_BYTE}; linear=true; }
var FILTER=linear?gl.LINEAR:gl.NEAREST;

/* le caractère de l'eau : lent */
var Q=MOB?{sim:64,dye:320,iters:10}:{sim:96,dye:640,iters:14};
var S={temps:0.45, pigment:0.16, vitesse:2.2, tourbillons:3, pression:0.8, rayon:0.0026, suivi:0.985, remous:0.18};
/* tous les réglages de l'effet, au même endroit ; la page /reglage-aurora les modifie en direct (window.FLUX.set) */
var D={taille:11,force:1,ouverture:22,duree:2.9,transition:26,bord:30,grain:2.4,
  auLargeur:15,auForce:72,auPlace:47,auVar:45,c1:'#081a52',c2:'#006b85',c3:'#1adb75',c4:'#b8f566',
  elan:900,courant:2.2,tourbillons:3,vitesse:45,frein:2.2,vivant:1,
  filmLum:78,filmContraste:1.2,filmRemous:1,txtTitre:80,txtCorps:56,
  finLong:10,finEpais:3.2,finScroll:1,finNombre:8,finRetour:1.3,finAurore:100,
  vigForce:1,vigLong:11,vigEpais:3.1,vigNombre:9,vigDuree:1.1,vigContinu:30,curseur:12};
var C={};for(var dk in D)C[dk]=D[dk];
function lire(o){for(var k in o)if(k in D){if(typeof D[k]==='string'){if(/^#[0-9a-f]{6}$/i.test(o[k]))C[k]=o[k];}else{var v=parseFloat(o[k]);if(isFinite(v))C[k]=v;}}}
try{var rq=new URLSearchParams(location.search).get('reglages');if(rq)rq.split('~').forEach(function(x){var i=x.indexOf('.'),o={};o[x.slice(0,i)]=x[i+1]==='h'?'#'+x.slice(i+2):x.slice(i+1);lire(o);});}catch(e){}
var RR=.012,AD=.66,COL=new Float32Array(12);
function appliquer(){S.temps=Math.max(.05,C.vitesse/100);S.tourbillons=C.tourbillons;S.vitesse=C.frein;RR=Math.pow(C.taille/100,2);AD=.853/(Math.max(.2,C.duree)*S.temps);
  ['c1','c2','c3','c4'].forEach(function(k,i){for(var j=0;j<3;j++)COL[i*3+j]=parseInt(C[k].substr(1+j*2,2),16)/255;var a=window.__AU&&window.__AU[i];if(a)a.set(COL[i*3],COL[i*3+1],COL[i*3+2]);});
  root.style.setProperty('--cur',C.curseur+'px');}
appliquer();
root.classList.add('has-flux');

var P='precision highp float;precision highp sampler2D;';
var VS=P+'attribute vec2 aPos;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 texel;void main(){vUv=aPos*.5+.5;vL=vUv-vec2(texel.x,0.);vR=vUv+vec2(texel.x,0.);vT=vUv+vec2(0.,texel.y);vB=vUv-vec2(0.,texel.y);gl_Position=vec4(aPos,0.,1.);}';
var NOISE='float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
 'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}'+
 'float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+3.1)*.28+vn(p*4.3+7.7)*.17;}';
var FS={
 copy:P+'varying vec2 vUv;uniform sampler2D uT;uniform float k;void main(){gl_FragColor=k*texture2D(uT,vUv);}',
 clean:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp,k;uniform vec2 pt;uniform float r;void main(){vec2 p=vUv-pt;p.x*=asp;float s=exp(-dot(p,p)/r);vec4 o=texture2D(uT,vUv);o.rgb*=1.-min(s*abs(k)*3.,.9);o.a=k>0.?min(o.a+k*s,max(o.a,1.15)):max(o.a+k*s,min(o.a,-.12));gl_FragColor=o;}',
 disc:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp,R,k,t;'+NOISE+'void main(){vec2 p=vUv-.5;p.x*=asp;float d=length(p)+(fbm(vUv*vec2(asp,1.)*3.+t*.05)-.5)*.16;float m=1.-smoothstep(R-.1,R+.02,d);vec4 o=texture2D(uT,vUv);o.a=mix(o.a,m*1.25,k);gl_FragColor=o;}',
 /* le trait de la souris : tout le chemin parcouru entre deux images, d'un seul passage (k>0 : l'encre se retire, k<0 : elle revient) */
 stroke:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp,r;uniform vec4 sg[12];uniform float sk[12];void main(){vec4 o=texture2D(uT,vUv);float add=0.;vec2 p=vec2(vUv.x*asp,vUv.y);for(int i=0;i<12;i++){vec2 a=vec2(sg[i].x*asp,sg[i].y),b=vec2(sg[i].z*asp,sg[i].w),ab=b-a;float h=clamp(dot(p-a,ab)/max(dot(ab,ab),1e-7),0.,1.);vec2 d=p-a-ab*h;add+=sk[i]*exp(-dot(d,d)/r);}o.rgb*=1.-min(abs(add)*3.,.9);o.a=add>0.?min(o.a+add,max(o.a,1.15)):max(o.a+add,min(o.a,-.12));gl_FragColor=o;}',
 /* les traces noires qui sortent des vignettes : une encre à part (canal rouge) que le papier n'efface pas */
ink:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp,t,k,lg,nb,ex,sd0;uniform vec4 bx;'+NOISE+'void main(){vec4 o=texture2D(uT,vUv);vec2 p=vec2(vUv.x*asp,1.-vUv.y),a=vec2(bx.x*asp,bx.y),b=a+vec2(bx.z*asp,bx.w),c=clamp(p,a,b),v=p-c;float d=length(v);'+
  'if(d<lg*1.5+.03){vec2 n=d>1e-4?v/d:vec2(0.);vec2 w=vec2(vn(p*3.4+sd0+t*.12),vn(p*3.4+7.+sd0-t*.1))-.5,w2=vec2(vn(p*9.+sd0),vn(p*9.+3.+sd0))-.5;vec2 q=c+n*.05+w*(.05+d*1.5)+w2*(.012+d*.35);'+
  'float A=1.-abs(2.*vn(q*nb+sd0+t*.05)-1.),B=1.-abs(2.*vn(q*nb*2.1+11.+sd0-t*.07)-1.);float h=pow(A,ex)*.95+pow(B,ex*1.3)*.45;h=min(h,1.25)*mix(1.,.16,smoothstep(.2,.8,n.y));'+
  'float s=.006+.022*min(h,1.);float m=smoothstep(h*lg+s,h*lg-s,d);o.r=mix(o.r,max(o.r,m*1.35),k);}/* la légende sous la vignette reste lisible */float cy=smoothstep(.008,.03,p.y-b.y)*(1.-smoothstep(.16,.24,p.y-b.y))*smoothstep(a.x-.05,a.x,p.x)*smoothstep(b.x+.05,b.x,p.x);o.r*=1.-.3*cy;gl_FragColor=o;}',
 splat:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp;uniform vec4 col;uniform vec2 pt;uniform float r;void main(){vec2 p=vUv-pt;p.x*=asp;float s=exp(-dot(p,p)/r);gl_FragColor=texture2D(uT,vUv)+col*s;}',
 /* l'eau claire sur une bande (une section claire) : remplit jusqu'à saturation, bords irréguliers */
 band:P+'varying vec2 vUv;uniform sampler2D uT;uniform vec2 yb;uniform float k,t,asp,fe,kd,en;uniform vec4 fa;'+NOISE+'void main(){float n=fbm(vec2(vUv.x*3.,vUv.y*2.)+t*.03)-.5;float top=yb.y,s=.06,na=.12;'+
  /* la fin du noir : des coulées d encre qui descendent dans le papier, plus longues quand on défile (fa : actif, longueur, retard dû au défilement, nombre) */
  'if(fa.x>.5){float ry=vUv.y-yb.y,U=vUv.x*asp;float X=U+(vn(vec2(U*1.7+4.,ry*3.6+t*.06))-.5)*.34+(vn(vec2(U*4.+1.,ry*9.-t*.09))-.5)*.1;'+
  'float A=1.-abs(2.*vn(vec2(X*fa.w*.55,t*.03+2.))-1.),B=1.-abs(2.*vn(vec2(X*fa.w*1.3+9.,t*.05))-1.),M=smoothstep(.15,.8,vn(vec2(U*.9+3.,t*.04)));'+
  'float h=pow(A,fe)*(.45+.65*M)+pow(B,fe*1.2)*(.2+.5*(1.-M));h=min(h,1.25);'+
  'float g=pow(1.-abs(2.*vn(vec2(X*fa.w*.7+31.,t*.04))-1.),4.);top+=.02-.025*(M-.5)-h*(fa.y+max(fa.z,0.))+g*max(-fa.z,0.);s=.034+.05*min(h,1.);na=.05;}'+
  'float m=smoothstep(yb.x-.06,yb.x+.06,vUv.y+n*.12)*smoothstep(top+s,top-s,vUv.y+n*na);vec4 o=texture2D(uT,vUv);float ed=1.-smoothstep(.0,.05,min(vUv.y,1.-vUv.y));float neuf=en>0.?1.-smoothstep(en,en+.03,vUv.y):en<0.?smoothstep(1.+en-.03,1.+en,vUv.y):0.;float kk=max(max(k,ed),neuf);o.a=max(o.a,min(o.a+m*1.25*kk,m*1.25));'+
  'if(fa.x>.5&&vUv.y>yb.x)o.a=mix(o.a,min(o.a,m*1.25),max(kd,neuf)*smoothstep(yb.y+.16,yb.y+.03,vUv.y));gl_FragColor=o;}',
 advect:P+'varying vec2 vUv;uniform sampler2D uV,uS;uniform vec2 texel;uniform float dt,diss,ce,ad;uniform vec2 shift;void main(){vec2 c=vUv-dt*texture2D(uV,vUv).xy*texel-shift;vec4 r=texture2D(uS,clamp(c,vec2(0.),vec2(1.)));float e=step(0.,c.y)*step(c.y,1.);if(ce>.5)r.a*=e;else r*=e;r.rgb/=(1.+diss*dt);r.a/=(1.+(ad>0.?ad:diss)*dt);gl_FragColor=r;}',
 warp:P+'varying vec2 vUv;uniform sampler2D uV,uS;uniform vec2 texel;uniform float dt,rl;uniform vec2 shift;void main(){vec2 m=dt*texture2D(uV,vUv).xy*texel;vec2 o=texture2D(uS,clamp(vUv-m-shift,vec2(0.),vec2(1.))).xy-m*.2;float l=length(o);o*=rl/(1.+max(0.,l-.012)*14.);gl_FragColor=vec4(o,0.,1.);}',
 div:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV;void main(){float L=texture2D(uV,vL).x,R=texture2D(uV,vR).x,T=texture2D(uV,vT).y,B=texture2D(uV,vB).y;vec2 C=texture2D(uV,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}',
 curl:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV;void main(){float L=texture2D(uV,vL).y,R=texture2D(uV,vR).y,T=texture2D(uV,vT).x,B=texture2D(uV,vB).x;gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}',
 vort:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV,uC;uniform float curl,dt;void main(){float L=texture2D(uC,vL).x,R=texture2D(uC,vR).x,T=texture2D(uC,vT).x,B=texture2D(uC,vB).x,C=texture2D(uC,vUv).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=curl*C;f.y*=-1.;vec2 v=texture2D(uV,vUv).xy+f*dt;v=clamp(v,-1000.,1000.);gl_FragColor=vec4(v,0.,1.);}',
 pres:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uP,uD;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x,d=texture2D(uD,vUv).x;gl_FragColor=vec4((L+R+B+T-d)*.25,0.,0.,1.);}',
 grad:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uP,uV;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x;vec2 v=texture2D(uV,vUv).xy-vec2(R-L,T-B);gl_FragColor=vec4(v,0.,1.);}',
 show:P+'varying vec2 vUv;uniform sampler2D uDye,uVid,uOff,uT0,uT1,uT2;uniform vec4 uHR;uniform vec2 uVS;uniform float uHA,uMono;uniform vec4 uFE,uTr,uAu,uFi;uniform vec3 uCo[4],uFA;uniform vec4 uR0,uR1,uR2;uniform vec3 uA;uniform vec4 uBE;uniform float t;uniform vec2 res;'+NOISE+
  'vec3 tx(sampler2D T,vec4 R,vec2 s){if(R.z<=0.)return vec3(0.);vec2 q=(s-R.xy)/R.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec3(0.);return texture2D(T,q).rgb;}'+
  'vec3 txt(vec2 s){return max(max(tx(uT0,uR0,s)*uA.x,tx(uT1,uR1,s)*uA.y),tx(uT2,uR2,s)*uA.z);}'+
  /* le film n'a pas de cadre : ses bords se perdent dans le fond */
  'float filmA(vec2 q,float n){float l=uFE.x>0.?smoothstep(0.,uFE.x,q.x+n*.2)*smoothstep(0.,.05,q.x):1.,r=uFE.y>0.?smoothstep(1.,1.-uFE.y,q.x+n*.2)*smoothstep(1.,.95,q.x):1.,u=smoothstep(0.,uFE.z,q.y+n*.14),b=smoothstep(1.,1.-uFE.w,q.y+n*.24)*smoothstep(1.,.88,q.y);return l*r*b*u;}'+
  'vec3 aurG(float p){vec3 a=mix(uCo[0],uCo[1],smoothstep(0.,.35,p));a=mix(a,uCo[2],smoothstep(.3,.7,p));return mix(a,uCo[3],smoothstep(.72,1.,p));}'+
  'void main(){vec4 d=texture2D(uDye,vUv);d.a-=max(d.r,0.);float ar=res.x/res.y;'+
  'float gr=vn(vUv*res/vec2(240.)+.3);vec3 c=vec3(.047);'+
  /* le papier : l'eau claire retire le noir */
  'float n=fbm(vUv*vec2(ar,1.)*uTr.z+t*.02);float ja=d.a+(n-.5)*uTr.y;float wm=smoothstep(.49-uTr.x,.49+uTr.x,ja);float al=0.;vec2 q=vec2(-1.);'+
  'if(uHA>.001){q=(vec2(vUv.x,1.-vUv.y)-uHR.xy)/uHR.zw;vec2 of=texture2D(uOff,vUv).xy*uFi.z;q+=vec2(of.x,-of.y)/uHR.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)al=filmA(q,n-.5)*uHA;}'+
  'vec3 pap=vec3(.957,.953,.941)*(.975+.025*gr);'+
  /* le film est fait de la même encre que le reste : l'eau le remue, et là où elle retire le noir il retrouve sa couleur sur le papier */
  'if(al>.002){float ba=uHR.z*ar/uHR.w,va=uVS.x/uVS.y;vec2 sc=ba<va?vec2(ba/va,1.):vec2(1.,va/ba);vec3 v=texture2D(uVid,(q-.5)*sc+.5).rgb;float g=dot(v,vec3(.299,.587,.114));c=mix(c,mix(v,vec3(pow(g,uFi.y)*uFi.x),uMono),al);pap=mix(pap,v,smoothstep(0.,.8,al));}'+
  /* les textes dessinés dans l eau : gris sur le noir, encre sur le papier */
  'vec3 tm=txt(vec2(vUv.x,1.-vUv.y));c=c*(1.-tm.b)+tm.r*vec3(1.,.99,.97);pap=mix(pap,vec3(.07,.068,.072),tm.g);'+
  'c=mix(c,pap,wm);'+
  /* l aurore à la jonction de l ombre et de la lumière : bleu nuit côté ombre, vert émeraude, vert-jaune contre le papier ; jamais sur les bords horizontaux des sections */
  'float jb=exp(-pow((ja-uAu.x)/uAu.y,2.));vec4 be=abs(vec4(vUv.y)-uBE);float hz=1.-smoothstep(.12,.3,min(min(be.x,be.y),min(be.z,be.w)));hz=max(hz,1.-smoothstep(.02,.16,min(vUv.y,1.-vUv.y)));hz=max(hz,(1.-uFA.z)*(1.-smoothstep(.2,.5,min(abs(vUv.y-uFA.x),abs(vUv.y-uFA.y)))));jb*=(1.-hz);'+
  'float af=.5;if(jb>.003){af=fbm(vUv*vec2(ar,1.)*1.1+vec2(t*.012,-t*.008));c=mix(c,aurG(clamp((ja-uAu.x+1.667*uAu.y)/(2.133*uAu.y)+(af-.5)*uAu.w,0.,1.))*(.75+.25*wm),min(jb*uAu.z,1.));}'+
  'c+=(h21(vUv*res+fract(t)*91.)-.5)*.026;gl_FragColor=vec4(c,1.);}'
};
function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null;}return s;}
var vs=sh(gl.VERTEX_SHADER,VS);
function prog(fs){var f=sh(gl.FRAGMENT_SHADER,fs);if(!vs||!f)return null;var p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,f);gl.bindAttribLocation(p,0,'aPos');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
  var u={};var n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return{p:p,u:u};}
var G={};for(var k in FS){G[k]=prog(FS[k]);if(!G[k]){canvas.remove();root.classList.remove('has-flux');return;}}
var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
function fbo(w,h,filter){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,RGBA.internal,w,h,0,RGBA.format,RGBA.type,null);var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t:t,f:f,w:w,h:h,tx:[1/w,1/h]};}
function dbl(w,h,filter){var a=fbo(w,h,filter),b=fbo(w,h,filter);return{get r(){return a},get w(){return b},swap:function(){var x=a;a=b;b=x;}};}
var W=0,H=0,CW=1,CH=1,vel,off,dye,div,curlF,pres;
var giantTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,giantTex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
var gcv=document.createElement('canvas'),gx=gcv.getContext('2d'),giantDirty=true;
/* Les textes vivent dans l'eau, écrits deux fois : une phrase dans l'ombre (gris sur le noir), une phrase dans la lumière (encre sur le papier).
   .duo-o = ombre seulement, .duo-l = lumière seulement, le reste est commun aux deux.
   Chaque section a sa texture, dessinée une fois ; le défilement ne fait que la déplacer. */
function mkTex(){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));return t;}
function splitW(el){if(el.querySelector('.mw'))return;(function go(n){[].slice.call(n.childNodes).forEach(function(c){if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/([ \n\t]+)/).forEach(function(t){if(!t)return;if(/^[ \n\t]+$/.test(t)){f.appendChild(document.createTextNode(' '));return;}var w=document.createElement('span');w.className='mw';w.textContent=t;f.appendChild(w);});n.replaceChild(f,c);}else if(c.nodeType===1&&c.tagName!=='BR')go(c);});})(el);}
var TS=[['hero','#top'],['lede','#lede .pin-in'],['vision','#manifeste .pin-in'],['saiki','#saiki .pin-in'],['fin','#contact .fin-q'],['contact','#contact .fin-c']].map(function(d){var box=document.querySelector(d[1]);if(!box)return null;var cv=document.createElement('canvas');
  [].slice.call(box.querySelectorAll('[data-water]')).forEach(splitW);
  return{id:d[0],box:box,duo:box.querySelector('.duo'),tex:mkTex(),cv:cv,cx:cv.getContext('2d'),words:null,dirty:true,r:[0,0,0,0],on:false,a:0,sw:0,swn:0};}).filter(Boolean);
if(TS.length)root.classList.add('flux-lede');
function secWords(T){var out=[];[].slice.call(T.box.querySelectorAll('[data-water] .mw')).forEach(function(w){var cs=getComputedStyle(w),tt=w.textContent;if(cs.textTransform==='uppercase')tt=tt.toUpperCase();
  out.push({el:w,t:tt,f:cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily,fs:parseFloat(cs.fontSize),ls:cs.letterSpacing,k:w.closest('.duo-o')?1:w.closest('.duo-l')?2:3,h:!!w.closest(".hero-p,.down")});});
  [].slice.call(T.box.querySelectorAll('[data-ul]')).forEach(function(e){out.push({el:e,ul:true,k:3});});return out;}
function drawSec(T){var b=T.box.getBoundingClientRect();if(!b.width||!b.height)return;var td=Math.min(devicePixelRatio||1,2,4096/b.width,4096/b.height,Math.sqrt(8e6/(b.width*b.height)));
  T.cv.width=Math.round(b.width*td);T.cv.height=Math.round(b.height*td);var tx=T.cx;tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='source-over';tx.fillStyle='#000';tx.fillRect(0,0,T.cv.width,T.cv.height);
  tx.globalCompositeOperation='lighter';tx.textBaseline='alphabetic';tx.setTransform(td,0,0,td,0,0);
  if(!T.words)T.words=secWords(T);
  T.words.forEach(function(w){var r=w.el.getBoundingClientRect();if(!r.width)return;var x=r.left-b.left,y=r.top-b.top,g=Math.round((w.k===1?C.txtTitre/100:w.h?Math.min(1,C.txtCorps/100+.3):C.txtCorps/100)*255);tx.fillStyle=w.k===1?'rgb('+g+',0,255)':w.k===2?'rgb(0,255,0)':'rgb('+g+',255,255)';
    if(w.ul){tx.fillRect(x,y+r.height-1,r.width,1);return;}
    tx.font=w.f;var has='letterSpacing' in tx;if(has)tx.letterSpacing=(w.ls&&w.ls!=='normal')?w.ls:'0px';
    var m=tx.measureText(w.t),asc=m.fontBoundingBoxAscent||w.fs*.9,desc=m.fontBoundingBoxDescent||w.fs*.25,base=y+(r.height-(asc+desc))/2+asc;
    if(has)tx.fillText(w.t,x,base);else tx.fillText(w.t,x,base,r.width);});
  gl.bindTexture(gl.TEXTURE_2D,T.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,T.cv);T.dirty=false;}
/* sur ordinateur, c'est au visiteur d'éclairer. Sur tactile (pas de souris), une goutte passe de temps en temps sur la phrase ;
   toucher la phrase la fait passer tout de suite. */
addEventListener('pointerdown',function(e){if(!MOB)return;TS.forEach(function(T){if(!T.duo||!T.on)return;var q=T.duo.getBoundingClientRect();if(e.clientY>q.top-20&&e.clientY<q.bottom+20){T.sw=2.6;if(T.id==='hero')root.classList.add('a-eclaire');}});},{passive:true});
function sweep(T,rdt,free){if(!MOB||!T.duo||!free||T.a<.8)return;var q=T.duo.getBoundingClientRect(),mid=(q.top+q.height/2)/CH;if(mid<.12||mid>.88){T.sw=0;return;}
  T.sw+=rdt;var n=Math.max(1,Math.ceil(q.height/(CH*.135))),d=1.25,t0=T.sw-2.6;if(t0<0)return;var i=Math.floor(t0/d);
  if(i>=n){T.swn=1;if(t0>n*d+7.5)T.sw=2.6;return;}
  var u=t0/d-i;u=u*u*(3-2*u);if(i%2)u=1-u;var x=(q.left-30+u*(q.width+60))/CW,y=1-(q.top+q.height*(i+.5)/n)/CH;
  clean(x,y,.05*C.force*rdt*60,RR*.78);push(x,y,(i%2?-1:1)*1.2*rdt*60,(Math.random()-.5)*4,S.rayon*3);}
function res(n){var a=W/H;return a>1?[Math.round(n*a),n]:[n,Math.round(n/a)];}
function resize(){var dpr=Math.min(devicePixelRatio||1,MOB?1.25:1.15);CW=canvas.clientWidth||innerWidth;CH=canvas.clientHeight||innerHeight;var w=Math.round(CW*dpr),h=Math.round(CH*dpr);
  if(w===W&&h===H)return;W=w;H=h;canvas.width=W;canvas.height=H;var s=res(Q.sim),d=res(Q.dye);
  vel=dbl(s[0],s[1],FILTER);off=dbl(s[0]*2,s[1]*2,FILTER);dye=dbl(d[0],d[1],FILTER);div=fbo(s[0],s[1],gl.NEAREST);curlF=fbo(s[0],s[1],gl.NEAREST);pres=dbl(s[0],s[1],gl.NEAREST);
  if(giants&&giants.length){gcv.width=Math.round(CW*(MOB?1:.7));gcv.height=Math.round(CH*(MOB?1:.7));giantDirty=true;}
  TS.forEach(function(T){T.dirty=true;T.words=null;});}
resize();addEventListener('resize',resize);
function use(g){gl.useProgram(g.p);return g.u;}
function blit(target){if(target){gl.viewport(0,0,target.w,target.h);gl.bindFramebuffer(gl.FRAMEBUFFER,target.f);}else{gl.viewport(0,0,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
function tex(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);return unit;}
var PAL=[[1.0,0.24,0.62],[0.62,0.16,0.98],[0.24,0.30,0.86],[1.0,0.5,0.4],[0.8,0.55,1.0]];
function splatTo(field,x,y,c,r){var u=use(G.splat);gl.uniform1i(u.uT,tex(0,field.r.t));gl.uniform1f(u.asp,W/H);gl.uniform2f(u.pt,x,y);gl.uniform4f(u.col,c[0],c[1],c[2],c[3]||0);gl.uniform1f(u.r,r);blit(field.w);field.swap();}
/* chaque portion du trajet dépose son encre sur quelques images : même un geste rapide laisse un trait plein et doux */
var SEG=[];
function trace(sgn,ok){var P0=pm.path;for(var i=1;i<P0.length;i++){var a=P0[i-1],b=P0[i];if(!ok(a[0],a[1])&&!ok(b[0],b[1]))continue;
  var dx=(b[0]-a[0])*CW/CH,dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy);SEG.push({s:[a[0],a[1],b[0],b[1]],k:sgn*C.force*(.045+Math.min(1,L/.11)*.75)/Math.max(1,Math.min(3,P0.length-1)*.6)});}
  while(SEG.length>12)SEG.shift();}
var sgA=new Float32Array(48),skA=new Float32Array(12);
function strokes(rdt){if(!SEG.length)return;sgA.fill(0);skA.fill(0);var f=1-Math.exp(-rdt*C.ouverture);
  SEG.forEach(function(g,i){var d=Math.abs(g.k)<.012?g.k:g.k*f;sgA.set(g.s,i*4);skA[i]=d;g.k-=d;});SEG=SEG.filter(function(g){return Math.abs(g.k)>1e-4;});
  var u=use(G.stroke);gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform1f(u.asp,W/H);gl.uniform1f(u.r,RR);gl.uniform4fv(u['sg[0]']||u.sg,sgA);gl.uniform1fv(u['sk[0]']||u.sk,skA);blit(dye.w);dye.swap();}
/* le courant suit la main, mais un geste rapide ne doit pas emporter la lumière avec lui */
function drag(f){var P0=pm.path,n=P0.length;if(n<2)return;var a=P0[0],b=P0[n-1],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.sqrt(dx*dx+dy*dy),c=m>.028?.028/m:1,st=Math.min(4,1+Math.floor(m/.06));
  for(var i=0;i<st;i++){var q=P0[Math.min(n-1,Math.round((i+1)/st*(n-1)))],t=(i+1)/st;push(n>st?q[0]:a[0]+dx*t,n>st?q[1]:a[1]+dy*t,dx*c*f,dy*c*f,S.rayon*C.courant);}}
function push(x,y,dx,dy,r){splatTo(vel,x,y,[dx,dy,0,0],r||S.rayon);}
function pigment(x,y,c,k,r){splatTo(dye,x,y,[c[0]*k,c[1]*k,c[2]*k,0],r);}
function wash(x,y,k,r){splatTo(dye,x,y,[0,0,0,k],r);}
function clean(x,y,k,r){var u=use(G.clean);gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform1f(u.asp,W/H);gl.uniform2f(u.pt,x,y);gl.uniform1f(u.r,r);gl.uniform1f(u.k,k);blit(dye.w);dye.swap();}
var vt=gl.createTexture(),vtOk=false,vW=16,vH=9;gl.bindTexture(gl.TEXTURE_2D,vt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
var heroV=document.getElementById('heroVid'),heroM=document.getElementById('heroMedia');
function upV(){if(!heroV||heroV.readyState<2||!heroV.videoWidth)return vtOk;gl.bindTexture(gl.TEXTURE_2D,vt);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,heroV);}catch(e){return vtOk;}vtOk=true;vW=heroV.videoWidth;vH=heroV.videoHeight;return true;}
if(heroM)root.classList.add('flux-hero');
var pm={x:.5,y:.5,dx:0,dy:0,moved:false,seen:false,path:[]};
addEventListener('pointermove',function(e){var ev=e.getCoalescedEvents?e.getCoalescedEvents():null;if(!ev||!ev.length)ev=[e];
  if(!pm.seen){pm.x=e.clientX/CW;pm.y=1-e.clientY/CH;pm.path=[[pm.x,pm.y]];}
  ev.forEach(function(o){pm.path.push([o.clientX/CW,1-o.clientY/CH]);});var l=pm.path[pm.path.length-1];pm.x=l[0];pm.y=l[1];pm.moved=pm.seen=true;},{passive:true});
document.addEventListener('mouseleave',function(){pm.seen=false;pm.path=[];pm.moved=false;});
/* on garde l'allure du trajet, en huit points au plus */
function thin(){var P0=pm.path,n=P0.length;if(n<=9)return;var o=[];for(var i=0;i<9;i++)o.push(P0[Math.round(i/8*(n-1))]);pm.path=o;}
var N=MOB?3:4, swim=[];
for(var i=0;i<N;i++)swim.push({x:Math.random(),y:.15+Math.random()*.7,a:Math.random()*6.28,s:.0007+Math.random()*.0005,c:PAL[i%PAL.length],ph:Math.random()*100,w:.5+Math.random()*.5});

/* sections : papier (films, services) et sections sombres où l'eau claire passe par vagues */
var zones=[].slice.call(document.querySelectorAll('[data-flux-paper]'));
var fin=document.getElementById('contact');
var giants=[].slice.call(document.querySelectorAll('[data-giant]')).map(function(el){return{el:el,sec:el.closest('section')||el,lines:el.dataset.giant.split('|'),ph:-1.4,seen:0,washed:false};});
function drawGiants(){var k=gcv.width/CW;gx.clearRect(0,0,gcv.width,gcv.height);gx.fillStyle='#000';
  giants.forEach(function(g){var r=g.el.getBoundingClientRect();if(r.bottom<-CH||r.top>CH*2)return;
    var pad=Math.max(20,CW*.044),fs=200;gx.font='900 '+(fs*k)+'px "Pathway Extreme","Arial Black",sans-serif';
    var wmax=0;g.lines.forEach(function(l){wmax=Math.max(wmax,gx.measureText(l).width/k);});fs=Math.min(fs*(CW-2*pad)/wmax,CH*.9/(g.lines.length*.86));
    gx.font='900 '+(fs*k)+'px "Pathway Extreme","Arial Black",sans-serif';var bh=g.lines.length*fs*.86,y0=r.top+r.height/2-bh/2;
    g.lines.forEach(function(l,i){gx.fillText(l,pad*k,(y0+(i+.84)*fs*.86)*k);});});
  gl.bindTexture(gl.TEXTURE_2D,giantTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,gcv);}
function redraw(){TS.forEach(function(T){T.dirty=true;T.words=null;});}
if(document.fonts){if(document.fonts.ready)document.fonts.ready.then(redraw);if(document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',redraw);}
if(window.ResizeObserver)TS.forEach(function(T){new ResizeObserver(function(){T.dirty=true;T.words=null;}).observe(T.box);});

var BE=[],FA=[-9,-9];
/* survol d'une vignette : des traces d'encre noire sortent de derrière elle, bordées d'aurore, puis se dissolvent dans le papier */
var RINGS=[];
addEventListener('flux-hover',function(e){RINGS=RINGS.filter(function(R0){return R0.el!==e.detail.el;}).slice(-1);RINGS.push({el:e.detail.el,g:0,on:true,s:Math.random()*60});});
addEventListener('flux-unhover',function(e){RINGS.forEach(function(R0){if(R0.el===e.detail.el)R0.on=false;});});
function ringUpd(rdt,t){RINGS=RINGS.filter(function(R0){if(!R0.on)return false;R0.g+=rdt;var q=R0.el.getBoundingClientRect();if(!q.width||q.bottom<-50||q.top>CH+50)return false;
    /* elles jaillissent, puis respirent tant que la souris reste */
    var u=Math.min(1,Math.max(0,(R0.g-.06)/.9)),e=1-Math.pow(1-u,3),v=Math.min(1,Math.max(0,(R0.g-1.1)/1.6));v=v*v*(3-2*v);
    var c=C.vigContinu/100,L=C.vigLong/100*e*(1-v*(1-c*(.9+.1*Math.sin(R0.g*1.7))));if(L<.004)return true;
    var a=use(G.ink);gl.uniform1i(a.uT,tex(0,dye.r.t));gl.uniform1f(a.asp,W/H);gl.uniform1f(a.t,t);gl.uniform1f(a.k,1-Math.exp(-rdt*14*C.vigForce));gl.uniform1f(a.lg,L);gl.uniform1f(a.nb,C.vigNombre);gl.uniform1f(a.ex,16/Math.max(.5,C.vigEpais));gl.uniform1f(a.sd0,R0.s);
    gl.uniform4f(a.bx,q.left/CW,q.top/CH,q.width/CW,q.height/CH);blit(dye.w);dye.swap();
    /* l'eau les emporte vers l'extérieur et les fait boucler */
    if(Math.random()<rdt*60*.5){var s=Math.random()*3|0,z=Math.random(),x=s===0?q.left:s===2?q.right:q.left+z*q.width,y=s===1?q.top:q.top+z*q.height,f=42*(1-v*.75),tg=(Math.random()-.5)*130*(1-v*.4);
      push(x/CW,1-y/CH,s===1?tg:(s?f:-f),s===1?f:tg,S.rayon*2);}
    return true;});}
var FE=[.42,0,.26,.42];
var heroA=0,lit=0;
function intro(){return root.classList.contains('is-in')||!root.classList.contains('js-intro');}
var CV=0,lastY=scrollY,sv=0,lastGY=-1,BL=[],drop={x:.5,y:.5,ph:0};
var LAG=0,RDT=1/60,EN=0;
function band(y0,y1,k,t,fr){var u=use(G.band);gl.uniform1f(u.asp,W/H);gl.uniform1f(u.kd,1-Math.pow(.7,RDT*60));gl.uniform1f(u.en,EN);gl.uniform1f(u.fe,16/Math.max(.5,C.finEpais));gl.uniform4f(u.fa,fr?1:0,C.finLong/100,LAG,C.finNombre);gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform2f(u.yb,y0,y1);gl.uniform1f(u.k,k);gl.uniform1f(u.t,t);blit(dye.w);dye.swap();}
function vY(){var sm=document.getElementById('smooth');if(root.classList.contains('is-smooth')&&sm){var m=getComputedStyle(sm).transform;if(m&&m!=='none'){var p=m.split(',');return -parseFloat(p[5]||p[13]||0);}}return scrollY;}
function step(now){
  var t=now/1000;resize();BL.length=0;BE.length=0;FA[0]=FA[1]=-9;var pmv=pm.moved;
  RDT=Math.min((now-(step.p||now))/1000,.4)||1/60;var rdt=Math.min(RDT,1/30);step.p=now;var dt=rdt*S.temps;
  var y=vY(),dy=y-lastY;lastY=y;sv+=(dy-sv)*.15;var shift=dy/CH*S.suivi;EN=Math.max(-1,Math.min(1,shift*1.04));
  /* le noir traîne derrière la page : il s'étire dans le sens du défilement, puis se rétracte */
  var lt=Math.max(-.42,Math.min(.42,dy/CH/RDT*.16*C.finScroll));LAG+=(lt-LAG)*(1-Math.exp(-RDT*(Math.abs(lt)>Math.abs(LAG)?7:1/Math.max(.1,C.finRetour))));
  gl.disable(gl.BLEND);
  /* les textes : le passage de la souris lave doucement le noir et fait lire la phrase de lumière */
  thin();var act=[],overT=false;TS.forEach(function(T){var b=T.box.getBoundingClientRect(),tgt=1;
    if(T.id==='hero')tgt=intro()?1:0;
    if(T.id==='fin')tgt=fin.classList.contains('fx-q')?0:1;if(T.id==='contact')tgt=fin.classList.contains('fx-show')?1:0;
    T.a+=(tgt-T.a)*Math.min(1,rdt*3);T.on=b.top<CH&&b.bottom>0&&b.width>0&&T.a>.01;if(!T.on)return;
    T.r=[b.left/CW,b.top/CH,b.width/CW,b.height/CH];if(T.dirty)drawSec(T);if(act.length<3)act.push(T);
    if(T.id==='contact')return;var free=T.id!=='fin'||CV<.02;
    if(pm.moved&&free&&T.id!=='hero'){if(b.top-40<CH&&b.bottom+40>0){trace(1,function(x,y){var Y=(1-y)*CH;return Y>b.top-40&&Y<b.bottom+40;});overT=true;}}
    sweep(T,rdt,free);});
  ringUpd(rdt,t);
  /* hero : un seul geste. L'encre se retire partout où passe la souris, sur la phrase comme sur le film */
  if(heroM&&pm.moved){var tb=document.getElementById('top').getBoundingClientRect(),py2=(1-pm.y)*CH;
    if(tb.bottom>0){trace(1,function(x,y){var Y=(1-y)*CH;return Y>Math.max(tb.top,90)&&Y<tb.bottom;});overT=true;
      var hd=document.querySelector('#top .duo');if(hd&&lit<30){var dq=hd.getBoundingClientRect(),px=pm.x*CW;if(px>dq.left-20&&px<dq.right+20&&py2>dq.top-20&&py2<dq.bottom+20&&++lit===30)root.classList.add('a-eclaire');}}}
  if(pm.moved){pm.moved=false;drag(C.elan);}
  swim.forEach(function(f){f.ph+=rdt;f.a+=(Math.sin(f.ph*.5)*.8+Math.sin(f.ph*.17+f.x*4)*.5)*rdt*.6;
    var vx=Math.cos(f.a)*f.s,vy=Math.sin(f.a)*f.s;f.x+=vx;f.y+=vy;
    if(f.x<.05||f.x>.95){f.a=Math.PI-f.a;f.x=Math.min(.95,Math.max(.05,f.x));}if(f.y<.08||f.y>.92){f.a=-f.a;f.y=Math.min(.92,Math.max(.08,f.y));}
    var br=(.5+.5*Math.sin(f.ph*.8))*f.w;push(f.x,f.y,vx*380*C.vivant,vy*380*C.vivant,S.rayon*1.4);});
  /* la vidéo du hero */
  var hA=0,hR=[0,0,0,0];if(heroM){var hr=heroM.getBoundingClientRect();if(hr.bottom>0&&hr.top<CH&&upV()){heroA+=((intro()?1:0)-heroA)*Math.min(1,rdt*1.3);hA=heroA;hR=[hr.left/CW,hr.top/CH,hr.width/CW,hr.height/CH];}}
  if(Math.abs(sv)>2){push(Math.random(),.2+Math.random()*.6,(Math.random()-.5)*sv*4,-sv*6*S.remous,S.rayon*4);}
  /* papier : films, services */
  zones.forEach(function(z){var q=z.getBoundingClientRect(),fr=z.dataset.fluxFrom&&document.getElementById(z.dataset.fluxFrom);if(fr)q={top:fr.getBoundingClientRect().top,bottom:q.bottom};if(q.bottom<-CH*.2||q.top>CH*1.2)return;
    var kz=1-Math.pow(.5,RDT*60);
    if(BE.length<4)BE.push(1-q.bottom/CH);FA[FA[0]>-9?1:0]=1-q.top/CH;
    BL.push([1-q.bottom/CH,1-q.top/CH,kz,true]);band(1-q.bottom/CH,1-q.top/CH,kz,t,true);
    if(Math.abs(LAG)>.02&&q.top>-CH*.3&&q.top<CH*1.1)push(Math.random(),1-q.top/CH-LAG*Math.random(),(Math.random()-.5)*160,-LAG*260,S.rayon*3);
    if(Math.random()<.15){var x=Math.random(),yy=1-Math.min(Math.max(q.top/CH,0),1);push(x,yy,(Math.random()-.5)*30,(Math.random()-.5)*30,S.rayon*10);}});
  /* sections sombres : la vague d'eau claire, lente, puis l'encre qui revient */
  giants.forEach(function(g){var q=g.el.getBoundingClientRect();var inView=q.bottom>CH*.15&&q.top<CH*.85;
    if(!inView){g.seen=0;g.ph=-1.4;if(g.washed){g.washed=false;g.sec.classList.remove('is-washed');}return;}
    g.ph+=rdt*(Math.PI/9);var e=Math.pow(Math.max(0,Math.sin(g.ph)),1.4);
    if(e>.02){for(var i=0;i<(MOB?3:4);i++){var a=g.ph*1.3+i*2.1;var x=.1+.8*(.5+.5*Math.sin(a*.7+i*1.7)),yy=.5+.38*Math.sin(a*.9+i*1.9);wash(x,yy,.07*e,S.rayon*(40+40*e));push(x,yy,Math.cos(a)*40*e,Math.sin(a)*40*e,S.rayon*12);}}
    var w=e>.62;if(w!==g.washed){g.washed=w;g.sec.classList.toggle('is-washed',w);}});
  if(giants.length&&(giantDirty||Math.abs(y-lastGY)>.5)){drawGiants();giantDirty=false;lastGY=y;}
  /* la fin : le papier monte depuis le bas par l'eau, sans ligne droite ; le contact apparaît quand il a tout recouvert */
  if(fin){var cv2=0,raw=0,showC=false,outQ=false,fq=fin.getBoundingClientRect();
    if(fin.classList.contains('fin-flow')){var fw=fin.querySelector('.fin-w');if(fw){var wr=fw.getBoundingClientRect();raw=1-wr.top/CH;cv2=Math.min(1.2,Math.max(0,raw));outQ=raw>1.16;showC=raw>1.2;}}
    else{cv2=parseFloat(fin.style.getPropertyValue('--e'))||0;if(fq.bottom<0||fq.top>CH)cv2=0;raw=-fq.top/Math.max(1,fq.height-CH);outQ=raw>.76;showC=raw>.785;}CV=cv2;
    /* contact : le papier se lève par l'eau et fait lire la phrase de lumière ; une fois blanc, la souris y révèle du noir (le négatif) */
    if(cv2>.01){var kc=cv2>.97?.009:1-Math.pow(.7,RDT*60);if(BE.length<4)BE.push(cv2*1.08);BL.push([-.2,cv2*1.08,kc]);band(-.2,cv2*1.08,kc,t);
      if(Math.random()<.2){var xx=Math.random();push(xx,Math.min(1,cv2),(Math.random()-.5)*40,20,S.rayon*10);}
      if(cv2>.97&&pmv){trace(-1,function(){return true;});}
      if(cv2>.97&&MOB){drop.ph+=rdt*.22;var dx2=.5+.34*Math.sin(drop.ph*1.1),dy2=.5+.3*Math.sin(drop.ph*.7);clean(dx2,dy2,-.03,S.rayon*6);push(dx2,dy2,Math.cos(drop.ph*1.1)*50,Math.cos(drop.ph*.7)*40,S.rayon*5);}}
    fin.classList.toggle('fx-show',showC);fin.classList.toggle('fx-q',outQ);}
  var u;
  u=use(G.curl);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uV,tex(0,vel.r.t));blit(curlF);
  u=use(G.vort);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uV,tex(0,vel.r.t));gl.uniform1i(u.uC,tex(1,curlF.t));gl.uniform1f(u.curl,S.tourbillons);gl.uniform1f(u.dt,dt);blit(vel.w);vel.swap();
  u=use(G.div);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uV,tex(0,vel.r.t));blit(div);
  u=use(G.copy);gl.uniform1i(u.uT,tex(0,pres.r.t));gl.uniform1f(u.k,S.pression);blit(pres.w);pres.swap();
  u=use(G.pres);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uD,tex(0,div.t));for(var i2=0;i2<Q.iters;i2++){gl.uniform1i(u.uP,tex(1,pres.r.t));blit(pres.w);pres.swap();}
  u=use(G.grad);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uP,tex(0,pres.r.t));gl.uniform1i(u.uV,tex(1,vel.r.t));blit(vel.w);vel.swap();
  function adv(src,diss,ce,ad){var u2=use(G.advect);gl.uniform1f(u2.ce,ce?1:0);gl.uniform1f(u2.ad,ad||0);gl.uniform2f(u2.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u2.uV,tex(0,vel.r.t));gl.uniform1i(u2.uS,tex(1,src.r.t));gl.uniform1f(u2.dt,dt);gl.uniform1f(u2.diss,diss);gl.uniform2f(u2.shift,0,shift);blit(src.w);src.swap();}
  strokes(rdt);if(pm.path.length)pm.path=[pm.path[pm.path.length-1]];
  adv(vel,S.vitesse,1);adv(dye,.53/(Math.max(.2,C.vigDuree)*S.temps),1,AD);
  if(hA>.001&&RGBA.type!==gl.UNSIGNED_BYTE){var uw=use(G.warp);gl.uniform1i(uw.uV,tex(0,vel.r.t));gl.uniform1i(uw.uS,tex(1,off.r.t));gl.uniform2f(uw.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1f(uw.dt,dt);gl.uniform1f(uw.rl,Math.exp(-rdt*1.9));gl.uniform2f(uw.shift,0,shift);blit(off.w);off.swap();}
  /* après le déplacement, on repose le papier : les rangées qui entrent par le bord ne passent jamais par le noir */
  BL.forEach(function(b){band(b[0],b[1],b[2],t,b[3]);});
  u=use(G.show);gl.uniform1i(u.uDye,tex(0,dye.r.t));gl.uniform1i(u.uVid,tex(1,vt));gl.uniform1i(u.uOff,tex(2,off.r.t));gl.uniform4fv(u.uHR,hR);gl.uniform2f(u.uVS,vW,vH);gl.uniform1f(u.uHA,hA);gl.uniform1f(u.uMono,MOB||CW<900?0:1);gl.uniform4fv(u.uFE,MOB||CW<900?[.1,.1,.24,.52]:FE);
  var al=[0,0,0];[u.uT0,u.uT1,u.uT2].forEach(function(loc,i){var T=act[i];gl.uniform1i(loc,tex(3+i,T?T.tex:giantTex));gl.uniform4fv([u.uR0,u.uR1,u.uR2][i],T?T.r:[0,0,0,0]);al[i]=T?T.a:0;});gl.uniform3fv(u.uA,al);gl.uniform4f(u.uTr,Math.max(.004,C.transition/200),C.bord/100,C.grain,0);gl.uniform4f(u.uAu,C.auPlace/100,Math.max(.01,C.auLargeur/100),C.auForce/100,C.auVar/100);gl.uniform4f(u.uFi,C.filmLum/100,C.filmContraste,C.filmRemous,0);gl.uniform3fv(u['uCo[0]']||u.uCo,COL);gl.uniform3f(u.uFA,FA[0],FA[1],C.finAurore/100);gl.uniform4f(u.uBE,BE[0]!=null?BE[0]:-9,BE[1]!=null?BE[1]:-9,BE[2]!=null?BE[2]:-9,BE[3]!=null?BE[3]:-9);gl.uniform1f(u.t,t);gl.uniform2f(u.res,W,H);blit(null);
  requestAnimationFrame(step);}
for(var j=0;j<6;j++){var c0=PAL[j%PAL.length],x0=Math.random(),y0=.2+Math.random()*.6;push(x0,y0,(Math.random()-.5)*160,(Math.random()-.5)*160,S.rayon*5);}
requestAnimationFrame(step);
window.FLUX={cfg:C,def:D,set:function(o){lire(o);appliquer();if('txtTitre' in o||'txtCorps' in o)redraw();}};
})();
