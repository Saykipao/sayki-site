/* Éclore — la statue : marbre vivant, paupières de pierre, œil de chair */
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const LID={"L": {"x": [1.804, 2.694, 3.613, 4.504], "y": [3.208, 3.012, 2.938, 3.251], "h": [0.208, 0.915, 0.872, 0.171], "b": [0.039, 0.234, 0.234, 0.039], "x0": 1.718, "x1": 4.59}, "R": {"x": [-4.551, -3.636, -2.691, -1.776], "y": [2.905, 3.017, 3.108, 3.24], "h": [0.208, 0.915, 0.872, 0.171], "b": [0.039, 0.234, 0.234, 0.039], "x0": -4.64, "x1": -1.687}};
const COMT='uniform highp sampler3D uNo;\n'+COM.replace(/float n3\(vec3 p\)\{.*\}/,'float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uNo,(i+f+.5)/64.,0.).r;}');if(!COMT.includes('uNo,(i+f'))throw Error('bruit');
function tableBruit(d){const N=64,n=N*N*N*4,a=new Uint16Array(n);let x=20271;for(let i=0;i<n;i++){x=x*48271%2147483647;a[i]=pc.FloatPacking.float2Half(x/2147483647)}return new pc.Texture(d,{name:'bruit',width:N,height:N,depth:N,volume:true,format:pc.PIXELFORMAT_RGBA16F,mipmaps:false,minFilter:pc.FILTER_LINEAR,magFilter:pc.FILTER_LINEAR,addressU:pc.ADDRESS_REPEAT,addressV:pc.ADDRESS_REPEAT,addressW:pc.ADDRESS_REPEAT,levels:[a]})}
const MARBRE={
litUserDeclarationPS:COMT+`
varying vec3 vR;
uniform float uInt,uEncre,uVn,uMoite,uGrain,uCoul;uniform vec3 uIntC;uniform vec4 uFis;uniform vec4 uFio[3];uniform vec4 uTo[4];uniform vec4 uTi;uniform vec4 uSu;uniform vec4 uLarme;uniform mat4 uInv;uniform vec3 uMx,uFlD,uFlC;
float gEn,gEb,gTo,gLar,gF,gFd,gOr,gFl,gVe;vec3 gP;bool gPr=false;
float encre(vec3 p){float h=(p.y+22.)/37.;float f=mix(.47,fbm(p*vec3(.55,.16,.55)+vec3(0.,-uT*.10,0.)),.75);float v=1.-abs(2.*n3(p*vec3(.95,.20,.95)+4.)-1.);float v2=1.-abs(2.*n3(p*vec3(2.3,.42,2.3)+f*2.)-1.);return uEncre*1.5-(h*.62+f*.62-.12-pow(v,9.)*.20*uVn-pow(v2,12.)*.07*uVn);}
// fissures : arêtes de cellules, déformées, qui courent depuis l'œil
vec2 cel(vec3 x){vec3 n=floor(x),f=fract(x);float d1=9.,d2=9.;vec3 r1,r2;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(float(i),float(j),float(k)),c=n+g;vec3 r=g+texelFetch(uNo,ivec3(c)&63,0).gba-f;float d=dot(r,r);if(d<d1){d2=d1;r2=r1;d1=d;r1=r;}else if(d<d2){d2=d;r2=r;}}return vec2(dot(.5*(r1+r2),normalize(r2-r1+1e-5)),0.);}
float front(vec3 p){float m=-9.;for(int i=0;i<3;i++)m=max(m,uFio[i].w-distance(p,uFio[i].xyz));for(int i=0;i<4;i++)if(uTi[i]>.001)m=max(m,uTo[i].w-distance(p,uTo[i].xyz));return m+(fbm(p*.45)-.45)*5.;}
void fissures(vec3 p){gFd=9.;gF=0.;gFl=0.;if(uFis.x<.001)return;float fr=front(p);if(fr<-1.2)return;vec3 w=vec3(fbm(p*.9),fbm(p*.9+13.),fbm(p*.9+29.))*1.5+vec3(n3(p*5.),n3(p*5.+7.),n3(p*5.+19.))*.09;float a=cel(p*.235+w*.33).x/.235;float b=cel(p*.62+w*.5+5.).x/.62;
 float op=clamp(fr*.35+.3,0.,1.);float ta=smoothstep(.30,.56,fbm(p*.19+7.)*1.06),tb=smoothstep(.50,.70,fbm(p*.27+3.)*1.06);float wa=uFis.y*(.10+1.15*pow(n3(p*.9),1.6))*op*ta,wb=uFis.y*.42*clamp(fr*.25-.5,0.,1.)*tb*(.3+.9*n3(p*1.7));float da=a-wa,db=b-wb;gFd=min(da,wb>.0005?db:9.);float px=length(fwidth(p))*.75;gF=smoothstep(px,-px,gFd)*step(-.9,fr)*min(1.,max(wa,wb)/max(px*.55,1e-4));{float q1=max(da,0.),q2=max(db,0.);gFl=op*(ta*.9*(exp(-q1*11.)+.22*exp(-q1*2.6))+tb*.45*clamp(fr*.25-.5,0.,1.)*(exp(-q2*13.)+.15*exp(-q2*3.)));}}
float trajet(float y,float s){return 3.05+.14*sin(y*1.1+s*2.)+.05*sin(y*3.3+1.+s)+.25*smoothstep(1.5,-5.,y)*(1.-.2*y*.1)*-.9;}
float goutte(vec3 p){if(uLarme.x<=.001)return 0.;float k=p.x>0.?uLarme.x:uLarme.y;if(k<=.001||k>=.999||p.z<4.)return 0.;float s=sign(p.x),y1=mix(2.45,-7.6,k);vec2 d=vec2(abs(p.x)-trajet(y1,s),p.y-y1);d.y*=d.y>0.?.55:1.;float r=length(d)/.12;float t=abs(p.x)-trajet(p.y,s);float fil=max(0.,1.-t*t/.0066)*smoothstep(y1,y1+.2,p.y)*smoothstep(2.55,2.35,p.y)*.018;return max(sqrt(max(0.,1.-r*r))*.075,fil);}
void prep(){if(gPr)return;gPr=true;gP=vR;gEn=0.;gEb=9.;gLar=0.;if(uEncre>.001){float e=encre(gP);gEb=-e;gEn=smoothstep(0.,.035,e);}gTo=0.;for(int i=0;i<4;i++)if(uTi[i]>.001){float d=distance(gP,uTo[i].xyz)/max(uTo[i].w,.5);gTo=max(gTo,uTi[i]*exp(-d*d*1.1));}if(uEncre>.001){float m_=uSu.w*exp(-dot(vPositionW-uSu.xyz,vPositionW-uSu.xyz)*.055);gEn*=1.-smoothstep(.25,.62,m_+.20*(n3(gP*1.9)-.5)*step(.02,m_));}fissures(gP);gOr=gF*uFis.w;}
`,
diffusePS:`uniform vec3 material_diffuse;
void getAlbedo(){prep();vec3 p=gP;
 vec3 w=vec3(fbm(p*.16+2.),fbm(p*.16+9.),fbm(p*.16+21.));vec3 q=p*vec3(.13,.085,.13)+w*2.1;float a=1.-abs(2.*fbm(q)*1.066-1.),b=1.-abs(2.*fbm(q*2.3+4.)*1.066-1.);
 gVe=smoothstep(.90,1.,a)*.55+smoothstep(.93,1.,b)*.30;float nu=fbm(p*.30+w*1.5);
 vec3 c=mix(vec3(.520,.512,.500),vec3(.430,.432,.440),smoothstep(.35,.75,nu));float fin=smoothstep(.955,1.,a)*.42+smoothstep(.97,1.,b)*.28;c=mix(c,vec3(.200,.212,.240),clamp(gVe*(.35+.5*n3(p*.5))+fin*(.3+.6*n3(p*.37+9.)),0.,.85));c*=.975+.05*n3(p*3.);c*=mix(1.,.95+.10*n3(p*61.),uGrain);
 float ao=vVertexColor.r;c*=mix(vec3(.62,.55,.47),vec3(1.),smoothstep(.08,.60,ao)); // patine des creux
 c=mix(c,vec3(.012,.010,.009),gF*(1.-gOr));c=mix(c,vec3(.90,.56,.20),gOr);
 float br=exp(-pow((gEb-.035)/.03,2.))*step(.001,uEncre);c*=mix(vec3(1.),vec3(.30,.28,.30),br*.8);
 c*=1.-gLar*mix(.10,.97,uLarme.z);dAlbedo=mix(c,vec3(.0035,.0035,.0045),gEn)*material_diffuse;if(!gl_FrontFacing)dAlbedo=vec3(.01);}`,
normalMapPS:`uniform float material_bumpiness;
float relief(vec3 p){vec3 q=p+.35*n3(p*.7);return n3(p*1.3)*.030+n3(vec3(q.x*1.2+q.y*.5,q.y*2.6,q.z*1.2))*.007;}
void getNormal(){prep();vec3 N=normalize(dVertexNormalW);if(!gl_FrontFacing)N=-N;vec3 d1=dFdx(vPositionW),d2=dFdy(vPositionW);vec3 o1=dFdx(gP),o2=dFdy(gP);float px=length(d1)+length(d2);
 float a=relief(gP),hx=(relief(gP+o1)-a)*.55,hy=(relief(gP+o2)-a)*.55;
 float mi=uGrain*clamp(.020/px-.5,0.,1.);if(mi>0.){vec3 c=floor(gP*78.+n3(gP*50.)*1.2);vec3 j=vec3(h13(c),h13(c+5.),h13(c+11.))-.5;N=normalize(N+j*.055*mi);}
 hx*=1.-gEn*.95;hy*=1.-gEn*.95;
 if(gFd<.5&&px<.12){float b=-.045*exp(-max(gFd,0.)*16.)*(1.-gEn*.6);float kf=.25*smoothstep(.12,.03,px)*exp(-max(gFd,0.)*16.);hx+=dFdx(gFd)*kf;hy+=dFdy(gFd)*kf;if(gOr>.01){float kg=gOr*.8*smoothstep(.10,.02,px);hx-=dFdx(gFd)*kg;hy-=dFdy(gFd)*kg;}}
 if(gEn>.01){vec3 q=gP*.55+vec3(0.,-uT*.25,0.);float a2=n3(q)+.5*n3(q*2.3),s=mix(.05,.14,uVn)*gEn;hx+=(n3(q+o1*.55)+.5*n3((q+o1*.55)*2.3)-a2)*s;hy+=(n3(q+o2*.55)+.5*n3((q+o2*.55)*2.3)-a2)*s;}
 if(uLarme.x>.001&&gP.z>4.){float g=goutte(gP);if(g>0.){hx=(goutte(gP+o1)-g);hy=(goutte(gP+o2)-g);}if(g>.003)gLar=smoothstep(.002,.012,g);}
 vec3 r1=cross(d2,N),r2=cross(N,d1);float det=dot(d1,r1);dNormalW=normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2));}`,
glossPS:`void getGlossiness(){float n=n3(gP*3.1);dGlossiness=mix(.50,.66,n)-.10*(1.-vVertexColor.r)+uMoite*.25;dGlossiness=mix(dGlossiness,.35,gF);dGlossiness=mix(dGlossiness,.74,gOr);dGlossiness=mix(dGlossiness,.92,max(gEn,gLar));}`,
lightFunctionLightPS:`
#ifndef FX_F
#define FX_F
void marbre(vec3 L,vec3 C,float sh){
 vec3 N=litArgs_worldNormal,G=normalize(dVertexNormalW),V=dViewDirW;if(!gl_FrontFacing)return;
 vec3 w=mix(vec3(.34,.25,.19),vec3(.02),gEn);float nl=dot(mix(N,G,.25),L);vec3 d=clamp((nl+w)/(1.+w),0.,1.);d=pow(d,1.+w*.9);vec3 s=pow(vec3(sh),vec3(.80,.95,1.08));dDiffuseLight+=C*d*s;
 float ep=vVertexColor.g*9.;vec3 tr=exp(-ep*vec3(.62,.92,1.35))*(1.-gEn);float bk=pow(clamp(dot(-normalize(L+G*.3),V),0.,1.),3.)*1.2+.40*clamp(.35-dot(G,L)*.65,0.,1.);dDiffuseLight+=C*tr*bk*vec3(1.5,1.02,.66)*mix(.25,1.,sh);
 float n=clamp(dot(N,L),0.,1.);if(n<=0.||sh<=0.)return;vec3 H=normalize(L+V);float nh=clamp(dot(N,H),0.,1.),nv=clamp(dot(N,V),.06,1.),vh=clamp(dot(V,H),0.,1.);float r=1.-litArgs_gloss,a=max(r*r,.004);vec3 f0=mix(vec3(.040),vec3(.95,.62,.26),gOr);vec3 F=f0+(1.-f0)*pow(1.-vh,5.);
 dSpecularLight+=min(C*ggx(nh,a)*vis(n,nv,a)*F*n*sh*3.14159,vec3(3.2))*mix(clamp(vVertexColor.r*1.6,0.,1.),1.,gEn);
}
#endif
`+LUM('marbre'),
ambientPS:AMB,
litUserMainEndPS:`
#if !defined(SHADOW_PASS) && !defined(PICK_PASS) && !defined(PREPASS_PASS)
{vec3 N=litArgs_worldNormal,V=dViewDirW,G=normalize(dVertexNormalW);float ao=vVertexColor.r;vec3 aoC=pow(vec3(ao),vec3(.85,1.05,1.15));float nv=clamp(dot(N,V),0.,1.);vec3 R=reflect(-V,N);float fr=pow(1.-nv,5.);
 vec3 c=gl_FragColor.rgb+litArgs_albedo*envD(mix(G,N,.6))*aoC*1.15;c+=envS(R,mix(.42,.10,max(gEn,gOr)))*mix(vec3(.04+.5*fr),vec3(.95,.62,.26),gOr)*mix(ao,1.,gEn*.6)*mix(1.,1.7,gEn);
 if(!gl_FrontFacing){float g=exp(-length(gP-uMx)*.16);c=uIntC*uInt*g*1.6;}
 // la lumière du dedans : par les fissures, par la pierre mince
 if(uInt>.001||uFis.z>.001){float ep=vVertexColor.g*9.;float pu=.72+.28*n3(gP*.8+vec3(0.,-uT*.9,0.));c+=uIntC*(1.-gEn)*(gF*uFis.z*6.*pu*(1.-gOr)+gFl*uFis.z*.62*pu*(1.-gOr*.8)*vec3(1.,.72,.42));vec3 tr=exp(-ep*vec3(.55,1.0,1.9));c+=uIntC*uInt*tr*.9*(1.-gEn);}
 {float pxl=length(fwidth(gP));float mi=uGrain*clamp(.030/pxl-.35,0.,1.)*(1.-gEn);if(mi>0.){vec3 L=uFlD-vPositionW;float d=length(L);L/=d;vec3 H=normalize(L+V);float s=0.;for(int k=0;k<2;k++){float q=k==0?74.:150.;vec3 c0=floor(gP*q);vec3 nf=normalize(G+(vec3(h13(c0+2.),h13(c0+7.),h13(c0+13.))-.5)*1.3);float w=smoothstep(.38,.05,length(fract(gP*q)-.5));s+=w*pow(max(dot(nf,H),0.),1400.)*(k==0?1.:.8);}c+=uFlC*vec3(1.,.93,.82)*s*mi*5.*clamp(dot(G,L)*3.,0.,1.)*clamp(1.-d/26.,0.,1.);}}
 c+=vec3(1.,.62,.26)*gOr*uFis.z*.10;
 // là où tu touches : la pierre s'éclaire du dedans, puis se fend
 if(uSu.w>.01){vec3 q=vPositionW-uSu.xyz;float d2=dot(q,q);float ep=vVertexColor.g*9.;c+=uIntC*vec3(1.,.80,.62)*uSu.w*exp(-d2*.10)*(.20+.55*exp(-ep*.5))*(1.-gEn*.9);}
 if(gTo>.002){float pu=.75+.25*n3(gP*.9+vec3(0.,-uT*1.1,0.));c+=vec3(1.,.66,.30)*gTo*(gF*7.*pu+gFl*1.1);}
 c+=uIntC*gLar*uLarme.w*(.35+1.8*exp(-max(gP.y-mix(2.45,-7.6,gP.x>0.?uLarme.x:uLarme.y),0.)*.55)+.4*fr);
 if(!(c.x+c.y+c.z<1e4))c=vec3(0.);gl_FragColor=vec4(min(c,vec3(14.)),1.);}
#endif
`};
for(const k in MARBRE)MARBRE[k]=UNI(MARBRE[k]);
// ce que chaque expression fait au bord des paupières, mesuré sur le maillage (4 points par bord)
const BORD={L:{u:{eyeWide:[.130,.257,.287,.180],browInnerUp:[.076,.030,.022,.030],browOuterUp:[.051,.042,.075,.161],browDown:[-.021,-.017,-.034,-.058],cheekSquint:[-.034,-.060,-.063,-.027]},d:{eyeWide:[.028,.018,.034,.065],eyeSquint:[.115,.195,.183,.101],browInnerUp:[.051,.015,.012,.017],cheekSquint:[.068,.168,.202,.144],mouthSmile:[.034,.053,.074,.074],mouthUpperUp:[.026,.027,.035,.031],noseSneer:[.118,.144,.139,.095],jawOpen:[-.016,-.019,-.026,-.027]}},R:{u:{eyeWide:[.145,.287,.281,.141],browInnerUp:[.024,.021,.030,.087],browOuterUp:[.142,.085,.049,.057],browDown:[-.043,-.036,-.019,-.023],cheekSquint:[0,-.062,-.063,-.034]},d:{eyeWide:[.040,.032,.018,.020],eyeSquint:[.112,.193,.208,.158],browInnerUp:[.015,.012,.011,.035],cheekSquint:[.213,.236,.192,.124],mouthSmile:[.112,.100,.066,.056],mouthUpperUp:[.044,.047,.033,.041],noseSneer:[.128,.162,.156,.170],jawOpen:[-.042,-.037,-.024,-.027]}}};
class Statue{
 constructor(app,buf,tx){const d=this.d=app.graphicsDevice;this.app=app;const dv=new DataView(buf),hn=dv.getUint32(0,true),H=this.J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hn))),B=Math.ceil((hn+4)/4)*4,g=(T,[a,l])=>new T(buf,B+a,l);
  this.W={};this.mats=[];this.mats2=[];this.rot=new pc.Vec3;this.pos=new pc.Vec3;this.piv=new pc.Vec3(0,-8,0);this.tilt=6.5;this.reg=[0,0];this.verg=0;this.pup=.42;this.efface=0;
  this.root=new pc.Entity('statue');app.root.addChild(this.root);
  const n=H.n,P=g(Uint16Array,H.P),N=g(Int8Array,H.N),C=g(Uint8Array,H.C),F=new Uint32Array(g(Uint32Array,H.F)),V=this.V0=new Float32Array(n*3),Nf=this.N0=new Float32Array(n*3),c=new Uint8Array(n*4);
  for(let i=0;i<n;i++){for(let k=0;k<3;k++){V[i*3+k]=H.lo[k]+P[i*3+k]/65535*(H.hi[k]-H.lo[k]);Nf[i*3+k]=N[i*3+k]/127}c[i*4]=C[i*2];c[i*4+1]=C[i*2+1];c[i*4+3]=255}
  const m=new pc.Mesh(d);m.setPositions(V);m.setNormals(Nf);m.setColors32(c);m.setIndices(F);m.update(pc.PRIMITIVE_TRIANGLES,false);m.aabb=new pc.BoundingBox(new pc.Vec3(0,-5,0),new pc.Vec3(22,24,20));
  // formes : deux textures, un étage par expression
  const nm=H.nm,ns=this.ns=H.noms.length,tw=4096,th=Math.ceil(nm*ns/tw),a=new Int16Array(tw*th*4),b=new Uint8Array(tw*th*4),DP=g(Int16Array,H.DP),DN=g(Int8Array,H.DN);for(let i=0,l=nm*ns;i<l;i++){a[i*4]=DP[i*3];a[i*4+1]=DP[i*3+1];a[i*4+2]=DP[i*3+2];b[i*4]=DN[i*3]+128;b[i*4+1]=DN[i*3+1]+128;b[i*4+2]=DN[i*3+2]+128}
  const T=(f,x,nn)=>new pc.Texture(d,{name:nn,width:tw,height:th,format:f,mipmaps:false,minFilter:pc.FILTER_NEAREST,magFilter:pc.FILTER_NEAREST,addressU:1,addressV:1,levels:[x]});
  this.wp=new Float32Array(20);this.wn=new Float32Array(20);
  const mk=(ch,o)=>{const q=new pc.StandardMaterial();q.useSkybox=false;q.useFog=false;q.diffuse.set(1,1,1);q.useMetalness=false;q.specular.set(.04,.04,.04);q.gloss=.5;q.aoVertexColor=true;q.aoVertexColorChannel='r';q.occludeDirect=false;q.normalMap=tx.plat;for(const k in ch)q.shaderChunks.glsl.set(k,ch[k]);q.shaderChunksVersion='2.25';Object.assign(q,o||{});this.mats.push(q);this.mats2.push(q);return q};
  const M=this.mMar=mk(MARBRE,{cull:pc.CULLFACE_NONE}),S=pc.ShaderChunks.get(d,'glsl');
  const DEF=`\nuniform highp isampler2D uDP;uniform highp sampler2D uDN;uniform float uWp[20];uniform float uWn[20];const int NM=${nm},NS=${ns};\n`;
  M.shaderChunks.glsl.set('transformCoreVS',S.get('transformCoreVS').replace('vec3 getLocalPosition(',DEF+'vec3 getLocalPosition(').replace(/return localPos;/,`if(gl_VertexID<NM){for(int k=0;k<NS;k++){if(abs(uWp[k])>1e-7){int j=gl_VertexID+k*NM;localPos+=vec3(texelFetch(uDP,ivec2(j&4095,j>>12),0).xyz)*uWp[k];}}}\n    return localPos;`));
  {const nc=S.get('normalCoreVS'),i=nc.indexOf('vec3 getLocalNormal(vec3 vertexNormal) {'),j=nc.indexOf('return localNormal;',i);M.shaderChunks.glsl.set('normalCoreVS',nc.slice(0,j)+`if(gl_VertexID<NM){for(int k=0;k<NS;k++){if(abs(uWn[k])>1e-7){int j=gl_VertexID+k*NM;localNormal+=(texelFetch(uDN,ivec2(j&4095,j>>12),0).xyz*255.-128.)*uWn[k];}}localNormal=normalize(localNormal);}\n    `+nc.slice(j))}
  M.shaderChunks.glsl.set('litUserDeclarationVS','varying vec3 vR;');M.shaderChunks.glsl.set('litUserMainEndVS','vR=vertex_position.xyz;');
  M.setParameter('uNo',tableBruit(d));M.setParameter('uDP',T(pc.PIXELFORMAT_RGBA16I,a,'formes'));M.setParameter('uDN',T(pc.PIXELFORMAT_RGBA8,b,'formesN'));M.setParameter('uWp[0]',this.wp);M.setParameter('uWn[0]',this.wn);M.update();
  const e=this.e=new pc.Entity(),mi=this.mi=new pc.MeshInstance(m,M);mi.cull=false;e.addComponent('render',{meshInstances:[mi],castShadows:true});this.root.addChild(e);
  // l'œil vivant
  OEIL.diffusePS=OEIL.diffusePS.replace('gCil=ci*','gCil=0.*ci*');const oV={transformCoreVS:S.get('transformCoreVS').replace('vec3 getLocalPosition(',`
uniform mat4 uOeT;uniform vec4 uPvU;uniform vec4 uPvD;uniform vec2 uPvX;
float polV(vec4 c,float x){return c.x+x*(c.y+x*(c.z+x*c.w));}
vec3 sousPaupiere(vec3 p){vec3 h=(uOeT*vec4(p,1.)).xyz;float x=clamp(h.x,uPvX.x,uPvX.y);float e=min(min(polV(uPvU,x)-h.y,h.y-polV(uPvD,x)),min(h.x-uPvX.x,uPvX.y-h.x)+.06);float k=smoothstep(.17,-.06,e);vec3 z=vec3(uOeT[0].z,uOeT[1].z,uOeT[2].z);return p-z/max(dot(z,z),1e-6)*(.035+.43*k*k);}
vec3 getLocalPosition(`).replace(/return localPos;/,'localPos=sousPaupiere(localPos);\n    return localPos;')};if(!oV.transformCoreVS.includes('localPos=sous'))throw Error('oeil');
  this.mOeil=[0,1].map(()=>{const q=mk({...OEIL,...oV});q.setParameter('uIrisT',tx.iris);q.setParameter('uScl',tx.scl);return q});const sp=this.sphere();this.Ry=1.80;this.C=H.yeux;this.yeux=this.C.map((x,i)=>{const o=new pc.Entity();o.addComponent('render',{meshInstances:[new pc.MeshInstance(sp,this.mOeil[i])],castShadows:false});this.root.addChild(o);return o});
  for(const[k,v]of Object.entries({uPen:10,uInt:0,uEncre:0,uVn:1,uSang:.10,uIris:0,uWet:1,uT:0,uPup:.42,uMoite:0,uFoule:0,uFlS:0,uGrain:1,uCoul:1,uR:this.Ry}))this.set(k,v);this.v3('uIntC',1,.62,.28);this.v3('uFlD',0,0,1);this.v3('uFoX',1,0,0);this.v3('uFoY',0,1,0);this.v3('uFoZ',0,0,1);this.v3('uFlC',0,0,0);this.v3('uSky',.01,.012,.02);this.v3('uGnd',.004,.004,.005);this.v3('uFond',0,0,0);this.v3('uMx',0,-3,6);this.to=new Float32Array(16);this.ti=[0,0,0,0];for(const q of this.mats){q.setParameter('uTo[0]',this.to);q.setParameter('uTi',this.ti);q.setParameter('uSu',[0,0,0,0])}for(const q of this.mats){q.setParameter('uLarme',[0,0,0,0]);q.setParameter('uFis',[0,.02,0,0]);q.setParameter('uFio[0]',new Float32Array(12))}
  this.oT=[];this.ed=new Float32Array(24);this.ec=new Float32Array(18);this.fio=new Float32Array(12);this.H=new pc.Mat4;this.Hi=new pc.Mat4;this.M=new pc.Mat4;this.maj(0)}
 set(k,v){for(const m of this.mats)m.setParameter(k,v)}
 v3(k,a,b,c){for(const m of this.mats)m.setParameter(k,[a,b,c])}
 fissures(r,larg,lum,or,O){this.fio.fill(0);(O||[[3.1,3.3,9.2],[-2.2,8.5,6.5],[1.5,-6.2,9]]).forEach((o,i)=>{this.fio.set(o,i*4);this.fio[i*4+3]=Array.isArray(r)?r[i]:r});this.mMar.setParameter('uFis',[(Array.isArray(r)?Math.max(...r):r)>-8||this.ti.some(x=>x>.001)?1:0,larg,lum,or]);this.mMar.setParameter('uFio[0]',this.fio)}
 sphere(){const nu=128,nv=96,p=[],n=[],u=[],c=[],ix=[];const f=(a)=>{const s=Math.sin(a),z=Math.cos(a),ri=.445;let h=0;if(z>0&&s<ri){const t=1-(s/ri)**2;h=.085*t*(1.3-.3*t)}return[s,z+h]};
  for(let j=0;j<=nv;j++){const a=Math.PI*Math.pow(j/nv,1.5),[s,z]=f(a),[s1,z1]=f(a+.002),[s0,z0]=f(Math.max(a-.002,0));let ns=-(z1-z0),nz=(s1-s0);if(j===0){ns=0;nz=1}const q=Math.hypot(ns,nz);for(let i=0;i<=nu;i++){const t=i/nu*TAU,cx=Math.cos(t),cy=Math.sin(t);p.push(s*cx,s*cy,z);n.push(ns/q*cx,ns/q*cy,nz/q);u.push(i/nu,j/nv);c.push(255,255,255,255)}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const m=new pc.Mesh(this.d);m.setPositions(p);m.setNormals(n);m.setUvs(0,u);m.setColors32(new Uint8Array(c));m.setIndices(ix);m.update();return m}
 maj(){const W=this.W,J=this.J,a=this.wp,b=this.wn,k=1-this.efface;J.noms.forEach((n,i)=>{let w=n==='efface'?this.efface:(W[n]||0)*(n.startsWith('ouvre')?Math.min(1,k*1.2):k);a[i]=w*J.sP[i]/32000;b[i]=w*J.sN[i]/127});this.mMar.setParameter('uWp[0]',a);this.mMar.setParameter('uWn[0]',b);
  const r=this.rot,pv=this.piv,M=this.M;M.setFromEulerAngles(r.x+this.tilt,r.y,r.z);const t0=new pc.Mat4().setTranslate(-pv.x,-pv.y,-pv.z),tt=new pc.Mat4().setTranslate(pv.x+this.pos.x,pv.y+this.pos.y,pv.z+this.pos.z);const L=new pc.Mat4().mul2(tt,M);L.mul(t0);const q=new pc.Quat().setFromMat4(M),p=L.getTranslation();this.e.setLocalPosition(p);this.e.setLocalRotation(q);this.H.mul2(this.root.getWorldTransform(),L);this.Hi.copy(this.H).invert();this.set('uInv',this.Hi.data);
  this.yeux.forEach((e,i)=>{const o=this.W['ouvre_'+'LR'[i]]||0,C=this.C[i],c=new pc.Vec3(C[0],C[1],C[2]-.25*(1-ss(.02,.25,o)));L.transformPoint(c,c);e.setLocalPosition(c);const qm=q.clone().mul(new pc.Quat().setFromEulerAngles(-this.reg[1],this.reg[0]+(i?1:-1)*this.verg,0));e.setLocalRotation(qm);e.setLocalScale(this.Ry,this.Ry,this.Ry);e.enabled=o>.01&&this.efface<.5;
   const im=new pc.Mat4().setTRS(e.getPosition(),e.getRotation(),pc.Vec3.ONE).invert(),m=this.mOeil[i],l=LID['LR'[i]],bo=BORD['LR'[i]],plus=(q,j)=>{let a=0;for(const n in q){const w=this.W[n];if(w)a+=q[n][j]*w}return a*k},cU=cub(l.x.map((x,j)=>[x,l.y[j]+l.h[j]*o+plus(bo.u,j)])),cD=cub(l.x.map((x,j)=>[x,l.y[j]-l.b[j]*o+plus(bo.d,j)]));m.setParameter('uInv',im.data);m.setParameter('uOeT',(this.oT[i]||(this.oT[i]=new pc.Mat4)).mul2(this.Hi,e.getWorldTransform()).data);m.setParameter('uTeteInv',this.Hi.data);m.setParameter('uLidU',cU);m.setParameter('uLidD',cD);m.setParameter('uLidX',[l.x0,l.x1]);m.setParameter('uPvX',[l.x0,l.x1]);m.setParameter('uPvU',cU);m.setParameter('uPvD',cD);m.setParameter('uPup',this.pup)})}
 env(l){this.ed.fill(0);this.ec.fill(0);for(let i=0;i<6;i++)this.ed[i*4+3]=2;l.forEach((e,i)=>{const q=Math.hypot(...e.d);this.ed.set([e.d[0]/q,e.d[1]/q,e.d[2]/q,e.k],i*4);this.ec.set(e.c,i*3)});for(const m of this.mats){m.setParameter('uEd[0]',this.ed);m.setParameter('uEc[0]',this.ec)}}
}
function cub(p){const A=p.map(([x,y])=>[1,x,x*x,x*x*x,y]);for(let i=0;i<4;i++){let m=i;for(let j=i+1;j<4;j++)if(Math.abs(A[j][i])>Math.abs(A[m][i]))m=j;[A[i],A[m]]=[A[m],A[i]];if(Math.abs(A[i][i])<1e-9)return[p[0][1],0,0,0];for(let j=0;j<4;j++)if(j!==i){const f=A[j][i]/A[i][i];for(let k=i;k<5;k++)A[j][k]-=f*A[i][k]}}return A.map((r,i)=>r[4]/r[i])}
