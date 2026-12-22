/* =====================================================================
   才気 · LES DEUX VISAGES
   Tout est dans le noir. Rien ne se révèle seul : la lumière n'existe que là où passe la main, puis le noir revient.
   1 · L'ENCRE : la même simulation de fluide que le site (mêmes formules, mêmes réglages), à l'écran.
   2 · LA PEAU : l'encre qui passe sur la tête s'y dépose et se referme au même rythme que les textes.
   3 · LE MIROIR : passer sur un signe (才 ou 気) révèle, au même moment et du même geste, une partie du visage. Les textes, eux, ne révèlent qu'eux-mêmes.
       才 sai, le talent : le visage du bas. 気 ki, l'esprit : le haut de la tête.
   4 · LE DÉFILEMENT : le héros (la phrase, la tête à droite), puis 才気 (la tête au centre), puis « Quand tout est possible » et ses deux textes (à droite).
       La tête tourne et les couleurs changent. Il s'ouvre et se ferme sur un gros plan.
   ===================================================================== */
(function(){
var root=document.documentElement,cv=document.getElementById('scene'),$=function(i){return document.getElementById(i);},VIDE=document.createElement('div'),ou=function(i){return $(i)||VIDE;};
var CALME=matchMedia('(prefers-reduced-motion: reduce)').matches,TACT=matchMedia('(hover:none)').matches,MOB=TACT||innerWidth<700;
/* ---------- réglages : ceux de l'encre viennent du site ---------- */
var C={taille:7,force:1,ouverture:22,transition:26,bord:120,grain:3.7,auLargeur:15,auForce:72,auPlace:47,auVar:45,elan:900,courant:2.2,tourbillons:3,temps:.45,frein:2.2,rayon:.0026,
  memoire:1.9,coulure:.55,miroir:.088};
var gl=null,R;
function sans(){root.classList.add('sans');}
try{gl=cv.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'});}catch(e){}
if(!gl||!window.THREE){sans();return;}
R=new THREE.WebGLRenderer({canvas:cv,context:gl,antialias:true});R.autoClear=false;R.outputEncoding=THREE.LinearEncoding;
var V2=THREE.Vector2,V3=THREE.Vector3,V4=THREE.Vector4;

/* ---------- morceaux de shaders partagés avec le site ---------- */
var NOISE='uniform sampler2D uN;float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
 'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(uN,(i+f+.5)/256.).r;}'+
 'float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+3.1)*.28+vn(p*4.3+7.7)*.17;}';
var COUL='uniform vec3 uCo[4];uniform vec4 uAu;uniform vec3 uTr;'+
 'vec3 aurG(float p){vec3 a=mix(uCo[0],uCo[1],smoothstep(0.,.35,p));a=mix(a,uCo[2],smoothstep(.3,.7,p));return mix(a,uCo[3],smoothstep(.72,1.,p));}'+
 'vec3 mag(float h){h=fract(h)*6.;vec3 V=vec3(.10,.80,.46),B=vec3(.10,.36,.95),P=vec3(.45,.20,.92),M=vec3(.93,.22,.70),R=vec3(.96,.22,.30),O=vec3(1.,.70,.26);'+
 'vec3 a=mix(V,B,smoothstep(0.,1.,h));a=mix(a,P,smoothstep(1.,2.,h));a=mix(a,M,smoothstep(2.,3.,h));a=mix(a,R,smoothstep(3.,4.,h));a=mix(a,O,smoothstep(4.,5.,h));return mix(a,V,smoothstep(5.,6.,h));}'+
 'float bordE(float a,float n){return a+(n-.5)*uTr.y*smoothstep(.02,.3,a)*(1.-smoothstep(.95,1.2,a));}'+
 'float ouvre(float ja){return smoothstep(.49-uTr.x,.49+uTr.x,ja);}'+
 'vec3 lisere(vec3 c,float ja,float wm,float af){float jb=exp(-pow((ja-uAu.x)/uAu.y,2.));return mix(c,aurG(clamp((ja-uAu.x+1.667*uAu.y)/(2.133*uAu.y)+(af-.5)*uAu.w,0.,1.))*(.75+.25*wm),min(jb*uAu.z,1.));}';
var hex=function(h){return new V3(parseInt(h.substr(1,2),16)/255,parseInt(h.substr(3,2),16)/255,parseInt(h.substr(5,2),16)/255);};
var U={ /* partagés */
  uN:{value:null},uCo:{value:['#081a52','#006b85','#1adb75','#b8f566'].map(hex)},uAu:{value:new V4(C.auPlace/100,C.auLargeur/100,C.auForce/100,C.auVar/100)},uTr:{value:new V3(C.transition/200,C.bord/100,C.grain)},
  uDye:{value:null},t:{value:0},res:{value:new V2(1,1)}};
(function(){var n=256,a=new Uint8Array(n*n*4);for(var i=0;i<a.length;i++)a[i]=Math.random()*256;var t=new THREE.DataTexture(a,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;U.uN.value=t;})();

/* ---------- passes plein écran ---------- */
var quadS=new THREE.Scene(),quadC=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);quad.frustumCulled=false;quadS.add(quad);
var VS='varying vec2 vUv,vL,vR,vT,vB;uniform vec2 texel;void main(){vUv=uv;vL=vUv-vec2(texel.x,0.);vR=vUv+vec2(texel.x,0.);vT=vUv+vec2(0.,texel.y);vB=vUv-vec2(0.,texel.y);gl_Position=vec4(position.xy,0.,1.);}';
function pass(fs,u){var o={texel:{value:new V2()}};for(var k in u)o[k]=u[k]&&u[k].value!==undefined?u[k]:{value:u[k]};return new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:o,depthTest:false,depthWrite:false,blending:THREE.NoBlending});}
function blit(m,rt){quad.material=m;R.setRenderTarget(rt||null);R.render(quadS,quadC);}
function rt(w,h,near){return new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:near?THREE.NearestFilter:THREE.LinearFilter,magFilter:near?THREE.NearestFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false});}
function dbl(w,h,n){return{r:rt(w,h,n),w:rt(w,h,n),swap:function(){var x=this.r;this.r=this.w;this.w=x;},jette:function(){this.r.dispose();this.w.dispose();}};}
var Q=MOB?{sim:64,dye:320,it:8}:{sim:96,dye:640,it:14},P='varying vec2 vUv;',P4='varying vec2 vUv,vL,vR,vT,vB;';
var G={
 copy:pass(P+'uniform sampler2D uT;uniform float k;void main(){gl_FragColor=k*texture2D(uT,vUv);}',{uT:null,k:.8}),
 clean:pass(P+'uniform sampler2D uT;uniform float asp,k,r;uniform vec2 pt;void main(){vec2 p=vUv-pt;p.x*=asp;float s=exp(-dot(p,p)/r);vec4 o=texture2D(uT,vUv);o.a=k>0.?min(o.a+k*s,max(o.a,1.15)):max(o.a+k*s,min(o.a,0.));gl_FragColor=o;}',{uT:null,asp:1,k:1,r:.01,pt:new V2()}),
 stroke:pass(P+'uniform sampler2D uT;uniform float asp,r;uniform vec4 sg[12];uniform float sk[12];void main(){vec4 o=texture2D(uT,vUv);float add=0.;vec2 p=vec2(vUv.x*asp,vUv.y);for(int i=0;i<12;i++){vec2 a=vec2(sg[i].x*asp,sg[i].y),b=vec2(sg[i].z*asp,sg[i].w),ab=b-a;float h=clamp(dot(p-a,ab)/max(dot(ab,ab),1e-7),0.,1.);vec2 d=p-a-ab*h;add+=sk[i]*exp(-dot(d,d)/r);}o.a=min(o.a+add,max(o.a,1.15));gl_FragColor=o;}',{uT:null,asp:1,r:.01,sg:{value:[0,0,0,0,0,0,0,0,0,0,0,0].map(function(){return new V4();})},sk:{value:new Float32Array(12)}}),
 splat:pass(P+'uniform sampler2D uT;uniform float asp,r;uniform vec4 col;uniform vec2 pt;void main(){vec2 p=vUv-pt;p.x*=asp;gl_FragColor=texture2D(uT,vUv)+col*exp(-dot(p,p)/r);}',{uT:null,asp:1,r:.01,col:new V4(),pt:new V2()}),
 advect:pass(P+'uniform sampler2D uV,uS;uniform vec2 texel;uniform float dt,diss,ad;void main(){vec2 c=vUv-dt*texture2D(uV,vUv).xy*texel;vec4 r=texture2D(uS,clamp(c,vec2(0.),vec2(1.)));r.rgb/=(1.+diss*dt);r.a/=(1.+(ad>0.?ad:diss)*dt);gl_FragColor=r;}',{uV:null,uS:null,dt:0,diss:0,ad:0}),
 div:pass(P4+'uniform sampler2D uV;void main(){float L=texture2D(uV,vL).x,R=texture2D(uV,vR).x,T=texture2D(uV,vT).y,B=texture2D(uV,vB).y;vec2 C=texture2D(uV,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}',{uV:null}),
 curl:pass(P4+'uniform sampler2D uV;void main(){float L=texture2D(uV,vL).y,R=texture2D(uV,vR).y,T=texture2D(uV,vT).x,B=texture2D(uV,vB).x;gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}',{uV:null}),
 vort:pass(P4+'uniform sampler2D uV,uC;uniform float curl,dt;void main(){float L=texture2D(uC,vL).x,R=texture2D(uC,vR).x,T=texture2D(uC,vT).x,B=texture2D(uC,vB).x,C=texture2D(uC,vUv).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=curl*C;f.y*=-1.;vec2 v=clamp(texture2D(uV,vUv).xy+f*dt,-1000.,1000.);gl_FragColor=vec4(v,0.,1.);}',{uV:null,uC:null,curl:C.tourbillons,dt:0}),
 pres:pass(P4+'uniform sampler2D uP,uD;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x,d=texture2D(uD,vUv).x;gl_FragColor=vec4((L+R+B+T-d)*.25,0.,0.,1.);}',{uP:null,uD:null}),
 grad:pass(P4+'uniform sampler2D uP,uV;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x;gl_FragColor=vec4(texture2D(uV,vUv).xy-vec2(R-L,T-B),0.,1.);}',{uP:null,uV:null}),
 /* le fond : le noir, le papier que l'encre découvre, les signes, et les textes écrits deux fois (rouge : ombre, vert : lumière) */
 fond:pass(P+'uniform sampler2D uDye,uKa,uT0,uT1,uT2;uniform float t,uPor,uHa,uHs;uniform vec2 res,uPx,uSh,uKc[2];uniform vec3 uEv,uTa,uTe;uniform vec4 uKm[2],uR0,uR1,uR2;'+NOISE+COUL+
  'vec2 tx(sampler2D T,vec4 r,vec2 s){if(r.z<=0.)return vec2(0.);vec2 q=(s-r.xy)/r.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec2(0.);return texture2D(T,q).rg;}'+
  'vec2 signe(vec2 s,vec2 c,vec4 m,float qui){if(m.w<=0.&&m.z>=1.)return vec2(0.);vec2 q=(s-c-m.xy)/m.z+c;float cote=uPor>.5?step(.5,q.y):step(.5,q.x);if(abs(cote-qui)>.5||q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec2(0.);vec2 v=texture2D(uKa,q).rg;return vec2(v.r*max(m.w,0.),v.g*clamp(m.w*4.-3.,0.,1.));}'+
  'void main(){float a=texture2D(uDye,vUv).a,ar=res.x/res.y;vec2 v=vUv*vec2(ar,1.);float n=(a>.02&&a<1.2)?fbm(v*uTr.z+t*.02):.5;float ja=bordE(a,n),wm=ouvre(ja);'+
  'vec2 s0=vec2(vUv.x,1.-vUv.y),k=vec2(vUv.x+uPx.x,1.-vUv.y-uPx.y);vec2 k0=signe(k,uKc[0],uKm[0],0.),k1=signe(k,uKc[1],uKm[1],1.);'+
  'vec2 w0=tx(uT0,uR0,s0)*uTa.x+tx(uT1,uR1,s0)*uTa.y+tx(uT2,uR2,s0)*uTa.z;float lum=k0.r*(.26+.2*uEv.x)+k1.r*(.26+.2*uEv.y)+w0.r,enc=min(1.,k0.g+k1.g+w0.g);'+
  'vec2 h=(vUv-.5)*vec2(ar,1.)-uSh;vec3 c=vec3(.047)+.016*exp(-dot(h,h)*5.)*uEv.z;if(uHa>.002){vec2 hh=(h*vec2(1.,.82)-vec2(0.,.05))/uHs;c+=uHa*vec3(.36,.355,.345)*exp(-dot(hh,hh)*(ar<.9?13.:5.2))*(ar<.9?.85:1.)*(.72+.56*fbm(v*1.7+vec2(t*.018,-t*.012)));}c=mix(c,vec3(1.,.99,.97),min(1.,lum)*uTe.x);'+
  'vec3 pap=vec3(.957,.953,.941)*(.975+.025*vn(vUv*res/240.+.3));h=(h+vec2(0.,.05))/max(uTe.y,.2);h*=vec2(2.5,1.35);pap*=1.-.2*exp(-dot(h,h)*2.6);pap=mix(pap,vec3(.07,.068,.072),enc);'+
  'c=mix(c,pap,wm);if(a>.05)c=lisere(c,ja,wm,fbm(v*1.1+vec2(t*.012,-t*.008)));c+=(h21(vUv*res+fract(t)*91.)-.5)*.03;gl_FragColor=vec4(c,1.);}',
  {uDye:U.uDye,uKa:null,uT0:null,uT1:null,uT2:null,uR0:new V4(),uR1:new V4(),uR2:new V4(),uTa:new V3(),uTe:new V3(1,1,0),uPor:0,uHa:0,uHs:1,uKc:{value:[new V2(),new V2()]},uKm:{value:[new V4(0,0,1,1),new V4(0,0,1,1)]},t:U.t,res:U.res,uPx:new V2(),uSh:new V2(),uEv:new V3(),uN:U.uN,uCo:U.uCo,uAu:U.uAu,uTr:U.uTr}),
 /* la peau : l'encre qui passe devant le visage s'y dépose, coule, et fait onduler la matière */
 peau:pass(P+'uniform sampler2D uOld,uPos,uNor,uDye;uniform mat4 uM,uVP;uniform vec3 uCam;uniform float dt,uMem,uCou,t,uAsp,uRm,uHaut,uRv;uniform sampler2D uSdf;uniform vec4 uMs[8];uniform vec2 uMq[8];'+NOISE+
  'void main(){vec4 p=texture2D(uPos,vUv);if(p.a<.5){gl_FragColor=vec4(0.);return;}float e=1./512.;'+
  'vec4 w=uM*vec4(p.xyz,1.);vec4 q=uVP*w;vec2 s=q.xy/q.w*.5+.5;vec3 n=normalize(mat3(uM)*texture2D(uNor,vUv).xyz);float f=smoothstep(.05,.3,dot(n,normalize(uCam-w.xyz)));'+
  'float dep=(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)?smoothstep(.22,.8,texture2D(uDye,s).a)*1.22*f*uRv:0.;'+
  'vec4 o=texture2D(uOld,vUv);float doigt=smoothstep(.42,.8,vn(vec2(vUv.x*46.,vUv.y*5.+3.)));float v=uCou*dt*(.004+.075*doigt);'+
  'float haut=texture2D(uOld,vUv-vec2((vn(vUv*22.+t*.05)-.5)*.0012,v)).r;float r=max(o.r,haut*.997);r*=exp(-dt/uMem*(1.+2.6*smoothstep(.62,.34,r)));float r2=max(r,dep);'+
  /* le miroir : le geste fait sur un signe ou un texte, reporté sur la tête (uMq : quel visage, quelle force) */
  'float ins=smoothstep(-.05,.05,texture2D(uSdf,vUv).r*2.-1.),mi=0.;float cr=(1.-ins)*smoothstep(-.05,.07,p.y+p.x*.10-uHaut+(vn(vUv*13.)-.5)*.16);vec2 sp=s*vec2(uAsp,1.);for(int i=0;i<8;i++){if(uMq[i].y<=0.)continue;vec2 A=uMs[i].xy*vec2(uAsp,1.),B=uMs[i].zw*vec2(uAsp,1.),ab=B-A;float h=clamp(dot(sp-A,ab)/max(dot(ab,ab),1e-7),0.,1.);vec2 d=sp-A-ab*h;float m=uMq[i].x>1.5?1.:uMq[i].x>.5?ins:cr;mi=max(mi,uMq[i].y*m*exp(-dot(d,d)/(uRm*uRm*(uMq[i].x<.5?2.1:1.))));}mi*=1.2*f*uRv;r2=max(r2,mix(r2,mi,.2));'+
  'float L=texture2D(uOld,vUv-vec2(e*2.,0.)).g+texture2D(uOld,vUv+vec2(e*2.,0.)).g+texture2D(uOld,vUv-vec2(0.,e*2.)).g+texture2D(uOld,vUv+vec2(0.,e*2.)).g;'+
  'float vi=(o.b+(L*.25-o.g)*.42)*.972+max(0.,r2-o.r)*.05;float h=(o.g+vi)*.992;gl_FragColor=vec4(r2,clamp(h,-1.,1.),clamp(vi,-1.,1.),1.);}',
  {uAsp:1,uRm:.09,uHaut:0,uRv:1,uSdf:null,uMs:{value:[0,0,0,0,0,0,0,0].map(function(){return new V4();})},uMq:{value:[0,0,0,0,0,0,0,0].map(function(){return new V2();})},uOld:null,uPos:null,uNor:null,uDye:U.uDye,uM:new THREE.Matrix4(),uVP:new THREE.Matrix4(),uCam:new V3(),dt:1/60,uMem:C.memoire,uCou:C.coulure,t:U.t,uN:U.uN})
};

/* ---------- la tête ---------- */
var DEP='uniform sampler2D uSdf,uPeau;uniform vec2 uF;uniform float t;vec3 bouge(vec3 p,vec3 n,vec2 u){float k=smoothstep(-.7,.7,texture2D(uSdf,u).r*2.-1.);float h=texture2D(uPeau,u).g;return p+n*(clamp(h,-.6,.6)*.03+k*(uF.y*.016+sin(t*1.05)*.0035)+(1.-k)*(uF.x*.007));}';
var LUM='vec3 LUMI=vec3(.299,.587,.114);';
var H={uSdf:{value:null},uAo:{value:null},uGr:{value:null},uPe:{value:null},uPeau:{value:null},uGl:{value:null},uOmb:{value:null},uOM:{value:new THREE.Matrix4()},
  uF:{value:new V2()},uUn:{value:0},uL:{value:new V3(-1,1,2)},uIn:{value:0},uAV:{value:new V3()},uMS:{value:0},uDep:{value:0},uTnt:{value:0},uCours:{value:0},uTp:{value:new V3()},uMK:{value:0},uFa:{value:1},uGp:{value:0},uPw:{value:0},uNk:{value:0},uRv:{value:1},uCam:{value:new V3()},
  t:U.t,res:U.res,uDye:U.uDye,uN:U.uN,uCo:U.uCo,uAu:U.uAu,uTr:U.uTr};
var tete=new THREE.ShaderMaterial({uniforms:H,extensions:{derivatives:true},vertexShader:
 'varying vec3 vP,vN,vW;varying vec2 vU;varying vec4 vO;uniform mat4 uOM;'+DEP+'void main(){vU=uv;vP=position;vec3 p=bouge(position,normal,uv);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vO=uOM*(w+vec4(normalize(vN)*.012,0.));gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:'varying vec3 vP,vN,vW;varying vec2 vU;varying vec4 vO;uniform sampler2D uSdf,uAo,uGr,uPe,uPeau,uGl,uOmb,uDye;uniform vec2 uF,res;uniform float uUn,uIn,uMS,uMK,t;uniform vec3 uL,uAV,uCam,uTp;uniform float uDep,uTnt,uCours,uFa,uRv,uGp,uPw,uNk;'+NOISE+COUL+`
 /* un bruit lisse, calculé et non lu dans une texture : les lignes d'encre n'ont aucune marche */
 float vf(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
 float ff(vec2 p){return vf(p)*.64+vf(p*2.07+3.1)*.36;}
 float boiteL(vec3 r,vec3 d,float w,float h){vec3 x=normalize(cross(vec3(0.,1.,0.),d)),y=cross(d,x);float z=dot(r,d);if(z<=0.)return 0.;vec2 p=vec2(dot(r,x),dot(r,y))/z;return smoothstep(w*(1.+.5*uGp),w*mix(.55,.05,uGp),abs(p.x))*smoothstep(h*(1.+.3*uGp),h*mix(.6,.1,uGp),abs(p.y));}
 /* le studio : deux grands bandeaux de lumière et un plafond ; e=1 : la pièce blanche */
 float studio(vec3 r,float e,vec3 kl){float n=boiteL(r,normalize(vec3(-1.,.15,.12)),.34,1.5)*1.5+boiteL(r,normalize(vec3(1.,.25,-.1)),.22,1.6)*1.9+boiteL(r,normalize(vec3(.1,1.,.35)),.8,.4)*.8+boiteL(r,kl,.26,.26)*2.6;
  float b=mix(.42,1.08,smoothstep(-.7,.7,r.y))-.55*boiteL(r,normalize(vec3(-.8,.1,.6)),.13,2.)-.6*boiteL(r,normalize(vec3(.95,.1,.35)),.18,2.);return mix(n*uIn,b,e);}
 float glyphe(vec2 u,float s,float qui){vec2 p=u*s;if(max(abs(p.x),abs(p.y))>.5)return 0.;p+=.5;return texture2D(uGl,vec2(p.x*.5+qui*.5,p.y),-.7).r;}
 float ombre(){vec3 p=vO.xyz/vO.w*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 1.;float s=0.,a=h21(gl_FragCoord.xy)*6.28;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*.011;a+=2.4;s+=step(p.z-.0022,texture2D(uOmb,p.xy+vec2(cos(a),sin(a))*r).r);}return s/8.;}
 void main(){
  vec2 s=gl_FragCoord.xy/res;float air=texture2D(uDye,s).a*uRv;vec3 pe=texture2D(uPeau,vU).rgb;float sd=texture2D(uSdf,vU).r*2.-1.,bk=max(.022,fwidth(sd)*.8),k=smoothstep(-bk,bk,sd),ao=texture2D(uAo,vU).r,gr=texture2D(uGr,vU).r;
  vec2 ar=vec2(res.x/res.y,1.);
  /* où en est la révélation, dans l'air et sur la peau */
  float nA=fbm(s*ar*uTr.z+t*.02),jaA=bordE(air,nA),E=ouvre(jaA);
  float nP=fbm(vP.xy*2.6+vP.z*1.3+t*.015);
  float jb0=max(jaA,bordE(pe.r,nP)),wm=ouvre(jb0);
  /* la surface */
  vec3 V=normalize(uCam-vW),N=normalize(vN);float e=1.5/512.;
  vec2 gH=vec2(texture2D(uPeau,vU+vec2(e,0.)).g-texture2D(uPeau,vU-vec2(e,0.)).g,texture2D(uPeau,vU+vec2(0.,e)).g-texture2D(uPeau,vU-vec2(0.,e)).g);
  vec2 gR=vec2(texture2D(uPeau,vU+vec2(e,0.)).r-texture2D(uPeau,vU-vec2(e,0.)).r,texture2D(uPeau,vU+vec2(0.,e)).r-texture2D(uPeau,vU-vec2(0.,e)).r);
  vec3 dx=dFdx(vW),dy=dFdy(vW);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 a2=cross(dy,N),a1=cross(N,dx),T=a2*ux.x+a1*uy.x,B=a2*ux.y+a1*uy.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));
  vec2 det=(texture2D(uPe,vU).rg-.502)*mix(1.5,.35,wm)*(1.-.62*uGp);float plat=smoothstep(.04,.3,dot(N,V));det*=plat;gH*=plat;gR*=plat;vec3 Nd=normalize(N*1.+im*(T*(det.x-gH.x*3.2-gR.x*.35)+B*(det.y-gH.y*3.2-gR.y*.35)));
  
  float nv=max(dot(Nd,V),0.),fr=pow(1.-nv,5.);vec3 Rf=reflect(-V,Nd);
  /* la lampe est dans la main du visiteur */
  vec3 lv=uL-vW;float ld=length(lv);vec3 L=lv/ld,kl=normalize(uL-uTp);float nl=dot(Nd,L),sh=ombre(),dif=max(nl,0.)*mix(sh,1.,E*.55)*uIn*(3.2+uPw)/(1.+ld*ld*.55);vec3 Hv=normalize(L+V);float nh=max(dot(Nd,Hv),0.);
  float bG=pow(max(dot(Nd,normalize(vec3(-1.,.25,-.25))),0.),2.),bD=pow(max(dot(Nd,normalize(vec3(1.,.35,-.35))),0.),2.);
  float amb=(.055+.05*Nd.y)*ao,contre=(bG*.34+bD*.62)*uIn*(.35+.65*ao);
  vec3 mG=mag(uTnt),mD=mag(uTnt+.13),tG=mix(vec3(1.),mG*1.5,uDep*.42),tD=mix(vec3(1.),mD*1.5,uDep*.42),bord=mix(mG,mD,smoothstep(-.35,.35,Nd.x))*pow(1.-max(dot(Nd,V),0.),2.1)*(.35+.65*smoothstep(.1,.8,abs(Nd.x)))*uDep*uIn*(.3+.7*ao),cc3=(tG*bG*.34*(1.+uDep*1.1)+tD*bD*.62*(1.+uDep*.5))*uIn*(.35+.65*ao);
  /* L'OMBRE : l'argile noire */
  float arg=.062+.035*gr,ao2=ao*ao;
  /* le contre-jour du héros : uFa = 0, la lumière est derrière, la tête n'est qu'un contour ; uFa = 1, elle est devant */
  float cjA=1.-nv,cj=0.;if(uFa<.999){vec2 kd=(uL-uTp).xy;cj=(pow(cjA,3.4)*(.30+.70*smoothstep(-.5,.9,dot(Nd.xy,kd/(length(kd)+.25))))+.55*pow(cjA,9.))*(.35+.65*ao)*(1.-uFa)*uIn;}
  float am2=amb*mix(.16,1.,uFa),st2=mix(.10+.25*cjA*cjA,1.,uFa);cc3*=mix(.55*cjA*cjA,1.,uFa);
  vec3 clay=vec3(1.,.99,.975)*(arg*(vec3(dif*2.5*ao+am2*1.6)+cc3*mix(1.7,2.2,uDep))+bord*.95+(pow(nh,mix(70.,22.,gr))*.34+pow(nh,9.)*.05)*sh*uIn*step(0.,nl)*ao+studio(Rf,0.,kl)*st2*(.034+.55*fr)*ao2*mix(vec3(1.),mix(tG,tD,smoothstep(-.4,.4,Rf.x)),.7)+vec3(1.,.985,.96)*cj*.95);
  /* LA LUMIÈRE */
  float lum=mix((amb*1.5+dif*.60+contre*.55)*mix(.25,1.,ao2),(.75+.15*Nd.y)*mix(.22,1.,ao2)+max(nl,0.)*.24*mix(sh,1.,.5)-.2*pow(1.-nv,2.),E);lum=lum/(1.+max(lum-.74,0.)*.7);
  lum=max(lum,.42*(.45+.55*ao)*(.8+.2*Nd.y)*uIn*(1.-E));
  float coat=studio(Rf,E,kl)*(.045+.75*fr);
  float wv=fbm(vP.xy*1.25+vec2(t*.03,-t*.045)),hu=t*.022*(1.-uDep)+(wv*.85+vP.y*.16)*mix(1.,.52,uDep)-uDep*.24+uTnt+(gH.x+gH.y)*.8;
  vec3 mS=vec3(0.),mK=vec3(0.);float mele=uUn;
  if(k<.999){
   if(uMS<.5){ /* encre flottante : les cercles d'encre du suminagashi, posés sur la porcelaine */
    vec2 q=vP.xy*vec2(1.,.86)+vec2(vP.z*.42,vP.z*.2);q+=(vec2(ff(q*1.5+t*.018),ff(q*1.5+vec2(5.2,1.3)-t*.015))-.5)*.66;q+=gH*.05;
    float d1=length(q-vec2(.16,.62)),d2=length(q-vec2(-.34,.18))+.06,d3=length(q-vec2(.36,-.2))+.1,d4=length(q-vec2(-.02,-.9))+.05;float f=min(min(d1,d2),min(d3,d4));f+=(vf(q*4.5+2.)-.5)*.035;
    float z=f*17.-t*.09-uCours,g=abs(fract(z)-.5)*2.,id=floor(z),aa=fwidth(z)*1.6+.02,w=mix(.035,.46,smoothstep(.56,.95,ff(q*1.35+4.))*(1.-.9*exp(-dot(vP-uAV,vP-uAV)*4.2)))+.03;float li=smoothstep(w+aa,w-aa,g);
    float dil=mix(1.,.5,smoothstep(.6,.95,h21(vec2(id,3.7))));vec3 en=mix(vec3(.028,.027,.032),mag(hu+f*.25),mele);
    mS=mix(vec3(.93,.925,.91),en,li*dil)*lum+coat*mix(1.,.8,E);mS+=en*li*mele*(1.-E)*.35;
   }else if(uMS<1.5){ /* laque noire : un miroir où passe l'aurore */
    float r1=studio(Rf,E,kl);float ba=smoothstep(.35,.75,fbm(Rf.xy*1.6+vec2(t*.03,0.)));mS=vec3(.012)+vec3(r1)*(mix(.26,.13,E)+.87*fr)*mix(1.25,.62,E)*mix(.4,1.,ao)+vec3(pow(nh,240.))*.9*sh*uIn*(1.-E)+mix(aurG(ba),mag(hu+Rf.x*.3),uUn)*ba*(.10+.5*fr+.3*uUn)*ao;
   }else{ /* signes : le visage écrit avec 才 */
    vec2 g=vU*58.;vec2 ce=fract(g)-.5;float lo=clamp(lum*1.05,0.,1.),a=glyphe(ce,mix(.80,1.75,smoothstep(.12,.85,lo)),1.);mS=mix(vec3(.95,.945,.93)*mix(.16+.9*lo,.42+.62*lo,E),mix(vec3(.025),mag(hu),mele),a);
   }}
  if(k>.001){
   vec3 mc;float vl=fbm(vec2(vP.x*4.6+wv*5.,vP.y*1.5-t*.09)),lt=smoothstep(.42,.78,fbm(vP.xy*vec2(2.4,1.5)+vec2(-t*.05,t*.06)+wv*2.2));
   mc=mix(mag(hu),mag(hu+.17),smoothstep(.28,.72,vl));
   if(uMK<.5){ /* aurore : l'énergie, qui éclaire d'elle-même */
    vec3 c1=mix(mc,vec3(1.,.985,.97),lt*.36)*(.9+.2*vl);c1=mix(c1,mag(hu+.34),smoothstep(.35,1.,1.-nv)*.75);
    mK=c1*mix(.30+.5*ao+dif*.5+contre*.4,mix(.62,1.06,ao)*(.86+.14*Nd.y)+max(nl,0.)*.12,E)+coat*.9+pow(nh,60.)*.5*sh*uIn*step(0.,nl);
   }else if(uMK<1.5){ /* mercure : le métal liquide, irisé */
    vec3 N2=normalize(Nd+.34*vec3(ff(vP.xy*3.+t*.05)-.5,ff(vP.yx*3.+4.-t*.045)-.5,0.));vec3 r2=reflect(-V,N2);float r1=mix(studio(r2,max(E,.42),kl)+studio(r2,0.,kl)*.45,studio(r2,1.,kl),E),i2=1.-max(dot(N2,V),0.);
    mK=mix(vec3(1.),mag(hu+i2*1.15),.62-.2*E)*(r1*.92+.07+.10*E+.42*pow(i2,2.))*mix(.45,1.,ao);
   }else{ /* signes : le visage écrit avec 気, qui monte comme un souffle */
    vec2 g=vU*58.+vec2(0.,t*.55);vec2 ce=fract(g)-.5;float lo=clamp(mix(lum*1.25+.1,lum,E),0.,1.),a=glyphe(ce,mix(1.7,.78,smoothstep(.1,.8,lo)),0.);vec3 cc=mix(mc,vec3(1.),lt*.3);mK=mix(vec3(.022)+mc*.05,cc*(.42+.85*lo),a);
   }}
  /* l'éclat du visage intérieur touche la matière qui le recouvre */
  float vo=0.;for(int i=0;i<6;i++){float a=float(i)*1.047;vo+=texture2D(uPeau,vU+vec2(cos(a),sin(a))*.022).r;}
  float eclat=smoothstep(.2,1.,vo/6.)*(1.-k)*exp(sd*4.5)*(1.-E)*(.35+.65*ao);mS+=mag(hu)*eclat*.38;clay+=mag(hu)*eclat*.22;
  vec3 c=mix(clay,mix(mS,mK,k),wm);if(jb0>.05)c=lisere(c,jb0,wm,fbm(vP.xy*1.7+t*.01));
  c=c/(1.+max(c-.92,0.)*.8);c+=(h21(s*res+fract(t)*57.)-.5)*.03;
  /* le cou se fond dans ce qu'il y a derrière : le noir, le papier ou un texte */
  gl_FragColor=vec4(c,smoothstep(-.93+uNk,-.6+uNk*.3,vP.y));}
 `});tete.transparent=true;
var ombreM=new THREE.ShaderMaterial({uniforms:H,side:THREE.DoubleSide,vertexShader:DEP+'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(bouge(position,normal,uv),1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,40),lamp=new THREE.OrthographicCamera(-1.25,1.25,1.25,-1.25,.1,8),mesh=null,vel,dye,dv,cu,pr,peau;
var om=new THREE.WebGLRenderTarget(MOB?768:1024,MOB?768:1024,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true,stencilBuffer:false});om.depthTexture=new THREE.DepthTexture(om.width,om.height,THREE.UnsignedIntType);om.depthTexture.minFilter=om.depthTexture.magFilter=THREE.NearestFilter;H.uOmb.value=om.depthTexture;
peau=dbl(512,512);

/* ---------- chargement ---------- */
var nb=0,NBT=6;function plus(){nb++;ou('ldb').style.transform='scaleX('+Math.min(1,nb/NBT)+')';}
function image(u,mip){return new Promise(function(ok,non){new THREE.TextureLoader().load(u,function(t){t.flipY=false;t.format=THREE.RGBAFormat;t.generateMipmaps=!!mip;t.minFilter=mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=mip?Math.min(8,R.capabilities.getMaxAnisotropy()):1;plus();ok(t);},undefined,non);});}
function maillage(){return fetch('tete.json').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){j=j[0];var b=atob(j.d),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function(a){var d=new Uint8Array(a),o=0,n=j.n;
    function plan(T,by,ct,st){var out=new T(ct*st);for(var s=0;s<st;s++){var p=0;for(var i=0;i<ct;i++){var v=by===1?d[o+i]:d[o+i]|d[o+ct+i]<<8;p+=v;out[i*st+s]=p;}o+=ct*by;}return out;}
    var q=plan(Int16Array,2,n,3),no=plan(Int8Array,1,n,3),uv=plan(Uint16Array,2,n,2),it=j.i/3,ix=new Uint16Array(j.i);
    for(var s=0;s<3;s++){var p=0;for(var k=0;k<it;k++){p=(p+(d[o+k]|d[o+it+k]<<8))&65535;ix[k*3+s]=p;}o+=it*2;}
    var P0=new Float32Array(n*3),U0=new Float32Array(n*2),N0=new Float32Array(n*3);for(var m=0;m<n*3;m++){P0[m]=q[m]/32000;N0[m]=no[m]/127;}for(m=0;m<n*2;m++)U0[m]=uv[m]/65535;
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P0,3));g.setAttribute('normal',new THREE.BufferAttribute(N0,3));g.setAttribute('uv',new THREE.BufferAttribute(U0,2));g.setIndex(new THREE.BufferAttribute(ix,1));plus();return g;});});}
var fontes=document.fonts?Promise.all(['500 40px Mincho','400 40px "Instrument Serif"','italic 400 40px "Instrument Serif"','400 16px Geist'].map(function(f){return document.fonts.load(f,'才気sai');})).catch(function(){}):Promise.resolve();
function charger(){Promise.all([maillage(),image('frontiere.webp'),image('relief-ao.webp'),image('grain.webp',true),image('peau.webp',true),fontes]).then(function(r){plus();pret(r);},function(e){console.warn(e);sans();});}
/* data-paresse : on ne télécharge le modèle que lorsque le visiteur s'approche de la section */
if($('visage').hasAttribute('data-paresse')&&window.IntersectionObserver){var io=new IntersectionObserver(function(e){if(e.some(function(x){return x.isIntersecting;})){io.disconnect();charger();}},{rootMargin:'250% 0px'});io.observe($('visage'));}else charger();

var PTS=[[],[]];
function pret(r){
  var g=r[0];H.uSdf.value=r[1];G.peau.uniforms.uSdf.value=r[1];H.uAo.value=r[2];H.uGr.value=r[3];H.uPe.value=r[4];
  mesh=new THREE.Mesh(g,tete);mesh.frustumCulled=false;scene.add(mesh);
  /* la carte des positions : où se trouve chaque point de la peau */
  function carte(ch){var o=rt(512,512),m=new THREE.ShaderMaterial({side:THREE.DoubleSide,depthTest:false,vertexShader:'varying vec3 v;void main(){v='+ch+';gl_Position=vec4(uv*2.-1.,0.,1.);}',fragmentShader:'varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}'});
    var s=new THREE.Scene(),x=new THREE.Mesh(g,m);x.frustumCulled=false;s.add(x);R.setRenderTarget(o);R.setClearColor(0,0);R.clear();R.render(s,quadC);return o.texture;}
  G.peau.uniforms.uPos.value=carte('position');G.peau.uniforms.uNor.value=carte('normal');
  /* quelques points témoins sur chaque visage, pour savoir ce que le visiteur a touché */
  var c=document.createElement('canvas');c.width=c.height=256;var x=c.getContext('2d');x.drawImage(H.uSdf.value.image,0,0,256,256);var im=x.getImageData(0,0,256,256).data,P0=g.attributes.position.array,U0=g.attributes.uv.array,N0=g.attributes.normal.array;
  function pres2(u,v){var b=0,bd=9;for(var i=0;i<U0.length/2;i++){var d=Math.hypot(U0[i*2]-u,U0[i*2+1]-v);if(d<bd){bd=d;b=i;}}return new V3(P0[b*3],P0[b*3+1],P0[b*3+2]);}
  H.uAV.value.copy(pres2(.43,.40));var HAUT=pres2(.43,.325);HAUT=HAUT.y+HAUT.x*.10;G.peau.uniforms.uHaut.value=HAUT;
  for(var i=0;i<P0.length/3;i+=7){if(U0[i*2]>.66)continue;var s=im[((U0[i*2+1]*255|0)*256+(U0[i*2]*255|0))*4]>127?1:0;if(s?P0[i*3+1]<-.45||N0[i*3+2]<.15:P0[i*3+1]+P0[i*3]*.10<HAUT||N0[i*3+2]<-.05)continue;PTS[s].push({p:new V3(P0[i*3],P0[i*3+1],P0[i*3+2]),c:0,x:0,y:0});}
  PTS=PTS.map(function(l){var n=Math.max(1,Math.floor(l.length/220));return l.filter(function(o,i){return i%n===0;});});
  textes();glyphes();taille();ecrire();root.classList.add('pret');T0=performance.now();lancee=true;requestAnimationFrame(boucle);
  if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',function(){signes();ecrire();});
}
/* ---------- les signes ---------- */
var MIN='Mincho,"Hiragino Mincho ProN","Yu Mincho",serif',SER='"Instrument Serif",serif',kc=document.createElement('canvas'),kt=new THREE.CanvasTexture(kc),KP=[[0,0,0],[0,0,0]],KC0=[[0,0],[0,0]];kt.flipY=false;kt.generateMipmaps=false;kt.minFilter=THREE.LinearFilter;G.fond.uniforms.uKa.value=kt;
function glyphes(){var c=document.createElement('canvas');c.width=256;c.height=128;var x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,128);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='500 124px '+MIN;['才','気'].forEach(function(g,i){x.fillText(g,64+i*128,68);x.lineWidth=5;x.strokeStyle='#fff';x.strokeText(g,64+i*128,68);});var t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=4;H.uGl.value=t;}
function signes(){if(!CW)return;var d=Math.min(devicePixelRatio||1,2),x=kc.getContext('2d'),por=CW/CH<.9;kc.width=Math.round(CW*d);kc.height=Math.round(CH*d);x.setTransform(d,0,0,d,0,0);x.fillStyle='#000';x.fillRect(0,0,CW,CH);x.globalCompositeOperation='lighter';x.textAlign='center';x.textBaseline='middle';
  var fs=por?Math.min(CW*.58,CH*.32):Math.min(CW*.37,CH*.7),po=por?[[.3,.215],[.7,.8]]:[[.2,.52],[.8,.52]],dit=[['才','sai','le talent, le don'],['気','ki','l’esprit, l’énergie']];
  var b=Math.max(20,Math.min(44,por?CW*.055:CW*.023));
  po.forEach(function(p,i){var X=p[0]*CW,Y=p[1]*CH;KP[i]=[p[0],1-p[1],fs/CH/2];x.fillStyle='rgb(255,0,0)';x.font='500 '+fs+'px '+MIN;x.fillText(dit[i][0],X,Y+fs*.04);
    x.fillStyle='rgb(0,255,0)';if(por){X=i?CW*.78:CW*.225;Y=i?CH*.8:CH*.145;KP[i][0]=X/CW;KP[i][1]=1-(Y+b*.8)/CH;}
    x.font='500 '+b*1.3+'px '+MIN;var w1=x.measureText(dit[i][0]).width;x.font='italic 400 '+b*1.5+'px '+SER;var w2=x.measureText(dit[i][1]).width,g=b*.36,x0=X-(w1+g+w2)/2;x.textAlign='left';x.fillText(dit[i][1],x0+w1+g,Y-b*.62);x.font='500 '+b*1.3+'px '+MIN;x.fillText(dit[i][0],x0,Y-b*.58);x.textAlign='center';
    x.font='400 '+b+'px '+SER;if(por){var m=dit[i][2].split(', ');x.fillText(m[0]+',',X,Y+b*.7);x.fillText(m[1],X,Y+b*1.75);}else x.fillText(dit[i][2],X,Y+b*.82);});
  x.globalCompositeOperation='source-over';kt.dispose();kt.needsUpdate=true;var uf=G.fond.uniforms;uf.uPor.value=por?1:0;po.forEach(function(p,i){uf.uKc.value[i].set(p[0],p[1]);KC0[i]=p;});}

/* ---------- les textes : deux phrases au même endroit, l'une dans l'ombre, l'autre dans la lumière ---------- */
function mots(el){(function go(n){if(n.hasAttribute&&n.hasAttribute('data-dom'))return;[].slice.call(n.childNodes).forEach(function(c){if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return;}var s=document.createElement('span');s.className='mw';s.textContent=w;f.appendChild(s);});n.replaceChild(f,c);}else if(c.nodeType===1)go(c);});})(el);}
function textes(){TXT=[].map.call(document.querySelectorAll('[data-encre]'),function(el){mots(el);var c=document.createElement('canvas'),t=new THREE.CanvasTexture(c),T={el:el,m:24,c:c,tex:t,r:[0,0,0,0],a:0,cy:9,duo:el.classList.contains('duo'),phrase:!!el.querySelector('[data-f]'),bas:el.classList.contains('vs-hb'),he:!!el.closest('.vs-hero'),q:''};t.flipY=false;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
  T.ecrire=function(force){var q=T.phrase?Math.round(EV[0]*16)+'/'+Math.round(EV[1]*16):'';if(!force&&q===T.q)return;T.q=q;var b=el.getBoundingClientRect(),d=Math.min(2,Math.max(1.5,devicePixelRatio||1)),w=Math.ceil((b.width+48)*d),h=Math.ceil((b.height+48)*d);if(b.width<2)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h;t.dispose();}
    if(force||!T.w)T.w=[].map.call(el.querySelectorAll('.mw'),function(s){var r=s.getBoundingClientRect(),k=getComputedStyle(s),f=s.closest('[data-f]');return{t:k.textTransform==='uppercase'?s.textContent.toUpperCase():s.textContent,x:r.left-b.left+24,y:r.top-b.top+24+r.height/2,w:r.width,h:r.height,f:k.fontStyle+' '+k.fontWeight+' '+k.fontSize+' '+k.fontFamily,ls:k.letterSpacing,o:s.closest('.duo-l')?1:s.closest('.duo-o')?0:2,s:f?+f.dataset.f:-1,p:el.tagName==='P',d:!!s.closest('.vs-hr')};});
    var x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';x.textBaseline='alphabetic';T.w.forEach(function(m){x.font=m.f;if('letterSpacing' in x)x.letterSpacing=m.ls==='normal'?'0px':m.ls;var g=x.measureText(m.t),as=g.fontBoundingBoxAscent||0,ds=g.fontBoundingBoxDescent||0,v=m.s>=0?.72+.28*EV[m.s]:m.p?.74:m.d?.55:.72;v=Math.round(v*255);x.fillStyle=m.o===1?'rgb(0,255,0)':m.o===0?'rgb('+v+',0,0)':'rgb('+v+',255,0)';x.fillText(m.t,m.x,m.y+(as-ds)/2);});t.needsUpdate=true;};return T;});}
function ecrire(){TXT.forEach(function(T){T.w=null;T.ecrire(true);});}

/* ---------- taille et netteté ---------- */
var CW=0,CH=0,W=0,HH=0,NET=MOB?[1.6,1.3,1.05,.85]:[1.5,1.25,1,.8],ni=0,HV=2,dec=0;
function taille(){var w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,d=Math.min(devicePixelRatio||1,NET[ni]);var nw=w!==CW||h!==CH;if(!nw&&taille.d===d)return;taille.d=d;CW=w;CH=h;W=Math.round(w*d);HH=Math.round(h*d);R.setPixelRatio(1);R.setSize(W,HH,false);U.res.value.set(W,HH);
  if(!nw)return;var a=w/h;function res(n){return a>1?[Math.round(n*a),n]:[n,Math.round(n/a)];}
  if(vel)[vel,dye,pr].forEach(function(x){x.jette();}),dv.dispose(),cu.dispose();var s=res(Q.sim),y=res(Q.dye);vel=dbl(s[0],s[1]);dye=dbl(y[0],y[1]);dv=rt(s[0],s[1],1);cu=rt(s[0],s[1],1);pr=dbl(s[0],s[1],1);[vel,dye,pr].forEach(function(f){[f.r,f.w].forEach(function(o){R.setRenderTarget(o);R.setClearColor(0,0);R.clear();});});
  var por=a<.9;HV=Math.max(1.98,1.02/(.7*a));dec=por?-.13:-.17;cam.aspect=a;cam.position.z=HV/2/Math.tan(12*Math.PI/180);cam.updateProjectionMatrix();signes();ecrire();}
addEventListener('resize',function(){if(mesh)taille();});

/* ---------- le geste ---------- */
var pm={x:.5,y:.5,path:[],on:false,vu:false,t:-1e9},SEG=[],lx=.5,ly=.6,vx=0;
var sec=$('visage'),scn=sec.querySelector('.vs-scene'),rec=sec.querySelector('.vs-recit');function pos(e){return[e.clientX/(CW||innerWidth),1-(e.clientY-HTOP)/(CH||innerHeight)];}
sec.addEventListener('pointerdown',function(e){if(e.pointerType==='touch'){var p=pos(e);pm.path=[p];pm.x=p[0];pm.y=p[1];pm.on=true;pm.vu=true;pm.t=performance.now();pm.t0=e.timeStamp;pm.p0=p;SEG.push({s:[p[0],p[1],p[0],p[1]],k:.6});touche([p,[p[0]+.001,p[1]]]);}});
sec.addEventListener('pointermove',function(e){if(e.pointerType==='touch'&&!pm.on)return;var ev=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!ev.length)ev=[e];if(!pm.vu||!pm.path.length)pm.path=[pos(e)];ev.forEach(function(o){pm.path.push(pos(o));});var l=pm.path[pm.path.length-1];pm.x=l[0];pm.y=l[1];pm.on=pm.vu=true;pm.t=performance.now();
  if(e.pointerType!=='touch'){var c=ou('cur').style;c.opacity=1;c.transform='translate('+e.clientX+'px,'+e.clientY+'px)';}});
function fin(e){if(e.pointerType==='touch'||e.type==='pointerleave'){pm.on=false;pm.path=[];ou('cur').style.opacity=0;}}
['pointerup','pointercancel','pointerleave'].forEach(function(n){sec.addEventListener(n,fin);});

function use(m,o){for(var k in o){var u=m.uniforms[k];if(u.value&&u.value.set&&Array.isArray(o[k]))u.value.set.apply(u.value,o[k]);else u.value=o[k];}return m;}
function clean(x,y,k,r){blit(use(G.clean,{uT:dye.r.texture,asp:CW/CH,pt:[x,y],k:k,r:r}),dye.w);dye.swap();}
function push(x,y,dx,dy,r){blit(use(G.splat,{uT:vel.r.texture,asp:CW/CH,pt:[x,y],col:[dx,dy,0,0],r:r||C.rayon}),vel.w);vel.swap();}
function geste(dt){
  var p=pm.path,n=p.length;if(n>9){var o=[];for(var i=0;i<9;i++)o.push(p[Math.round(i/8*(n-1))]);p=o;n=9;}
  if(n>1){for(i=1;i<n;i++){var a=p[i-1],b=p[i],dx=(b[0]-a[0])*CW/CH,dy=b[1]-a[1],L=Math.hypot(dx,dy);SEG.push({s:[a[0],a[1],b[0],b[1]],k:C.force*(.045+Math.min(1,L/.11)*.75)/Math.max(1,Math.min(3,n-1)*.6)});}while(SEG.length>12)SEG.shift();
    a=p[0];b=p[n-1];var ex=b[0]-a[0],ey=b[1]-a[1],m=Math.hypot(ex,ey),c=m>.028?.028/m:1,st=Math.min(4,1+Math.floor(m/.06));for(i=0;i<st;i++){var q=(i+1)/st;push(a[0]+ex*q,a[1]+ey*q,ex*c*C.elan,ey*c*C.elan,C.rayon*C.courant);}
    touche(p);}
  if(p.length)pm.path=[p[p.length-1]];
  if(SEG.length){var f=1-Math.exp(-dt*C.ouverture),u=G.stroke.uniforms;for(i=0;i<12;i++){var s=SEG[i],d=0;if(s){d=Math.abs(s.k)<.012?s.k:s.k*f;u.sg.value[i].set(s.s[0],s.s[1],s.s[2],s.s[3]);s.k-=d;}u.sk.value[i]=d;}SEG=SEG.filter(function(s){return Math.abs(s.k)>1e-4;});
    blit(use(G.stroke,{uT:dye.r.texture,asp:CW/CH,r:Math.pow(C.taille/100,2)}),dye.w);dye.swap();}}
/* CE QUE LE TRAIT TOUCHE
   Sur la tête : l'encre s'y dépose d'elle-même. Sur un signe : le même geste est reporté sur le visage. Sur un texte : seul le texte se révèle.
   Zones : 0 = le haut de la tête, le crâne (気 ki, l'esprit), 1 = le visage du bas (才 sai, le talent). Signes : 0 = 才, 1 = 気. */
var MS=[],BO=[[0,0,1,1],[0,0,1,1],[0,0,1,1]],RY=.082;
function pres(a,b,L){var ar=CW/CH,ax=a[0]*ar,ay=a[1],ux=(b[0]-a[0])*ar,uy=b[1]-a[1],l=Math.max(ux*ux+uy*uy,1e-9);for(var j=0;j<L.length;j++){var o=L[j],h=Math.max(0,Math.min(1,((o.x*ar-ax)*ux+(o.y-ay)*uy)/l));if(Math.hypot(o.x*ar-ax-ux*h,o.y-ay-uy*h)<RY)o.c=1;}}
/* q : 0 le crâne, 1 le visage du bas, 2 toute la tête ; a et b : le geste, de 0 à 1 dans la boîte du signe ou du texte */
function miroir(a,b,q){var B=BO[q],f=function(p){return[B[0]+(B[2]-B[0])*(.08+.84*p[0]),B[1]+(B[3]-B[1])*(.08+.84*p[1])];},A=f(a),Z=f(b);MS.push({s:[A[0],A[1],Z[0],Z[1]],q:q,t:0});while(MS.length>8)MS.shift();if(q!==1)pres(A,Z,PTS[0]);if(q!==0)pres(A,Z,PTS[1]);}
function touche(p){var a=p[0],b=p[p.length-1],ar=CW/CH,Bt=BO[2];if(b[0]>Bt[0]-.02&&b[0]<Bt[2]+.02&&b[1]>Bt[1]-.02&&b[1]<Bt[3]+.02)pm.ec=temps;for(var i=1;i<p.length;i++){pres(p[i-1],p[i],PTS[0]);pres(p[i-1],p[i],PTS[1]);}
  if(PO.m<.3)KP.forEach(function(K,s){var g=function(q){return[(q[0]-K[0])*ar/K[2]*.55+.5,(q[1]-K[1])/K[2]*.55+.5];},A=g(a),Z=g(b);if(Z[0]>-.02&&Z[0]<1.02&&Z[1]>-.02&&Z[1]<1.02)miroir(A,Z,1-s);});
  TXT.forEach(function(T){var r=T.r;if(T.a<.3||!T.duo)return;var g=function(q){return[(q[0]-r[0])/r[2],1-(1-q[1]-r[1])/r[3]];},A=g(a),Z=g(b);if(Z[0]<0||Z[0]>1||Z[1]<0||Z[1]>1)return;pm.ec=temps;pm.lu=pm.lu||0;pm.lu+=Math.hypot(Z[0]-A[0],Z[1]-A[1]);
    /* le texte ne révèle le visage qu'au moment 才気 (les signes, plus haut) ; ici il ne révèle que lui-même. Dans le héros, il appelle la lumière. */
    pm.tx=temps;if(T.he)miroir(A,Z,2);});}

/* ---------- l'histoire ---------- */
var T0=0,lancee=false,yaw=0,pit=0,vy=0,vp=0,temps=0,EV=[0,0],son=[0,0],LIRE=0,AVA=0;
/* LE RÉCIT. Chaque étape se règle sur la place de son texte à l'écran, pas sur un pourcentage : il s'adapte à tous les formats. */
var AC={her:1,dep:0,sai:0,par:0,gau:0,ext:0},HTOP=0,TXT=[],PO={x:.735,y:0,s:1,b:0,m:1};
function rp(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}
var sgn=$('saiki'),HERO=!!sec.querySelector('.vs-hero');   /* S : l'avancée depuis les signes ; négative pendant le héros */
function recit(dt){var q=sec.getBoundingClientRect(),S=-(sgn?sgn.getBoundingClientRect().top:q.top)/CH,Sh=-q.top/CH,reste=(q.bottom-CH)/CH,por=CW/CH<.9;
  /* le défilement doux du site déplace la page par transform : sticky n'y fonctionne pas, on tient la scène nous-mêmes */
  if(root.classList.contains('is-smooth')){scn.style.position='absolute';scn.style.left=scn.style.right='0';scn.style.top=Math.max(0,Math.min(q.height-CH,-q.top))+'px';if(rec)rec.style.marginTop='0';}
  /* data-vague : tant que la vague de la section précédente descend dans celle-ci, le haut de la scène reste transparent */
  if(sec.hasAttribute('data-vague')){var mv=Sh<.42?Math.round(34*(1-rp(.08,.42,Sh))):0;if(mv!==recit.m){recit.m=mv;cv.style.webkitMaskImage=cv.style.maskImage=mv?'linear-gradient(transparent '+mv*.25+'%,#000 '+mv+'%)':'';}}
  HTOP=cv.getBoundingClientRect().top;
  TXT.forEach(function(T){var b=T.el.getBoundingClientRect();T.r=[(b.left-T.m)/CW,(b.top-HTOP-T.m)/CH,(b.width+2*T.m)/CW,(b.height+2*T.m)/CH];T.cy=(b.top-HTOP+b.height/2)/CH;var va=T.a;T.a=por?rp(1.02,.93,(b.top-HTOP)/CH)*rp(.48,.6,T.cy):rp(1.04,.86,(b.top-HTOP)/CH)*rp(.0,.2,T.cy);if(T.bas&&va!==T.a)T.el.style.opacity=T.a;});
  var RT=TXT.filter(function(T){return T.duo&&!T.he;}),c=function(i){return RT[i]?RT[i].cy:9;},o=por?.2:0;
  /* la phrase et le devoir ensemble (c0 et c1), puis la mission (c2). Chaque écran a sa pose et sa couleur.
     La tête tourne pendant que l'écran est vide entre deux textes ; elle est posée dès que le texte arrive au centre, et ne bouge plus tant qu'on le lit. */
  var V={her:HERO?1-rp(-.66,.1,S):0,dep:rp(HERO?.5:.32,HERO?1.38:1.2,S),sai:rp(1.4+o,.66+o,(c(0)+c(1))/2),par:rp(1.4+o,.66+o,c(2)),gau:rp(1.27+o,.74+o,c(2)),ext:sec.hasAttribute('data-eteint')?rp(.78,.10,reste):0},k=1-Math.exp(-dt*7);
  for(var z in V)AC[z]+=(V[z]-AC[z])*k;
  /* le temps de lire : devant un texte, la lumière reste plus longtemps, comme sur le site */
  var lit=PO.m>.6&&TXT.some(function(T){return T.duo&&T.a>.6;})?.8:0;LIRE+=(lit-LIRE)*Math.min(1,dt*2.5);
  /* où se tient la tête */
  var P=PO,M=P.m=Math.max(AC.her,AC.dep);P.x=.5+(por?0:.235)*M;P.s=1;P.y=por?.2*HV*M:0;
  /* elle tourne vers le visage dont parle le texte : le bas, le haut, puis d'un profil à l'autre */
  /* sur la mission, elle traverse l'écran : la tête à gauche, tournée vers le texte qui est à droite (ordinateur) */
  P.b=0;P.b+=(-.5-P.b)*AC.sai;P.b+=(.72-P.b)*AC.par;P.b*=1-AC.ext*.8;
  /* devant la phrase, elle s'incline un peu */
  P.p=.14*AC.sai*(1-AC.par);
  /* LES DEUX GROS PLANS. Ouverture : en contre-plongée, tout près, coupé par le bord droit. Fin : en plongée, coupé par le bord gauche.
     [rotation, bascule (négatif : vu d'en bas ; positif : vu d'en haut), taille, place en largeur, place en hauteur] */
  var gp=Math.min(1,CW/CH/1.6),GO=por?[-.5,-.5,1.45,.67,.31]:[-.6,-.5,2.2*gp,.875,.12],GF=por?[.12,.8,1.45,.34,.2]:[.1,.85,2.1*gp,.17,-.12];
  [[GO,AC.her],[GF,AC.gau]].forEach(function(z){var g=z[1],k=z[0];if(g<=0)return;P.b+=(k[0]-P.b)*g;P.p+=(k[1]-P.p)*g;P.s+=(k[2]-P.s)*g;P.x+=(k[3]-P.x)*g;P.y+=(k[4]*HV-dec*(1-(por?M*.6:0))*P.s-P.y)*g;});
  P.g=Math.max(AC.her,AC.gau);
  /* la couleur, elle aussi, avance avec la page : bleu-violet sur la phrase, magenta sur la mission */
  P.t=.25*AC.dep+.28*AC.par;}
function histoire(dt){
  for(var s=0;s<2;s++){var L=PTS[1-s],n=0;for(var i=0;i<L.length;i++)if(L[i].c>0){L[i].c-=dt/(C.memoire/(1-.8*LIRE));n++;}
    EV[s]+=(Math.min(1,n/Math.max(1,L.length)*2.2)-EV[s])*Math.min(1,dt*4);
    if(EV[s]>.4&&!son[s]){son[s]=1;if(window.SONV)SONV.eveil(s);}else if(EV[s]<.1)son[s]=0;}
  for(i=MS.length-1;i>=0;i--){MS[i].t+=dt;if(MS[i].t>.3)MS.splice(i,1);}}

function encre(dt0){var dt=dt0*C.temps,tx=[1/vel.r.width,1/vel.r.height];
  blit(use(G.curl,{texel:tx,uV:vel.r.texture}),cu);
  blit(use(G.vort,{texel:tx,uV:vel.r.texture,uC:cu.texture,dt:dt}),vel.w);vel.swap();
  blit(use(G.div,{texel:tx,uV:vel.r.texture}),dv);blit(use(G.copy,{uT:pr.r.texture}),pr.w);pr.swap();
  use(G.pres,{texel:tx,uD:dv.texture});for(var i=0;i<Q.it;i++){G.pres.uniforms.uP.value=pr.r.texture;blit(G.pres,pr.w);pr.swap();}
  blit(use(G.grad,{texel:tx,uP:pr.r.texture,uV:vel.r.texture}),vel.w);vel.swap();
  blit(use(G.advect,{texel:tx,uV:vel.r.texture,uS:vel.r.texture,dt:dt,diss:C.frein,ad:0}),vel.w);vel.swap();
  blit(use(G.advect,{texel:tx,uV:vel.r.texture,uS:dye.r.texture,dt:dt,diss:4,ad:1.9*(1-.8*LIRE)}),dye.w);dye.swap();U.uDye.value=dye.r.texture;}

var m4=new THREE.Matrix4(),biais=new THREE.Matrix4(),v0=new V3(),reste=0,dern=0;
/* FACE : dans le héros, 0 = la lumière est derrière la tête, 1 = elle est devant. Elle fait le tour quand on éclaire la phrase ou le visage. */
var FACE=HERO?0:1,ECL=0;
function image3d(dt,now,dessine){
  temps+=dt;U.t.value=temps%4000;taille();recit(dt);
  geste(dt);histoire(dt);encre(dt);
  /* la tête suit la main, avec du poids  ; au défilement, c'est le récit qui la tourne */
  var libre=now-pm.t>2600||!pm.vu,X=(pm.x-PO.x)*2,Y=(pm.y-.5)*2,sw=CALME?0:1;
  var jeu=(1-.8*AC.dep-.2*AC.her)*(1-.5*(PO.g||0)),rd=13+11*AC.dep,fr=6.6+2.6*AC.dep,cy=(libre?Math.sin(temps*.33)*.2*sw:-X*.42)*jeu+PO.b,cp=(libre?Math.sin(temps*.27+1)*.035*sw:-Y*.1)*jeu+(PO.p||0)+.13*EV[1]*(1-PO.m);
  vy+=((cy-yaw)*rd-vy*fr)*dt;yaw+=vy*dt;vp+=((cp-pit)*rd-vp*fr)*dt;pit+=vp*dt;yaw=Math.max(-.95,Math.min(.95,yaw));
  mesh.rotation.set(pit,yaw,-yaw*.05);mesh.scale.setScalar(PO.s);mesh.position.x=(PO.x-.5)*HV*CW/CH;mesh.position.y=dec*(1-(CW/CH<.9?PO.m*.6:0))*PO.s+PO.y+Math.sin(temps*.5)*.008*sw;H.uTp.value.set(mesh.position.x,mesh.position.y-dec*PO.s,0);mesh.updateMatrixWorld(true);cam.updateMatrixWorld(true);
  var IN=Math.min(1,(now-T0)/3400+AVA);IN=IN*IN*(3-2*IN);IN*=1-.93*AC.ext;H.uIn.value=IN;H.uDep.value=AC.dep;H.uTnt.value=PO.t;H.uCours.value=AC.par*1.6;
  /* la lampe : à la main du visiteur ; au repos, elle tourne lentement */
  var tx0=libre?PO.x+(-.16*PO.m*(1-2*AC.gau))+Math.cos(temps*.4+2.4)*(.42-.24*PO.m):pm.x,ty0=libre?.72+Math.sin(temps*.31)*.2:pm.y,ks=1-Math.exp(-dt*(libre?1.4:5));lx+=(tx0-lx)*ks;ly+=(ty0-ly)*ks;
  var vise=pm.ec!==undefined&&temps-pm.ec<1.3?1:0;ECL+=(vise-ECL)*(1-Math.exp(-dt*(vise?1.9:.95)));FACE=Math.max(ECL,1-rp(.12,.95,AC.her));var fa=FACE*FACE*(3-2*FACE);
  H.uFa.value=fa;H.uRv.value=G.peau.uniforms.uRv.value=1-rp(.02,.5,AC.her);G.fond.uniforms.uHa.value=(1-fa)*Math.min(1,(now-T0)/2600+AVA);
  var asp=CW/CH;H.uL.value.set((lx-.5)*HV*Math.min(asp,1.9)*1.15-(1-IN)*2,(ly-.5)*HV*1.1+.25+(1-IN)*1.2,1.28+(PO.s-1)*1.35);
  /* de derrière à devant, en passant par le côté où se trouve la main */
  if(fa<.999){var cot=lx<PO.x?-1:1,tour=Math.sin(Math.PI*fa);H.uL.value.x=H.uL.value.x*fa+(1-fa)*(mesh.position.x+(lx-PO.x)*.9)+cot*tour*.75;H.uL.value.y+=(1-fa)*.35;H.uL.value.z=-1.7+2.98*fa;}
  H.uGp.value=rp(1.15,2,PO.s);H.uNk.value=CW/CH<.9?.2*AC.her:0;H.uPw.value=2.6*rp(1,2,PO.s)*AC.her-.7*rp(1,2,PO.s)*AC.gau;G.fond.uniforms.uHs.value=1+(PO.s-1)*.6;H.uF.value.set(EV[1]*H.uRv.value,EV[0]*H.uRv.value);H.uUn.value=AC.dep*.92;H.uCam.value.copy(cam.position);
  /* les points témoins, à l'écran */
  m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mesh.matrixWorld);for(var s=0;s<2;s++)PTS[s].forEach(function(o){v0.copy(o.p).applyMatrix4(m4);o.x=v0.x*.5+.5;o.y=v0.y*.5+.5;});
  [0,1].forEach(function(s){var B=[9,9,-9,-9];PTS[s].forEach(function(o){B[0]=Math.min(B[0],o.x);B[1]=Math.min(B[1],o.y);B[2]=Math.max(B[2],o.x);B[3]=Math.max(B[3],o.y);});BO[s]=B;});BO[2]=[Math.min(BO[0][0],BO[1][0]),Math.min(BO[0][1],BO[1][1]),Math.max(BO[0][2],BO[1][2]),Math.max(BO[0][3],BO[1][3])];
  /* la peau, à pas constant */
  var u=G.peau.uniforms;u.uM.value.copy(mesh.matrixWorld);u.uVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);u.uCam.value.copy(cam.position);u.uMem.value=C.memoire/(1-.8*LIRE);u.uAsp.value=CW/CH;u.uRm.value=C.miroir*(CW/CH<.9?.8:1);for(var ms=0;ms<8;ms++){var M=MS[ms];if(M)u.uMs.value[ms].set(M.s[0],M.s[1],M.s[2],M.s[3]);u.uMq.value[ms].set(M?M.q:0,M?Math.max(0,1-M.t/.3):0);}reste=Math.min(reste+dt,.05);while(reste>=1/61){reste-=1/60;u.uOld.value=peau.r.texture;blit(G.peau,peau.w);peau.swap();}
  H.uPeau.value=peau.r.texture;
  if(!dessine)return;
  /* l'ombre portée */
  var hx=mesh.position,ls=1.25*PO.s;if(lamp.right!==ls){lamp.right=lamp.top=ls;lamp.left=lamp.bottom=-ls;lamp.updateProjectionMatrix();}lamp.position.copy(H.uL.value).sub(H.uTp.value).normalize().multiplyScalar(4).add(hx);lamp.lookAt(hx);lamp.updateMatrixWorld(true);lamp.matrixWorldInverse.copy(lamp.matrixWorld).invert();H.uOM.value.multiplyMatrices(lamp.projectionMatrix,lamp.matrixWorldInverse);
  H.uOmb.value=null;mesh.material=ombreM;R.setRenderTarget(om);R.clear();R.render(scene,lamp);H.uOmb.value=om.depthTexture;mesh.material=tete;
  var ex=1-AC.ext*.9,uf=G.fond.uniforms;use(G.fond,{uPx:[(1-PO.m)*yaw*.012,-(1-PO.m)*pit*.02],uSh:[(PO.x-.5)*CW/CH-(lx-PO.x)*.1,mesh.position.y/HV+.02-(ly-.5)*.08],uEv:[EV[0],EV[1],IN],uTe:[Math.min(1,IN*1.5+AC.ext),PO.s*2/HV,0]});
  /* les signes rejoignent la tête et passent derrière elle */
  var d2=PO.m*PO.m*(3-2*PO.m);[0,1].forEach(function(i){var c=KC0[i];uf.uKm.value[i].set((PO.x-c[0])*d2,(.5-mesh.position.y/HV-.06-c[1])*d2,1-.72*d2,1-rp(.86,1,PO.m));});
  var vus=TXT.filter(function(T){return T.a>.01&&T.r[1]<1&&T.r[1]+T.r[3]>0;}).slice(0,3);[0,1,2].forEach(function(i){var T=vus[i];if(T&&T.phrase)T.ecrire();uf['uT'+i].value=T?T.tex:kt;if(T)uf['uR'+i].value.set(T.r[0],T.r[1],T.r[2],T.r[3]);else uf['uR'+i].value.set(0,0,0,0);});uf.uTa.value.set(vus[0]?vus[0].a:0,vus[1]?vus[1].a:0,vus[2]?vus[2].a:0);
  R.setRenderTarget(null);R.clear();blit(G.fond,null);R.render(scene,cam);
}
/* l'image s'allège toute seule si l'appareil peine */
var qn=0,qs=0,qw=0;
function qualite(ms){if(ms>160||ni>=NET.length-1)return;if(qw<80){qw++;return;}qn++;qs+=ms;if(qn>=60){var m=qs/qn;qn=qs=0;if(m>23){ni++;qw=30;}}}
function boucle(now){requestAnimationFrame(boucle);if(!lancee||document.hidden)return;var qr=sec.getBoundingClientRect();if(qr.bottom<-innerHeight*.15||qr.top>innerHeight*1.15){dern=0;return;}if(!boucle.vu){boucle.vu=1;T0=now;}var ms=now-(dern||now-16);dern=now;qualite(ms);image3d(Math.min(ms/1000,1/28),now,true);indice(now);}
/* ---------- l'invitation ---------- */
var dit=ou('dit'),dq='';
function indice(now){var q='';
  if(AC.her>.9){if(now-T0>3000&&!(pm.lu>.6)&&EV[0]<.35&&EV[1]<.35&&!pm.hf)q=TACT?'Passez le doigt sur la phrase':'Passez la souris sur la phrase';else pm.hf=pm.hf||now-T0>3000;}
  else if(PO.m<.05){if(EV[0]>.35||EV[1]>.35)pm.fait=true;if(now-T0>3600){if(!pm.fait)q=TACT?'Passez le doigt sur un signe ou sur un visage':'Passez la souris sur un signe ou sur un visage';else if(now-pm.t>5000)q='Faites défiler';}}
  else if(AC.dep>.9&&AC.ext<.1&&!(pm.lu>.6)){var T=TXT.filter(function(T){return T.duo&&T.a>.9;})[0];if(T){pm.tl=pm.tl||now;if(now-pm.tl>1500)q=TACT?'Passez le doigt sur le texte':'Passez la souris sur le texte';}}
  if(q!==dq){dq=q;if(q){dit.textContent=q;dit.classList.toggle('au-h',AC.her>.5);}dit.classList.toggle('la',!!q);}}

/* ---------- les matières ---------- */
var CH0=[0,0];try{var g0=JSON.parse(localStorage.getItem('sayki-matieres-2'));if(g0&&g0.length===2)CH0=g0.map(function(v){return Math.max(0,Math.min(2,v|0));});}catch(e){}
function matiere(s,i){CH0[s]=i;H[s?'uMS':'uMK'].value=i;[].forEach.call(document.querySelectorAll('.mat [data-v="'+s+'"] button'),function(b,j){b.setAttribute('aria-pressed',j===i);});try{localStorage.setItem('sayki-matieres-2',JSON.stringify(CH0));}catch(e){}}
[0,1].forEach(function(s){matiere(s,CH0[s]);[].forEach.call(document.querySelectorAll('.mat [data-v="'+s+'"] button'),function(b,i){b.addEventListener('click',function(){matiere(s,i);montre(s);});});});
var mp=ou('mat'),mb=ou('matB');function volet(o){mp.classList.toggle('la',o);mb.setAttribute('aria-expanded',o);mb.textContent=o?'Fermer':'Matières';}
mb.addEventListener('click',function(){volet(!mp.classList.contains('la'));});addEventListener('keydown',function(e){if(e.key==='Escape')volet(false);});
/* au choix d'une matière, un seul passage d'encre sur son visage, pour la voir */
function montre(s){var i=0;(function f(){var g=function(v){return[.5+.42*Math.sin(v*9),.95-v*.9];};miroir(g(i/16),g((i+1)/16),1-s);if(++i<16)setTimeout(f,45);})();}
/* pour l'intégration dans le site */
window.VISAGE={montre:montre,matiere:matiere,reglages:C,etat:function(){return{f:EV.slice(),un:Math.min(EV[0],EV[1]),recit:JSON.parse(JSON.stringify(AC)),pose:[PO.b,PO.p,PO.t,yaw,pit],textes:TXT.filter(function(T){return T.duo&&!T.he;}).map(function(T){return T.cy;}),touche:EV.map(function(v){return Math.max(v,pm.tx===undefined?0:.8*Math.exp(-(temps-pm.tx)/1.2));}),net:NET[ni],actif:!!(pm.vu&&performance.now()-pm.t<400),x:pm.x,y:pm.y};},
  arret:function(){lancee=false;},reprise:function(){lancee=true;},avance:function(s,p){AVA=1;var n=Math.round(s*30);for(var i=0;i<n;i++){if(p){var a=p((i+1)/n);if(a){pm.path=pm.path.length?pm.path.concat([a]):[a];pm.x=a[0];pm.y=a[1];pm.vu=true;pm.t=performance.now();}}image3d(1/30,performance.now(),i===n-1);}}};
})();
