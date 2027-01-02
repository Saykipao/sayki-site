/* Éclore — peinture à l'huile en temps réel
   1. le sens des formes (tenseur de structure)   2. des touches qui suivent ce sens (Kuwahara anisotrope)
   3. les poils du pinceau (bruit étiré le long des formes)   4. la pâte, la toile, le vernis
   Tout est peint. Son œil aussi, d'un pinceau plus fin. */
class Huile{
 constructor(app,mob){this.app=app;const d=this.d=app.graphicsDevice;this.mob=mob;this.actif=1;this.HM=mob?620:900;this.w=this.h=0;this.sh={};
  const n=256,a=new Uint8Array(n*n*4);let x=8191;for(let i=0;i<a.length;i++){x=x*48271%2147483647;a[i]=x>>8&255}
  this.tN=new pc.Texture(d,{name:'poils',width:n,height:n,format:pc.PIXELFORMAT_RGBA8,mipmaps:false,minFilter:pc.FILTER_LINEAR,magFilter:pc.FILTER_LINEAR,addressU:pc.ADDRESS_REPEAT,addressV:pc.ADDRESS_REPEAT,levels:[a]});
  const C=`precision highp float;varying vec2 uv0;uniform sampler2D uTs;uniform sampler2D uTt;uniform vec4 uHd;\n`;
  this.sh.a=this.mk('huileTenseur',C+`void main(){vec2 e=uHd.zw;
   #define P(x,y) texture2D(uTs,uv0+vec2(x,y)*e).rgb
   vec3 a=P(-1.,-1.),b=P(0.,-1.),c=P(1.,-1.),d=P(-1.,0.),f=P(1.,0.),g=P(-1.,1.),h=P(0.,1.),i=P(1.,1.);
   vec3 u=(c+2.*f+i-a-2.*d-g)*.25,v=(g+2.*h+i-a-2.*b-c)*.25;gl_FragColor=vec4(dot(u,u),dot(v,v),dot(u,v),1.)*64.;}`);
  this.sh.b=this.mk('huileFlou',C+`uniform vec2 uDir;void main(){vec4 s=vec4(0.);float W=0.;for(int i=-7;i<=7;i++){float f=float(i),w=exp(-f*f/18.);s+=texture2D(uTt,uv0+uDir*f)*w;W+=w;}gl_FragColor=s/W;}`);
  this.sh.v=this.mk('huileDoigt',C+`uniform sampler2D uTv;uniform vec4 uHs;uniform vec4 uHm;uniform vec4 uHn; // segment, (rayon,asp,dt,force), (vx,vy,pression,vie)
   void main(){vec4 a=texture2D(uTv,uv0);vec4 v=texture2D(uTv,uv0-a.xy*uHm.z*.35);v.xy*=exp(-uHm.z*2.6);v.z*=exp(-uHm.z*uHn.w);v.w*=exp(-uHm.z*2.2);vec2 k=vec2(uHm.y,1.);vec2 p=uv0*k,b=uHs.xy*k,c=uHs.zw*k,d=c-b;float h=clamp(dot(p-b,d)/max(dot(d,d),1e-7),0.,1.);float q=length(p-b-d*h);float g=exp(-q*q/(uHm.x*uHm.x)),g2=exp(-q*q/(uHm.x*uHm.x*.22));v.xy=mix(v.xy,uHn.xy,g*uHm.w);v.z=max(v.z,g2*min(1.,uHm.w*.55+uHn.z*.9));v.w=max(v.w,g*uHn.z);gl_FragColor=v;}`);
  this.sh.c=this.mk('huileCopie',C+`void main(){gl_FragColor=texture2D(uTt,uv0);}`);
  const TOU=C+`uniform sampler2D uTn;uniform vec4 uHp;uniform vec4 uHo[3];uniform sampler2D uTv;
   // direction des formes et force de cette direction
   vec3 sens(vec2 p){vec4 t=texture2D(uTt,p);float d=sqrt((t.x-t.y)*(t.x-t.y)+4.*t.z*t.z),l1=.5*(t.x+t.y+d),l2=.5*(t.x+t.y-d);vec2 v=vec2(t.z,l1-t.x);v=length(v)>1e-5?vec2(l1-t.x,-t.z):vec2(0.,1.);float q=length(v);v=q>1e-6?v/q:vec2(.7071,.7071);return vec3(v,(l1+l2)>1e-5?(l1-l2)/(l1+l2+.0045):0.);}
   void main(){vec2 e=uHd.xy;vec4 ge=texture2D(uTv,uv0);float gv=length(ge.xy);vec2 o0=uv0-ge.xy*.034*(.55+.9*texture2D(uTn,uv0*vec2(uHp.w,1.)*.045).r);vec3 s=sens(o0);
    // là où rien ne guide la main, elle brosse en diagonale, large
    float an=.5+2.4*(texture2D(uTn,uv0*vec2(uHp.w,1.)*.0085+.31).x-.5);vec2 g=vec2(cos(an),sin(an));float k=smoothstep(.12,.45,s.z);vec2 T=s.xy*sign(dot(s.xy,g)+1e-4);T=normalize(mix(g,T,k));float A=s.z*k;{float q=smoothstep(.05,.55,gv);vec2 G=normalize(ge.xy*vec2(uHp.w,1.)+1e-5);T=normalize(mix(T,G*sign(dot(G,T)+1e-4),q*.92));A=max(A,q*.95);}
    float fn=0.;for(int i=0;i<3;i++){if(uHo[i].w<=0.)continue;vec2 h=(uv0-uHo[i].xy)*vec2(uHp.w,1.);fn=max(fn,uHo[i].w*smoothstep(1.25,.85,length(h)/uHo[i].z));}float R=uHp.x*mix(1.,.52,fn)*(1.+.9*smoothstep(.05,.7,gv)),a=R*(1.+A*1.05),b=R/(1.+A*1.05);vec2 X=T*a*e,Y=vec2(-T.y,T.x)*b*e;
    vec4 m[8];vec3 q[8];for(int i=0;i<8;i++){m[i]=vec4(0.);q[i]=vec3(0.);}
    const float z=.38,et=(.38+.8365)/.3003;
    for(int j=-NB;j<=NB;j++)for(int i=-NB;i<=NB;i++){vec2 v=vec2(float(i),float(j))/(float(NB)+.35);float r=dot(v,v);if(r>1.)continue;vec3 c=texture2D(uTs,o0+X*v.x+Y*v.y).rgb;vec3 c2=c*c;vec2 u=v;float w[8];float xx=z-et*u.x*u.x*.25,yy=z-et*u.y*u.y*.25;u*=.5;
      float f;f=max(0.,u.y+xx);w[0]=f*f;f=max(0.,-u.x+yy);w[2]=f*f;f=max(0.,-u.y+xx);w[4]=f*f;f=max(0.,u.x+yy);w[6]=f*f;
      u=.70711*vec2(u.x-u.y,u.x+u.y);xx=z-et*u.x*u.x;yy=z-et*u.y*u.y;f=max(0.,u.y+xx);w[1]=f*f;f=max(0.,-u.x+yy);w[3]=f*f;f=max(0.,-u.y+xx);w[5]=f*f;f=max(0.,u.x+yy);w[7]=f*f;
      float S=w[0]+w[1]+w[2]+w[3]+w[4]+w[5]+w[6]+w[7],G=exp(-1.6*r)/max(S,1e-4);for(int n=0;n<8;n++){float p=w[n]*G;m[n]+=vec4(c*p,p);q[n]+=c2*p;}}
    vec4 o=vec4(0.);for(int n=0;n<8;n++){vec3 c=m[n].rgb/max(m[n].a,1e-5);vec3 va=abs(q[n]/max(m[n].a,1e-5)-c*c);float v2=va.x+va.y+va.z;float w=1./(1.+pow(900.*v2,uHp.y));o+=vec4(c*w,w);}vec3 c=o.rgb/o.a;
    // le pinceau : poils fins et touches larges, tirés le long des formes
    vec2 px=vec2(uHd.x,uHd.y);float fi=0.,la=0.,W=0.;for(int sg=-1;sg<=1;sg+=2){vec2 p=uv0,d=T*float(sg);for(int i=0;i<9;i++){float w=1.-float(i)/10.;vec2 n=p/px;fi+=texture2D(uTn,n/(256.*1.25)+uHp.zz*.37).r*w;la+=texture2D(uTn,n/(256.*6.5)+uHp.zz*.61).g*w;W+=w;p+=d*px*1.9;vec3 s2=sens(p);vec2 T2=s2.xy*sign(dot(s2.xy,d)+1e-4);d=normalize(mix(d,T2,smoothstep(.12,.45,s2.z)*.8));}}
    fi/=W;la/=W;gl_FragColor=vec4(c,clamp((fi-.5)*2.2*.46+(la-.5)*2.6*.80+.5,0.,1.));}`;this.sh.k=(mob?[4,3,3]:[5,4,3]).map(n=>this.mk('huileTouche'+n,TOU.replace(/NB/g,n)));this.niv=0;
  // un plan chasse l'autre : les coups de brosse posent la nouvelle image et entraînent l'ancienne, qui continue de bouger
  this.sh.m=this.mk('huilePasse',C+`uniform sampler2D uTk;uniform sampler2D uTp;uniform sampler2D uTn;uniform vec4 uHt;uniform vec4 uHw;uniform vec4 uHx; // (avance,angle,graine,asp) (vx,vy,zoom,roulis) (cx,cy,temps,_)
   void main(){float as=uHt.w;vec2 q=(uv0-.5)*vec2(as,1.);float c=cos(uHt.y),s=sin(uHt.y);vec2 r=vec2(c*q.x+s*q.y,-s*q.x+c*q.y);float L=as*abs(c)+abs(s);float w=.030*sin(r.x*3.1+uHt.z*7.)+.012*sin(r.x*9.+uHt.z*3.);float b=(r.y+w)*7.5+50.,ib=floor(b);vec4 h=texture2D(uTn,vec2(ib*.0731+.013,uHt.z*.37+.11));float sg=h.x>.5?1.:-1.;float al=sg*r.x/L+.5;
    float po=texture2D(uTn,vec2(r.x*.05+h.y,b*.19)).g;float th=h.z*.50+al*.38+po*.13;float e=uHt.x*1.14-th;float co=smoothstep(-.006,.022,e),bo=smoothstep(-.03,.0,e)*smoothstep(.10,.012,e);
    vec2 p=(uv0-uHx.xy-uHw.xy*uHx.z)*vec2(as,1.);float a=-uHw.w*uHx.z,ca=cos(a),sa=sin(a);p=vec2(ca*p.x-sa*p.y,sa*p.x+ca*p.y)*exp(-uHw.z*uHx.z);
    float tr=smoothstep(-.30,.01,e);p-=vec2(c,s)*sg*tr*tr*.16;p.y+=uHx.z*.10*(texture2D(uTn,vec2(p.x*.33,uHt.z)).g-.35);
    vec4 o=texture2D(uTp,p/vec2(as,1.)+uHx.xy),n=texture2D(uTk,uv0);o.a=min(o.a,1.);vec4 k=mix(o,n,co);k.a+=bo*2.9;gl_FragColor=k;}`);
  this.sh.f=this.mk('huileToile',C+`uniform sampler2D uTk;uniform sampler2D uTn;uniform vec4 uHf;uniform vec4 uHg;uniform sampler2D uTv;uniform vec3 uHl;
   uniform vec4 uHc; // contraste, couleur, pivot, chaud-froid
   vec3 pigments(vec3 c){float l=dot(c,vec3(.30,.58,.12));
    // courbe en S autour du pivot, sans toucher la teinte
    float pv=uHc.z,k=1.+uHc.x;float m=l<pv?pv*pow(l/pv,k):1.-(1.-pv)*pow((1.-l)/(1.-pv),k);c*=m/max(l,1e-4);l=m;
    // couleur : on éloigne du gris, davantage dans les tons moyens, et les teintes franches s'affirment
    vec3 d=c-l;float ch=length(d);float g=1.+uHc.y*(1.-.45*smoothstep(.55,1.,l))*smoothstep(.008,.05,ch);c=l+d*g;
    // ombres vers l'outremer, lumières vers l'or
    c*=mix(vec3(1.-.10*uHc.w,1.-.03*uHc.w,1.+.20*uHc.w),vec3(1.+.05*uHc.w,1.,1.-.10*uHc.w),smoothstep(.05,.62,l));
    // on ramène en douceur ce qui déborde, en gardant la teinte
    float mx=max(c.r,max(c.g,c.b));if(mx>1.){float t=(mx-1.)/(mx-l+1e-4);c=mix(c,vec3(l),clamp(t,0.,1.)*.85);}return clamp(c,0.,1.);}
   float am;vec4 kk(vec2 p){vec4 a=texture2D(uTk,p);a.a=min(a.a,1.);return a;}
   float pate(vec2 p){vec4 k=texture2D(uTk,p);float b_=max(k.a-1.,0.);k.a=min(k.a,1.);k.a=.5+(k.a-.5)*am;float l=dot(k.rgb,vec3(.3,.6,.1));return b_*.055+texture2D(uTv,p).z*.05*(k.a)+(.045+.085*smoothstep(.10,.55,l)+.16*smoothstep(.72,1.,l)*0.)*(k.a-.5)+l*.15;}
   void main(){vec3 s0=texture2D(uTs,uv0).rgb;vec3 s=pigments(s0);vec3 c=s;if(uHf.x<.5)c+=uHl*texture2D(uTv,uv0).z*.6;if(uHf.x>.001){vec2 e=uHd.xy*.9;am=mix(.22,1.,smoothstep(.34,.70,texture2D(uTn,uv0*vec2(uHg.y,1.)*.021+.17).b));vec4 k=kk(uv0);vec3 p=pigments(k.rgb);float l=dot(p,vec3(.3,.6,.1));
     // couleurs rompues : chaque touche garde un peu de la précédente
     float t=(k.a-.5)*am;p*=1.+t*(.055+.045*smoothstep(.0,.35,l)*smoothstep(1.,.5,l));p+=vec3(.018,.002,-.020)*t*smoothstep(.02,.25,l);
     // la pâte accroche la lumière
     float h=pate(uv0),dx=pate(uv0+vec2(e.x,0.))-pate(uv0-vec2(e.x,0.)),dy=pate(uv0+vec2(0.,e.y))-pate(uv0-vec2(0.,e.y));float rl=uHf.y*mix(1.,.55,smoothstep(.55,.85,l));vec3 N=normalize(vec3(-dx*rl,-dy*rl,1.));vec3 L=normalize(vec3(-.55,.70,.62));float df=dot(N,L)/L.z;p*=mix(1.,df,.62);float sp=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),46.)-pow(normalize(L+vec3(0.,0.,1.)).z,46.);p+=max(sp,0.)*(.020+.16*smoothstep(.15,.9,l))*uHf.w;
     // la toile, là où la peinture est mince
     vec2 g=uv0/uHd.xy*uHg.x;float tr=sin(g.x)*sin(g.y)+.55*sin(g.x*.5+g.y*.5)*sin(g.x*.5-g.y*.5);float mi=1.-smoothstep(.05,.60,l);p*=1.+tr*mix(.010,.075,mi)*uHf.z;p+=(vec3(.016,.0085,.004)*smoothstep(.25,-.35,t)+max(tr,0.)*.004)*mi*uHf.z;
     {vec4 g=texture2D(uTv,uv0);float tr=g.z*(.45+.85*smoothstep(.25,.75,k.a));vec3 lu=uHl*tr;p=p+lu*(.30+.70*(1.-p));}
     c=mix(s,p,uHf.x);
    }
    float b=abs(uv0.y-.5)*2.;c*=smoothstep(uHg.z+.0012,uHg.z-.0008,b);gl_FragColor=vec4(c,1.);}`);
  this.ob=new Float32Array(12);this.tr=1;this.an=0;this.gn=0;this.gs={x:.5,y:.5,px:.5,py:.5,vx:0,vy:0,f:0,p:0};this.vie=1.1;this.lu=[1,.62,.24];this.taille();app.on('postrender',()=>this.rend())}
 mk(n,f){return pc.ShaderUtils.createShader(this.d,{uniqueName:n,attributes:{aPosition:pc.SEMANTIC_POSITION},vertexChunk:'quadVS',fragmentGLSL:f})}
 cible(n,w,h,f){const c=new pc.Texture(this.d,{name:n,width:w,height:h,format:f,mipmaps:false,minFilter:pc.FILTER_LINEAR,magFilter:pc.FILTER_LINEAR,addressU:pc.ADDRESS_CLAMP_TO_EDGE,addressV:pc.ADDRESS_CLAMP_TO_EDGE});return new pc.RenderTarget({name:n,colorBuffer:c,depth:false,samples:1})}
 taille(){let w=Math.max(this.d.width,2),h=Math.max(this.d.height,2);if(w===this.w&&h===this.h)return;this.w=w;this.h=h;const es=window.__es||1;w=Math.round(w*es);h=Math.round(h*es);const k=window.__km||Math.min(1,this.HM/Math.min(h,w*.75)),a=Math.max(2,Math.round(w*k)),b=Math.max(2,Math.round(h*k)),a2=Math.max(2,a>>1),b2=Math.max(2,b>>1),F=pc.PIXELFORMAT_RGBA16F;
  if(!this.S){this.S=this.cible('scene',w,h,pc.PIXELFORMAT_RGBA8);this.A=this.cible('tA',a2,b2,F);this.B=this.cible('tB',a2,b2,F);this.K=this.cible('tK',a,b,F);this.P=this.cible('tP',a,b,F);this.M=this.cible('tM',a,b,F);this.V=this.cible('tV',192,108,F);this.W=this.cible('tW',192,108,F)}else{this.S.resize(w,h);this.A.resize(a2,b2);this.B.resize(a2,b2);this.K.resize(a,b);this.P.resize(a,b);this.M.resize(a,b)}this.kw=a;this.kh=b}
 // un nouveau plan commence : l'image en place reste sur la toile, on peint par-dessus
 passe(d,an,der,cen){if(!this.pret||this.actif<.01)return;this.dem=this.tr<1?2:1;this.du=d;this.tr=0;this.tps=0;this.der=der||[0,0,0,0];this.cen=cen||[.5,.5];this.an=an;this.gn=(this.gn+.381)%1}
 geste(x,y,dt,p){const g=this.gs,k=1-Math.exp(-dt*22);g.px=g.x;g.py=g.y;g.x=x;g.y=y;const vx=(x-g.px)/Math.max(dt,.004),vy=(y-g.py)/Math.max(dt,.004);g.vx+=(vx-g.vx)*k;g.vy+=(vy-g.vy)*k;const q=Math.hypot(g.vx*this.w/this.h,g.vy);if(q>2.6){g.vx*=2.6/q;g.vy*=2.6/q}g.f=Math.min(1,q*1.6);g.p=p;this.dt=dt;if(this.tr<1){this.tr=Math.min(1,this.tr+dt/this.du);this.tps+=dt}}
 v(n,x){this.d.scope.resolve(n).setValue(x)}
 trace(v=(n,x)=>this.v(n,x),Q=(t,s)=>pc.drawQuadWithShader(this.d,t,s)){const d=this.d;d.setBlendState(pc.BlendState.NOBLEND);d.setCullMode(pc.CULLFACE_NONE);d.setDepthState(pc.DepthState.NODEPTH);d.setStencilState(null,null);const g=this.gs,dt=Math.min(this.dt||.016,.05);v('uTv',this.V.colorBuffer);v('uHs',[g.px,g.py,g.x,g.y]);v('uHm',[.060+.028*g.p,this.w/this.h,dt,g.f*Math.min(1,dt*30)]);v('uHn',[g.vx,g.vy,g.p*Math.min(1,dt*9),this.vie]);Q(this.W,this.sh.v);const a=this.V;this.V=this.W;this.W=a;v('uTv',this.V.colorBuffer)}
 rend(){const d=this.d,v=(n,x)=>this.v(n,x);if(!this.pret)return;d.setBlendState(pc.BlendState.NOBLEND);d.setCullMode(pc.CULLFACE_NONE);d.setDepthState(pc.DepthState.NODEPTH);d.setStencilState(null,null);
  const Q=(t,s)=>pc.drawQuadWithShader(d,t,s),r=this.kh/900;v('uHd',[1/this.kw,1/this.kh,1/this.kw,1/this.kh]);v('uTs',this.S.colorBuffer);v('uTn',this.tN);
  if(this.dem){v('uTt',(this.dem>1?this.M:this.K).colorBuffer);this.dem=0;Q(this.P,this.sh.c)}v('uTp',this.P.colorBuffer);v('uHl',this.lu);
  this.trace(v,Q);
  if(this.actif>.001){Q(this.A,this.sh.a);v('uTt',this.A.colorBuffer);v('uDir',[1/this.A.width,0]);Q(this.B,this.sh.b);v('uTt',this.B.colorBuffer);v('uDir',[0,1/this.A.height]);Q(this.A,this.sh.b);v('uTt',this.A.colorBuffer);v('uHp',[(this.R||6.2)*r,this.net||3.2,this.gr||0,this.w/this.h]);v('uHo[0]',this.ob);Q(this.K,this.sh.k[this.niv]);v('uTk',this.K.colorBuffer);if(this.tr<1){const u=1-this.tr;v('uHt',[1-Math.pow(u,1.7),this.an,this.gn,this.w/this.h]);v('uHw',this.der);v('uHx',[this.cen[0],this.cen[1],this.tps,0]);Q(this.M,this.sh.m);v('uTk',this.M.colorBuffer)}}
  v('uHc',this.co||[.38,.42,.36,.6]);v('uHf',[this.actif,(this.pa||4.2),1,1]);v('uHg',[1.45/r,this.w/this.h,this.vis==null?2:this.vis,0]);Q(null,this.sh.f)}
}
