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
/* MOBILE. Le défilement du téléphone est plus rapide que n'importe quel dessin : une toile fixe court toujours après lui (texte qui saccade).
   Ici la toile est posée DANS la page : elle dépasse l'écran en haut et en bas (PAD) et défile avec le contenu, collée au doigt ;
   à chaque image on la recale. Elle ne redevient fixe que pour la fin, où la phrase reste immobile. */
var NAT=MOB&&!root.classList.contains('is-smooth'),PAD=0,HT=innerHeight,VH=innerHeight,PIN=null;
function bc(e){var q=e['getBoundingClientRect']();return PAD?{left:q.left,right:q.right,width:q.width,height:q.height,top:q.top+PAD,bottom:q.bottom+PAD}:q;}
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
var Q=MOB?{sim:56,dye:224,iters:8}:{sim:96,dye:640,iters:14};
var S={temps:0.45, pigment:0.16, vitesse:2.2, tourbillons:3, pression:0.8, rayon:0.0026, suivi:1, remous:0.18};
/* tous les réglages de l'effet, au même endroit ; la page /reglage-aurora les modifie en direct (window.FLUX.set) */
var D={taille:7,force:1,ouverture:22,duree:1,transition:26,bord:120,grain:3.7,
  auLargeur:15,auForce:72,auPlace:47,auVar:45,c1:'#081a52',c2:'#006b85',c3:'#1adb75',c4:'#b8f566',
  elan:900,courant:2.2,tourbillons:3,vitesse:45,frein:2.2,vivant:1,
  filmLum:78,filmContraste:1.2,filmRemous:1,txtTitre:80,txtCorps:56,
  finVague:50,finScroll:1.5,finAurore:100,
  vigForce:.5,vigNoir:.5,vigElan:1,vigTaille:1,vigDuree:1,curseur:12,
  pellicule:14,sonMusique:100,sonEncre:100};
var C={};for(var dk in D)C[dk]=D[dk];
function lire(o){for(var k in o)if(k in D){if(typeof D[k]==='string'){if(/^#[0-9a-f]{6}$/i.test(o[k]))C[k]=o[k];}else{var v=parseFloat(o[k]);if(isFinite(v))C[k]=v;}}}
try{var rq=new URLSearchParams(location.search).get('reglages');if(rq)rq.split('~').forEach(function(x){var i=x.indexOf('.'),o={};o[x.slice(0,i)]=x[i+1]==='h'?'#'+x.slice(i+2):x.slice(i+1);lire(o);});}catch(e){}
var RR=.012,AD=.66,COL=new Float32Array(12);
function appliquer(){S.temps=Math.max(.05,C.vitesse/100);S.tourbillons=C.tourbillons;S.vitesse=C.frein;RR=Math.pow(C.taille/100,2);AD=.853/(Math.max(.2,C.duree)*S.temps);
  ['c1','c2','c3','c4'].forEach(function(k,i){for(var j=0;j<3;j++)COL[i*3+j]=parseInt(C[k].substr(1+j*2,2),16)/255;var a=window.__AU&&window.__AU[i];if(a)a.set(COL[i*3],COL[i*3+1],COL[i*3+2]);});
  root.style.setProperty('--cur',C.curseur+'px');[['--tn1',C.txtTitre/100],['--tn2',Math.min(1,C.txtCorps/100+.3)],['--tn3',C.txtCorps/100]].forEach(function(o){root.style.setProperty(o[0],'rgb('+[255,252.5,247.4].map(function(v){return Math.round(v*o[1]);}).join(',')+')');});root.style.setProperty('--pell',C.pellicule/100);}
appliquer();
root.classList.add('has-flux');

var P='precision highp float;precision highp sampler2D;';
var VS=P+'attribute vec2 aPos;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 texel;void main(){vUv=aPos*.5+.5;vL=vUv-vec2(texel.x,0.);vR=vUv+vec2(texel.x,0.);vT=vUv+vec2(0.,texel.y);vB=vUv-vec2(0.,texel.y);gl_Position=vec4(aPos,0.,1.);}';
var NOISE='uniform sampler2D uN;float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
 'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(uN,(i+f+.5)/256.).r;}'+
 'float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+3.1)*.28+vn(p*4.3+7.7)*.17;}';
var FS={
 copy:P+'varying vec2 vUv;uniform sampler2D uT;uniform float k;void main(){gl_FragColor=k*texture2D(uT,vUv);}',
 clean:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp,k,lo;uniform vec2 pt;uniform float r;void main(){vec2 p=vUv-pt;p.x*=asp;float s=exp(-dot(p,p)/r);vec4 o=texture2D(uT,vUv);o.r*=1.-min(s*abs(k)*3.,.9);o.b=min(1.,o.b+s*abs(k)*3.);o.a=k>0.?min(o.a+k*s,max(o.a,1.15)):max(o.a+k*s,min(o.a,lo));gl_FragColor=o;}',
 /* le trait de la souris : tout le chemin parcouru entre deux images, d'un seul passage (k>0 : l'encre se retire, k<0 : elle revient) */
 barre:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp,r,px,t,k,nv;uniform vec3 q;void main(){vec4 o=texture2D(uT,vUv);float x=(vUv.x-q.x)*asp,L=q.y*asp,h=clamp(x,0.,L),u=h/px;float w=(sin(u*.030+t*1.5)*1.5+sin(u*.071-t*2.1)*.9)*px;float d2=dot(vec2(x-h,vUv.y-q.z-w),vec2(x-h,vUv.y-q.z-w));float tip=exp(-(L-h)*(L-h)/(900.*px*px));float ep=r*(.82+.26*sin(u*.047-t*1.3)+.3*tip);float lv=nv+(nv<.6?.4:1.)*(.10*sin(u*.055-t*2.6)+.07*sin(u*.021+t*1.7))+.45*tip;float cible=lv*exp(-d2/(ep*ep));o.a=mix(o.a,max(cible,0.),k*exp(-d2/(r*r*14.)));gl_FragColor=o;}',
 stroke:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp,r,lo;uniform vec4 sg[12];uniform float sk[12];void main(){vec4 o=texture2D(uT,vUv);float add=0.;vec2 p=vec2(vUv.x*asp,vUv.y);for(int i=0;i<12;i++){vec2 a=vec2(sg[i].x*asp,sg[i].y),b=vec2(sg[i].z*asp,sg[i].w),ab=b-a;float h=clamp(dot(p-a,ab)/max(dot(ab,ab),1e-7),0.,1.);vec2 d=p-a-ab*h;add+=sk[i]*exp(-dot(d,d)/r);}o.r*=1.-min(abs(add)*3.,.9);o.b=min(1.,o.b+abs(add)*2.);o.a=add>0.?min(o.a+add,max(o.a,1.15)):max(o.a+add,min(o.a,lo));gl_FragColor=o;}',
 splat:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp;uniform vec4 col;uniform vec2 pt;uniform float r;void main(){vec2 p=vUv-pt;p.x*=asp;float s=exp(-dot(p,p)/r);gl_FragColor=texture2D(uT,vUv)+col*s;}',
 /* l'eau claire sur une bande (une section claire) : remplit jusqu'à saturation, bords irréguliers */
 band:P+'varying vec2 vUv;uniform sampler2D uT;uniform vec2 yb;uniform float k,t,asp,kd,en;uniform vec4 fa,lim;'+NOISE+'float houle(float x,float ry,float p,vec2 L){float U=x*asp;U+=.1*sin(ry*7.+p*.8);float h=.52*sin(U*1.9+p)+.3*sin(U*3.4-p*1.25+1.7)+.18*sin(U*5.7+p*.85+4.);float b=.5+.5*sin(U*2.6-p*.6+2.2);float dn=h*fa.y*.5+fa.z*(.25+1.1*b*b);return dn>0.?L.x*(1.-exp(-dn/L.x)):-L.y*(1.-exp(dn/L.y));}void main(){float n=fbm(vec2(vUv.x*3.,(vUv.y-yb.y)*2.)+t*.03)-.5;float top=yb.y,bas=yb.x,s=.06,na=.12;'+
  /* la fin du noir : une houle continue (des sinus, aucun hasard) attachée à la page ; au défilement elle s'étire et avance (fa : actif, hauteur, étirement, phase ; lim : place libre dessous et dessus) */
  'if(fa.x>.5){top-=houle(vUv.x,vUv.y-yb.y,fa.w,lim.xy);bas-=houle(vUv.x,vUv.y-yb.x,fa.w*.9+3.4,lim.zw);s=.05;na=0.;}'+
  'float m=smoothstep(bas-s,bas+s,vUv.y+n*na)*smoothstep(top+s,top-s,vUv.y+n*na);vec4 o=texture2D(uT,vUv);float lib=fa.x>.5?smoothstep(.08,.5,o.b):0.;float ed=1.-smoothstep(.0,.05,min(vUv.y,1.-vUv.y));float neuf=en>0.?1.-smoothstep(en,en+.03,vUv.y):en<0.?smoothstep(1.+en-.03,1.+en,vUv.y):0.;float kk=max(max(k*(1.-lib*.94),ed),neuf);o.a=max(o.a,min(o.a+m*1.25*kk,m*1.25));'+
  'if(fa.x>.5)o.a=mix(o.a,min(o.a,m*1.25),max(kd*(1.-lib)*(1.-lib),neuf)*smoothstep(yb.y+lim.y+.12,yb.y+lim.y+.04,vUv.y)*smoothstep(yb.x-lim.z-.12,yb.x-lim.z-.04,vUv.y));gl_FragColor=o;}',
 advect:P+'varying vec2 vUv;uniform sampler2D uV,uS;uniform vec2 texel;uniform float dt,diss,ce,ad;uniform vec2 shift;void main(){vec2 c=vUv-dt*texture2D(uV,vUv).xy*texel-shift;vec4 r=texture2D(uS,clamp(c,vec2(0.),vec2(1.)));float e=step(0.,c.y)*step(c.y,1.);if(ce>.5)r.a*=e;else r*=e;float kb=r.b;r.rgb/=(1.+diss*dt);r.a/=(1.+(ad>0.?ad:diss)*dt);if(ad>0.)r.b=kb/(1.+ad*dt);/* garde-fou : une valeur folle ne se propage jamais */if(!(abs(r.x)<1500.)||!(abs(r.y)<1500.)||!(abs(r.z)<1500.)||!(abs(r.w)<1500.))r=vec4(0.);gl_FragColor=r;}',
 warp:P+'varying vec2 vUv;uniform sampler2D uV,uS;uniform vec2 texel;uniform float dt,rl;uniform vec2 shift;void main(){vec2 m=dt*texture2D(uV,vUv).xy*texel;vec2 o=texture2D(uS,clamp(vUv-m-shift,vec2(0.),vec2(1.))).xy-m*.2;float l=length(o);o*=rl/(1.+max(0.,l-.012)*14.);gl_FragColor=vec4(o,0.,1.);}',
 div:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV;void main(){float L=texture2D(uV,vL).x,R=texture2D(uV,vR).x,T=texture2D(uV,vT).y,B=texture2D(uV,vB).y;vec2 C=texture2D(uV,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}',
 curl:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV;void main(){float L=texture2D(uV,vL).y,R=texture2D(uV,vR).y,T=texture2D(uV,vT).x,B=texture2D(uV,vB).x;gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}',
 vort:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV,uC;uniform float curl,dt;void main(){float L=texture2D(uC,vL).x,R=texture2D(uC,vR).x,T=texture2D(uC,vT).x,B=texture2D(uC,vB).x,C=texture2D(uC,vUv).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=curl*C;f.y*=-1.;vec2 v=texture2D(uV,vUv).xy+f*dt;v=clamp(v,-1000.,1000.);gl_FragColor=vec4(v,0.,1.);}',
 pres:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uP,uD;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x,d=texture2D(uD,vUv).x;gl_FragColor=vec4((L+R+B+T-d)*.25,0.,0.,1.);}',
 grad:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uP,uV;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x;vec2 v=texture2D(uV,vUv).xy-vec2(R-L,T-B);gl_FragColor=vec4(v,0.,1.);}',
 show:P+'varying vec2 vUv;uniform sampler2D uDye,uVid,uOff,uT0,uT1,uT2;uniform vec4 uHR;uniform vec2 uVS;uniform float uHA,uMono,uNo;uniform vec4 uFE,uTr,uAu,uFi;uniform vec3 uCo[4];uniform vec4 uFA;uniform vec3 uFL;uniform vec2 uMg;uniform vec2 uZy[2];uniform vec4 uZl[2];uniform vec4 uZw;uniform vec4 uR0,uR1,uR2;uniform vec3 uA,uAl;uniform vec4 uBE;uniform float t;uniform vec2 res;'+NOISE+
  'vec3 tx(sampler2D T,vec4 R,vec2 s){if(R.z<=0.)return vec3(0.);vec2 q=(s-R.xy)/R.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec3(0.);return texture2D(T,q).rgb;}'+
  'vec3 txt(vec2 s){return max(max(tx(uT0,uR0,s)*vec3(uA.x,uAl.x,uA.x),tx(uT1,uR1,s)*vec3(uA.y,uAl.y,uA.y)),tx(uT2,uR2,s)*vec3(uA.z,uAl.z,uA.z));}'+
  /* le film n'a pas de cadre : ses bords se perdent dans le fond */
  'float filmA(vec2 q,float n){float l=uFE.x>0.?smoothstep(0.,uFE.x,q.x+n*.2)*smoothstep(0.,.05,q.x):1.,r=uFE.y>0.?smoothstep(1.,1.-uFE.y,q.x+n*.2)*smoothstep(1.,.95,q.x):1.,u=smoothstep(0.,uFE.z,q.y+n*.14),b=smoothstep(1.,1.-uFE.w,q.y+n*.24)*smoothstep(1.,.88,q.y);return l*r*b*u;}'+
  'vec3 aurG(float p){vec3 a=mix(uCo[0],uCo[1],smoothstep(0.,.35,p));a=mix(a,uCo[2],smoothstep(.3,.7,p));return mix(a,uCo[3],smoothstep(.72,1.,p));}'+
  /* les couleurs des aurores, dans l'ordre du ciel : vert, bleu, violet, magenta, rouge, or, puis vert à nouveau */
  'vec3 mag(float h){h=fract(h)*6.;vec3 V=vec3(.10,.80,.46),B=vec3(.10,.36,.95),P=vec3(.45,.20,.92),M=vec3(.93,.22,.70),R=vec3(.96,.22,.30),O=vec3(1.,.70,.26);'+
  'vec3 a=mix(V,B,smoothstep(0.,1.,h));a=mix(a,P,smoothstep(1.,2.,h));a=mix(a,M,smoothstep(2.,3.,h));a=mix(a,R,smoothstep(3.,4.,h));a=mix(a,O,smoothstep(4.,5.,h));return mix(a,V,smoothstep(5.,6.,h));}'+
  'float bordY(float y){vec4 e=abs(vec4(y)-uFA);return min(min(e.x,e.y),min(e.z,e.w));}'+
  'float hou(float U,float p,vec2 L){float h=.52*sin(U*1.9+p)+.3*sin(U*3.4-p*1.25+1.7)+.18*sin(U*5.7+p*.85+4.);float b=.5+.5*sin(U*2.6-p*.6+2.2);float dn=h*uZw.x*.5+uZw.y*(.25+1.1*b*b);return dn>0.?L.x*(1.-exp(-dn/L.x)):-L.y*(1.-exp(dn/L.y));}'+
  'float zon(vec2 u,vec2 y,vec4 L){if(y.y<-8.)return 0.;float m=1.;if(u.y>y.y-L.x-.06)m=u.y>y.y+L.y+.06?0.:smoothstep(.04,-.04,u.y-y.y+hou(u.x,uZw.z,L.xy));if(m>0.&&u.y<y.x+L.w+.06)m*=u.y<y.x-L.z-.06?0.:smoothstep(-.04,.04,u.y-y.x+hou(u.x,uZw.z*.9+3.4,L.zw));return m;}'+
  'void main(){vec4 d=texture2D(uDye,vUv);float ar=res.x/res.y;'+
  'if(uZw.w>.5){vec2 o2=vUv+texture2D(uOff,vUv).xy*1.6;o2.x*=ar;d.a=clamp(max(zon(o2,uZy[0],uZl[0]),zon(o2,uZy[1],uZl[1]))*1.25+d.a,-.12,1.25);}'+
  'float gr=vn(vUv*res/vec2(240.)+.3);vec3 c=vec3(.047);'+
  /* le papier : l'eau claire retire le noir */
  'vec2 pv=vec2(vUv.x,vUv.y-uTr.w);float n=(d.a>.02&&d.a<1.2)||uHA>.001?fbm(pv*vec2(ar,1.)*uTr.z+t*.02):.5;float fe=smoothstep(uFL.x,uFL.x+.14,bordY(vUv.y));float ja=d.a+(n-.5)*uTr.y*mix(uFL.y,1.,fe)*smoothstep(.02,.3,d.a)*(1.-smoothstep(.95,1.2,d.a));float tz=mix(uTr.x,max(uTr.x,.4),uMg.x);float wm=smoothstep(.49-tz,.49+tz,ja);float al=0.;vec2 q=vec2(-1.);'+
  'if(uHA>.001){q=(vec2(vUv.x,1.-vUv.y)-uHR.xy)/uHR.zw;vec2 of=texture2D(uOff,vUv).xy*uFi.z;q+=vec2(of.x,-of.y)/uHR.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)al=filmA(q,n-.5)*uHA;}'+
  'vec3 pap=vec3(.957,.953,.941)*(.975+.025*gr);'+
  /* le film est fait de la même encre que le reste : l'eau le remue, et là où elle retire le noir il retrouve sa couleur sur le papier */
  'if(al>.002){float ba=uHR.z*ar/uHR.w,va=uVS.x/uVS.y;vec2 sc=ba<va?vec2(ba/va,1.):vec2(1.,va/ba);vec3 v=texture2D(uVid,(q-.5)*sc+.5).rgb;float g=dot(v,vec3(.299,.587,.114));c=mix(c,mix(v,vec3(pow(g,uFi.y)*uFi.x),uMono),al);pap=mix(pap,v,smoothstep(0.,.8,al));}'+
  /* les textes dessinés dans l eau : gris sur le noir, encre sur le papier */
  /* la toute fin : sur le papier, la main ne ramène plus le noir mais l'aurore, dont les couleurs tournent avec le temps et le geste */
  'float hu=0.;vec3 enc=vec3(1.,.99,.97);if(uMg.x>.001&&ja<1.19){float wv=fbm(vUv*vec2(ar,1.)*1.25+vec2(t*.03,-t*.045));hu=uMg.y+wv*.85+clamp((.6-ja)/.7,0.,1.)*.2;float vl=fbm(vec2(vUv.x*ar*4.2+wv*5.,vUv.y*.9-t*.08));float li=smoothstep(.42,.78,fbm(vUv*vec2(ar*2.,1.1)+vec2(-t*.05,t*.06)+wv*2.2));'+
  'vec3 mc=mix(mag(hu),mag(hu+.17),smoothstep(.28,.72,vl));mc=mix(mc,vec3(1.,.985,.97),li*.42)*(.94+.14*vl);c=mix(c,mc,uMg.x);enc=mix(enc,vec3(.05),smoothstep(.5,.6,dot(mc,vec3(.3,.59,.11)))*uMg.x);pap=mix(pap,mag(hu+.07),smoothstep(1.18,.5,ja)*.34*uMg.x);}'+
  'vec3 tm=txt(vec2(vUv.x,1.-vUv.y));vec3 c0=c,p0=pap;c=c*(1.-tm.b)+mix(tm.r,tm.b,uMg.x)*enc;pap=mix(pap,vec3(.07,.068,.072),tm.g);'+
  'c=mix(c,pap,wm);'+
  'if(uMg.x>.001){vec3 f0=mix(c0,p0,wm);c=mix(c,mix(f0,mix(vec3(1.),vec3(.07,.068,.072),smoothstep(.36,.46,dot(f0,vec3(.3,.59,.11)))),tm.g),uMg.x);}'+
  /* l encre noire éjectée (vignettes, défilement) : noire au coeur, l aurore sur tout son contour, portée par l eau */
  'if(d.r>.01){float gA=clamp(d.r*1.3+(vn(pv*vec2(ar,1.)*7.+t*.1)-.5)*.05,0.,1.);float k1=smoothstep(.07,.2,gA),k2=smoothstep(.09,.09+.21/uNo,gA);vec3 ic=mix(aurG(1.-k2*.95),vec3(.047),smoothstep(.42,.95,k2));c=mix(c,ic,k1*mix(.8,1.,k2));}'+
  /* l aurore à la jonction de l ombre et de la lumière : bleu nuit côté ombre, vert émeraude, vert-jaune contre le papier ; jamais sur les bords horizontaux des sections */
  'float jb=exp(-pow((ja-uAu.x)/uAu.y,2.));vec4 be=abs(vec4(vUv.y)-uBE);float hz=1.-smoothstep(.12,.3,min(min(be.x,be.y),min(be.z,be.w)));hz=max(hz,1.-smoothstep(.02,.16,min(vUv.y,1.-vUv.y)));hz=max(hz,(1.-uFL.z)*(1.-smoothstep(.2,.5,bordY(vUv.y))));jb*=(1.-hz);'+
  'float af=.5;if(jb>.003){af=fbm(pv*vec2(ar,1.)*1.1+vec2(t*.012,-t*.008));c=mix(c,mix(aurG(clamp((ja-uAu.x+1.667*uAu.y)/(2.133*uAu.y)+(af-.5)*uAu.w,0.,1.)),mix(mag(hu+.2),vec3(1.),.25)*1.05,uMg.x)*(.75+.25*wm),min(jb*uAu.z,1.)*(1.-.75*uMg.x));}'+
  'c+=(h21(vUv*res+fract(t)*91.)-.5)*.026;gl_FragColor=vec4(c,1.);}'
};
function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null;}return s;}
var vs=sh(gl.VERTEX_SHADER,VS);
function prog(fs){var f=sh(gl.FRAGMENT_SHADER,fs);if(!vs||!f)return null;var p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,f);gl.bindAttribLocation(p,0,'aPos');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
  var u={};var n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return{p:p,u:u};}
var G={};for(var k in FS){G[k]=prog(FS[k]);if(!G[k]){canvas.remove();root.classList.remove('has-flux');return;}}
(function(){var N0=256,a=new Uint8Array(N0*N0*4);for(var i=0;i<a.length;i++)a[i]=Math.random()*256;var t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N0,N0,0,gl.RGBA,gl.UNSIGNED_BYTE,a);for(var k in G)if(G[k].u.uN){gl.useProgram(G[k].p);gl.uniform1i(G[k].u.uN,7);}gl.activeTexture(gl.TEXTURE0);})();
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
/* PREMIÈRE VISITE : le geste s'apprend en le faisant. On éclaire la phrase (au doigt : rester appuyé puis glisser ; à la souris : passer dessus), OK, et le site s'ouvre. Ce clic autorise aussi la musique.
   Une seule fois par appareil (?geste=1 pour la revoir, ?geste=0 pour l'éviter). */
var SEUIL=0,NOIR=true,glisse=0,seuilEl=null,SORT=-1e9;
/* TÉLÉPHONE : on bloque le défilement au niveau du doigt, jamais en verrouillant la page (overflow:hidden).
   Dans Safari, ce verrou détache les éléments collés à l'écran (la tête, l'encre) : ils partaient ensuite avec la page et ne laissaient que du noir. */
if(matchMedia('(hover:none)').matches){
  addEventListener('touchmove',function(e){if(!e.cancelable)return;if(root.classList.contains('is-loading')||root.classList.contains('seuil-on')){e.preventDefault();return;}
    if(root.classList.contains('is-locked')||e.target.closest&&e.target.closest('.menu,#menu')){var n=e.target;while(n&&n!==document.body){if(n.scrollHeight>n.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(n).overflowY)||n.scrollWidth>n.clientWidth+1&&/(auto|scroll)/.test(getComputedStyle(n).overflowX)||n.tagName==='INPUT'||n.tagName==='VIDEO')return;n=n.parentElement;}e.preventDefault();}},{passive:false,capture:true});
}
/* on fait recalculer la place des éléments collés */
function recoller(){var s=document.querySelector('.vs-scene');if(s){s.style.position='relative';void s.offsetTop;s.style.position='';void s.offsetTop;}if(NAT&&canvas.style.position==='sticky'){canvas.style.position='relative';void canvas.offsetTop;canvas.style.position='sticky';void canvas.offsetTop;}}
/* L'OUVERTURE : une phrase à double sens, la façon de la révéler (au doigt ou à la souris), et l'invitation à mettre le son. On entre en défilant. ?geste=0 l'évite. */
var ouvre=function(){},FINI=false;
(function(){var q=new URLSearchParams(location.search).get('geste');if(q==='0'||root.dataset.film||location.hash||scrollY>innerHeight*.5||window!==window.top&&q!=='1'||!document.getElementById('visage'))return;
  var d=document.createElement('div'),tac=matchMedia('(hover:none)').matches;d.className='seuil seuil2';d.setAttribute('role','dialog');d.setAttribute('aria-label','Comment lire ce site');
  d.innerHTML='<div class="seuil-in"><p class="display duo" data-water><span class="duo-o">Ici, chaque phrase<br>a <em>un sens.</em></span> <span class="duo-l">Ici, chaque phrase<br>en a <em>deux.</em></span></p><p class="seuil-txt">'+(tac?'Laissez votre doigt appuyé une seconde dans l’ombre, puis glissez-le sur les mots pour révéler leur double sens.':'Passez la souris dans l’ombre, sur les mots, pour révéler leur double sens.')+'</p><button type="button" class="seuil-son" aria-pressed="false"><svg viewBox="0 0 28 14" aria-hidden="true"><path d="M-14 7q3.5-6 7 0t7 0 7 0 7 0 7 0 7 0 7 0 7 0" vector-effect="non-scaling-stroke"/></svg><span class="s-non">L’expérience est meilleure avec le son</span><span class="s-oui">Le son est activé</span></button></div><button type="button" class="seuil-go">'+(tac?'Glissez vers le haut pour entrer':'Défilez pour entrer')+' ↓</button>';
  document.body.appendChild(d);
  seuilEl=d;SEUIL=1;root.classList.add('seuil-on');var t=0,main=-1e9,go=d.querySelector('.seuil-go'),sb=d.querySelector('.seuil-son');
  function sortir(){if(!SEUIL||!intro())return;SEUIL=0;VU=true;SORT=performance.now();d.classList.add('fini');recoller();root.classList.remove('seuil-on');root.classList.add('seuil-fin');setTimeout(function(){d.hidden=true;FINI=true;},700);}
  ['pointermove','touchmove'].forEach(function(n){addEventListener(n,function(){if(SEUIL)main=performance.now();},{passive:true});});
  /* tant que personne n'essaie, l'encre montre le geste toute seule, une ligne après l'autre */
  ouvre=function(rdt){if(!SEUIL||!intro())return;t+=rdt;if(TCH.on||performance.now()-main<2500){t=Math.min(t,-.5);return;}var k=(t-1)/1.5,n=Math.floor(k),u=k-n;if(k<0)return;if(n>1){if(t>10)t=0;return;}
    var r=bc(d.querySelector('.duo')),e=u*u*(3-2*u);if(n%2)e=1-e;clean((r.left+r.width*(-.04+1.08*e))/CW,1-(r.top+r.height*(.25+.5*n))/CH,(NAT?.075:.1)*C.force*rdt*60,RR*(NAT?.5:.8));};
  go.addEventListener('click',sortir);
  /* le son est un choix : l'icône passe par le bouton Son du menu */
  if(!(window.AudioContext||window.webkitAudioContext)||!window.fetch)sb.style.display='none';
  sb.addEventListener('click',function(){var b=document.getElementById('sonBtn');if(!b)return;b.click();sb.classList.add('attend');setTimeout(function(){sb.classList.remove('attend');},4000);sb.setAttribute('aria-pressed',b.getAttribute('aria-pressed'));});
  /* on entre en défilant ; l'élan de ce premier geste ne doit pas emporter la page */
  var wt=0,w0=0;addEventListener('wheel',function(e){var suite=e.timeStamp-wt<170;wt=e.timeStamp;if(SEUIL)w0=wt;else if(!w0)return;else if(!suite||wt-w0>1700){w0=0;return;}if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();if(SEUIL&&performance.now()-VUE>900&&Math.abs(e.deltaY)>3)sortir();},{passive:false,capture:true});
  addEventListener('touchmove',function(e){if(SEUIL&&TCH.on&&!TCH.play&&TCH.y0-e.touches[0].clientY>56)sortir();},{passive:true});
  var VUE=1e12;(function vu(){if(intro())VUE=performance.now();else setTimeout(vu,100);})();
  addEventListener('keydown',function(e){if(!SEUIL)return;if(e.key==='Escape')sortir();else if(/^(Arrow(Up|Down)|Page|Home|End| )/.test(e.key)&&!(e.target.closest&&e.target.closest('.seuil button'))){e.preventDefault();sortir();}});})();
var TS=[['seuil','.seuil'],['vision','#manifeste .pin-in'],['refs','.refs'],['studio','#studio .studio-in'],['fin','#contact .fin-q'],['finl','#contact .fin-l']].map(function(d){var box=document.querySelector(d[1]);if(!box)return null;var cv=document.createElement('canvas');
  [].slice.call(box.querySelectorAll('[data-water]')).forEach(splitW);
  return{id:d[0],box:box,duo:box.querySelector('.duo'),tex:mkTex(),cv:cv,cx:cv.getContext('2d'),words:null,dirty:true,r:[0,0,0,0],on:false,a:0,sw:0,swn:0,mur:d[0]==='refs'?box.querySelector('.mwall'):null};}).filter(Boolean);
/* le mur de clients défile et respire : il est redessiné à chaque image, juste sur sa hauteur */
function boite(T){var b=bc(T.box);if(!T.mur)return b;var m=bc(T.mur),l=bc(T.box.querySelector('.refs-l')),y0=l.top-10,y1=m.bottom+4;return{left:b.left,top:y0,width:b.width,height:y1-y0,bottom:y1,right:b.right};}
function mur(T,b,tx,now){var m=bc(T.mur),f=function(o){var g=Math.round(o*255);return'rgb('+g+','+g+','+g+')';};
  tx.fillStyle=f(.13);tx.fillRect(0,m.top-b.top,b.width,1);tx.fillRect(0,m.bottom-b.top-1,b.width,1);
  if(!T.rangs)T.rangs=[].slice.call(T.mur.querySelectorAll('.mwall-r')).map(function(R){return{el:R,mots:[].slice.call(R.children).map(function(w){var cs=getComputedStyle(w);return{t:w.textContent,x:w.offsetLeft,y:w.offsetTop,w:w.offsetWidth,h:w.offsetHeight,f:cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily,fs:parseFloat(cs.fontSize),ls:cs.letterSpacing,k:parseFloat(w.style.getPropertyValue('--k'))||0};})};});
  T.rangs.forEach(function(R){var q=bc(R.el),X=q.left-b.left,Y=q.top-b.top;R.mots.forEach(function(w){var x=X+w.x;if(x>b.width||x+w.w<0)return;
    var u=((now/1000+w.k*.41)%9)/9,e=u<.45?u/.45:u>.55?(1-u)/.45:1;e=e*e*(3-2*e);tx.fillStyle=f(.17+.77*e);tx.font=w.f;if('letterSpacing' in tx)tx.letterSpacing=w.ls==='normal'?'0px':w.ls;
    if(!w.b){var me=tx.measureText(w.t),a=me.fontBoundingBoxAscent||w.fs*.9,d=me.fontBoundingBoxDescent||w.fs*.25;w.b=w.y+(w.h-(a+d))/2+a;}tx.fillText(w.t,x,Y+w.b);});});}
if(TS.length)root.classList.add('flux-lede');
function secWords(T){var out=[];[].slice.call(T.box.querySelectorAll('[data-water] .mw')).forEach(function(w){var cs=getComputedStyle(w),tt=w.textContent;if(cs.textTransform==='uppercase')tt=tt.toUpperCase();
  out.push({el:w,t:tt,f:cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily,fs:parseFloat(cs.fontSize),ls:cs.letterSpacing,k:w.closest('.duo-o')?1:w.closest('.duo-l')?2:3,h:!!w.closest(".hero-p,.down,.st-title,.st2-txt,.fin-h")});});
  [].slice.call(T.box.querySelectorAll('[data-ul]')).forEach(function(e){out.push({el:e,ul:true,k:3});});return out;}
function drawSec(T,now){if(!T.mur)VU=true;var b=boite(T);if(!b.width||!b.height)return;var td=Math.min(devicePixelRatio||1,T.mur?W/CW:2,4096/b.width,4096/b.height,Math.sqrt(8e6/(b.width*b.height)));
  T.cv.width=Math.round(b.width*td);T.cv.height=Math.round(b.height*td);var tx=T.cx;tx.setTransform(1,0,0,1,0,0);tx.globalCompositeOperation='source-over';tx.fillStyle='#000';tx.fillRect(0,0,T.cv.width,T.cv.height);
  tx.globalCompositeOperation='lighter';tx.textBaseline='alphabetic';tx.setTransform(td,0,0,td,0,0);
  if(!T.words)T.words=secWords(T);
  T.words.forEach(function(w){var r=bc(w.el);if(!r.width)return;var x=r.left-b.left,y=r.top-b.top,g=Math.round((w.k===1?C.txtTitre/100:w.h?Math.min(1,C.txtCorps/100+.3):C.txtCorps/100)*255);tx.fillStyle=w.k===1?'rgb('+g+',0,255)':w.k===2?'rgb(0,255,0)':'rgb('+g+',255,255)';
    if(w.ul){tx.fillRect(x,y+r.height-1,r.width,1);return;}
    tx.font=w.f;var has='letterSpacing' in tx;if(has)tx.letterSpacing=(w.ls&&w.ls!=='normal')?w.ls:'0px';
    var m=tx.measureText(w.t),asc=m.fontBoundingBoxAscent||w.fs*.9,desc=m.fontBoundingBoxDescent||w.fs*.25,base=y+(r.height-(asc+desc))/2+asc;
    if(has)tx.fillText(w.t,x,base);else tx.fillText(w.t,x,base,r.width);});
  if(T.mur)mur(T,b,tx,now||0);
  gl.bindTexture(gl.TEXTURE_2D,T.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,T.cv);T.dirty=false;if(NAT&&!T.mur)T.cv.width=T.cv.height=1;}
/* sur ordinateur, c'est au visiteur d'éclairer. Sur tactile (pas de souris), une goutte passe de temps en temps sur la phrase ;
   toucher la phrase la fait passer tout de suite. */
function toucher(cy){TS.forEach(function(T){if(!T.duo||!T.on)return;var q=bc(T.duo);if(cy+PAD>q.top-20&&cy+PAD<q.bottom+20)T.sw=2.6;});}
/* LE DOIGT. Glisser = la page défile, comme partout ; une petite trace reste là où il s'est posé, attachée au contenu.
   Rester appuyé une demi-seconde = l'encre s'ouvre sous le doigt, la page se fige et on joue ; on lâche, elle repart. */
var TCH={on:false,play:false,slide:false,sg:0,x:0,y:0,x0:0,y0:0,t0:0,fin:0,v:false},APPUI=360;
function jouer(x,y){TCH.play=true;TCH.lx=TCH.ly=0;pm.path=[[x/CW,1-(y+PAD)/CH]];pm.seen=true;root.classList.add('a-joue');try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}if(window.VISAGE&&VISAGE.doigt)VISAGE.doigt('debut',x,y);}
function surTete(cy){return !SEUIL&&surVis(cy)&&!!(window.VISAGE&&VISAGE.doigt)&&root.classList.contains('vs-pret');}
function jouable(cy){if(!intro())return 0;if(SEUIL)return 1;if(CV>=.97)return -1;if(CV>.02||cy<70||surVis(cy))return 0;var Y=cy+PAD;for(var i=0;i<ZR.length;i++)if(Y>ZR[i][0]+CH*.08&&Y<ZR[i][1]-CH*.08)return 0;return 1;}
if(NAT){
  var DOC={passive:true};
  addEventListener('touchstart',function(e){if(e.touches.length>1||e.target.closest&&e.target.closest('.hd,.menu,#menu,.wa-btn,.fp,.ck,button,.btn,input,textarea')){TCH.on=TCH.play=false;return;}
    var o=e.touches[0];TCH.on=true;TCH.play=TCH.slide=false;TCH.x=TCH.x0=o.clientX;TCH.y=TCH.y0=o.clientY;TCH.t0=performance.now();TCH.im=0;TCH.v=surTete(o.clientY);TCH.sg=TCH.v?1:jouable(o.clientY);},DOC);
  addEventListener('touchmove',function(e){if(SEUIL&&e.cancelable)e.preventDefault();if(!TCH.on)return;var o=e.touches[0];TCH.x=o.clientX;TCH.y=o.clientY;
    /* un geste franchement horizontal joue tout de suite : la page ne défile pas dans ce sens */
    if(!TCH.play&&!TCH.slide&&TCH.sg&&Math.abs(TCH.x-TCH.x0)>10&&Math.abs(TCH.x-TCH.x0)>1.7*Math.abs(TCH.y-TCH.y0))jouer(TCH.x,TCH.y);
    if(TCH.play){if(e.cancelable)e.preventDefault();if(window.VISAGE&&VISAGE.doigt)VISAGE.doigt('bouge',o.clientX,o.clientY);if(TCH.v)return;if(SEUIL===9){glisse+=Math.hypot(o.clientX-(TCH.lx||o.clientX),o.clientY-(TCH.ly||o.clientY));TCH.lx=o.clientX;TCH.ly=o.clientY;if(glisse>CW*.9){SEUIL=2;root.classList.add('seuil-pret');try{if(navigator.vibrate)navigator.vibrate(12);}catch(x){}}}pm.path.push([o.clientX/CW,1-(o.clientY+PAD)/CH]);pm.moved=true;return;}
    if(!TCH.slide&&Math.abs(TCH.x-TCH.x0)+Math.abs(TCH.y-TCH.y0)>9)TCH.slide=true;},{passive:false});
  var lache=function(e){if(TCH.on&&!TCH.play&&!TCH.slide&&e.type==='touchend'&&performance.now()-TCH.t0<350){if(TCH.v)VISAGE.doigt('tape',TCH.x0,TCH.y0);else toucher(TCH.y0);}if(TCH.play&&window.VISAGE&&VISAGE.doigt)VISAGE.doigt('fin');if(TCH.play)TCH.fin=performance.now();TCH.on=TCH.play=false;pm.path=[];pm.moved=false;pm.seen=false;root.classList.remove('a-joue');};
  addEventListener('touchend',lache,DOC);addEventListener('touchcancel',lache,DOC);
  addEventListener('contextmenu',function(e){if(TCH.on&&TCH.sg)e.preventDefault();});
  document.addEventListener('click',function(e){if(performance.now()-TCH.fin<500){e.preventDefault();e.stopPropagation();}},true);
}
function touche(now,rdt){if(!TCH.on||!TCH.sg)return;TCH.im++;if(TCH.v){if(!TCH.play&&!TCH.slide){var ag=performance.now()-TCH.t0;if(ag>=APPUI&&TCH.im>4)jouer(TCH.x,TCH.y);else if(ag>150)VISAGE.doigt('monte',TCH.x,TCH.y,(ag-150)/(APPUI-150));}return;}var x=TCH.x/CW,y=1-(TCH.y+PAD)/CH,f=rdt*60,age=performance.now()-TCH.t0,g=TCH.sg<0?1.9:1;
  if(TCH.play){clean(x,y,TCH.sg*.06*f,RR*g);if(SEUIL&&seuilEl){var sq=bc(seuilEl.querySelector('.duo')),L2=[];for(var i=0;i<3;i++){var ly=1-(sq.top+sq.height*(.17+.33*i))/CH;L2.push([(sq.left+6)/CW,ly,(sq.right-6)/CW,ly]);}filet(L2,sq.height*.18,.07*f);}return;}
  if(TCH.slide&&(!SEUIL||TCH.y0-TCH.y>14&&TCH.y0-TCH.y>1.3*Math.abs(TCH.x-TCH.x0)))return;
  if(age<130||TCH.slide)return;var u=Math.min(1,(age-130)/(APPUI-130));clean(x,y,TCH.sg*(.03+.05*u)*f,RR*(.15+.75*u)*g);
  if(age>=APPUI&&TCH.im>4){jouer(TCH.x,TCH.y);push(x,y,0,3,S.rayon*3);}}
/* TEXTES NATIFS (mobile). Un texte dessiné dans l'encre suit la page avec une image de retard : ça se voit dès qu'on défile vite.
   Tant qu'aucune lumière n'est là, le téléphone affiche donc le vrai texte, qui suit le doigt tout seul ; le dessin prend le relais quand l'encre arrive.
   Les deux se chevauchent trois images pour que l'échange ne se voie pas. */
var DEF=-1e9,REM=-1e9,NATI={hero:1,lede:1,vision:1,saiki:1,refs:1,studio:1,fin:1};
function natif(T,now){if(!NAT||!NATI[T.id])return;var ok=T.a>.985&&!NOIR&&!inkA&&!TCH.play&&!(TCH.on&&TCH.sg&&!TCH.slide&&performance.now()-TCH.t0>90)&&MG<.01&&(T.id!=='fin'||CV<=.01||VN.on);
  if(ok!==!!T.nv){T.nv=ok;T.nc=0;VU=true;if(ok){T.box.classList.add('natif');if(T.mur&&!T.cale)caler(T);}}
  else if(T.nc<4){T.nc++;VU=true;}
  T.cache=T.nv&&T.nc>=3;if(!T.nv&&T.nc===3)T.box.classList.remove('natif');}
/* le mur de clients : l'animation native reprend exactement la respiration du dessin */
function caler(T){if(!document.timeline)return;requestAnimationFrame(function(){var n=0;[].forEach.call(T.mur.querySelectorAll('.mwall-r span'),function(w){var a=w.getAnimations&&w.getAnimations()[0];if(!a)return;n++;a.startTime=-(parseFloat(w.style.getPropertyValue('--k'))||0)*410;});T.cale=n>0;});}
/* LE VOLET NATIF (mobile). En mode économie d'énergie, l'iPhone limite les calculs à 30 images par seconde alors que le défilement reste à 60 :
   un volet dessiné avance par à-coups. Ici le papier est un vrai élément de la page, découpé par la même houle, et un liseré d'aurore le borde ;
   c'est le téléphone qui les déplace. L'encre ne reprend la main qu'au repos, une fois le papier entièrement levé, pour les couleurs de la fin. */
var VN={on:false,t:-1e9,n:9,seul:false,w:null,b:null},VNC=100,VNR=96;
function houJ(U,p,Lx,Ly){var h=.52*Math.sin(U*1.9+p)+.3*Math.sin(U*3.4-p*1.25+1.7)+.18*Math.sin(U*5.7+p*.85+4),b=.5+.5*Math.sin(U*2.6-p*.6+2.2),d=h*C.finVague/100*.5+LAG*(.25+1.1*b*b);return d>0?Lx*(1-Math.exp(-d/Lx)):-Ly*(1-Math.exp(d/Ly));}
function sst(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}
function rampe(){var R=new Uint8ClampedArray(256*4),K=.047,P=[.945,.941,.927],tz=Math.max(.004,C.transition/200),al=Math.max(.01,C.auLargeur/100),ap=C.auPlace/100,af=C.auForce/100;
  function aur(p){var o=[],k1=sst(0,.35,p),k2=sst(.3,.7,p),k3=sst(.72,1,p);for(var i=0;i<3;i++){var v=COL[i]+(COL[3+i]-COL[i])*k1;v+=(COL[6+i]-v)*k2;v+=(COL[9+i]-v)*k3;o.push(v);}return o;}
  for(var i=0;i<256;i++){var ja=1.25*(1-sst(-.04,.04,(i/255-.5)*.12)),wm=sst(.49-tz,.49+tz,ja),jb=Math.exp(-Math.pow((ja-ap)/al,2)),jm=jb>.003?Math.min(1,jb*af):0,A=aur(Math.max(0,Math.min(1,(ja-ap+1.667*al)/(2.133*al)))),a=1-(1-wm)*(1-jm);
    for(var c=0;c<3;c++){var F=K+(P[c]-K)*wm;F+=(A[c]*(.75+.25*wm)-F)*jm;R[i*4+c]=a>.002?(F-K*(1-a))/a*255:0;}R[i*4+3]=a*255;}return R;}
function volet(raw,now){if(!NAT||!fin)return;var w=fin.querySelector('.fin-w');if(!w)return;
  if(!VN.b){var b=VN.b=document.createElement('canvas');b.className='fin-bord';b.width=VNC;b.height=VNR;b.setAttribute('aria-hidden','true');w.parentNode.insertBefore(b,w.nextSibling);VN.x=b.getContext('2d');VN.im=VN.x.createImageData(VNC,VNR);VN.w=w;}
  /* une fois l'écran couvert, le papier natif se retire pour de bon : il ne revient plus à chaque mouvement cacher la tête et les couleurs */
  var veut=raw>-1.4&&raw<1.12;var bl=raw>1.02;if(bl!==VN.bl){VN.bl=bl;root.classList.toggle('fin-blanche',bl);}
  if(veut!==VN.on){VN.on=veut;VN.t=now;VN.n=0;VU=true;if(veut)fin.classList.add('papier');}
  if(!veut&&VN.n<5){if(VN.dn!==DRAWN){VN.dn=DRAWN;VN.n++;}VU=true;if(VN.n===4){VN.n=5;fin.classList.remove('papier');}}
  /* la toile dessous redevient blanche avant que le papier ne parte : jamais de noir dessous */var seul=VN.on&&now-VN.t>300&&raw<.96;if(seul!==VN.seul){VN.seul=seul;VU=true;}
  var hb=CH*.27,top=VN.w.offsetTop-hb/2;if(VN.top!==top){VN.top=top;VN.b.style.top=top.toFixed(1)+'px';VN.b.style.height=hb.toFixed(1)+'px';}
  /* le papier encore sous l'écran garde sa découpe (sinon la phrase de fin, fixe, se verrait par-dessus la section d'avant) */
  if(raw>1.3){if(VN.cl!==1){VN.cl=1;w.style.removeProperty('clip-path');}return;}if(raw<-.15&&VN.cl===2)return;VN.cl=raw<-.15?2:0;
  /* la houle : le même calcul que dans l'encre, en découpe pour le papier et en liseré pour l'aurore */
  if(!VN.r||VN.rk!==C.transition+'|'+C.auLargeur+'|'+C.auForce+'|'+COL[4]){VN.r=rampe();VN.rk=C.transition+'|'+C.auLargeur+'|'+C.auForce+'|'+COL[4];}
  var pts=[],N=26,x,i,j,h;for(i=0;i<=N;i++){x=i/N;h=houJ(x*CW/CH,PH,.075,.075);pts.push((x*100).toFixed(1)+'% '+((h+.004)*CH).toFixed(1)+'px');}
  w.style.setProperty('clip-path','polygon('+pts.join(',')+',100% 100%,0% 100%)','important');
  var D=VN.im.data,R=VN.r;for(i=0;i<VNC;i++){h=houJ((i+.5)/VNC*CW/CH,PH,.075,.075);for(j=0;j<VNR;j++){var u=(.5-(j+.5)/VNR)*.27+h,q=Math.max(0,Math.min(255,Math.round((u/.12+.5)*255)))*4,o=(j*VNC+i)*4;D[o]=R[q];D[o+1]=R[q+1];D[o+2]=R[q+2];
      /* sous la vague, le liseré s'efface pour laisser lire la phrase */D[o+3]=R[q+3]*sst(-.036,-.004,u);}}
  VN.x.putImageData(VN.im,0,0);}
var REPOS=performance.now();if(!NAT)['pointermove','pointerdown'].forEach(function(n){addEventListener(n,function(){REPOS=performance.now();},{passive:true});});
function sweep(T,rdt,free){if(NAT&&performance.now()-DEF<900){if(T.sw>1.9)T.sw=1.9;return;}if(T.id==='seuil'||!T.duo||!free||T.a<.8)return;/* à la souris : l'encre ne passe seule que si la main se repose ; elle s'efface dès qu'on bouge */if(!NAT&&performance.now()-REPOS<2200){T.sw=Math.min(T.sw,1.9);return;}var q=bc(T.duo),mid=(q.top+q.height/2)/CH;if(mid<.12||mid>.88){T.sw=0;return;}
  T.sw+=rdt;var n=Math.max(1,Math.ceil(q.height/(CH*.135))),d=1.25,t0=T.sw-2.6;if(t0<0)return;var i=Math.floor(t0/d);
  if(i>=n){T.swn=1;if(t0>n*d+7.5)T.sw=2.6;return;}
  var u=t0/d-i;u=u*u*(3-2*u);if(i%2)u=1-u;var x=(q.left-30+u*(q.width+60))/CW,y=1-(q.top+q.height*(i+.5)/n)/CH;
  clean(x,y,(NAT?.05:.095)*C.force*rdt*60,RR*(NAT?.78:1));push(x,y,(i%2?-1:1)*1.2*rdt*60,(Math.random()-.5)*4,S.rayon*3);}
function res(n){var a=W/H;return a>1?[Math.round(n*a),n]:[n,Math.round(n/a)];}
/* netteté sur mobile : on part prudemment, on affine si le téléphone est à l'aise, on allège s'il peine (et on revient en arrière si ça ne change rien) */
var QL=[2,1.6,1.3,1],qi=1,QF={n:0,s:0,p:0,up:false,fin:false,w:0,m:0};
function qualite(ms){if(!NAT||QF.fin||document.hidden||!intro())return;if(QF.w<60){QF.w++;return;}if(ms>160)return;QF.n++;QF.s+=ms;if(QF.n<50)return;var m=QF.s/QF.n;QF.n=QF.s=0;QF.m=m;
  if(QF.up){QF.up=false;if(m>18.6)qi=1;QF.fin=true;return;}
  if(QF.p){if(m>QF.p*.9){qi--;QF.fin=true;return;}QF.p=0;}
  if(m>21){if(qi<QL.length-1){QF.p=m;qi++;}else QF.fin=true;}else if(qi===1&&m<18){QF.up=true;qi=0;}else QF.fin=true;}
function cadre(){if(!NAT)return;canvas.style.cssText='position:fixed;top:0;height:100vh;height:100lvh';HT=canvas.offsetHeight||innerHeight;PAD=Math.round(HT*.12);canvas.style.cssText='position:sticky;display:block;left:0;top:'+(-PAD)+'px;height:'+(HT+2*PAD)+'px;margin-bottom:'+(-4*PAD)+'px;will-change:transform';PIN=null;
  if(!RAIL){RAIL=document.createElement('div');RAIL.setAttribute('aria-hidden','true');RAIL.style.cssText='position:absolute;left:0;right:0;top:0;box-sizing:border-box;pointer-events:none';canvas.parentNode.insertBefore(RAIL,canvas);RAIL.appendChild(canvas);}}
var RAIL=null,RY=-1,RH=-1,VU=true,LO=NAT?-1.37:-.12,cadreW=innerWidth;cadre();
if(NAT)addEventListener('resize',function(){if(innerWidth!==cadreW){cadreW=innerWidth;cadre();}});
/* la toile suit la page. Au contact elle devient immobile à l'écran, et c'est le navigateur seul qui la tient (sticky) :
   aucun changement d'état au passage du volet, donc rien à reconstruire. La hauteur de référence ne dépend pas de la barre d'adresse. */
function poser(){if(!NAT)return;VH=HT;var r=fin&&fin['getBoundingClientRect'](),Y=scrollY,ry=r?Math.round(r.top+Y):document.documentElement.scrollHeight,rh=r?Math.round(r.bottom+Y):ry;
  if(Math.abs(ry-RY)>1||Math.abs(rh-RH)>1){RY=ry;RH=rh;RAIL.style.height=rh+'px';RAIL.style.paddingTop=Math.max(0,ry-PAD)+'px';VU=true;}
  PIN=Y>=RY;canvas.style.transform='translate3d(0,'+Math.min(0,Y-RY)+'px,0)';}
function resize(){var dpr=Math.min(devicePixelRatio||1,NAT?QL[qi]:MOB?1.25:1.15);CW=canvas.clientWidth||innerWidth;CH=canvas.clientHeight||innerHeight;var w=Math.round(CW*dpr),h=Math.round(CH*dpr);
  if(w===W&&h===H)return;VU=true;var a0=W/H;W=w;H=h;canvas.width=W;canvas.height=H;if(!vel||Math.abs(a0-W/H)>.01){var s=res(Q.sim),d=res(Q.dye);
  vel=dbl(s[0],s[1],FILTER);off=dbl(s[0]*2,s[1]*2,FILTER);dye=dbl(d[0],d[1],FILTER);div=fbo(s[0],s[1],gl.NEAREST);curlF=fbo(s[0],s[1],gl.NEAREST);pres=dbl(s[0],s[1],gl.NEAREST);}else return;
  if(giants&&giants.length){gcv.width=Math.round(CW*(MOB?1:.7));gcv.height=Math.round(CH*(MOB?1:.7));giantDirty=true;}
  TS.forEach(function(T){T.dirty=true;T.words=null;T.rangs=null;});}
resize();addEventListener('resize',resize);
function use(g){gl.useProgram(g.p);return g.u;}
function blit(target){if(target){gl.viewport(0,0,target.w,target.h);gl.bindFramebuffer(gl.FRAMEBUFFER,target.f);}else{gl.viewport(0,0,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
function tex(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);return unit;}
var PAL=[[1.0,0.24,0.62],[0.62,0.16,0.98],[0.24,0.30,0.86],[1.0,0.5,0.4],[0.8,0.55,1.0]];
function vider(f){for(var i=0;i<2;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,f.w.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);f.swap();}}
function splatTo(field,x,y,c,r){var u=use(G.splat);gl.uniform1i(u.uT,tex(0,field.r.t));gl.uniform1f(u.asp,W/H);gl.uniform2f(u.pt,x,y);gl.uniform4f(u.col,c[0],c[1],c[2],c[3]||0);gl.uniform1f(u.r,r);blit(field.w);field.swap();}
/* chaque portion du trajet dépose son encre sur quelques images : même un geste rapide laisse un trait plein et doux */
var SEG=[];
function trace(sgn,ok){var P0=pm.path;for(var i=1;i<P0.length;i++){var a=P0[i-1],b=P0[i];if(!ok(a[0],a[1])&&!ok(b[0],b[1]))continue;
  var dx=(b[0]-a[0])*CW/CH,dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy);SEG.push({s:[a[0],a[1],b[0],b[1]],k:sgn*C.force*(1+MG*.9)*(.045+Math.min(1,L/.11)*.75)/Math.max(1,Math.min(3,P0.length-1)*.6)});}
  while(SEG.length>12)SEG.shift();}
var sgA=new Float32Array(48),skA=new Float32Array(12);
function strokes(rdt){if(!SEG.length)return;INK=performance.now();sgA.fill(0);skA.fill(0);var f=1-Math.exp(-rdt*C.ouverture);
  SEG.forEach(function(g,i){var d=Math.abs(g.k)<.012?g.k:g.k*f;sgA.set(g.s,i*4);skA[i]=d;g.k-=d;});SEG=SEG.filter(function(g){return Math.abs(g.k)>1e-4;});
  var u=use(G.stroke);gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform1f(u.asp,W/H);gl.uniform1f(u.r,RR*(1+MG*2.4));gl.uniform1f(u.lo,LO);gl.uniform4fv(u['sg[0]']||u.sg,sgA);gl.uniform1fv(u['sk[0]']||u.sk,skA);blit(dye.w);dye.swap();}
/* le courant suit la main, mais un geste rapide ne doit pas emporter la lumière avec lui */
function drag(f){var P0=pm.path,n=P0.length;if(n<2)return;var a=P0[0],b=P0[n-1],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.sqrt(dx*dx+dy*dy),c=m>.028?.028/m:1,st=Math.min(4,1+Math.floor(m/.06));
  for(var i=0;i<st;i++){var q=P0[Math.min(n-1,Math.round((i+1)/st*(n-1)))],t=(i+1)/st;push(n>st?q[0]:a[0]+dx*t,n>st?q[1]:a[1]+dy*t,dx*c*f,dy*c*f,S.rayon*C.courant);}}
var ACT=-1e9,INK=-1e9,simA=true,inkA=true;
/* un ou plusieurs traits fins déposés d'un seul passage */
function filet(L,px,k){INK=performance.now();sgA.fill(0);skA.fill(0);L.slice(0,12).forEach(function(g,i){sgA.set(g,i*4);skA[i]=k;});var u=use(G.stroke),R=px/CH;gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform1f(u.asp,W/H);gl.uniform1f(u.r,R*R);gl.uniform1f(u.lo,LO);gl.uniform4fv(u['sg[0]']||u.sg,sgA);gl.uniform1fv(u['sk[0]']||u.sk,skA);blit(dye.w);dye.swap();}
var ldB=document.querySelector('.ld-bar'),ldP=0,ldFin=false;
function barre(rdt,t,charge){if(!ldB||ldFin)return;var q=bc(ldB),f=rdt*60;
  if(!charge){ldFin=true;if(SEUIL)scrollTo(0,0);/* chargé : le filet se soulève et se dissout */for(var j=0;j<9;j++)push((q.left+q.width*(j+.5)/9)/CW,1-(q.top+1)/CH,(Math.random()-.5)*90,70+Math.random()*130,S.rayon*.7);return;}
  if(!q.width)return;ldP+=((window.__charge||0)-ldP)*Math.min(1,rdt*9);var w=q.width*ldP;if(w<3)return;INK=performance.now();
  /* le trait porte toute la palette de l'aurore : cœur clair, vert, puis bleu dans le noir ; la tête est la plus lumineuse */
  var u=use(G.barre),px=1/CH;gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform1f(u.asp,W/H);gl.uniform1f(u.px,px);gl.uniform1f(u.r,(NAT?7.5:9)*px);gl.uniform1f(u.nv,NAT?.535:.71);gl.uniform1f(u.t,t);gl.uniform1f(u.k,1-Math.exp(-rdt*16));gl.uniform3f(u.q,q.left/CW,w/CW,1-(q.top+q.height/2)/CH);blit(dye.w);dye.swap();
  if(Math.random()<.2*f)push((q.left+w*Math.random())/CW,1-q.top/CH,0,(Math.random()-.5)*40,S.rayon*.3);}
function push(x,y,dx,dy,r){ACT=performance.now();splatTo(vel,x,y,[dx,dy,0,0],r||S.rayon);}
function pigment(x,y,c,k,r){splatTo(dye,x,y,[c[0]*k,c[1]*k,c[2]*k,0],r);}
function wash(x,y,k,r){splatTo(dye,x,y,[0,0,0,k],r);}
function clean(x,y,k,r){INK=performance.now();var u=use(G.clean);gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform1f(u.asp,W/H);gl.uniform2f(u.pt,x,y);gl.uniform1f(u.r,r);gl.uniform1f(u.k,k);gl.uniform1f(u.lo,LO);blit(dye.w);dye.swap();}
var vt=gl.createTexture(),vtOk=false,vW=16,vH=9;gl.bindTexture(gl.TEXTURE_2D,vt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
var heroV=document.getElementById('heroVid'),heroM=document.querySelector('#top #heroMedia');
var stuV=document.getElementById('svDuo'),stuS=document.getElementById('studio'),vtQ=null;
function upV(v){var heroV=v;if(vtQ!==v)vtOk=false;if(!heroV||heroV.readyState<2||!heroV.videoWidth)return vtOk;if(v.requestVideoFrameCallback){if(!v._rv){v._rv=true;v._nf=true;(function g(){v.requestVideoFrameCallback(function(){v._nf=true;g();});})();}if(vtOk&&!v._nf)return true;v._nf=false;}gl.bindTexture(gl.TEXTURE_2D,vt);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,heroV);}catch(e){return vtOk;}vtOk=true;vtQ=v;VU=true;vW=heroV.videoWidth;vH=heroV.videoHeight;return true;}
if(heroM||document.getElementById('svDuo'))root.classList.add('flux-hero');
var pm={x:.5,y:.5,dx:0,dy:0,moved:false,seen:false,path:[]};
addEventListener('pointermove',function(e){if(NAT&&e.pointerType==='touch')return;var ev=e.getCoalescedEvents?e.getCoalescedEvents():null;if(!ev||!ev.length)ev=[e];
  if(!pm.seen){pm.x=e.clientX/CW;pm.y=1-(e.clientY+PAD)/CH;pm.path=[[pm.x,pm.y]];}
  ev.forEach(function(o){pm.path.push([o.clientX/CW,1-(o.clientY+PAD)/CH]);});var l=pm.path[pm.path.length-1];pm.x=l[0];pm.y=l[1];pm.moved=pm.seen=true;},{passive:true});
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
  giants.forEach(function(g){var r=bc(g.el);if(r.bottom<-CH||r.top>CH*2)return;
    var pad=Math.max(20,CW*.044),fs=200;gx.font='900 '+(fs*k)+'px "Pathway Extreme","Arial Black",sans-serif';
    var wmax=0;g.lines.forEach(function(l){wmax=Math.max(wmax,gx.measureText(l).width/k);});fs=Math.min(fs*(CW-2*pad)/wmax,CH*.9/(g.lines.length*.86));
    gx.font='900 '+(fs*k)+'px "Pathway Extreme","Arial Black",sans-serif';var bh=g.lines.length*fs*.86,y0=r.top+r.height/2-bh/2;
    g.lines.forEach(function(l,i){gx.fillText(l,pad*k,(y0+(i+.84)*fs*.86)*k);});});
  gl.bindTexture(gl.TEXTURE_2D,giantTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,gcv);}
/* place libre autour de la fin du noir : la vague ne monte pas sur le texte du dessus et ne descend pas sur le titre du dessous */
var PLA={films:['#aucun','#films .sec-hd','#films .more,#films .grid','#mani'],light:['.mwall','.svc-row','#light','#studio .kicker']},plT=0,ZL={};
function places(){if(performance.now()-plT<700)return;plT=performance.now();LMAX=.04;zones.forEach(function(z){var P0=PLA[z.id];if(!P0)return;var fr=z.dataset.fluxFrom&&document.getElementById(z.dataset.fluxFrom),h=bc(fr||z).top,b=bc(z).bottom;
    var q=P0.map(function(c){var l=[].slice.call(document.querySelectorAll(c)).filter(function(e){return e.offsetHeight>0;});return l.length?bc(l[0]):null;});
    var f=function(d,m){return Math.min(m,Math.max(.03,(d-14)/CH-.055));},pb=parseFloat(getComputedStyle(z).paddingBottom)||0;
    var L=ZL[z.id]=[q[1]?f(q[1].top-h,.32):.1,q[0]?f(h-q[0].bottom,.3):.1,q[3]?f(q[3].top-b,.32):.1,f(pb,.3)];LMAX=Math.max(LMAX,L[0],L[1],L[2],L[3]);
    if(NAT){if(!z._u){z._u=document.createElement('div');z._u.setAttribute('aria-hidden','true');z._u.style.cssText='position:absolute;left:0;right:0;z-index:0;pointer-events:none;background:#f1f0ec';document.body.insertBefore(z._u,RAIL||canvas);}var ut=Math.round(h-PAD+scrollY+L[0]*CH+50),uh=Math.round(b-h-(L[0]+L[3])*CH-100);if(z._ut!==ut||z._uh!==uh){z._ut=ut;z._uh=uh;z._u.style.top=ut+'px';z._u.style.height=Math.max(0,uh)+'px';}}});}
function redraw(){TS.forEach(function(T){T.dirty=true;T.words=null;T.rangs=null;});}
if(document.fonts){if(document.fonts.ready)document.fonts.ready.then(redraw);if(document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',redraw);}
if(window.ResizeObserver)TS.forEach(function(T){var w0=0,h0=0;new ResizeObserver(function(){var w=T.box.offsetWidth,h=T.box.offsetHeight;if(w===w0&&h===h0)return;w0=w;h0=h;T.dirty=true;T.words=null;T.rangs=null;}).observe(T.box);});

var BE=[],FA=[];
/* survol d'une vignette : l'encre sort de derrière elle, tourbillonne, puis se dissout */
var RING=null;addEventListener('flux-hover',function(e){RING={el:e.detail.el,g:0,a:1,on:true};});
addEventListener('flux-unhover',function(e){if(RING&&RING.el===e.detail.el)RING.on=false;});
function encre(x,y,k,rr){splatTo(dye,x,y,[k,0,0,0],rr);}
function ringUpd(rdt){if(!RING)return;var R0=RING;R0.g+=rdt;if(!R0.on)R0.a-=rdt*3;if(R0.a<=0||R0.g>2.2){RING=null;return;}
  var q=bc(R0.el);if(!q.width)return;
  if(R0.on&&R0.g>.08&&R0.g<.6){var ka=1-Math.max(0,(R0.g-.35)/.25);for(var k=0;k<2;k++){var side=Math.random()*4|0,v=Math.random(),x,y,nx=0,ny=0;
      if(side===0){x=q.left+v*q.width;y=q.top;ny=-1;}else if(side===1){x=q.left+v*q.width;y=q.bottom;ny=1;}else if(side===2){x=q.left;y=q.top+v*q.height;nx=-1;}else{x=q.right;y=q.top+v*q.height;nx=1;}
      var ux=x/CW,uy=1-y/CH,tg=(Math.random()-.5)*2;encre(ux,uy,.14*ka*C.vigForce,S.rayon*(.6+Math.random()*.9)*C.vigTaille);
      push(ux,uy,(nx*150+(-ny)*tg*130)*ka*C.vigElan,(-ny*150+nx*tg*130)*ka*C.vigElan,S.rayon*1.2);}}}
var FE=[.42,0,.26,.42];
var heroA=0,lit=0;
function intro(){return root.classList.contains('is-in')||!root.classList.contains('js-intro');}
var CV=0,lastY=scrollY,sv=0,lastGY=-1,BL=[],drop={x:.5,y:.5,ph:0};
/* près du contact, pendant un défilement rapide au doigt, le fluide attend : il ne se voit pas à cette vitesse */
/* le nouveau début (la tête en 3D) a sa propre encre : ici on se tait au-dessus de lui, et on dort quand il remplit l'écran */
var VIS=document.getElementById('visage');function surVis(cy){if(!VIS||SEUIL)return false;var q=VIS['getBoundingClientRect']();return cy>=q.top&&cy<q.bottom;}
var VITE=false,VT=-1e9,LIRE=0,MG=0,MP=0,ZR=[],LAG=0,LV=0,PH=0,LIM=[.2,.2,.2,.2],LMAX=.2,RDT=1/60,EN=0;
var ZMy=new Float32Array(4).fill(-9),ZMl=new Float32Array(8),ZMn=0;
function zoneM(a,b,L){if(ZMn>1||b<-.4||a>1.4)return;ZMy[ZMn*2]=a;ZMy[ZMn*2+1]=b;ZMl.set(L,ZMn*4);ZMn++;}
function band(y0,y1,k,t,fr){var u=use(G.band);gl.uniform1f(u.asp,W/H);gl.uniform1f(u.kd,1-Math.pow(.7,RDT*60));gl.uniform1f(u.en,EN);gl.uniform4f(u.fa,fr?1:0,C.finVague/100,LAG,PH);var Lz=fr||LIM;gl.uniform4f(u.lim,Lz[0],Lz[1],Lz[2],Lz[3]);gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform2f(u.yb,y0,y1);gl.uniform1f(u.k,k);gl.uniform1f(u.t,t);blit(dye.w);dye.swap();}
function vY(){var sm=document.getElementById('smooth');if(root.classList.contains('is-smooth')&&sm){var m=getComputedStyle(sm).transform;if(m&&m!=='none'){var p=m.split(',');return -parseFloat(p[5]||p[13]||0);}}return scrollY;}
var DORT=false,DRAWN=0;
function step(now){if(FINI){/* l'ouverture est finie : il n'en reste rien */FINI=false;[vel,off,pres,dye].forEach(vider);INK=-1e9;inkA=false;VU=true;}
  var t=now/1000;qualite(now-(step.p||now));resize();poser();BL.length=0;BE.length=0;FA.length=0;var pmv=pm.moved;
  RDT=Math.min((now-(step.p||now))/1000,.4)||1/60;var rdt=Math.min(RDT,1/30);step.p=now;var dt=rdt*S.temps;
  var y=vY(),dy=y-lastY;lastY=y;if(NAT){if(Math.abs(dy)>1.5&&!TCH.play&&!SEUIL){DEF=now;if(CV<.02&&inkA)INK=Math.min(INK,now-4300-LIRE*18000);}if(Math.abs(dy)>(CV>.02?.4:CH*.0065)&&!TCH.play&&!SEUIL)VT=now;/* on remonte : les couleurs s'éteignent pendant que le texte redescend, le volet se ferme sur un papier propre */if(dy<-.4&&CV>.02&&!TCH.play)REM=now;VITE=!TCH.play&&now-VT<(CV>.02?900:130)&&!!fin&&fin['getBoundingClientRect']().top<HT*.6;}sv+=(Math.max(-160,Math.min(160,dy))-sv)*.15;var shift=dy/CH*S.suivi;EN=Math.max(-1,Math.min(1,shift*1.04));
  /* le noir traîne derrière la page : un ressort amorti, sans à-coup, qui s'étire dans le sens du défilement puis revient */
  var lt=.2*Math.tanh(dy/CH/RDT*.45)*C.finScroll;for(var ls=Math.max(1,Math.ceil(RDT*60)),li=0;li<ls;li++){var ld=RDT/ls;LV+=((lt-LAG)*16-LV*8)*ld;LAG+=LV*ld;}PH+=RDT*(.22+Math.min(1.2,Math.abs(LAG)*5));
  gl.disable(gl.BLEND);
  /* les textes : le passage de la souris lave doucement le noir et fait lire la phrase de lumière */
  var charge=!intro();NOIR=charge||!!SEUIL;
  ouvre(rdt);
  if(DORT&&VIS){DORT=false;canvas.style.visibility='';}
  if(VIS&&!NOIR&&now-SORT>1000&&(root.classList.contains('vs-pret')||root.classList.contains('vs-sans'))){var qv=VIS['getBoundingClientRect']();if(qv.top<=0&&qv.bottom>innerHeight*1.2){barre(rdt,t,charge);touche(now,rdt);pm.moved=false;pm.path=[];TS.forEach(function(T){if(T.id==='seuil')T.a=T.l=0;});CV=0;/* endormie, l'encre du site ne laisse aucune image figée derrière la tête */DORT=true;if(root.classList.contains('vs-pret'))canvas.style.visibility='hidden';requestAnimationFrame(step);return;}}
  thin();var act=[],overT=false;TS.forEach(function(T){if(NOIR&&T.id!=='seuil'){T.a=T.l=0;T.on=false;return;}var b=boite(T),tgt=1;
    if(T.id==='seuil')tgt=SEUIL&&!charge?1:0;
    if(T.id==='fin')tgt=CV>=.97?0:1;var pap=T.id==='contact'||T.id==='finl';if(pap)tgt=CV>=.97&&!window.__bout?1:0;/* quand la tête est là, ces textes sont de vrais textes, posés devant elle */
    /* au contact, la phrase d'ombre et celle de lumière ne se croisent jamais : le changement est immédiat, caché sous le papier */
    if(T.id==='fin'||pap)T.a=tgt;else{if(Math.abs(tgt-T.a)>.004)VU=true;T.a+=(tgt-T.a)*Math.min(1,rdt*3);}T.l=T.id==='fin'?T.a*(1-Math.min(1,CV/.05)):pap?(window.__bout?0:Math.min(1,CV/.05)):T.a;T.on=b.top<CH&&b.bottom>0&&b.width>0&&Math.max(T.a,T.l)>.01;if(!T.on){if(T.nv||T.nc<4)natif(T,now);return;}
    T.r=[b.left/CW,b.top/CH,b.width/CW,b.height/CH];if(T.dirty||T.mur&&!T.cache&&(!NAT||(step.k=(step.k||0)+1)%2))drawSec(T,now);if(act.length<3)act.push(T);
    natif(T,now);if(pap)return;var free=!VITE&&(T.id!=='fin'||CV<.02);
    sweep(T,rdt,free);});
  ringUpd(rdt);
  if(NAT&&intro()&&!TCH.on&&Math.abs(dy)<.5&&(step.d=(step.d||0)+1)%8===0){var pr=TS.filter(function(T){return T.dirty&&bc(T.box).width;})[0];if(pr)drawSec(pr,now);}
  barre(rdt,t,charge);touche(now,rdt);
  /* hero : un seul geste. L'encre se retire partout où passe la souris, sur la phrase comme sur le film */
  if(pm.moved&&CV<.02&&intro()){trace(1,function(x,y){var Y=(1-y)*CH;if(Y-PAD<70||surVis(Y-PAD))return false;for(var i=0;i<ZR.length;i++)if(Y>ZR[i][0]+CH*.42&&Y<ZR[i][1]-CH*.3)return false;return true;});}
  if(pm.moved){pm.moved=false;drag(C.elan);}
  if(!NAT)swim.forEach(function(f){f.ph+=rdt;f.a+=(Math.sin(f.ph*.5)*.8+Math.sin(f.ph*.17+f.x*4)*.5)*rdt*.6;
    var vx=Math.cos(f.a)*f.s,vy=Math.sin(f.a)*f.s;f.x+=vx;f.y+=vy;
    if(f.x<.05||f.x>.95){f.a=Math.PI-f.a;f.x=Math.min(.95,Math.max(.05,f.x));}if(f.y<.08||f.y>.92){f.a=-f.a;f.y=Math.min(.92,Math.max(.08,f.y));}
    var br=(.5+.5*Math.sin(f.ph*.8))*f.w;push(f.x,f.y,vx*380*C.vivant,vy*380*C.vivant,S.rayon*1.4);});
  /* la vidéo du hero */
  var hA=0,hR=[0,0,0,0];if(heroM){var hr=bc(heroM);if(hr.bottom>0&&hr.top<CH&&upV(heroV)){heroA+=((NOIR?0:1)-heroA)*Math.min(1,rdt*1.3);hA=heroA;hR=[hr.left/CW,hr.top/CH,hr.width/CW,hr.height/CH];}}
  var fe=FE,etroit=MOB||CW<900;if(etroit)fe=[.1,.1,.24,.52];
  if(!hA&&!NOIR&&stuS&&stuV){var sq=bc(stuS);if(sq.bottom>0&&sq.top<CH&&upV(stuV)){hA=etroit?.38:.92;hR=etroit?[0,sq.top/CH,1,sq.height/CH]:[.38,(sq.top-sq.height*.06)/CH,.62,sq.height*1.12/CH];fe=etroit?[0,0,.22,.3]:[.46,0,.24,.34];}}
  if(!NAT&&Math.abs(sv)>2){push(Math.random(),.2+Math.random()*.6,(Math.random()-.5)*sv*4,-sv*6*S.remous,S.rayon*4);}
  /* papier : films, services */
  ZR.length=0;ZMn=0;ZMy.fill(-9);places();if(!NOIR)zones.forEach(function(z){var q=bc(z),fr=z.dataset.fluxFrom&&document.getElementById(z.dataset.fluxFrom);if(fr)q={top:bc(fr).top,bottom:q.bottom};if(q.bottom<-CH*.2||q.top>CH*1.2)return;
    var kz=1-Math.pow(.5,RDT*60);ZR.push([q.top,q.bottom]);
    var Lz=ZL[z.id]||LIM;FA.push(1-q.top/CH,1-q.bottom/CH);
    if(NAT)zoneM(1-q.bottom/CH,1-q.top/CH,Lz);else{BL.push([1-q.bottom/CH,1-q.top/CH,kz,Lz]);band(1-q.bottom/CH,1-q.top/CH,kz,t,Lz);}
    });
  /* sections sombres : la vague d'eau claire, lente, puis l'encre qui revient */
  giants.forEach(function(g){var q=bc(g.el);var inView=q.bottom>CH*.15&&q.top<CH*.85;
    if(!inView){g.seen=0;g.ph=-1.4;if(g.washed){g.washed=false;g.sec.classList.remove('is-washed');}return;}
    g.ph+=rdt*(Math.PI/9);var e=Math.pow(Math.max(0,Math.sin(g.ph)),1.4);
    if(e>.02){for(var i=0;i<(MOB?3:4);i++){var a=g.ph*1.3+i*2.1;var x=.1+.8*(.5+.5*Math.sin(a*.7+i*1.7)),yy=.5+.38*Math.sin(a*.9+i*1.9);wash(x,yy,.07*e,S.rayon*(40+40*e));push(x,yy,Math.cos(a)*40*e,Math.sin(a)*40*e,S.rayon*12);}}
    var w=e>.62;if(w!==g.washed){g.washed=w;g.sec.classList.toggle('is-washed',w);}});
  if(giants.length&&(giantDirty||Math.abs(y-lastGY)>.5)){drawGiants();giantDirty=false;lastGY=y;}
  /* la fin : le papier monte depuis le bas par l'eau, sans ligne droite ; le contact apparaît quand il a tout recouvert */
  TS.forEach(function(T){if(T.id==='finl'||T.id==='contact')T.cache=VN.on;});
  if(NOIR)CV=0;if(fin&&!NOIR){var cv2=0,raw=0,showC=false,outQ=false,fq=bc(fin);
    if(fin.classList.contains('fin-flow')){var fw=fin.querySelector('.fin-w');if(fw){var wr=bc(fw);raw=1-(wr.top-PAD)/VH;cv2=Math.min(1.2,Math.max(0,raw));outQ=raw>1.16;volet(raw,now);}}
    else{cv2=parseFloat(fin.style.getPropertyValue('--e'))||0;if(fq.bottom<0||fq.top>CH)cv2=0;raw=-fq.top/Math.max(1,CH*1.6);outQ=raw>.6;}CV=cv2;if(NAT){if(cv2<.97)MG=0;else if(!VITE||(window.__gFin||0)>.35)MG+=(1-MG)*Math.min(1,RDT*3);}else MG+=((cv2>=.97?1:0)-MG)*Math.min(1,RDT*5);if(NAT&&cv2<.97&&cv2>.02&&inkA&&!TCH.play&&INK>-1e8)INK=-1e9;if(MG<.002)MG=0;MP+=RDT*.035;
    /* contact : le papier se lève par l'eau et fait lire la phrase de lumière ; une fois blanc, la souris y révèle du noir (le négatif) */
    if(cv2>.01){var kc=1-Math.pow(cv2>.97?.955:.6,RDT*60),yc=cv2*1.16,Lc=[.075,.075,.02,.02];if(NAT){yc=1-(PAD+VH*(1-yc))/CH;if(!VN.seul){zoneM(-.6,yc,Lc);FA.push(yc);}}else{FA.push(yc);BL.push([-.3,yc,kc,Lc]);band(-.3,yc,kc,t,Lc);}
      if(!NAT&&Math.random()<.2){var xx=Math.random();push(xx,Math.min(1,cv2),(Math.random()-.5)*40,20,S.rayon*10);}
      if(cv2>.97&&pmv){var pn=pm.path.length;if(pn>1){var pa=pm.path[0],pz=pm.path[pn-1];MP+=Math.min(.03,Math.hypot((pz[0]-pa[0])*CW/CH,pz[1]-pa[1])*.16);}trace(-1,function(){return true;});}
      if(cv2>.97&&MOB&&(!VITE||(window.__gFin||0)>.35)){drop.ph+=rdt*.22;var dx2=.5+.34*Math.sin(drop.ph*1.1),dy2=.5+.3*Math.sin(drop.ph*.7);clean(dx2,dy2,-.06,S.rayon*8);push(dx2,dy2,Math.cos(drop.ph*1.1)*50,Math.cos(drop.ph*.7)*40,S.rayon*5);}}
    showC=cv2>.97&&(window.__finRoll||0)>.45;fin.classList.toggle('fx-show',showC);fin.classList.toggle('fx-q',outQ);}
  var u;
  var nw=performance.now(),actif=!NAT||nw-ACT<1500,simO=actif&&!VITE,inkO=!NAT||nw-INK<5000+LIRE*18000;
  if(!actif&&simA)[vel,off,pres].forEach(vider);if(!inkO&&inkA)vider(dye);simA=actif;inkA=inkO;
  if(simO){
  u=use(G.curl);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uV,tex(0,vel.r.t));blit(curlF);
  u=use(G.vort);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uV,tex(0,vel.r.t));gl.uniform1i(u.uC,tex(1,curlF.t));gl.uniform1f(u.curl,S.tourbillons);gl.uniform1f(u.dt,dt);blit(vel.w);vel.swap();
  u=use(G.div);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uV,tex(0,vel.r.t));blit(div);
  u=use(G.copy);gl.uniform1i(u.uT,tex(0,pres.r.t));gl.uniform1f(u.k,S.pression);blit(pres.w);pres.swap();
  u=use(G.pres);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uD,tex(0,div.t));for(var i2=0;i2<Q.iters;i2++){gl.uniform1i(u.uP,tex(1,pres.r.t));blit(pres.w);pres.swap();}
  u=use(G.grad);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uP,tex(0,pres.r.t));gl.uniform1i(u.uV,tex(1,vel.r.t));blit(vel.w);vel.swap();
  }
  function adv(src,diss,ce,ad){var u2=use(G.advect);gl.uniform1f(u2.ce,ce?1:0);gl.uniform1f(u2.ad,ad||0);gl.uniform2f(u2.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u2.uV,tex(0,vel.r.t));gl.uniform1i(u2.uS,tex(1,src.r.t));gl.uniform1f(u2.dt,dt);gl.uniform1f(u2.diss,diss);gl.uniform2f(u2.shift,0,shift);blit(src.w);src.swap();}
  strokes(rdt);if(pm.path.length)pm.path=[pm.path[pm.path.length-1]];
  if(simO)adv(vel,S.vitesse,1);/* textes longs : la lumière reste, le temps de lire */var lg=SEUIL?.7:0;TS.forEach(function(T){var m=T.on&&{studio:1,lede:.75,vision:.75}[T.id];if(m&&T.r[1]+T.r[3]*.36<.8&&T.r[1]+T.r[3]*.7>.25)lg=Math.max(lg,m);});LIRE+=(lg-LIRE)*Math.min(1,rdt*2.5);
  if(inkO)adv(dye,2.7/(Math.max(.1,C.vigDuree)*S.temps),1,AD*(NAT&&(now-DEF<800&&CV<.02||now-REM<400)?6:1-.8*LIRE)*(1-.68*MG)*(NAT?.6+.4*MG:1));
  if((NAT?simO:hA>.001)&&RGBA.type!==gl.UNSIGNED_BYTE){var uw=use(G.warp);gl.uniform1i(uw.uV,tex(0,vel.r.t));gl.uniform1i(uw.uS,tex(1,off.r.t));gl.uniform2f(uw.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1f(uw.dt,dt);gl.uniform1f(uw.rl,Math.exp(-rdt*1.9));gl.uniform2f(uw.shift,0,shift);blit(off.w);off.swap();}
  /* après le déplacement, on repose le papier : les rangées qui entrent par le bord ne passent jamais par le noir */
  BL.forEach(function(b){band(b[0],b[1],b[2],t,b[3]);});
  if(NAT){if(dy!==0||simO||inkO||heroA>0&&heroA<.995&&hA>0)VU=true;
    if(!VU){var lent=act.some(function(T){return T.mur&&!T.cache;})||FA.some(function(f){return f>-.25&&f<1.25;});step.s=(step.s||0)+1;if(!lent||step.s%2){requestAnimationFrame(step);return;}}VU=false;DRAWN++;}
  u=use(G.show);gl.uniform1i(u.uDye,tex(0,dye.r.t));gl.uniform1i(u.uVid,tex(1,vt));gl.uniform1i(u.uOff,tex(2,off.r.t));gl.uniform4fv(u.uHR,hR);gl.uniform2f(u.uVS,vW,vH);gl.uniform1f(u.uHA,hA);gl.uniform1f(u.uMono,MOB||CW<900?0:1);gl.uniform4fv(u.uFE,fe);
  var al=[0,0,0],lu=[0,0,0];[u.uT0,u.uT1,u.uT2].forEach(function(loc,i){var T=act[i];gl.uniform1i(loc,tex(3+i,T?T.tex:giantTex));gl.uniform4fv([u.uR0,u.uR1,u.uR2][i],T?T.r:[0,0,0,0]);al[i]=T&&!T.cache?T.a:0;lu[i]=T&&!T.cache?T.l:0;});gl.uniform3fv(u.uA,al);gl.uniform3fv(u.uAl,lu);gl.uniform1f(u.uNo,Math.max(.1,C.vigNoir));gl.uniform4f(u.uTr,Math.max(.004,C.transition/200),C.bord/100,C.grain,(y/CH)%64);gl.uniform2f(u.uMg,MG,MP%1);gl.uniform4f(u.uZw,C.finVague/100,LAG,PH,NAT?1:0);if(NAT){gl.uniform2fv(u['uZy[0]']||u.uZy,ZMy);gl.uniform4fv(u['uZl[0]']||u.uZl,ZMl);}gl.uniform3f(u.uFL,LMAX,.12,C.finAurore/100);gl.uniform4f(u.uAu,C.auPlace/100,Math.max(.01,C.auLargeur/100),C.auForce/100,C.auVar/100);gl.uniform4f(u.uFi,C.filmLum/100,C.filmContraste,C.filmRemous,0);gl.uniform3fv(u['uCo[0]']||u.uCo,COL);gl.uniform4f(u.uFA,FA.length>0?FA[0]:-9,FA.length>1?FA[1]:-9,FA.length>2?FA[2]:-9,FA.length>3?FA[3]:-9);gl.uniform4f(u.uBE,BE[0]!=null?BE[0]:-9,BE[1]!=null?BE[1]:-9,BE[2]!=null?BE[2]:-9,BE[3]!=null?BE[3]:-9);gl.uniform1f(u.t,t);gl.uniform2f(u.res,W,H);blit(null);
  requestAnimationFrame(step);}
for(var j=0;j<6;j++){var c0=PAL[j%PAL.length],x0=Math.random(),y0=.2+Math.random()*.6;push(x0,y0,(Math.random()-.5)*160,(Math.random()-.5)*160,S.rayon*5);}
requestAnimationFrame(step);
/* y a-t-il de l'encre à cet endroit de l'écran ? dans le noir, sur le contact blanc, ou autour d'une vignette survolée ; jamais sur le papier */
function encreIci(cy){if(!intro())return false;if(SEUIL||CV>=.97)return true;if(CV>.02||cy<70)return false;if(surVis(cy))return true;var Y=cy+PAD;for(var i=0;i<ZR.length;i++)if(Y>ZR[i][0]&&Y<ZR[i][1])return false;return true;}
window.FLUX={vol:function(){return{cv:CV,mg:MG,vite:VITE,natif:TS.filter(function(T){return T.nv;}).length};},encre:encreIci,cfg:C,def:D,etat:function(){return{nat:NAT,net:QL[qi],ms:QF.m,sim:simA,encre:inkA,joue:TCH.play,W:W,H:H,PAD:PAD,PIN:PIN};},set:function(o){lire(o);appliquer();if('txtTitre' in o||'txtCorps' in o)redraw();if(window.SON)SON.maj();}};
})();
