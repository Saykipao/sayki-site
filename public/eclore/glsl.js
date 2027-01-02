/* Éclore — matériaux (greffés sur le rendu PlayCanvas) */
const COM=`
uniform vec4 uEd[6];uniform vec3 uEc[6];uniform vec3 uSky;uniform vec3 uGnd;uniform vec3 uFond;uniform float uT;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return n3(p)*.5+n3(p*2.03+7.)*.25+n3(p*4.1+3.)*.125+n3(p*8.3+1.)*.0625;}
vec3 envD(vec3 n){return mix(uGnd,uSky,n.y*.5+.5);}
vec3 envS(vec3 d,float r){vec3 c=mix(uGnd,uSky,smoothstep(-.6,.8,d.y))*.7;for(int i=0;i<6;i++){float a=dot(d,uEd[i].xyz),k=uEd[i].w;float w=mix(.012,.6,r*r);c+=uEc[i]*smoothstep(k-w,k+w,a)/(1.+r*r*9.);}return c;}
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d);}
float vis(float nl,float nv,float a){float k=a*.5;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
`;
const LUM=f=>`
#if defined(LIGHT{i})
void evaluateLight{i}(){
 vec3 lc=light{i}_color;if(all(equal(lc,vec3(0.)))){dAtten=0.;return;}
 #if LIGHT{i}TYPE == DIRECTIONAL
  dLightDirNormW=light{i}_direction;dAtten=1.;vec3 lightDirW=dLightDirNormW;
 #else
  vec3 lightDirW=evalOmniLight(light{i}_position);dLightDirNormW=normalize(lightDirW);
  #if LIGHT{i}FALLOFF == LINEAR
   dAtten=getFalloffLinear(light{i}_radius,lightDirW);
  #else
   dAtten=getFalloffInvSquared(light{i}_radius,lightDirW);
  #endif
  #if LIGHT{i}TYPE == SPOT
   dAtten*=getSpotEffect(light{i}_direction,light{i}_innerConeAngle,light{i}_outerConeAngle,dLightDirNormW);
  #endif
 #endif
 if(dAtten<1e-5)return;
 float sh=1.;
 #ifdef LIGHT{i}CASTSHADOW
  #if LIGHT{i}TYPE == DIRECTIONAL
   sh=getShadow{i}(vec3(0.));
  #else
   sh=getShadow{i}(lightDirW);
  #endif
  sh=mix(1.,sh,light{i}_shadowIntensity);
 #endif
 ${f}(-dLightDirNormW,lc*dAtten,sh);
}
#endif`;
const AMB=`void addAmbient(vec3 worldNormal){dDiffuseLight+=vec3(0.);}`;
// ---- peau
const PEAU={
litUserDeclarationPS:COM+`
uniform sampler2D uMask;uniform float uBump,uMicro,uInt,uInt2,uOr,uEncre,uGel,uPale,uBlood,uHeadY;uniform vec3 uIntC;uniform vec3 uSou;uniform vec4 uRide;uniform mat4 uInv;uniform vec3 uTeint;uniform float uVide;uniform float uVn;
uniform sampler2D uOc;uniform sampler2D uOn;uniform sampler2D uBc;uniform sampler2D uBn;uniform float uMac;uniform float uNres;uniform vec4 uLarme;uniform float uMoite;uniform float uFil;uniform float uCoul;
float gHum,gLar,gTr;vec2 gMv;vec3 gMask;float gHair,gCav,gOr,gEn,gEb;vec3 gP;
float encre(vec3 p){float h=(p.y+15.)/29.;float f=fbm(p*.42+vec3(0.,-uT*.10,0.));float v=1.-abs(2.*n3(p*vec3(.75,.42,.75)+4.)-1.);float v2=1.-abs(2.*n3(p*vec3(1.9,1.1,1.9)+f*2.)-1.);float s=h*.62+f*.62-.12-pow(v,9.)*.20*uVn-pow(v2,12.)*.07*uVn;return uEncre*1.5-s;}
// veines : réseau ramifié qui précède l'encre sous la peau
float veines(vec3 p,float e){vec3 w=vec3(fbm(p*.55),fbm(p*.55+11.),fbm(p*.55+23.))*3.4;vec3 q=p*vec3(.62,.34,.62)+w*.55;float a=abs(n3(q)-.5)*2.,b=abs(n3(q*2.1+w*.35+5.)-.5)*2.,c=abs(n3(q*4.6+w*.6+9.)-.5)*2.;float av=smoothstep(-.50,-.02,e);float r=smoothstep(.055*av+.004,.0,a)*smoothstep(-.52,-.30,e);r=max(r,smoothstep(.065*av,.0,b)*smoothstep(-.40,-.16,e)*.85);r=max(r,smoothstep(.07*av,.0,c)*smoothstep(-.24,-.05,e)*.6);return r;}
// larme : trajet sur la joue, goutte en tête
float trajet(float y,float s){return s*(2.45+.17*(2.9-y)+.10*sin(y*1.1+s)+.035*sin(y*2.9+s*3.)-.012*(2.9-y)*(2.9-y));}
bool gPr=false;void prep(){if(gPr)return;gPr=true;gP=(uInv*vec4(vPositionW,1.)).xyz;gEn=0.;gEb=9.;gTr=0.;if(uEncre>.001){float e=encre(gP);gEb=-e;gEn=smoothstep(0.,.035,e);if(uVn>.01&&gEn<1.)gTr=veines(gP,e)*uVn;}
 gLar=0.;if(uLarme.x>.001&&gP.z>4.){float k=gP.x>0.?uLarme.x:uLarme.y;float s=sign(gP.x);float y0=2.95,y1=mix(y0,-7.2,k);float dx=abs(gP.x-trajet(gP.y,s));float w=.050+.016*n3(vec3(gP.y*2.3,1.,1.));gLar=smoothstep(w+.05,w-.02,dx)*smoothstep(y1-.05,y1+.1,gP.y)*smoothstep(y0+.1,y0-.05,gP.y)*.75;}}
float goutte(vec3 p){if(uLarme.x<=.001)return 0.;float k=p.x>0.?uLarme.x:uLarme.y;if(k<=.001||k>=.999||p.z<4.)return 0.;float s=sign(p.x),y1=mix(2.95,-7.2,k);vec2 d=vec2(p.x-trajet(y1,s),p.y-y1);d.y*=d.y>0.?.55:1.;float r=length(d)/.115;float t=dot(vec2(p.x-trajet(p.y,s),0.),vec2(1.,0.));float fil=max(0.,1.-t*t/.0064)*smoothstep(y1,y1+.2,p.y)*smoothstep(3.,2.8,p.y)*.018;return max(sqrt(max(0.,1.-r*r))*.075,fil);}
`,
shadowPCF5PS:`uniform float uPen;
float _ombre(SHADOWMAP_ACCEPT(shadowMap),vec3 c,vec3 q){float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,s=0.;float R=uPen/q.x;for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.),f=a+float(i)*2.3999632;s+=textureShadow(shadowMap,vec3(c.xy+vec2(cos(f),sin(f))*r*R,c.z));}return s/18.;}
float getShadowPCF5x5(SHADOWMAP_ACCEPT(shadowMap),vec3 shadowCoord,vec4 shadowParams){return _ombre(SHADOWMAP_PASS(shadowMap),shadowCoord,shadowParams.xyz);}
float getShadowSpotPCF5x5(SHADOWMAP_ACCEPT(shadowMap),vec3 shadowCoord,vec4 shadowParams){return _ombre(SHADOWMAP_PASS(shadowMap),shadowCoord,shadowParams.xyz);}
`,
diffusePS:`uniform vec3 material_diffuse;
void getAlbedo(){prep();
 if(gP.y<-13.){float k=clamp((gP.y+19.)/6.,0.,1.);if(k<h13(floor(vec3(gl_FragCoord.xy,3.)))*.9+.1*n3(gP*2.))discard;}
  vec2 uv={STD_DIFFUSE_TEXTURE_UV};vec3 a=texture2DBias({STD_DIFFUSE_TEXTURE_NAME},uv,-.5).rgb;gMv=vec2(0.);
  if(uMac>.5){float px=length(fwidth(uv))*4096.;vec2 m=vec2(.5+abs(uv.x-.5),uv.y);vec2 q=(m-vec2(.5385,.1825))/.181;vec2 b=(uv-vec2(.365,.430))/.270;
   vec2 eq=min(q,1.-q),eb=min(b,1.-b);float wq=smoothstep(0.,.10,min(eq.x,eq.y))*smoothstep(1.6,.8,px),wb=smoothstep(0.,.10,min(eb.x,eb.y))*smoothstep(1.6,.8,px);
   if(wq>0.){a=mix(a,texture2D(uOc,q).rgb,wq);gMv.x=wq;}if(wb>0.){a=mix(a,texture2D(uBc,b).rgb,wb);gMv.y=wb;}}
  a=pow(a,vec3(2.2));a=mix(a,vec3(.40,.385,.37)*(.96+.08*n3(gP*2.)),uVide);
 gMask=texture2D(uMask,uv).rgb;gCav=gMask.r;gHum=gMask.b*uMac*(1.-uVide);
 a*=uTeint;{float q=dot(a,vec3(.3,.6,.1));a=mix(vec3(q),a,.88);}float l=dot(a,vec3(.3,.6,.1));a=mix(a,l*vec3(1.05,1.,.97),uPale);
 float br=exp(-pow((gEb-.035)/.03,2.))*step(.001,uEncre);a*=mix(vec3(1.),vec3(.35,.22,.25),br*.8);a=mix(a,a*vec3(.10,.095,.13),clamp(gTr,0.,1.)*.93);a*=1.-gLar*mix(.12,.97,uLarme.z);a=mix(a,a*vec3(1.05,.82,.80),gMask.g*uMac*.35);a*=1.-gHum*.28*(1.-gMask.g)*(.6+.8*n3(gP*9.));dAlbedo=mix(a,vec3(.0035,.0035,.0045),gEn)*material_diffuse;
}`,
normalMapPS:`
uniform float material_bumpiness;
float ride(vec3 p){ // plis d'expression : front, glabelle, pattes d'oie
 float f=0.;vec3 q=p;
 float fr=smoothstep(5.2,6.2,q.y)*smoothstep(10.2,8.6,q.y)*smoothstep(5.4,3.6,abs(q.x));
 f-=uRide.x*fr*pow(.5+.5*sin(q.y*6.1+.5*sin(q.x*.9)+.35*n3(q*1.3)*6.),5.)*.075;
 float gl=smoothstep(1.5,.9,abs(q.x))*smoothstep(3.0,4.,q.y)*smoothstep(6.6,5.4,q.y);
 f-=uRide.y*gl*pow(.5+.5*cos((abs(q.x)-.62)*9.),6.)*.08;
 return f;}
void getNormal(){
 vec2 uv={STD_NORMAL_TEXTURE_UV};vec4 t=texture2DBias({STD_NORMAL_TEXTURE_NAME},uv,-.5);gHair=t.b;
 vec2 g=(t.rg-.4980)*.2833*uNres*uBump;
 if(uMac>.5){vec2 m=vec2(.5+abs(uv.x-.5),uv.y);float s=uv.x<.5?-1.:1.;if(gMv.x>0.){vec3 o=texture2DBias(uOn,(m-vec2(.5385,.1825))/.181,-.4).rgb;float w=gMv.x*o.b;vec2 go=(o.rg-.4980)*.2833*11315.*uBump*.48;go.x*=s;g=mix(g,go,w);}
  if(gMv.y>0.){vec3 o=texture2DBias(uBn,(uv-vec2(.365,.430))/.270,-.4).rgb;float w=gMv.y*o.b;g=mix(g,(o.rg-.4980)*.2833*7585.*uBump*.62,w);}}
 vec3 N=normalize(dVertexNormalW);vec3 d1=dFdx(vPositionW),d2=dFdy(vPositionW);vec2 u1=dFdx(uv),u2=dFdy(uv);
 float hx=dot(g,u1),hy=dot(g,u2);
 prep();vec3 p=gP;
 hx*=1.-max(gEn*.93,uVide);hy*=1.-max(gEn*.93,uVide);
 if(gEn>.01){vec3 q=p*.55+vec3(0.,-uT*.25,0.);float a=n3(q)+.5*n3(q*2.3),s=mix(.07,.16,uVn)*gEn;hx+=(n3(q+(uInv*vec4(d1,0.)).xyz*.55)+.5*n3((q+(uInv*vec4(d1,0.)).xyz*.55)*2.3)-a)*s;hy+=(n3(q+(uInv*vec4(d2,0.)).xyz*.55)+.5*n3((q+(uInv*vec4(d2,0.)).xyz*.55)*2.3)-a)*s;}
 float px=length(d1)+length(d2);float mi=uMicro*(1.-gEn)*(1.-uVide*.8)*clamp(.05/px-.4,0.,1.);
 if(mi>0.){vec3 q=p*26.;float a=n3(q)+.5*n3(q*2.1),s=.0016*mi;vec3 o1=dFdx(q),o2=dFdy(q);hx+=(n3(q+o1)+.5*n3((q+o1)*2.1)-a)*s;hy+=(n3(q+o2)+.5*n3((q+o2)*2.1)-a)*s;}
 if(gTr>.01&&gEn<.99){float a=gTr;hx+=dFdx(a)*.018;hy+=dFdy(a)*.018;}
 if(uLarme.x>.001&&p.z>4.){vec3 o1=(uInv*vec4(d1,0.)).xyz,o2=(uInv*vec4(d2,0.)).xyz;float a=goutte(p);if(a>0.||gLar>0.){hx=hx*(1.-gLar)+(goutte(p+o1)-a);hy=hy*(1.-gLar)+(goutte(p+o2)-a);}if(a>.03)gLar=1.;}
 if(uRide.x+uRide.y>.02){float a=ride(p);hx+=ride(p+(uInv*vec4(d1,0.)).xyz)-a;hy+=ride(p+(uInv*vec4(d2,0.)).xyz)-a;}
 vec3 r1=cross(d2,N),r2=cross(N,d1);float det=dot(d1,r1);
 dNormalW=normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2));
}`,
glossPS:`void getGlossiness(){float lp=gMask.g;dGlossiness=mix(.50,.62,lp)+.16*(gCav-.5)-gHair*.12;dGlossiness=mix(dGlossiness,.72+uMoite*.10,lp*.6*uMac);dGlossiness+=uMoite*.10*(1.-lp);dGlossiness=mix(dGlossiness,.90,max(gHum,gLar));dGlossiness=mix(dGlossiness,.70,gTr*.7);dGlossiness=mix(dGlossiness,.46,uVide);dGlossiness=mix(dGlossiness,.90,gEn);gHair*=1.-uVide;gCav=mix(gCav,.6,max(uVide,gEn));}`,
lightFunctionLightPS:`
#ifndef FX_F
#define FX_F
void peau(vec3 L,vec3 C,float sh){
 vec3 N=litArgs_worldNormal,G=normalize(dVertexNormalW),V=dViewDirW;
 float cv=clamp(length(fwidth(G))/max(length(fwidth(vPositionW)),1e-5)*1.6,.12,1.);
 vec3 w=vec3(.46,.17,.10)*cv+vec3(.05,.02,.01);
 vec3 nl=vec3(dot(normalize(mix(G,N,.35)),L),dot(normalize(mix(G,N,.75)),L),dot(N,L));
 vec3 d=clamp((nl+w)/(1.+w),0.,1.);d=pow(d,1.+w*1.4);
 vec3 s=pow(vec3(sh),vec3(.72,1.,1.05));
 dDiffuseLight+=C*d*s*.96;
 // lumière à travers la chair
 float th=vVertexColor.g*4.;float bk=clamp(dot(-normalize(L+G*.25),V),0.,1.);bk=pow(bk,3.)*1.3+.35*clamp(-dot(G,L)*.6+.4,0.,1.);
 vec3 tr=exp(-th*vec3(1.1,4.2,7.5))*(1.-gEn)*(smoothstep(6.9,7.9,abs(gP.x))*smoothstep(-3.,-1.,gP.y)+.10);dDiffuseLight+=C*tr*bk*vec3(1.5,.55,.35)*mix(.12,1.,sh);
 float nlS=clamp(dot(N,L),0.,1.);if(nlS<=0.||sh<=0.)return;
 vec3 H=normalize(L+V);float nh=clamp(dot(N,H),0.,1.),nv=clamp(dot(N,V),.04,1.),vh=clamp(dot(V,H),0.,1.);
 float r=1.-litArgs_gloss;float a1=r*r*.62,a2=min(r*r*1.9,1.);float F=mix(.028,.06,gEn)+.022*max(gHum,gLar)+.97*pow(1.-vh,5.);
 nv=max(nv,.08);float sp=(ggx(nh,a1)*vis(nlS,nv,a1)*.55+ggx(nh,a2)*vis(nlS,nv,a2)*.45)*F;
 dSpecularLight+=min(C*sp*nlS*sh*3.14159,vec3(7.))*clamp(gCav*1.5+.1,0.,1.)*(1.-gHair*.55);
 float mo=max(gMask.g*uMac*(.55+.45*uMoite),uMoite*.35)*(1.-gEn)*(1.-uVide);if(mo>.01){vec3 Nc=normalize(mix(G,N,.38));float nc=clamp(dot(Nc,H),0.,1.);float ac=.035;dSpecularLight+=min(C*ggx(nc,ac)*vis(nlS,nv,ac)*(.03+.9*pow(1.-vh,5.))*nlS*sh*3.14159,vec3(9.))*mo*.55*clamp(gCav*1.6,0.,1.);}
}
#endif
`+LUM('peau'),
ambientPS:AMB,
litUserMainEndPS:`
#if !defined(SHADOW_PASS) && !defined(PICK_PASS) && !defined(PREPASS_PASS)
{vec3 N=litArgs_worldNormal,G=normalize(dVertexNormalW),V=dViewDirW;float ao=mix(vVertexColor.r,1.,uVide*.75);vec3 aoC=pow(vec3(ao),vec3(.75,1.15,1.25));
 vec3 amb=envD(mix(G,N,.6))*aoC;vec3 R=reflect(-V,N);float nv=clamp(dot(N,V),0.,1.);float F=.03+.5*pow(1.-nv,5.)*(1.-.4*gHair);
 vec3 c=gl_FragColor.rgb+litArgs_albedo*amb+envS(R,.55)*F*ao*clamp(gCav*1.5+.1,0.,1.);
 {float mo=max(max(gMask.g*uMac*.8,gHum),max(gLar,uMoite*.5))*(1.-gEn)*(1.-uVide);if(mo>.01){vec3 Rc=reflect(-V,normalize(mix(G,N,.45+.5*gLar)));c+=envS(Rc,.16)*(.028+.7*pow(1.-nv,5.))*mo*ao*clamp(gCav*1.6,0.,1.);}}
 // duvet à contre-jour
 c+=envS(-V,.9)*pow(1.-nv,4.)*.05*ao;
 if(gEn>.01){vec3 R2=reflect(-V,normalize(mix(G,N,.8)));c+=envS(R2,.10)*(.05+.95*pow(1.-nv,5.))*gEn*mix(.5,1.,ao)*1.7;}
 // la lumière du dedans : elle traverse la chair, plus vive là où la peau est mince
 if(uInt>.001){float th=vVertexColor.b*4.;vec2 ey=vec2(abs(gP.x)-3.3,gP.y-3.45);float pl=exp(-dot(ey*vec2(.62,1.0),ey*vec2(.62,1.0))*.9)*smoothstep(4.,8.,gP.z);float na=exp(-dot(gP.xy-vec2(0.,-1.2),gP.xy-vec2(0.,-1.2))*.14)*smoothstep(8.,11.,gP.z);
  float lv_=exp(-dot((gP.xy-vec2(0.,-3.35))*vec2(.55,1.5),(gP.xy-vec2(0.,-3.35))*vec2(.55,1.5)))*smoothstep(7.,9.5,gP.z);float no_=exp(-dot((gP.xy-vec2(0.,-1.1))*vec2(.75,1.3),(gP.xy-vec2(0.,-1.1))*vec2(.75,1.3)))*smoothstep(8.5,10.5,gP.z);float or_=smoothstep(7.2,8.6,abs(gP.x))*smoothstep(-4.,-2.5,gP.y)*smoothstep(5.,3.,gP.y);float loc=clamp(pl+.55*lv_+.75*no_+.85*or_,0.,1.);float dp=max(th*.72-pl*2.1-na*.30-gMask.g*.10,.02)+.28+3.1*(1.-loc);float vs=fbm(gP*1.15+2.);float vn=1.-abs(2.*n3(gP*1.35+vs*2.4)-1.);dp+=(pow(vn,6.)*.32+.55*(vs-.4))*(1.-.6*pl);dp+=(1.-nv)*1.1+1.15*exp(-dot(gP.xy*vec2(.8,1.)-vec2(0.,-3.3),gP.xy*vec2(.8,1.)-vec2(0.,-3.3))*.16)*smoothstep(5.,8.,gP.z);
  float ht=exp(-dot(gP-vec3(0.,1.5,3.),gP-vec3(0.,1.5,3.))*.0042);vec3 gl=exp(-dp*vec3(.58,1.18,2.15))*vec3(1.75,1.5,1.0)*ht;c+=gl*uInt*uIntC*(1.-gEn*.95)*(1.-.5*gHair);}
 c=mix(c,uFond,smoothstep(-9.,-15.,gP.y)*uHeadY);if(!(c.x+c.y+c.z<1e4))c=vec3(0.);c+=vec3(1.,.55,.20)*gLar*uLarme.w*uIntC*(.10+.75*exp(-max(gP.y-mix(2.95,-7.2,gP.x>0.?uLarme.x:uLarme.y),0.)*.55)+.3*pow(1.-nv,2.));{float l=dot(c,vec3(.34,.55,.11));c=mix(vec3(l)*vec3(.97,.99,1.05),c,uCoul);}c=min(c,vec3(14.));
 gl_FragColor=vec4(c,1.);}
#endif
`};
// ---- œil
const OEIL={
litUserDeclarationPS:COM+`
uniform mat4 uInv;uniform vec4 uLidU,uLidD;uniform vec2 uLidX;uniform mat4 uTeteInv;uniform vec3 uOC;uniform float uPup,uR,uSang,uIris,uWet,uCoul;uniform vec3 uIntC;uniform float uInt;uniform sampler2D uIrisT;uniform vec3 uFlD;uniform vec3 uFlC;uniform float uFoule;uniform float uFlS;
vec3 gL;float gIr,gOc,gRho,gWet,gLim,gCil;vec3 gGeo;vec2 gIu;vec3 gH;
float pol(vec4 c,float x){return c.x+x*(c.y+x*(c.z+x*c.w));}
// fenêtres douces : formes des lumières dans la cornée
vec3 envO(vec3 d){vec3 c=mix(uGnd,uSky,smoothstep(-.6,.8,d.y))*.6;for(int i=0;i<3;i++){vec3 L=uEd[i].xyz;if(uEd[i].w>1.5)continue;vec3 X=normalize(cross(vec3(0.,1.,.01),L)),Y=cross(L,X);float z=dot(d,L);if(z<=0.)continue;vec2 q=vec2(dot(d,X),dot(d,Y))/z;float h=tan(acos(clamp(uEd[i].w,-1.,1.)));vec2 b=abs(q)-h*vec2(.085,1.20);float s=length(max(b,0.))+min(max(b.x,b.y),0.);c+=uEc[i]*smoothstep(.035,-.02,s)*(.9+.5*q.y/h);}return c;}
// les autres, dans son œil : vrai rendu de la foule qui se tient derrière le visiteur
uniform sampler2D uFouT;uniform vec3 uFoX;uniform vec3 uFoY;uniform vec3 uFoZ;uniform sampler2D uScl;
vec3 foule(vec3 R){vec3 d=vec3(dot(R,uFoX),dot(R,uFoY),dot(R,uFoZ));if(d.z<.1||uFoule<.001)return vec3(0.);vec2 q=d.xy/d.z/2.05;return texture2D(uFouT,q*.5+.5).rgb*smoothstep(1.,.72,max(abs(q.x),abs(q.y)))*uFoule;}
`,
diffusePS:`uniform vec3 material_diffuse;
void getAlbedo(){
 vec3 p=(uInv*vec4(vPositionW,1.)).xyz/uR;vec3 N=normalize(mat3(uInv)*dVertexNormalW);vec3 V=normalize(mat3(uInv)*(view_position-vPositionW));gL=p;
 const float ri=.430,zi=.845;
 vec3 T=refract(-V,N,.75);float tt=(zi-p.z)/min(T.z,-.05);vec2 q=p.xy+T.xy*tt;float rho=length(q)/ri;gRho=rho;
 float rs=length(p.xy)/ri;gIr=(p.z>0.)?smoothstep(1.085,.935,rs+.012*(n3(p*22.)-.5)):0.;gLim=(p.z>0.)?smoothstep(1.30,.99,rs):0.;
 float pu=uPup*(1.+.018*sin(atan(q.y,q.x)*9.+2.)+.012*sin(atan(q.y,q.x)*23.));float rt=rho<pu?rho/pu*.27:mix(.27,.985,pow(clamp((rho-pu)/(1.-pu),0.,1.),.9));
 vec2 uv=normalize(q+1e-6)*rt*.478+.5;gIu=uv;vec3 I=pow(textureGrad(uIrisT,uv,dFdx(p.xy)*.95,dFdy(p.xy)*.95).rgb,vec3(2.2));
 {float l=dot(I,vec3(.3,.6,.1));I=mix(vec3(l),I,.66);I=mix(I,I*I*2.6,.35);}
 I*=smoothstep(pu-.02,pu+.06,rho)*.92;I=mix(I,I*vec3(.80,.97,1.12),smoothstep(.35,.75,rho));I*=mix(1.,.10,smoothstep(.76,1.02,rho));
 vec3 H=(uTeteInv*vec4(vPositionW,1.)).xyz;gH=H;
 vec2 su=p.xy*.5+.5;vec3 vs_=p.z>-.1?texture2DBias(uScl,su,-.6).rgb:vec3(0.);float la=smoothstep(1.25,2.3,rs);
 vec3 S=mix(vec3(.700,.680,.655),vec3(.66,.50,.44),la*.55);S*=.92+.12*fbm(p*6.);S=mix(S,vec3(.40,.34,.42),vs_.g*.30);S=mix(S,vec3(.50,.070,.050),vs_.r*(.26+.6*uSang)*mix(.55,1.,la));S*=mix(vec3(1.),vec3(.90,.66,.58),uSang*.65*smoothstep(1.,2.,rs));
 S=mix(S,vec3(.20,.21,.235),gLim*(1.-gIr)*.62);
 dAlbedo=mix(S,I,gIr);
 // paupières : occlusion, ombre des cils, larme
 float x=H.x;float yu=pol(uLidU,x),yd=pol(uLidD,x);float du=yu-H.y,dd=H.y-yd;
 float ex=min(x-uLidX.x,uLidX.y-x);
 float ci=0.;{float a=x*15.+du*3.2*sign(x)+1.2*n3(vec3(x*6.,1.,1.));ci=pow(.5+.5*sin(a),2.2)*(.45+.55*n3(vec3(x*9.,du*2.,4.)));}gCil=ci*smoothstep(.95,.05,du);
 gOc=mix(.10,1.,smoothstep(-.04,.62,du))*mix(.40,1.,smoothstep(-.03,.34,dd))*mix(.30,1.,smoothstep(-.05,.62,ex));gOc*=1.-.42*gCil;
 gWet=exp(-pow((dd-.03)/.028,2.));
}`,
normalMapPS:`uniform float material_bumpiness;
void getNormal(){vec3 N=normalize(dVertexNormalW);gGeo=N;vec3 q=vPositionW*2.2;vec3 b=vec3(n3(q)-.5,n3(q+9.)-.5,n3(q+17.)-.5)+.45*vec3(n3(q*3.1)-.5,n3(q*3.1+9.)-.5,n3(q*3.1+17.)-.5);N=normalize(N+b*.045*(1.-gIr));
 N=normalize(N+vec3(0.,1.,0.)*gWet*.5*uWet);dNormalW=N;}`,
glossPS:`void getGlossiness(){dGlossiness=mix(.84,.975,gIr);}`,
lightFunctionLightPS:`
#ifndef FX_F
#define FX_F
void oeil(vec3 L,vec3 C,float sh){
 vec3 N=litArgs_worldNormal,V=dViewDirW,A=normalize(vec3(uInv[0].z,uInv[1].z,uInv[2].z));
 float ns=dot(gGeo,L);vec3 w=vec3(.42,.27,.22);vec3 d=clamp((ns+w)/(1.+w),0.,1.);d*=d;
 vec3 l=normalize(mat3(uInv)*L);float ca=clamp(dot(normalize(vec3(-gL.xy*1.35,.72)),l),0.,1.);
 // relief des fibres
 float l0=dot(texture2D(uIrisT,gIu).rgb,vec3(.33)),l1=dot(texture2D(uIrisT,gIu+l.xy*.0065).rgb,vec3(.33));float re=clamp(1.+(l0-l1)*3.6,.35,2.2);
 vec3 di=vec3((ca*1.25+.55*pow(ca,10.))*re);
 dDiffuseLight+=C*mix(d,di,gIr)*sh*mix(vec3(gOc),vec3(pow(gOc,1.1)),gIr);
 float nl=clamp(dot(N,L),0.,1.);vec3 H=normalize(L+V);float nh=clamp(dot(N,H),0.,1.),nv=clamp(dot(N,V),.04,1.);float r=1.-litArgs_gloss;float a=max(r*r,.0030);
 float F=.03+.97*pow(1.-clamp(dot(V,H),0.,1.),5.);float fl=smoothstep(.985,.995,dot(L,normalize(uFlD-vPositionW)))*uFlS*gIr;dSpecularLight+=min(C*ggx(nh,a)*vis(nl,nv,a)*F*nl*sh*3.14,vec3(14.))*smoothstep(.1,.7,gOc)*(1.-fl);
}
#endif
`+LUM('oeil'),
ambientPS:AMB,
litUserMainEndPS:`
#if !defined(SHADOW_PASS) && !defined(PICK_PASS) && !defined(PREPASS_PASS)
{vec3 N=litArgs_worldNormal,V=dViewDirW;float nv=clamp(dot(N,V),0.,1.);vec3 c=gl_FragColor.rgb+litArgs_albedo*envD(gGeo)*gOc*mix(1.,1.5,gIr);
 vec3 R=reflect(-V,N);float oc=smoothstep(.05,.55,gOc);vec3 env=mix(envS(R,.18),envO(R),gIr);c+=env*(.032+.9*pow(1.-nv,5.))*oc*mix(1.,1.7,gIr)*(1.+gWet*.8);
 // flamme dans la cornée
 if(uFlS>.01){vec3 FD=normalize(uFlD-vPositionW);vec3 X=normalize(cross(vec3(0.,1.,0.),FD)),Y=cross(FD,X);float z=dot(R,FD);if(z>.5){vec2 q=vec2(dot(R,X),dot(R,Y))/z/.115;q.y+=.25;float y=clamp(q.y,0.,1.);float w=.30*sqrt(y)*pow(1.-y,.55)*1.75;float f=smoothstep(w,w*.35,abs(q.x))*step(0.,q.y)*step(q.y,1.);float h=exp(-dot(q-vec2(0.,.35),q-vec2(0.,.35))*3.);c+=uFlC*(f*mix(vec3(1.,.55,.22),vec3(1.,.90,.72),smoothstep(.85,.25,y))*7.+h*vec3(1.,.5,.2)*.28)*oc*uFlS*mix(.25,1.,gIr);}}
{vec3 fo=foule(R)*gIr*oc;c=c*(1.-.30*uFoule*gIr)+fo*smoothstep(.30,.65,nv)*mix(.085,.19,1.-smoothstep(uPup-.05,uPup+.06,gRho));}
 float ir=gIr*smoothstep(uPup-.05,uPup+.05,gRho);c+=litArgs_albedo*uIntC*(gIr*ir*(uIris*12.+uInt*.9)+uInt*.35*(1.-gIr))+uIntC*uIris*gIr*(1.-ir)*mix(7.,1.5,gRho);
{float l=dot(c,vec3(.34,.55,.11));float k=mix(.30+.70*uCoul,1.,smoothstep(.2,.8,gIr));c=mix(vec3(l)*vec3(.99,1.,1.02),c,k);}gl_FragColor=vec4(c,1.);}
#endif
`};
// ---- bouche, dents
const BOUCHE={
litUserDeclarationPS:COM+`uniform float uOuv;uniform float uDent;uniform mat4 uInv;uniform vec3 uIntC;uniform float uInt;float gD;vec3 gQ;`,
diffusePS:`uniform vec3 material_diffuse;void getAlbedo(){gQ=(uInv*vec4(vPositionW,1.)).xyz;dAlbedo=material_diffuse;float n=n3(gQ*3.);
 if(uDent>.5){float ge=smoothstep(.15,1.05,abs(gQ.y+3.32));dAlbedo*=mix(vec3(1.),vec3(1.02,.86,.68),ge*.55);dAlbedo*=.94+.12*n3(gQ*vec3(7.,1.3,7.));dAlbedo=mix(dAlbedo,dAlbedo*vec3(.86,.92,1.04),smoothstep(.30,.02,abs(gQ.y+3.32))*.35);}else dAlbedo*=.75+.5*n;
 gD=smoothstep(uDent>.5?6.0:3.5,uDent>.5?9.9:10.4,gQ.z)*smoothstep(3.6,1.6,abs(gQ.x))*uOuv;gD*=gD;}`,
normalMapPS:`uniform float material_bumpiness;void getNormal(){vec3 q=vPositionW*(uDent>.5?4.:7.);vec3 b=vec3(n3(q)-.5,n3(q+9.)-.5,n3(q+17.)-.5);dNormalW=normalize(normalize(dVertexNormalW)+b*(uDent>.5?.07:.35));}`,
glossPS:`void getGlossiness(){dGlossiness=uDent>.5?.84:.80;}`,
lightFunctionLightPS:`
#ifndef FX_F
#define FX_F
void chair(vec3 L,vec3 C,float sh){vec3 N=litArgs_worldNormal,V=dViewDirW;vec3 w=uDent>.5?vec3(.42,.36,.28):vec3(.5,.2,.15);vec3 d=clamp((dot(N,L)+w)/(1.+w),0.,1.);dDiffuseLight+=C*d*mix(.12,1.,sh)*gD;
 float nl=clamp(dot(N,L),0.,1.);vec3 H=normalize(L+V);float nh=clamp(dot(N,H),0.,1.),nv=clamp(dot(N,V),.04,1.);float r=1.-litArgs_gloss,a=max(r*r,.008);dSpecularLight+=min(C*ggx(nh,a)*vis(nl,nv,a)*.05*nl*sh*3.14,vec3(5.))*gD;}
#endif
`+LUM('chair'),
ambientPS:AMB,
litUserMainEndPS:`
#if !defined(SHADOW_PASS) && !defined(PICK_PASS) && !defined(PREPASS_PASS)
{vec3 N=litArgs_worldNormal,V=dViewDirW;vec3 c=gl_FragColor.rgb+litArgs_albedo*envD(N)*gD*.7+envS(reflect(-V,N),.25)*.045*gD;c+=litArgs_albedo*uIntC*uInt*(uDent>.5?1.2:4.)*(.3+gD);gl_FragColor=vec4(c,1.);}
#endif
`
};

// le moteur veut un uniforme par ligne
const UNI=s=>s.replace(/uniform ((?:highp |mediump )?\w+) ([^;]*,[^;]*);/g,(m,t,l)=>l.split(',').map(x=>`uniform ${t} ${x.trim()};`).join('\n'));
for(const K of[PEAU,OEIL,BOUCHE])for(const k in K)K[k]=UNI(K[k]);
