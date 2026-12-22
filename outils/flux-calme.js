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
root.classList.add('has-flux');

var P='precision highp float;precision highp sampler2D;';
var VS=P+'attribute vec2 aPos;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 texel;void main(){vUv=aPos*.5+.5;vL=vUv-vec2(texel.x,0.);vR=vUv+vec2(texel.x,0.);vT=vUv+vec2(0.,texel.y);vB=vUv-vec2(0.,texel.y);gl_Position=vec4(aPos,0.,1.);}';
var NOISE='float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
 'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}'+
 'float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+3.1)*.28+vn(p*4.3+7.7)*.17;}';
var FS={
 copy:P+'varying vec2 vUv;uniform sampler2D uT;uniform float k;void main(){gl_FragColor=k*texture2D(uT,vUv);}',
 clean:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp,k;uniform vec2 pt;uniform float r;void main(){vec2 p=vUv-pt;p.x*=asp;float s=exp(-dot(p,p)/r);vec4 o=texture2D(uT,vUv);o.rgb*=1.-min(s*k*3.,.9);o.a+=k*s;gl_FragColor=o;}',
 disc:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp,R,k,t;'+NOISE+'void main(){vec2 p=vUv-.5;p.x*=asp;float d=length(p)+(fbm(vUv*vec2(asp,1.)*3.+t*.05)-.5)*.16;float m=1.-smoothstep(R-.1,R+.02,d);vec4 o=texture2D(uT,vUv);o.a=mix(o.a,m*1.25,k);gl_FragColor=o;}',
 splat:P+'varying vec2 vUv;uniform sampler2D uT;uniform float asp;uniform vec4 col;uniform vec2 pt;uniform float r;void main(){vec2 p=vUv-pt;p.x*=asp;float s=exp(-dot(p,p)/r);gl_FragColor=texture2D(uT,vUv)+col*s;}',
 /* l'eau claire sur une bande (une section claire) : remplit jusqu'à saturation, bords irréguliers */
 band:P+'varying vec2 vUv;uniform sampler2D uT;uniform vec2 yb;uniform float k,t;'+NOISE+'void main(){float n=fbm(vec2(vUv.x*3.,vUv.y*2.)+t*.03)-.5;float m=smoothstep(yb.x-.06,yb.x+.06,vUv.y+n*.12)*smoothstep(yb.y+.06,yb.y-.06,vUv.y+n*.12);vec4 o=texture2D(uT,vUv);o.a=max(o.a,min(o.a+m*k,m*1.25));gl_FragColor=o;}',
 advect:P+'varying vec2 vUv;uniform sampler2D uV,uS;uniform vec2 texel;uniform float dt,diss,ce,ad;uniform vec2 shift;void main(){vec2 c=vUv-dt*texture2D(uV,vUv).xy*texel-shift;vec4 r=texture2D(uS,clamp(c,vec2(0.),vec2(1.)));float e=step(0.,c.y)*step(c.y,1.);if(ce>.5)r.a*=e;else r*=e;r.rgb/=(1.+diss*dt);r.a/=(1.+(ad>0.?ad:diss)*dt);gl_FragColor=r;}',
 div:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV;void main(){float L=texture2D(uV,vL).x,R=texture2D(uV,vR).x,T=texture2D(uV,vT).y,B=texture2D(uV,vB).y;vec2 C=texture2D(uV,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}',
 curl:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV;void main(){float L=texture2D(uV,vL).y,R=texture2D(uV,vR).y,T=texture2D(uV,vT).x,B=texture2D(uV,vB).x;gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}',
 vort:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV,uC;uniform float curl,dt;void main(){float L=texture2D(uC,vL).x,R=texture2D(uC,vR).x,T=texture2D(uC,vT).x,B=texture2D(uC,vB).x,C=texture2D(uC,vUv).x;vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=curl*C;f.y*=-1.;vec2 v=texture2D(uV,vUv).xy+f*dt;v=clamp(v,-1000.,1000.);gl_FragColor=vec4(v,0.,1.);}',
 pres:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uP,uD;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x,d=texture2D(uD,vUv).x;gl_FragColor=vec4((L+R+B+T-d)*.25,0.,0.,1.);}',
 grad:P+'varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uP,uV;void main(){float L=texture2D(uP,vL).x,R=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x;vec2 v=texture2D(uV,vUv).xy-vec2(R-L,T-B);gl_FragColor=vec4(v,0.,1.);}',
 plate:P+'varying vec2 vUv;uniform sampler2D uImg;uniform vec2 box,img;uniform float a,mono,fe;void main(){vec2 uv=vUv;float rs=box.x/box.y,ri=img.x/img.y;vec2 s=rs<ri?vec2(rs/ri,1.):vec2(1.,ri/rs);vec2 tuv=(uv-.5)*s+.5;tuv.y=1.-tuv.y;vec3 c=texture2D(uImg,tuv).rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(l),mono);c*=(1.-.6*(1.-smoothstep(0.,.72,uv.x)))*(1.-.55*(1.-smoothstep(0.,.5,uv.y)));vec2 e=smoothstep(vec2(0.),vec2(fe),uv)*smoothstep(vec2(1.),vec2(1.-fe),uv);float m=a*e.x*e.y;gl_FragColor=vec4(c*m,m);}',
 imgIn:P+'varying vec2 vUv;uniform sampler2D uT,uPl;void main(){vec4 pl=texture2D(uPl,vUv);vec4 o=texture2D(uT,vUv);gl_FragColor=o*(1.-pl.a)+pl;}',
 show:P+'varying vec2 vUv;uniform sampler2D uDye,uGiant,uImg,uPl,uT0,uT1,uT2,uVl;uniform vec4 uR0,uR1,uR2;uniform float uA2;uniform vec4 uRB;uniform float uRR,uRW,uRA;uniform float uP0;uniform vec4 uPb,uPv,uBE;uniform float t;uniform vec2 res,dtx;'+NOISE+
  'float tx(sampler2D T,vec4 R,vec2 s){vec2 q=(s-R.xy)/R.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||R.z<=0.)return 0.;return texture2D(T,q).a;}'+
  'float txt(vec2 s){return max(max(tx(uT0,uR0,s),tx(uT1,uR1,s)),tx(uT2,uR2,s)*uA2);}'+
  'void main(){vec4 d=texture2D(uDye,vUv);vec3 pg=max(d.rgb,0.);float L=max(pg.r,max(pg.g,pg.b));'+
  'float gr=vn(vUv*res/vec2(240.)+.3);'+
  'vec3 c=vec3(.047);'+
  /* le papier : l'eau claire retire le noir */
  'float n=fbm(vUv*vec2(res.x/res.y,1.)*2.4+t*.02);float wm=smoothstep(.36,.62,d.a+(n-.5)*.3);'+
  'vec3 pap=vec3(.957,.953,.941)*(.975+.025*gr);float gi=texture2D(uGiant,vec2(vUv.x,1.-vUv.y)).a;pap=mix(pap,vec3(.075,.07,.08),gi*.13);'+
  
  'vec2 vl=texture2D(uVl,vUv).xy;vec2 sp=vec2(vUv.x,1.-vUv.y);vec2 so=vec2(-vl.x,vl.y)*.00032+(vec2(vn(vUv*14.+t*.3),vn(vUv*14.-t*.27+7.))-.5)*.0035*smoothstep(.12,.6,d.a);'+
  'float tm=txt(sp);c=mix(c,vec3(.36,.355,.35),tm);pap=mix(pap,vec3(.07,.068,.072),tm);'+
  'c=mix(c,pap,wm);'+
  /* anneau d aurore qui prolonge la révélation de la vignette */
  'if(uRA>.001){float ar=res.x/res.y;vec2 P=vec2(vUv.x*ar,1.-vUv.y);vec2 B0=vec2(uRB.x*ar,uRB.y),Bs=vec2(uRB.z*ar,uRB.w);vec2 bq=abs(P-(B0+Bs*.5))-Bs*.5;float sd=length(max(bq,0.))+min(max(bq.x,bq.y),0.);'+
  'float rd=sd+(fbm(vUv*vec2(ar,1.)*9.+t*.35)-.5)*uRW*1.4;float rg=smoothstep(uRR+uRW*.5,uRR-uRW*.5,rd)*smoothstep(-.002,.006,sd)*(1.-smoothstep(0.,uRR+uRW,rd)*.55)*uRA;'+
  'float rp=clamp(1.-rd/(uRR+uRW)+(fbm(vUv*5.-t*.1)-.5)*.4,0.,1.);vec3 rC=mix(vec3(.0,.42,.52),vec3(.10,.86,.46),smoothstep(.15,.55,rp));rC=mix(rC,vec3(.72,.96,.40),smoothstep(.65,1.,rp));c=mix(c,rC,rg*.5);}'+
  'float gA=clamp(L*1.3,0.,1.);float gp=clamp(gA*1.1+(fbm(vUv*5.+t*.1)-.5)*.3,0.,1.);vec3 gC=mix(vec3(.03,.10,.32),vec3(.0,.42,.52),smoothstep(0.,.3,gp));gC=mix(gC,vec3(.10,.86,.46),smoothstep(.25,.6,gp));gC=mix(gC,vec3(.72,.96,.40),smoothstep(.65,1.,gp));c=mix(c,gC,smoothstep(.14,.75,gA)*.5);'+
  /* l'aurore ne vit qu'à la jonction du noir et du blanc : un seul dégradé fondu (bleu nuit, violet, rose), jamais des taches séparées */
  'float af=fbm(vUv*vec2(res.x/res.y,1.)*1.1+vec2(t*.012,-t*.008));float hu=af*1.3+t*.008;'+
  /* vraie aurore : bleu nuit côté ombre, vert émeraude au cœur, vert-jaune contre la lumière ; le tout fondu */
  'float ja=d.a+(n-.5)*.3;float ps=clamp((ja-.22)/.32+(af-.5)*.45,0.,1.);'+
  'vec3 aur=mix(vec3(.03,.10,.32),vec3(.0,.42,.52),smoothstep(0.,.35,ps));aur=mix(aur,vec3(.10,.86,.46),smoothstep(.3,.7,ps));aur=mix(aur,vec3(.72,.96,.40),smoothstep(.72,1.,ps));'+
  /* selon la section : aurore verte, ou aurore rouge (prune, cramoisi, orange, jaune) */
  'vec3 aR=mix(vec3(.42,.02,.05),vec3(1.,.16,.08),smoothstep(0.,.38,ps));aR=mix(aR,vec3(1.,.42,.08),smoothstep(.45,.8,ps));aR=mix(aR,vec3(.55,.92,.25),smoothstep(.86,1.,ps)*.55);float pv=uP0;pv=mix(pv,uPv.x,smoothstep(uPb.x+.08,uPb.x-.04,vUv.y));pv=mix(pv,uPv.y,smoothstep(uPb.y+.08,uPb.y-.04,vUv.y));pv=mix(pv,uPv.z,smoothstep(uPb.z+.08,uPb.z-.04,vUv.y));pv=mix(pv,uPv.w,smoothstep(uPb.w+.08,uPb.w-.04,vUv.y));aur=mix(aur,aR,clamp(pv,0.,1.));'+
  'float jb=exp(-pow((ja-.47)/.15,2.));vec4 be=abs(vec4(vUv.y)-uBE);float hz=1.-smoothstep(.12,.3,min(min(be.x,be.y),min(be.z,be.w)));hz=max(hz,1.-smoothstep(.02,.16,min(vUv.y,1.-vUv.y)));jb*=1.-hz;c=mix(c,aur*(.75+.25*wm),jb*.72);'+
  /* la vidéo du hero : nette au centre, ses bords se délitent dans l eau */
  'vec4 im=texture2D(uImg,vUv);vec4 pl=texture2D(uPl,vUv);float ia=smoothstep(.12,.8,im.a+(fbm(vUv*7.+t*.05)-.5)*.4*(1.-pl.a));c=mix(c,im.rgb/max(im.a,.001),ia);float ve=ia*(1.-ia)*4.;float vp=clamp(ia*1.05+(af-.5)*.5,0.,1.);vec3 aG=mix(vec3(.03,.10,.32),vec3(.0,.42,.52),smoothstep(0.,.35,vp));aG=mix(aG,vec3(.10,.86,.46),smoothstep(.3,.7,vp));aG=mix(aG,vec3(.72,.96,.40),smoothstep(.72,1.,vp));c+=aG*ve*ve*.5;c=mix(c,pl.rgb/max(pl.a,.001),smoothstep(.75,1.,pl.a));'+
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
var W=0,H=0,CW=1,CH=1,vel,dye,div,curlF,pres,img,plate;
var giantTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,giantTex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
var gcv=document.createElement('canvas'),gx=gcv.getContext('2d'),giantDirty=true;
/* le texte du premier manifeste est dessiné dans l'eau : gris sur le noir, encre noire là où l'eau claire a lavé le fond */
/* les textes des manifestes (conviction, vision) vivent dans l'eau : gris sur le noir, encre noire là où l'eau claire a lavé le fond.
   Chaque section a sa texture, dessinée une fois à sa taille ; le défilement ne fait que la déplacer. */
function mkTex(){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));return t;}
var TS=['lede','manifeste','contact'].map(function(id){var sec=document.getElementById(id);if(!sec)return null;var cv=document.createElement('canvas');var ct=id==='contact';return{sec:sec,box:ct?sec.querySelector('.fin-c'):(sec.querySelector('.pin-in')||sec),sel:ct?'.fin-m,.fin-t,.fin-send':'.mw,.kicker',gate:ct,tex:mkTex(),cv:cv,cx:cv.getContext('2d'),words:null,dirty:true,r:[0,0,0,0],on:false,a:ct?0:1};}).filter(function(T){return T&&T.box;});
if(TS.length)root.classList.add('flux-lede');
function secWords(T){var out=[];[].slice.call(T.box.querySelectorAll(T.sel)).forEach(function(w){var cs=getComputedStyle(w);var tt=w.textContent.replace(/\s+/g,' ').trim();if(cs.textTransform==='uppercase'||w.classList.contains('kicker'))tt=tt.toUpperCase();out.push({el:w,t:tt,f:cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily,ls:cs.letterSpacing,ul:T.gate&&w.classList.contains('fin-send')});});return out;}
function drawSec(T){var b=T.box.getBoundingClientRect();if(!b.width||!b.height)return;var td=Math.min(devicePixelRatio||1,2);
  T.cv.width=Math.round(b.width*td);T.cv.height=Math.round(b.height*td);var tx=T.cx;tx.clearRect(0,0,T.cv.width,T.cv.height);tx.fillStyle='#fff';tx.textBaseline='alphabetic';
  if(!T.words)T.words=secWords(T);
  T.words.forEach(function(w){var r=w.el.getBoundingClientRect();if(!r.width)return;tx.font=w.f;if('letterSpacing' in tx)tx.letterSpacing=(w.ls&&w.ls!=='normal')?w.ls:'0px';
    var m=tx.measureText(w.t),asc=m.fontBoundingBoxAscent||parseFloat(w.f.split(' ')[2])*.9,desc=m.fontBoundingBoxDescent||0;
    var base=r.top-b.top+(r.height-(asc+desc))/2+asc;tx.save();tx.scale(td,td);var x0=r.left-b.left+(r.width-m.width)/2*(T.gate?1:0);tx.fillText(w.t,T.gate?x0:r.left-b.left,base);if(w.ul)tx.fillRect(x0,base+5,m.width,1);tx.restore();});
  gl.bindTexture(gl.TEXTURE_2D,T.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,T.cv);T.dirty=false;}
function res(n){var a=W/H;return a>1?[Math.round(n*a),n]:[n,Math.round(n/a)];}
function resize(){var dpr=Math.min(devicePixelRatio||1,MOB?1.25:1.15);CW=canvas.clientWidth||innerWidth;CH=canvas.clientHeight||innerHeight;var w=Math.round(CW*dpr),h=Math.round(CH*dpr);
  if(w===W&&h===H)return;W=w;H=h;canvas.width=W;canvas.height=H;var s=res(Q.sim),d=res(Q.dye);
  vel=dbl(s[0],s[1],FILTER);dye=dbl(d[0],d[1],FILTER);img=dbl(d[0],d[1],FILTER);plate=fbo(d[0],d[1],gl.LINEAR);div=fbo(s[0],s[1],gl.NEAREST);curlF=fbo(s[0],s[1],gl.NEAREST);pres=dbl(s[0],s[1],gl.NEAREST);
  gcv.width=Math.round(CW*(MOB?1:.7));gcv.height=Math.round(CH*(MOB?1:.7));giantDirty=true;
  TS.forEach(function(T){T.dirty=true;T.words=null;});}
resize();addEventListener('resize',resize);
function use(g){gl.useProgram(g.p);return g.u;}
function blit(target){if(target){gl.viewport(0,0,target.w,target.h);gl.bindFramebuffer(gl.FRAMEBUFFER,target.f);}else{gl.viewport(0,0,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
function tex(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);return unit;}
var PAL=[[1.0,0.24,0.62],[0.62,0.16,0.98],[0.24,0.30,0.86],[1.0,0.5,0.4],[0.8,0.55,1.0]];
function splatTo(field,x,y,c,r){var u=use(G.splat);gl.uniform1i(u.uT,tex(0,field.r.t));gl.uniform1f(u.asp,W/H);gl.uniform2f(u.pt,x,y);gl.uniform4f(u.col,c[0],c[1],c[2],c[3]||0);gl.uniform1f(u.r,r);blit(field.w);field.swap();}
function push(x,y,dx,dy,r){splatTo(vel,x,y,[dx,dy,0,0],r||S.rayon);}
function pigment(x,y,c,k,r){splatTo(dye,x,y,[c[0]*k,c[1]*k,c[2]*k,0],r);}
function wash(x,y,k,r){splatTo(dye,x,y,[0,0,0,k],r);}
function clean(x,y,k,r){var u=use(G.clean);gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform1f(u.asp,W/H);gl.uniform2f(u.pt,x,y);gl.uniform1f(u.r,r);gl.uniform1f(u.k,k);blit(dye.w);dye.swap();}
var vt=gl.createTexture(),vtOk=false,vW=16,vH=9;gl.bindTexture(gl.TEXTURE_2D,vt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
var heroV=document.getElementById('heroVid'),heroM=document.getElementById('heroMedia');
function upV(){if(!heroV||heroV.readyState<2||!heroV.videoWidth)return vtOk;gl.bindTexture(gl.TEXTURE_2D,vt);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,heroV);}catch(e){return vtOk;}vtOk=true;vW=heroV.videoWidth;vH=heroV.videoHeight;return true;}
if(heroM)root.classList.add('flux-hero');
var pm={x:.5,y:.5,dx:0,dy:0,moved:false,ci:0};
addEventListener('pointermove',function(e){var x=e.clientX/CW,y=1-e.clientY/CH;pm.dx=(x-pm.x);pm.dy=(y-pm.y);pm.x=x;pm.y=y;pm.moved=true;},{passive:true});
var N=MOB?3:4, swim=[];
for(var i=0;i<N;i++)swim.push({x:Math.random(),y:.15+Math.random()*.7,a:Math.random()*6.28,s:.0007+Math.random()*.0005,c:PAL[i%PAL.length],ph:Math.random()*100,w:.5+Math.random()*.5});

/* sections : papier (films, services) et sections sombres où l'eau claire passe par vagues */
var zones=[].slice.call(document.querySelectorAll('[data-flux-paper]'));
var fin=document.getElementById('contact');
var inks=[];for(var ii=0;ii<(MOB?3:5);ii++){var side=ii%2;inks.push({x:side?.9:.1,y:.15+ii*.17,a:Math.random()*6.28,s:.0012+Math.random()*.0008,c:PAL[ii%PAL.length],ph:Math.random()*50});}
var giants=[].slice.call(document.querySelectorAll('[data-giant]')).map(function(el){return{el:el,sec:el.closest('section')||el,lines:el.dataset.giant.split('|'),ph:-1.4,seen:0,washed:false};});
function drawGiants(){var k=gcv.width/CW;gx.clearRect(0,0,gcv.width,gcv.height);gx.fillStyle='#000';
  giants.forEach(function(g){var r=g.el.getBoundingClientRect();if(r.bottom<-CH||r.top>CH*2)return;
    var pad=Math.max(20,CW*.044),fs=200;gx.font='900 '+(fs*k)+'px "Pathway Extreme","Arial Black",sans-serif';
    var wmax=0;g.lines.forEach(function(l){wmax=Math.max(wmax,gx.measureText(l).width/k);});fs=Math.min(fs*(CW-2*pad)/wmax,CH*.9/(g.lines.length*.86));
    gx.font='900 '+(fs*k)+'px "Pathway Extreme","Arial Black",sans-serif';var bh=g.lines.length*fs*.86,y0=r.top+r.height/2-bh/2;
    g.lines.forEach(function(l,i){gx.fillText(l,pad*k,(y0+(i+.84)*fs*.86)*k);});});
  gl.bindTexture(gl.TEXTURE_2D,giantTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,gcv);}
if(document.fonts)document.fonts.load('900 100px "Pathway Extreme"').then(function(){giantDirty=true;}).catch(function(){});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){TS.forEach(function(T){T.dirty=true;T.words=null;});});
if(window.ResizeObserver)TS.forEach(function(T){new ResizeObserver(function(){T.dirty=true;T.words=null;}).observe(T.box);});

/* palette par section : 0 = aurore verte, 1 = aurore rouge ; chaque jonction prend la couleur de la section qui arrive dessous */
var PALS={top:0,lede:0,films:0,manifeste:0,refs:0,services:0,methode:0,studio:0,contact:0},refsEl=document.querySelector('.refs');if(refsEl&&!refsEl.id)refsEl.dataset.pal='refs';
var palSecs=Object.keys(PALS).map(function(k){var e=k==='refs'?refsEl:document.getElementById(k);return e?{e:e,v:PALS[k]}:null;}).filter(Boolean),palS={p0:0,b:new Float32Array([-9,-9,-9,-9]),v:new Float32Array(4)};
function palUpd(){var L=palSecs.map(function(o){var q=o.e.getBoundingClientRect();return{t:q.top,h:q.height,v:o.v};}).filter(function(o){return o.h>0;}).sort(function(a,b){return a.t-b.t;});
  var p0=L.length?L[0].v:0,k=0;palS.b.fill(-9);palS.v.fill(0);
  L.forEach(function(o){if(o.t<=0)p0=o.v;else if(o.t<CH&&k<4){palS.b[k]=1-o.t/CH;palS.v[k]=o.v;k++;}});palS.p0=p0;}
/* taches de l'eau claire du contact : x, y, seuil, phase, force, taille */
var BLOOM=[[.16,.3,.0,0,1,34],[.84,.7,.08,1,1,34],[.26,.8,.18,2,1,36],[.76,.22,.26,3,1,36],[.5,.5,.62,4,1.6,64],[.5,.36,.68,5,1.2,50],[.5,.64,.7,6,1.2,50],[.5,.07,.72,7,1.1,40]];
/* sortie d'une vignette : un remous d'encre et d'aurore autour d'elle, rapide puis dissous */
var BE=[];
/* survol d'une vignette : l'anneau d'aurore qui révèle la couleur continue hors du cadre, puis s'estompe vite */
var RING=null;addEventListener('flux-hover',function(e){RING={el:e.detail.el,g:0,a:1,on:true};});
addEventListener('flux-unhover',function(e){if(RING&&RING.el===e.detail.el)RING.on=false;});
var ringU={r:0,w:0,a:0,box:[0,0,0,0]};
/* l'aurore sort de derrière la vignette, de tout son bord, va un peu au-delà puis s'éteint */
function ringUpd(rdt){if(!RING){ringU.a=0;return;}var R0=RING;R0.g+=rdt;if(!R0.on)R0.a-=rdt*3;if(R0.a<=0||R0.g>2.2){RING=null;ringU.a=0;return;}
  var q=R0.el.getBoundingClientRect();if(!q.width){ringU.a=0;return;}var u=Math.min(1,Math.max(0,(R0.g-.12)/.75));u=1-Math.pow(1-u,3);
  ringU.r=(8+u*64)/CH;ringU.w=46/CH;ringU.a=0;
  /* l'aurore est éjectée dans l'eau depuis le bord de la vignette : elle tourbillonne comme ailleurs, puis se dissout */
  if(R0.on&&R0.g>.08&&R0.g<.6){var ka=1-Math.max(0,(R0.g-.35)/.25);for(var k=0;k<2;k++){var side=Math.random()*4|0,v=Math.random(),x,y,nx=0,ny=0;
      if(side===0){x=q.left+v*q.width;y=q.top;ny=-1;}else if(side===1){x=q.left+v*q.width;y=q.bottom;ny=1;}else if(side===2){x=q.left;y=q.top+v*q.height;nx=-1;}else{x=q.right;y=q.top+v*q.height;nx=1;}
      var ux=x/CW,uy=1-y/CH,tg=(Math.random()-.5)*2;splatTo(dye,ux,uy,[.09*ka,.09*ka,.09*ka,0],S.rayon*(.6+Math.random()*.9));
      push(ux,uy,(nx*150+(-ny)*tg*130)*ka,(-ny*150+nx*tg*130)*ka,S.rayon*1.2);}}
  ringU.box=[q.left/CW,q.top/CH,q.width/CW,q.height/CH];}
var lastY=scrollY,sv=0,lastGY=-1,BL=[],drop={x:.5,y:.5,ph:0};
function band(y0,y1,k,t){var u=use(G.band);gl.uniform1i(u.uT,tex(0,dye.r.t));gl.uniform2f(u.yb,y0,y1);gl.uniform1f(u.k,k);gl.uniform1f(u.t,t);blit(dye.w);dye.swap();}
function vY(){var sm=document.getElementById('smooth');if(root.classList.contains('is-smooth')&&sm){var m=getComputedStyle(sm).transform;if(m&&m!=='none'){var p=m.split(',');return -parseFloat(p[5]||p[13]||0);}}return scrollY;}
function step(now){
  var t=now/1000;resize();BL.length=0;BE.length=0;var pmv=pm.moved;
  var rdt=Math.min((now-(step.p||now))/1000,1/30)||1/60;step.p=now;var dt=rdt*S.temps;
  var y=vY(),dy=y-lastY;lastY=y;sv+=(dy-sv)*.15;var shift=dy/CH*S.suivi;
  gl.disable(gl.BLEND);
  /* manifestes : le passage de la souris (ou une goutte qui erre, sur tactile) lave doucement le noir */
  var dropOn=false;TS.forEach(function(T,ti){var b=T.box.getBoundingClientRect(),vis=b.top<CH&&b.bottom>0&&b.width>0;if(T.gate){var sh=fin&&fin.classList.contains('fx-show');T.a+=((sh?1:0)-T.a)*Math.min(1,rdt*2.5);vis=vis&&T.a>.01;}T.on=vis;
    T.r=[b.left/CW,b.top/CH,b.width/CW,b.height/CH];if(!vis)return;if(T.dirty)drawSec(T);
    if(pm.moved&&!T.gate){var py=(1-pm.y)*CH;if(py>b.top-40&&py<b.bottom+40){clean(pm.x,pm.y,.045,S.rayon*5);push(pm.x,pm.y,pm.dx*1500,pm.dy*1500,S.rayon*2);}}
    if(MOB&&!T.gate&&!dropOn&&b.top<CH*.6&&b.bottom>CH*.4){dropOn=true;drop.ph+=rdt*.22;drop.x=.5+.36*Math.sin(drop.ph*1.1);drop.y=1-(Math.max(b.top,0)+Math.min(b.height,CH)*(.5+.4*Math.sin(drop.ph*.7)))/CH;clean(drop.x,drop.y,.02,S.rayon*6);push(drop.x,drop.y,Math.cos(drop.ph*1.1)*50,Math.cos(drop.ph*.7)*40,S.rayon*5);}});
  ringUpd(rdt);
  palUpd();
  /* autour du hero : la souris lave aussi le noir des marges, jamais sur la vidéo */
  if(heroM&&pm.moved){var hb=heroM.getBoundingClientRect(),ht=document.getElementById('top'),tb=ht?ht.getBoundingClientRect():hb,px=pm.x*CW,py2=(1-pm.y)*CH;
    if(py2>tb.top&&py2<tb.bottom&&tb.bottom>0&&!(px>hb.left-6&&px<hb.right+6&&py2>hb.top-6&&py2<hb.bottom+6)){clean(pm.x,pm.y,.045,S.rayon*4);push(pm.x,pm.y,pm.dx*1500,pm.dy*1500,S.rayon*2);}}
  if(pm.moved){pm.moved=false;push(pm.x,pm.y,pm.dx*1000,pm.dy*1000,S.rayon*1.2);var c=PAL[((pm.ci=(pm.ci+1)%(PAL.length*80))/80)|0];}
  swim.forEach(function(f){f.ph+=rdt;f.a+=(Math.sin(f.ph*.5)*.8+Math.sin(f.ph*.17+f.x*4)*.5)*rdt*.6;
    var vx=Math.cos(f.a)*f.s,vy=Math.sin(f.a)*f.s;f.x+=vx;f.y+=vy;
    if(f.x<.05||f.x>.95){f.a=Math.PI-f.a;f.x=Math.min(.95,Math.max(.05,f.x));}if(f.y<.08||f.y>.92){f.a=-f.a;f.y=Math.min(.92,Math.max(.08,f.y));}
    var br=(.5+.5*Math.sin(f.ph*.8))*f.w;push(f.x,f.y,vx*380,vy*380,S.rayon*1.4);});
  /* la vidéo du hero posée dans l'eau ; de petits remous longent ses bords */
  gl.bindFramebuffer(gl.FRAMEBUFFER,plate.f);gl.viewport(0,0,plate.w,plate.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(heroM){var hr=heroM.getBoundingClientRect();if(hr.bottom>0&&hr.top<CH&&upV()){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      var X=Math.round(hr.left/CW*plate.w),Y=Math.round((1-hr.bottom/CH)*plate.h),Wd=Math.round(hr.width/CW*plate.w),Ht=Math.round(hr.height/CH*plate.h);
      var up=use(G.plate);gl.uniform1i(up.uImg,tex(0,vt));gl.uniform2f(up.box,hr.width,hr.height);gl.uniform2f(up.img,vW,vH);gl.uniform1f(up.a,1);gl.uniform1f(up.mono,0);gl.uniform1f(up.fe,.045);
      gl.viewport(X,Y,Wd,Ht);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);
      for(var e2=0;e2<1;e2++){var side=(Math.random()*4)|0,px,py;if(side<2){px=(hr.left+Math.random()*hr.width)/CW;py=1-(side?hr.bottom:hr.top)/CH;}else{px=(side==2?hr.left:hr.right)/CW;py=1-(hr.top+Math.random()*hr.height)/CH;}
        push(px,py,(Math.random()-.5)*35,(Math.random()-.5)*35,S.rayon*3);}}}
  var ui=use(G.imgIn);gl.uniform1i(ui.uT,tex(0,img.r.t));gl.uniform1i(ui.uPl,tex(1,plate.t));blit(img.w);img.swap();
  if(Math.abs(sv)>2){push(Math.random(),.2+Math.random()*.6,(Math.random()-.5)*sv*4,-sv*6*S.remous,S.rayon*4);}
  /* papier : films, services */
  zones.forEach(function(z){var q=z.getBoundingClientRect(),fr=z.dataset.fluxFrom&&document.getElementById(z.dataset.fluxFrom);if(fr)q={top:fr.getBoundingClientRect().top,bottom:q.bottom};if(q.bottom<-CH*.2||q.top>CH*1.2)return;
    var kz=.5;
    if(BE.length<4)BE.push(1-q.bottom/CH);if(BE.length<4)BE.push(1-q.top/CH);
    BL.push([1-q.bottom/CH,1-q.top/CH,kz]);band(1-q.bottom/CH,1-q.top/CH,kz,t);
    if(Math.random()<.15){var x=Math.random(),yy=1-Math.min(Math.max(q.top/CH,0),1);push(x,yy,(Math.random()-.5)*30,(Math.random()-.5)*30,S.rayon*10);}});
  /* sections sombres : la vague d'eau claire, lente, puis l'encre qui revient */
  giants.forEach(function(g){var q=g.el.getBoundingClientRect();var inView=q.bottom>CH*.15&&q.top<CH*.85;
    if(!inView){g.seen=0;g.ph=-1.4;if(g.washed){g.washed=false;g.sec.classList.remove('is-washed');}return;}
    g.ph+=rdt*(Math.PI/9);var e=Math.pow(Math.max(0,Math.sin(g.ph)),1.4);
    if(e>.02){for(var i=0;i<(MOB?3:4);i++){var a=g.ph*1.3+i*2.1;var x=.1+.8*(.5+.5*Math.sin(a*.7+i*1.7)),yy=.5+.38*Math.sin(a*.9+i*1.9);wash(x,yy,.07*e,S.rayon*(40+40*e));push(x,yy,Math.cos(a)*40*e,Math.sin(a)*40*e,S.rayon*12);}}
    var w=e>.62;if(w!==g.washed){g.washed=w;g.sec.classList.toggle('is-washed',w);}});
  if(giantDirty||Math.abs(y-lastGY)>.5){drawGiants();giantDirty=false;lastGY=y;}
  /* la fin : le papier monte depuis le bas par l'eau, sans ligne droite ; le contact apparaît quand il a tout recouvert */
  if(fin){var cv2=0,fq=fin.getBoundingClientRect();
    if(fin.classList.contains('fin-flow')){var fw=fin.querySelector('.fin-w');if(fw){var wr=fw.getBoundingClientRect();cv2=Math.min(1.2,Math.max(0,1-wr.top/CH));if(wr.bottom<0)cv2=0;}}
    else{cv2=parseFloat(fin.style.getPropertyValue('--e'))||0;if(fq.bottom<0||fq.top>CH)cv2=0;}
    /* contact : pas de panneau qui monte, l'eau claire éclot en taches qui s'ouvrent avec le défilement ;
       il reste un peu de noir et d'aurore qu'on peut remuer avec la souris */
    /* contact : le papier monte par l'eau ; une fois blanc, la souris y révèle du noir (le négatif du manifeste) */
    if(cv2>.01){var kc=cv2>.97?.012:.3;if(BE.length<4)BE.push(cv2*1.08);BL.push([-.2,cv2*1.08,kc]);band(-.2,cv2*1.08,kc,t);
      if(Math.random()<.2){var xx=Math.random();push(xx,Math.min(1,cv2),(Math.random()-.5)*40,20,S.rayon*10);}
      if(cv2>.97&&pmv){splatTo(dye,pm.x,pm.y,[0,0,0,-.11],S.rayon*5);push(pm.x,pm.y,pm.dx*1500,pm.dy*1500,S.rayon*2);}
      if(cv2>.97&&MOB){drop.ph+=rdt*.22;var dx2=.5+.34*Math.sin(drop.ph*1.1),dy2=.5+.3*Math.sin(drop.ph*.7);splatTo(dye,dx2,dy2,[0,0,0,-.03],S.rayon*6);push(dx2,dy2,Math.cos(drop.ph*1.1)*50,Math.cos(drop.ph*.7)*40,S.rayon*5);}}
    /* sur le papier du contact : de l'encre noire et des pigments qui se mélangent dans l'eau, sur les bords, loin du texte */
    if(false&&cv2>.6){var kk=Math.min(1,(cv2-.6)/.4);inks.forEach(function(f){f.ph+=rdt;f.a+=(Math.sin(f.ph*.6)*.9+Math.sin(f.ph*.21)*.5)*rdt*.7;
      var vx=Math.cos(f.a)*f.s,vy=Math.sin(f.a)*f.s;f.x+=vx;f.y+=vy;
      var cx=f.x-.5,cy=f.y-.5;if(Math.abs(cx)<.3&&Math.abs(cy)<.22){f.a+=Math.PI*.5*rdt*4;}
      if(f.x<.03||f.x>.97){f.a=Math.PI-f.a;f.x=Math.min(.97,Math.max(.03,f.x));}if(f.y<.05||f.y>.95){f.a=-f.a;f.y=Math.min(.95,Math.max(.05,f.y));}
      push(f.x,f.y,vx*900,vy*900,S.rayon*1.6);wash(f.x,f.y,-.16*kk,S.rayon*(2.2+Math.sin(f.ph)*.8));pigment(f.x,f.y,f.c,.03*kk,S.rayon*3.2);});}
    var show=fin.classList.contains('fx-show')?cv2>.5:cv2>.6;fin.classList.toggle('fx-show',show);fin.classList.toggle('fx-q',cv2>.4);}
  var u;
  u=use(G.curl);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uV,tex(0,vel.r.t));blit(curlF);
  u=use(G.vort);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uV,tex(0,vel.r.t));gl.uniform1i(u.uC,tex(1,curlF.t));gl.uniform1f(u.curl,S.tourbillons);gl.uniform1f(u.dt,dt);blit(vel.w);vel.swap();
  u=use(G.div);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uV,tex(0,vel.r.t));blit(div);
  u=use(G.copy);gl.uniform1i(u.uT,tex(0,pres.r.t));gl.uniform1f(u.k,S.pression);blit(pres.w);pres.swap();
  u=use(G.pres);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uD,tex(0,div.t));for(var i2=0;i2<Q.iters;i2++){gl.uniform1i(u.uP,tex(1,pres.r.t));blit(pres.w);pres.swap();}
  u=use(G.grad);gl.uniform2f(u.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u.uP,tex(0,pres.r.t));gl.uniform1i(u.uV,tex(1,vel.r.t));blit(vel.w);vel.swap();
  function adv(src,diss,ce,ad){var u2=use(G.advect);gl.uniform1f(u2.ce,ce?1:0);gl.uniform1f(u2.ad,ad||0);gl.uniform2f(u2.texel,vel.r.tx[0],vel.r.tx[1]);gl.uniform1i(u2.uV,tex(0,vel.r.t));gl.uniform1i(u2.uS,tex(1,src.r.t));gl.uniform1f(u2.dt,dt);gl.uniform1f(u2.diss,diss);gl.uniform2f(u2.shift,0,shift);blit(src.w);src.swap();}
  adv(vel,S.vitesse,1);adv(dye,6,1,.16);adv(img,1.1,0);
  /* après le déplacement, on repose le papier : les rangées qui entrent par le bord ne passent jamais par le noir */
  BL.forEach(function(b){band(b[0],b[1],b[2],t);});
  u=use(G.show);gl.uniform1i(u.uDye,tex(0,dye.r.t));gl.uniform1i(u.uGiant,tex(1,giantTex));gl.uniform1i(u.uImg,tex(2,img.r.t));gl.uniform1i(u.uPl,tex(3,plate.t));var T0=TS[0],T1=TS[1];gl.uniform1i(u.uT0,tex(4,T0?T0.tex:giantTex));gl.uniform1i(u.uT1,tex(5,T1?T1.tex:giantTex));gl.uniform1i(u.uVl,tex(6,vel.r.t));gl.uniform4fv(u.uR0,T0&&T0.on?T0.r:[0,0,0,0]);gl.uniform4fv(u.uR1,T1&&T1.on?T1.r:[0,0,0,0]);var T2=TS[2];gl.uniform1i(u.uT2,tex(7,T2?T2.tex:giantTex));gl.uniform4fv(u.uR2,T2&&T2.on?T2.r:[0,0,0,0]);gl.uniform1f(u.uA2,T2?T2.a:0);gl.uniform4fv(u.uRB,ringU.box);gl.uniform1f(u.uRR,ringU.r);gl.uniform1f(u.uRW,ringU.w);gl.uniform1f(u.uRA,ringU.a);gl.uniform1f(u.uP0,palS.p0);gl.uniform4f(u.uBE,BE[0]!=null?BE[0]:-9,BE[1]!=null?BE[1]:-9,BE[2]!=null?BE[2]:-9,BE[3]!=null?BE[3]:-9);gl.uniform4fv(u.uPb,palS.b);gl.uniform4fv(u.uPv,palS.v);gl.uniform1f(u.t,t);gl.uniform2f(u.res,W,H);gl.uniform2f(u.dtx,dye.r.tx[0]*2,dye.r.tx[1]*2);blit(null);
  requestAnimationFrame(step);}
for(var j=0;j<6;j++){var c0=PAL[j%PAL.length],x0=Math.random(),y0=.2+Math.random()*.6;push(x0,y0,(Math.random()-.5)*160,(Math.random()-.5)*160,S.rayon*5);}
requestAnimationFrame(step);
})();
