/* Éclore — mise en scène. Tout découle du temps de la musique. */
(()=>{
const $=i=>document.getElementById(i),cv=$('c'),Q=new URLSearchParams(location.search),DUR=186;
const V=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),ez=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,out=x=>1-Math.pow(1-cl(x),3),pulse=(t,t0,d)=>t<t0?0:Math.exp(-(t-t0)/d);
const ph=k=>5.06+6.5753*k,bt=60/73; // phrases de huit temps
// notes du thème
const N1=[37.94,38.76,40.41,44.49,45.34,46.98,51.09,51.91,53.56,57.68];
const NF=[97.1,98.76,101.24,103.57];
const TAMB=[110.3,111.9,113.4,115.2,116.84,118.6,120.9,123.4,125.05,126.7,128.3];
const ECL=[136.6,137.4,138.2,139.05,139.9,140.7,141.5,142.3,143.14,143.96,144.8,145.6,146.4,147.25,148.07,148.9,149.7];
const pulse2=(t,a,d)=>Math.exp(-Math.pow((t-a)/d,2));
const near=(a,t,d)=>{let s=0;for(const x of a)if(t>=x)s=Math.max(s,Math.exp(-(t-x)/d));return s};
let h_=0,dec=-1;
// ---- caméra : [t, position, cible, champ, mise au point?, coupe?]
const S_=(p,c)=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],r=Math.hypot(x,y,z);return[Math.atan2(x,z)*57.2958,Math.asin(y/r)*57.2958,r]};
const KF=[
[-60,[8,-4.9,113],[-10,-1.5,0],24,0],[-1,[8,-4.9,113],[-10,-1.5,0],24,0],
// le marbre est un paysage
[0,S_([-2.6,11.9,9.9],[-.4,3.6,11.0]),[-.4,3.6,11.0],27,-7,.01],[2.5,S_([-1.5,8.4,11.1],[.1,.4,12.4]),[.1,.4,12.4],28,1],[5.04,S_([1.15,5.0,12.5],[.1,-3.6,13.9]),[.1,-3.6,13.9],31,7],
[5.06,[72,-24,8.8],[3.5,1.6,9.6],12.5,5,.01],[8.0,[52,-7,9.8],[3.3,2.8,9.5],11.8,2],[11.6,[28,4,11.6],[3.1,3.2,9.6],10.4,0],[14.8,[6,8,10.6],[3.08,3.25,9.6],10,-3],[18.2,[-10,2,7.4],[3.08,3.28,9.6],9.8,-5],
// le colosse
[18.21,[-30,-4.5,178],[0,-1.5,0],20,0,.9],[21.44,[-9,-4.9,136],[0,-1,0],21,0],
[21.45,[154,8,94],[0,-3,0],31,-2,.5],[24.78,[190,3,62],[0,-.5,6],33,2],
// l'encre
[24.79,[-38,-17,52],[0,1.5,5],33,-6,.45],[28.1,[8,-10,38],[0,1,6],30,5],
[28.11,[30,7,38],[0,0,8],28,8,.4],[31.0,[2,-4,25],[0,-1.6,9.5],25,-3],
// la nef
[31.36,[-104,-8.5,76],[0,-2,0],28,0,.35],[34.7,[-46,-9,80],[0,-1.8,0],27,0],[37.9,[10,-6,90],[0,-1.4,0],27,0],[41.2,[34,2,88],[1,-1.4,0],27,0],[44.47,[58,9,94],[0,-.5,0],28,0],
[44.49,[-68,-7,98],[0,2,-6],28,0,.7],[51.07,[-22,-6,110],[0,0,-4],29,0],
[51.09,[52,54,126],[0,2,-8],37,0,.8],[57.48,[-26,16,132],[0,8,-8],38,0],
[57.5,[-30,-7.6,132],[0,8,-10],39,0,.8],[63.2,S_([-18,-14.8,150],[0,25,-20]),[0,25,-20],43,0],[64.2,S_([-12,-15,154],[0,32,-30]),[0,32,-30],45,0],[67.5,S_([20,-15,150],[0,34,-30]),[0,34,-30],46,0],
// vu par le colosse
[67.52,S_([-6,214,-112],[0,-14,2]),[0,-14,2],46,-5,.35],[69.6,S_([14,158,-44],[0,-14,2]),[0,-14,2],46,6],
[69.62,S_([26,-15,140],[0,28,-30]),[0,28,-30],47,0,.4],[72.6,S_([44,-14,118],[0,12,-14]),[0,12,-14],40,0],[75.98,S_([66,-9,84],[0,1,-5]),[0,1,-5],33,0],
[76.0,[-64,-6,76],[0,-.5,0],28,0,.9],[84,[-10,0,66],[0,.5,0],25,0],
// le cœur
[90.5,[22,1,54],[0,1.2,3],23,0],[97.1,[-16,1.5,42],[0,1.8,5],22,0],[100.4,[9,1,32],[.6,1.5,7],21.5,0],[103.6,S_([6.2,3.6,28.5],[2.5,3.1,9]),[2.5,3.1,9],19.5,0],[106.8,S_([3.8,3.5,16.8],[3.07,3.30,9.7]),[3.07,3.30,9.7],21,0],[109.4,[0,.1,3.55],[3.066,3.36,7.7],30,0],[110.28,[0,.1,2.32],[3.066,3.36,7.7],34,0],
// les lanternes
[110.3,S_([-86,-13.8,146],[0,14,-50]),[0,14,-50],45,0,.3],[116.8,S_([-30,-12.6,144],[0,11,-36]),[0,11,-36],45,0],
[116.84,S_([52,-8,116],[0,8,-20]),[0,8,-20],42,-3,.9],[123.38,S_([92,46,70],[0,3,-6]),[0,3,-6],42,3],
[123.4,[232,26,116],[0,0,0],42,0,.8],[126.9,[120,15,96],[0,0,1],38,-4],[129.95,[2,1,50],[0,1,4],29,0],
// l'aube
[129.97,S_([-104,-15.8,92],[16,3,0]),[16,3,0],32,0,.35],[136.55,S_([-22,-14.4,116],[4,2,0]),[4,2,0],29,0],
[136.6,[56,-9,42],[9,-11.5,6],20,4,.8],[139.85,[14,-3,39],[8.2,-9.8,6],20,0],
[139.9,[66,18,31],[6.4,7.0,6],17,-3,.7],[143.1,[20,4,30],[5.0,5.3,7],17.5,0],
[143.14,[-38,-5,76],[0,-2.5,0],28,0,.8],[149.65,[30,4,64],[0,-.8,1],26,0],
[149.7,[-60,70,92],[0,-12,0],34,0,.9],[156.25,[36,82,130],[0,-12,0],34,0],
// le soir
[156.3,[-132,-1.4,90],[-6,1,0],36,0,.9],[162.85,[-48,-2,92],[-12,1.5,0],32,0],
[162.9,[-74,-1,50],[-2,.6,4],20.5,0,.8],[169.45,[-20,2,50],[-1,.8,4],20.5,0],
// la nuit
[169.5,[34,-2,86],[0,-.6,1],24,0,.9],[174.2,[6,0,62],[0,.5,2],22,0],[177.3,[-2,1,55],[0,.8,3],21.5,0],[178.2,[-14,18,74],[0,-6,2],24,0],[179.2,[-44,62,158],[0,-16,0],30,0],[180.2,[-70,87.6,264],[0,-17.5,0],34,0],[180.49,[-75,88.4,282],[0,-17.5,0],34,0],
[180.5,S_([3.07,3.38,16.25],[3.065,3.36,7.958]),[3.065,3.36,7.958],12.4,0,0],[181.3,S_([3.08,3.40,16.7],[3.065,3.36,7.958]),[3.065,3.36,7.958],12.2,0],[186.14,S_([3.3,3.6,20.6],[3.07,3.34,8.6]),[3.07,3.34,8.6],12.2,0],
[186.15,[-6,-4.5,124],[0,-2,0],24,0,1.2],[420,[-6,-4.5,114],[0,-1.5,0],24,0]];
let plan=-1,hz=0;
const DEC=[['le lac',200,[-6,-4.5,118],[0,-1.8,0],24],['l’œil',16.9,[-2,5,8.9],[3.08,3.27,9.6],10],['l’encre',29.2,[22,1.5,36],[0,-.6,8],27.5],['la nef',43,[44,4,90],[.6,-1,0],27.5],['les masques',56.6,[6,9,134],[0,9,-8],38],['le géant',65.6,S_([4,-15,152],[0,33,-30]),[0,33,-30],45.5],['le cœur',94.5,[4,1.3,46],[0,1.6,4.2],22.5],['les lanternes',h=>119+2.2*Math.sin(h*.06),S_([60,8,108],[0,6.5,-16]),[0,6.5,-16],42],['l’aube',147.5,[10,0,68],[0,-1.4,.6],27],['le lac en fleurs',153,[-12,72,112],[0,-12,0],34],['le soir',166.5,[-44,-1,86],[-9,1.2,1],30],['la nuit',175,[6,0,62],[0,.5,2],22.5]];
const ou=()=>{const q=DEC[dec][1];return typeof q==='function'?q(hz):q};
function camera(t){if(dec>=0){const d=DEC[dec],g=d[2][2]<24;return{a:[d[2][0]+(g?3:9)*Math.sin(hz*.06),d[2][1]+(g?1:2)*Math.sin(hz*.047),d[2][2]],c:d[3].slice(),f:d[4],r:0,n:1000+dec}}let i=0;while(i<KF.length-2&&KF[i+1][0]<=t)i++;const a=KF[i],b=KF[i+1];let n=i;while(n>0&&KF[n][5]===undefined)n--;const co=x=>x[5]!==undefined;
 if(co(b))return{a:a[1].slice(),c:a[2].slice(),f:a[3],r:a[4],n};const p0=co(a)||!i?null:KF[i-1],p3=KF[i+2]&&!co(KF[i+2])?KF[i+2]:null,h=b[0]-a[0],u=cl((t-a[0])/h);
 const H=(x0,x1,x2,x3,t0,t3)=>{const m1=x0==null?(x2-x1)/h*.8:(x2-x0)/(b[0]-t0),m2=x3==null?(x2-x1)/h*.8:(x3-x1)/(t3-a[0]);const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*x1+(u3-2*u2+u)*h*m1+(-2*u3+3*u2)*x2+(u3-u2)*h*m2};
 const g=k=>[0,1,2].map(j=>H(p0&&p0[k][j],a[k][j],b[k][j],p3&&p3[k][j],p0&&p0[0],p3&&p3[0])),g1=k=>H(p0&&p0[k],a[k],b[k],p3&&p3[k],p0&&p0[0],p3&&p3[0]);return{a:g(1),c:g(2),f:g1(3),r:g1(4),n}}
// ---- toi : souris, doigt, molette. tu peux tourner autour d'elle, t'approcher, toucher
const moi={az:0,el:0,zo:0,vaz:0,vel:0,pa:0,pe:0,z:0,fin:-9,tire:false,x0:0,y0:0,d:0,tb:0};
// ---- états de lumière
const NO=[0,0,0],E=(d,k,c)=>({d,k,c});
const S0={K:[38,30,46],Kc:[1,.9,.8],Ki:0,Rp:[-50,12,-34],Rc:[.60,.73,1],Ri:0,Fp:[-34,-6,52],Fc:[.5,.66,1],Fi:0,C:0,sky:[.0017,.002,.0027],gnd:[.0008,.0008,.001],sun:[.25,.34,-1],sunC:NO,jour:0,nuit:0,soir:0,halo:0,haloC:[.055,.068,.095],haloD:[0,.02,-1],e0:[0,0,0],e1:[0,0,0],e2:[0,0,0],lumi:0,expo:1,ts:[1,1,1],tl:[1,1,1],ct:.3,df:.06,hl:.5,gn:1,env:0,envH:0,coul:1,gr:0,grC:[1,.7,.45],grT:.10,asc:1.2,br:0,brC:[.0035,.0042,.0058],lac:1,bru:0,bruC:[.0045,.0052,.0068],fog:0,fogC:[.92,.96,1],hou:1,sat:1};
const S=(o,b)=>Object.assign({},b||S0,o);
const L0=S({C:1.25,Ri:.75,Rp:[-46,10,-38],halo:.10,sky:[.0026,.003,.005],gr:.25,grC:[.5,.34,.2],grT:.07,bru:.5,sunC:[.10,.14,.22],fog:.35}),
LI=S({C:.85,Ri:1.5,Rp:[-40,16,-46],halo:.16,sky:[.0022,.0026,.0036],bru:.9,bruC:[.0045,.0055,.0075],sunC:[.16,.22,.34],fog:.4,gr:.1}),
LM=S({C:2.3,Ri:.5,sky:[.0016,.002,.0034],gr:0,lac:0,sat:.80}),
LP=S({C:1.05,Ri:1.0,Rc:[.58,.72,1],Fi:.03,halo:.07,gr:.22,grC:[.25,.3,.42],grT:.07,bru:.6,sunC:[.05,.07,.12],fog:.4,sat:.86}),
LE=S({K:[6,62,34],Kc:[.74,.87,1],Ki:1.25,Ri:1.9,Rp:[-40,-4,-34],C:.35,halo:.09,e0:[.8,.95,1.2],e1:[.45,.55,.85],bru:.5,sunC:[.12,.17,.28],fog:.6,sat:.84}),
LO=S({K:[-60,40,-40],Kc:[1,.95,.9],Ki:3.6,Rp:[58,6,-34],Rc:[.62,.75,1],Ri:3.6,Fi:.05,halo:.20,haloC:[.11,.13,.17],e0:[3.0,2.8,2.6],e1:[2.0,2.3,3.0],e2:[.8,.9,1.1],sky:[.007,.008,.012],gr:.3,grC:[.4,.45,.6],grT:.09,C:.25,bru:1,bruC:[.006,.007,.011],sunC:[.56,.61,.70],fog:.42,sat:.88,brC:[.013,.016,.022]}),
LX=S({sun:[.1,.3,-1],K:[30,84,30],Kc:[1,.90,.78],Ki:1.05,Rp:[-64,18,-40],Ri:2.0,Fi:.06,halo:.22,haloC:[.11,.11,.15],e0:[1.9,1.75,1.55],e1:[1.5,1.7,2.3],e2:[.6,.6,.75],sky:[.008,.009,.013],gnd:[.0025,.002,.002],gr:.4,grC:[.5,.45,.42],grT:.13,C:.3,br:.0022,brC:[.006,.0072,.0105],bru:1.2,bruC:[.006,.007,.011],sunC:[.70,.76,.88],fog:.42,sat:.84}),
LG=S({sun:[-.02,.26,-1],K:[-120,150,60],Kc:[.90,.94,1],Ki:3.0,Rp:[-96,70,-88],Ri:2.6,Fp:[0,24,-14],Fc:[1,.22,.05],Fi:.5,halo:.30,haloD:[0,.22,-1],haloC:[.10,.12,.18],sunC:[.95,1.0,1.12],sky:[.0055,.0065,.010],gnd:[.004,.0016,.001],br:.0019,fog:.36},LX),
LV=S({K:[18,70,44],Kc:[.84,.91,1],Ki:.80,Rp:[-50,6,-40],Ri:.9,halo:.10,sky:[.006,.007,.010],gr:.25,grC:[.3,.3,.36],grT:.09,C:.25,bru:1,sunC:[.25,.30,.42],fog:.30,sat:.84}),
LN=S({}),
LB=S({K:[-36,40,40],Kc:[.62,.74,1],Ki:.10,sky:[.0012,.0010,.0012],Ri:.55,Rp:[46,18,-30],gr:.30,grC:[1,.35,.10],grT:.06,asc:4,bru:.4,bruC:[.003,.002,.002],C:.16}),
LR=S({K:[34,10,50],Kc:[1,.80,.60],Ki:.80,Ri:1.5,Rc:[.62,.74,1],Rp:[-50,16,-28],halo:.10,haloC:[.3,.16,.08],C:.5,e0:[1.2,.95,.7],e1:[.5,.6,.9],sky:[.006,.005,.006],gr:.5,grC:[1,.5,.2],grT:.07,asc:3,bru:.6}),
LL=S({nuit:.55,Ki:0,Rp:[0,50,-90],Rc:[.35,.45,.8],Ri:.4,Fp:[0,-8,60],Fc:[1,.38,.11],Fi:.55,sky:[.006,.008,.018],gnd:[.040,.014,.004],gr:.6,grC:[1.3,.48,.13],grT:.17,asc:5,br:.0040,brC:[.0045,.0055,.012],bru:1.1,bruC:[.010,.0045,.002],hou:1.2}),
LA=S({expo:.56,sat:.84,jour:1,K:[46,26,40],Kc:[1,.82,.64],Ki:1.2,Rp:[-54,30,-46],Rc:[.66,.77,1],Ri:2.6,sun:[.62,.10,-.78],sunC:[1.55,.95,.55],sky:[.018,.023,.036],gnd:[.012,.010,.010],e0:[1.5,1.15,.85],e1:[.8,.95,1.3],gr:.4,grC:[.8,.55,.32],grT:.09,asc:1,C:.12,bru:1.5,bruC:[.014,.016,.021],fogC:[1,.80,.62],fog:.34,br:.0016,brC:[.03,.03,.038]}),
LC=S({expo:.62,K:[44,30,44],Ki:1.75,sunC:[1.9,1.15,.66],sky:[.024,.028,.042],e0:[2.2,1.7,1.25]},LA),
LS=S({expo:.60,sat:.80,jour:0,soir:1,Ki:1.15,Kc:[1,.62,.40],K:[-44,14,50],Rc:[1,.34,.13],Ri:2.2,sun:[-.50,.045,-.88],sunC:[1.9,.52,.14],sky:[.009,.010,.021],gnd:[.016,.006,.004],e0:[2.2,.9,.35],e1:[.35,.3,.7],lumi:.08,gr:.5,grC:[1.3,.42,.12],bruC:[.012,.007,.009],brC:[.012,.008,.011]},LA),
LF=S({C:1.5,nuit:.50,Ri:1.0,Rp:[-50,20,-36],Rc:[.60,.73,1],sky:[.0045,.0055,.0085],gnd:[.003,.0015,.001],lumi:.26,gr:.4,grC:[1.1,.45,.12],grT:.07,asc:2.5,Fi:.02,bru:.5,sunC:[.08,.11,.19],fog:.4});
// ---- direction artistique : noir, os, sang
Object.assign(L0,{env:.9,sat:.9,grC:[.5,.5,.55],asc:-1.1,coul:.30,Rc:[.80,.88,1],sky:[.0026,.003,.004]});
Object.assign(LI,{env:1,grC:[.55,.55,.6],gr:.42,grT:.08,asc:-1.1,coul:.24,Rc:[.84,.91,1]});
Object.assign(LM,{coul:.50,sat:.92});
Object.assign(LP,{coul:.36,env:1,Rc:[.80,.90,1],sat:.95});
Object.assign(LE,{coul:.20,env:1,Kc:[.88,.94,1],sat:.95});
Object.assign(LN,{env:1,coul:.2});
Object.assign(LO,{env:1,coul:.2,sat:1,Kc:[1,.98,.96],Rc:[.84,.91,1],gr:.85,grC:[.62,.64,.70],grT:.15,asc:-3.4,sunC:[.80,.84,.90],halo:.26,haloC:[.13,.14,.16],fog:.55});
Object.assign(LX,{env:1,coul:.2,sat:1,Kc:[1,.97,.94],Rc:[.84,.91,1],gr:.9,grC:[.62,.64,.70],grT:.16,asc:-3.4,sunC:[.86,.90,.98]});
Object.assign(LG,{env:1,envH:1,sat:1,Kc:[1,.90,.90],Rc:[1,.20,.16],Ri:3.0,Fc:[1,.045,.030],haloC:[.16,.012,.010],sunC:[1.25,.16,.12],sky:[.0100,.0040,.0050],gnd:[.0060,.0006,.0006],brC:[.020,.0024,.0026],bruC:[.016,.0016,.0018],fogC:[1,.5,.45],gr:.8,grC:[1.6,.16,.10],grT:.14,asc:4});
Object.assign(LV,{env:1,coul:.2,sat:1,Kc:[.95,.97,1],gr:.5,grC:[.5,.5,.55],asc:-1.6});
Object.assign(LB,{env:.5,coul:.30});Object.assign(LR,{env:0,coul:.74});Object.assign(LL,{env:0,coul:.95,Fc:[1,.66,.40],gnd:[.034,.017,.007]});Object.assign(LA,{env:0,coul:1});Object.assign(LC,{env:0,coul:1});
Object.assign(LS,{env:.55,coul:.85,sunC:[1.9,.34,.12],e0:[2.2,.62,.30],Kc:[1,.60,.46],Ki:.62,Ri:3.4,expo:.66,brC:[.010,.0045,.006],bruC:[.010,.004,.005]});
Object.assign(LF,{env:.62,coul:.80,C:1.10,Ri:1.7,sat:.95});
const FOU=[[2.35,-.30,.5],[3.05,.22,.8],[19.95,.3,.7],[21.55,-.3,.8],[23.2,.15,1],[27.1,-.25,.7],[33.4,.28,.8],[36.1,-.35,.7],[39.6,.2,.6],[42.8,-.2,.9],[46.2,.4,.6],[49.5,-.3,.8],[52.7,.1,.9],[55.3,.35,.8],[58.2,-.15,1],[60.3,.25,1],[62.2,-.3,1.2],[64.24,.42,2.0],[64.95,-.5,1.1],[66.45,-.42,2.0],[67.3,.55,1.3],[68.15,-.18,1.8],[69.2,.38,1.4],[70.1,-.55,1.2],[72.2,.3,.9],[75.4,-.3,.7],[78.6,.2,.5],[88.5,-.2,.35],[158.3,.3,.4],[164.5,-.3,.5],[172.6,.25,.45],[177.5,-.2,.4]];
const foudre=t=>{let o=[0,0,0,0];for(let i=0;i<FOU.length;i++){const a=t-FOU[i][0];if(a<0)break;if(a<1.3){const f=FOU[i][2]*(a<.07?1:a<.11?.15:a<.20?.85:.55*Math.exp(-(a-.2)*5.5));o=[FOU[i][1],f,i*13.7+3,0]}}for(let i=fouX.length-1;i>=0;i--){const a=h_-fouX[i][0];if(a<0||a>1.3)continue;const f=fouX[i][2]*(a<.07?1:a<.11?.15:a<.20?.85:.55*Math.exp(-(a-.2)*5.5));if(f>o[1])o=[fouX[i][1],f,i*7.3+1,0]}return o};
// ---- étalonnage : ombres, hautes lumières, contraste, diffusion, halation
for(const[k,o]of Object.entries({a:[[L0,LI,LM,LP,LE],{ts:[.93,.975,1.07],tl:[1.02,1,.97],ct:.34,df:.06,hl:.55,gn:1}],b:[[LO,LX,LN,LV],{ts:[.95,.98,1.04],tl:[1.01,1,.985],ct:.36,df:.055,hl:.45,gn:1.1}],c:[[LG],{ts:[1.02,.90,.94],tl:[1.03,.98,.95],ct:.34,df:.08,hl:.9,gn:1.1}],d:[[LB,LR],{ts:[.96,.95,1.04],tl:[1.03,1,.95],ct:.30,df:.08,hl:.9,gn:1}],e:[[LL],{ts:[.95,.93,1.07],tl:[1.04,1,.91],ct:.30,df:.10,hl:.9,gn:.9}],f:[[LA,LC],{ts:[.965,.955,1.035],tl:[1.025,1,.965],ct:.30,df:.11,hl:.35,gn:.75}],g:[[LS],{ts:[.99,.92,1.04],tl:[1.04,.98,.92],ct:.34,df:.09,hl:.8,gn:1}],h:[[LF],{ts:[.92,.96,1.08],tl:[1.04,1,.93],ct:.32,df:.07,hl:.8,gn:1}]}))for(const x of o[0])Object.assign(x,o[1]);
// l'aube est blanche : brume de nacre, pierres noires, fleurs rouges
Object.assign(LA,{expo:.86,sat:1,K:[40,44,52],Kc:[1,.95,.90],Ki:.85,Rp:[-54,30,-46],Rc:[.84,.91,1],Ri:1.5,sun:[.40,.145,-.90],sunC:[1.75,1.36,1.02],sky:[.185,.190,.212],gnd:[.090,.084,.080],e0:[1.2,1.05,.9],e1:[.8,.9,1.1],e2:[.7,.7,.75],halo:0,gr:.30,grC:[1.1,.95,.75],grT:.07,asc:.7,C:.05,bru:1.1,bruC:[.030,.0285,.0275],fogC:[1,.90,.78],fog:.20,br:.0064,brC:[.50,.465,.445]});
Object.assign(LC,LA,{Ki:1.05,sunC:[2.0,1.50,1.08],expo:.90});
const LD=S({env:0,coul:1},LC);Object.assign(LD,{sky:[.15,.155,.18],gnd:[.02,.02,.022],Ki:1.25,K:[-46,70,40],br:.0016,brC:[.10,.10,.11],bru:0,fog:0,expo:.95,sunC:[.9,.7,.5],sun:[.45,.75,-.48],gr:.0});
for(const o of[L0,LI,LM,LP,LE,LN,LO,LX,LG,LV,LB,LR,LL,LA,LC,LD,LS,LF])Object.assign(o,{barC:1.0,cos:0});for(const o of[LO,LX,LG,LN,LV])o.barC=2.4;
Object.assign(L0,{barC:1,C:1.5,Ri:1.0,halo:.12});Object.assign(LI,{C:1.35,Ri:.35,env:0,gr:0,halo:0,bru:0,fog:0});Object.assign(LM,{C:1.15,Ri:.30,sky:[.0010,.0013,.0020]});Object.assign(LP,{C:1.2,Ri:1.9,halo:.20,bru:.9});Object.assign(LE,{Ki:1.5,Ri:2.2,C:.5});
Object.assign(LB,{C:.30,Ki:.16,Ri:.8});Object.assign(LR,{C:.55,Ki:.7,Ri:1.5});Object.assign(LL,{cos:1,nuit:1,C:.8});
Object.assign(LA,{br:.0026,df:.05,ct:.50,sky:[.125,.132,.155],gnd:[.060,.056,.054],Ki:1.15,sunC:[2.3,1.75,1.25],fog:.12,bru:.8});Object.assign(LC,LA,{Ki:1.25,sunC:[2.5,1.9,1.35]});Object.assign(LD,{df:.05,ct:.38});
Object.assign(LF,{nuit:.75,cos:.25,Ki:.55,K:[-34,46,56],Kc:[.70,.80,1]});
const LQ=S({C:1.45,Ri:.16,sky:[.0010,.0013,.0020],lac:0,ts:LM.ts,tl:LM.tl,ct:LM.ct,df:LM.df,hl:LM.hl,gn:1,barC:1,cos:0});
const BL=[.26,.46,1];for(const[o,k]of[[L0,1.5],[LM,1.3],[LP,1.5],[LB,1.35],[LR,1.35],[LF,1.6]]){o.Rc=V(o.Rc,BL,.75);o.Ri*=k}
Object.assign(LM,{Ri:1.1,C:1.25,sky:[.006,.013,.050],gnd:[.004,.006,.022]});Object.assign(LQ,{Ri:.9,Rc:BL,sky:[.006,.013,.050],gnd:[.004,.006,.022]});Object.assign(LI,{Ri:.8,Rc:BL,C:1.5,sky:[.003,.007,.030]});LR.Ki=.42;
Object.assign(LA,{sky:[.040,.056,.098],gnd:[.016,.018,.026],sunC:[4.2,2.55,1.15],Ki:.85,K:[46,40,40],Kc:[1,.90,.76],Rc:[.30,.50,1],Ri:2.2,brC:[.170,.185,.245],bruC:[.016,.0175,.024],fogC:[1,.78,.50],gr:.42,grC:[1.9,1.15,.50],e0:[1.5,1.1,.7],e1:[.5,.8,1.4],e2:[.35,.45,.7],expo:.98});Object.assign(LC,LA,{Ki:1.0,sunC:[3.9,2.3,1.0],expo:.86});
Object.assign(LD,{sky:[.035,.045,.08],Kc:[1,.90,.74],brC:[.03,.035,.055],sunC:[1.0,.62,.30],Ki:.80});
const LT=[[-60,L0],[-.01,L0],[0,LI],[4.9,LI],[5.05,LM],[18.2,LM],[18.21,LP],[24.78,LP],[24.79,LE],[30.7,LE],[31.0,LN],[31.35,LN],[31.5,LO],[46,LO],[57.6,LX],[62.4,LX],[64.0,LG],[71,LG],[76,LV],[82.2,LV],[85.4,LN],[87,LB],[97.1,LB],[98.6,LR],[110.28,LR],[110.3,LL],[129.9,LL],[129.97,LA],[136.6,LA],[143.1,LC],[149.66,LC],[149.7,LD],[156.26,LD],[156.3,LS],[163.2,LS],[167.6,LS],[171.4,LF],[180.48,LF],[180.5,LQ],[186.12,LQ],[186.15,L0],[500,L0]];
const lm=(a,b,t)=>{const o={};for(const k in a){const x=a[k],y=b[k];o[k]=typeof x==='number'?mix(x,y,t):V(x,y,t)}return o};
function lumiere(t){let i=0;while(i<LT.length-2&&LT[i+1][0]<=t)i++;const a=LT[i],b=LT[i+1];return a[1]===b[1]?Object.assign({},a[1]):lm(a[1],b[1],ss(0,1,(t-a[0])/(b[0]-a[0])))}
// ---- post-traitement : halation, diffusion, rayons, traînée anamorphique, étalonnage, grain, cadre
const POST0=`uniform vec4 uQa;uniform vec4 uQb;uniform vec4 uQc;uniform vec4 uQd;uniform vec3 uQs;uniform vec3 uQh;
float qh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float qn(vec2 p,float k){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(qh(vec3(i,k)),qh(vec3(i+vec2(1.,0.),k)),f.x),mix(qh(vec3(i+vec2(0.,1.),k)),qh(vec3(i+vec2(1.,1.),k)),f.x),f.y);}
`,POST1=`{float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*mod(uQc.z,64.),vec2(.06711056,.00583715))));vec2 a=vec2(1./uQb.w,1.);
 vec3 hh=vec3(0.);for(int i=0;i<12;i++){float f=(float(i)+j)*2.39996,q=sqrt((float(i)+j)/12.);vec3 m=texture2DLod(sceneTexture,uv+vec2(cos(f),sin(f))*q*.021*a,0.).rgb;m=max(m-.70,0.);hh+=m/(1.+m*.35)*(1.15-q);}
 result+=hh/12.*vec3(1.,.24,.085)*uQa.x;
 result=mix(result,texture2DLod(bloomTexture,uv,0.).rgb,uQa.y);
 if(uQa.z>.002){vec2 d=uQb.xy-uv;vec3 g=vec3(0.);float w=1.,W=0.;for(int i=0;i<20;i++){vec2 q=uv+d*(float(i)+j)*.046;vec3 m=min(texture2DLod(sceneTexture,clamp(q,vec2(.002),vec2(.998)),0.).rgb,vec3(4.));float l=dot(m,vec3(.3,.6,.1));g+=m*smoothstep(.45,1.5,l)*w;W+=w;w*=.94;}result+=g/W*uQa.z*.42*exp(-length(d/a)*1.1);}
 if(uQa.w>.002){vec3 g=vec3(0.);for(int i=0;i<22;i++){float x=(float(i)+j)/11.-1.;vec3 m=texture2DLod(sceneTexture,vec2(clamp(uv.x+x*abs(x)*.36,.001,.999),uv.y),0.).rgb;m=max(m-1.3,0.);g+=m/(1.+m*.2)*exp(-abs(x)*2.6);}result+=g/22.*uQa.w*vec3(1.,.42,.26);}
}
`,POST2=`{vec3 c=sqrt(clamp(result,0.,1.));float l=dot(c,vec3(.26,.64,.10));c*=mix(uQs,uQh,smoothstep(.06,.70,l));c=mix(c,c*c*(3.-2.*c),uQc.y);c=max(c-uQc.w,0.)/(1.-uQc.w);l=dot(c,vec3(.26,.64,.10));c=mix(c,vec3(l),smoothstep(.80,1.02,l)*.45);
 vec2 g=gl_FragCoord.xy/uQd.x;float n=(qn(g*.83,uQc.z)+qh(vec3(floor(g),uQc.z+9.))-1.)*.6+(qn(g*.41,uQc.z+3.)-.5)*.5;c+=n*.052*uQc.x*(.25+1.1*sqrt(max(l,0.)))*(1.-.72*l);
 float e=abs(uv.y-.5)*2.;c*=smoothstep(uQb.z+.0012,uQb.z-.0008,e);result=c*c;}
`;
// ---- moteur
const app=new pc.Application(cv,{graphicsDeviceOptions:{antialias:false,alpha:false,powerPreference:'high-performance'}}),dev=app.graphicsDevice;app.setCanvasFillMode(pc.FILLMODE_NONE);app.scene.clusteredLightingEnabled=false;app.scene.ambientLight=new pc.Color(0,0,0);
const mob=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&innerWidth<1100);let eco=false,ech=mob?.8:1,T,D,cam,cf,Lk,Lc,Lr,Lf,Ls;
const img=u=>new Promise((r,j)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{let w=i;if(mob&&i.width>2048){w=document.createElement('canvas');w.width=w.height=2048;w.getContext('2d').drawImage(i,0,0,2048,2048)}const t=new pc.Texture(dev,{name:u,format:pc.PIXELFORMAT_RGBA8,mipmaps:true,minFilter:pc.FILTER_LINEAR_MIPMAP_LINEAR,magFilter:pc.FILTER_LINEAR,anisotropy:mob?4:12,addressU:1,addressV:1,flipY:false,premultiplyAlpha:false});t.setSource(w);r(t)};i.onerror=j;i.src=u}),bin=u=>u.endsWith('.bin')?new Promise((r,j)=>{const s=document.createElement('script');s.src=u.replace('.bin','.data.js');s.onload=r;s.onerror=()=>j(Error(u));document.head.appendChild(s)}).then(()=>{const t=atob(window.DON[u]);delete window.DON[u];const a=new Uint8Array(t.length);for(let i=0;i<a.length;i++)a[i]=t.charCodeAt(i);return new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}):fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.arrayBuffer()});
let prep=window.__test?1:.3;const taille=()=>{const k=Math.min(devicePixelRatio||1,mob?1.6:2)*ech*prep,w=Math.max(2,Math.round(innerWidth*Math.min(k,1920/innerWidth))),h=Math.max(2,Math.round(w*innerHeight/innerWidth));if(window.__film)app.setCanvasResolution(pc.RESOLUTION_FIXED,...__film);else app.setCanvasResolution(pc.RESOLUTION_FIXED,w,h);cv.style.width='100%';cv.style.height='100%'};
// ---- interaction
const ptr={x:.12,y:.10,tx:.12,ty:.10,bas:false,vu:0},main=new pc.Vec3(6,3,24),mainV=new pc.Vec3,flash=[];let H=null,jourC=false,huile=Q.has('net')?0:1,barq=false,barq0=false,planB=-1,tDer=-99,cap=0,sill=0,onde=-9,ondeP=new pc.Vec3,cligne=-9,sursaut=-9,tenu=0;
const eau={x:0,z:0,w:0},sur={p:new pc.Vec3,l:new pc.Vec3,w:0,hit:false},rai={o:[0,0,0],d:[0,0,-1],k:0},toucs=[],fouX=[];let vtx=null,eau0={x:0,z:0,t:-9},cur=null;
const lire=e=>{ptr.tx=e.clientX/innerWidth*2-1;ptr.ty=1-e.clientY/innerHeight*2;ptr.px=e.clientX;ptr.py=e.clientY;ptr.vu=1;if(cur){cur.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`;if(!cur.classList.contains('la')&&e.pointerType!=='touch')cur.classList.add('la')}};
addEventListener('pointermove',e=>{lire(e);if(moi.tire&&e.pointerId===moi.id){const dx=e.clientX-moi.x0,dy=e.clientY-moi.y0,n=performance.now(),dt=Math.max((n-moi.tb)/1000,.004);moi.x0=e.clientX;moi.y0=e.clientY;moi.tb=n;moi.d+=Math.hypot(dx,dy);const a=-dx/Math.min(innerWidth,innerHeight*1.8)*200,b=dy/innerHeight*80;moi.az+=a;moi.el+=b;moi.vaz+=(a/dt-moi.vaz)*.3;moi.vel+=(b/dt-moi.vel)*.3}});
cv.addEventListener('pointerdown',e=>{lire(e);if(e.pointerType==='touch'){ptr.x=ptr.tx;ptr.y=ptr.ty}ptr.bas=true;moi.tire=true;moi.id=e.pointerId;moi.x0=e.clientX;moi.y0=e.clientY;moi.d=0;moi.vaz=moi.vel=0;moi.tb=performance.now();document.body.classList.add('tient');try{cv.setPointerCapture(e.pointerId)}catch(_){}if(t0>=0)toucher()});
const lache=()=>{ptr.bas=false;if(moi.tire){moi.tire=false;moi.fin=h_;if(performance.now()-moi.tb>90)moi.vaz=moi.vel=0;moi.vaz=cl(moi.vaz,-160,160);moi.vel=cl(moi.vel,-60,60)}document.body.classList.remove('tient')};addEventListener('pointerup',lache);addEventListener('pointercancel',lache);
addEventListener('wheel',e=>{moi.z=cl(moi.z+cl(e.deltaY,-160,160)*.0022,-.75,.5);moi.fin=h_},{passive:true});
document.addEventListener('pointerleave',()=>cur&&cur.classList.remove('la'));
// le rayon de ta main : touche-t-il la pierre, l'eau ?
function viser(o,R,U,F,th,asp,dt,t,pres){const x=ptr.x*th*asp,y=ptr.y*th,d=[F[0]+R[0]*x+U[0]*y,F[1]+R[1]*x+U[1]*y,F[2]+R[2]*x+U[2]*y],n=Math.hypot(...d);d[0]/=n;d[1]/=n;d[2]/=n;rai.o=o;rai.d=d;rai.k=ptr.vu&&t>31?1:0;
 if(d[1]<-.004){const k=(D.niv-o[1])/d[1];eau.x=o[0]+d[0]*k;eau.z=o[2]+d[2]*k;const q=Math.hypot(eau.x,eau.z);eau.w=q<230?1:0;if(q>150){eau.x*=150/q;eau.z*=150/q}}else{const k=90;eau.x=o[0]+d[0]*k;eau.z=o[2]+d[2]*k;const q=Math.hypot(eau.x,eau.z);if(q>110){eau.x*=110/q;eau.z*=110/q}eau.w=.5}
 if(!vtx){const P=T.P,N=P.length/3|0,l=[];for(let i=0;i<N;i+=13)l.push(P[i*3],P[i*3+1],P[i*3+2]);vtx=new Float32Array(l)}
 let b=-1,bk=1e9;const V_=vtx,t2=pres?.10:.16;for(let i=0;i<V_.length;i+=3){const X=V_[i]-o[0],Y=V_[i+1]-o[1],Z=V_[i+2]-o[2],k=X*d[0]+Y*d[1]+Z*d[2];if(k<1||k>=bk)continue;const q=X*X+Y*Y+Z*Z-k*k;if(q<t2){bk=k;b=i}}
 rai.h=b>=0?bk:1e9;sur.hit=b>=0;if(b>=0){const k=dt?1-Math.exp(-dt*(sur.w<.05?60:16)):1;v3.set(V_[b],V_[b+1],V_[b+2]);sur.p.lerp(sur.p,v3,k);T.Hi.transformPoint(sur.p,sur.l)}sur.w+=((sur.hit&&ptr.vu&&t>=0?1:0)-sur.w)*(1-Math.exp(-dt*7));
 // l'eau garde la trace de la main
 if(!sur.hit&&eau.w===1&&ptr.vu&&t>18&&!pres){const q=Math.hypot(eau.x-eau0.x,eau.z-eau0.z);if(q>2.2&&h_-eau0.t>.11||h_<eau0.t){const f=Math.min(.10,.018+q*.006);D.onde(eau.x,eau.z,h_,f);eau0={x:eau.x,z:eau.z,t:h_}}}
 if(cur)cur.classList.toggle('pierre',sur.hit&&t>=0)}
// la main écarte ce qui vole
const ecarte=(x,y,z,f=1)=>{if(!rai.k)return null;const o=rai.o,d=rai.d,X=x-o[0],Y=y-o[1],Z=z-o[2],k=X*d[0]+Y*d[1]+Z*d[2];if(k<6)return null;const a=X-d[0]*k,b=Y-d[1]*k,c=Z-d[2]*k,q=Math.hypot(a,b,c)+.01,w=f*(4.5+k*.055),e=Math.exp(-(q*q)/(w*w*1.7));if(e<.02)return null;const m=w*1.25*e/q;return[a*m,b*m,c*m,e]};
function toucher(){const t=T_,h=h_;onde=h;ondeP.copy(main);if(!T)return;
 if(sur.hit){const i=toucs.length>3?toucs.reduce((m,q,j)=>q.t<toucs[m].t?j:m,0):toucs.length;toucs[i]={p:sur.l.clone(),t:h};sursaut=h;if(yeuxOuverts)cligne=h+.12;ondeP.copy(sur.p);son('pierre')}
 else{if(t>31.4&&t<76&&rai.d[1]>-.05)fouX.push([h,Math.atan2(rai.d[0],-rai.d[2]),.9]);if(eau.w===1&&t>18){D.onde(eau.x,eau.z,h,.34);son(fouX.length&&fouX[fouX.length-1][0]===h?'orage':'eau')}else son(fouX.length&&fouX[fouX.length-1][0]===h?'orage':'doigt')}}
// ---- son
let AC,G,buf={},src={},t0=-1,T_=-1,pret=false,libre=false,muet=false;const SONS={bande:'bande.mp3',doigt:'doigt.mp3',gestes:'gestes.mp3'},vif=[0,0,0,0];
const charger=()=>Promise.all(Object.entries(SONS).map(async([k,u])=>{try{const b=await bin(u),o=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,48000,48000);await new Promise(r=>o.decodeAudioData(b.buffer?b.buffer:b,x=>{buf[k]=x;r()},()=>r()))}catch(e){}}));
// partition des bruits : [temps, son, gain, décalage, durée, vitesse, panoramique]
const jouer=(n,g=1,quand=0,off=0,dur,rate=1,pan=0)=>{if(!AC||!buf[n]||muet)return;const s=AC.createBufferSource(),a=AC.createGain(),p=AC.createStereoPanner?AC.createStereoPanner():null;s.buffer=buf[n];s.playbackRate.value=rate;a.gain.value=g;s.connect(a);if(p){p.pan.value=pan;a.connect(p);p.connect(G)}else a.connect(G);const w=AC.currentTime+Math.max(quand,0);s.start(w,off);if(dur){a.gain.setValueAtTime(g,w+Math.max(dur-1.2,.05));a.gain.linearRampToValueAtTime(0,w+dur);s.stop(w+dur+.05)}vifs.push(s);return s};let vifs=[];
let dSon=-9;const son=k=>{if(!AC||AC.currentTime-dSon<.12)return;dSon=AC.currentTime;const pa=cl(ptr.x,-1,1)*.6;if(k!=='doigt'&&buf.gestes){const[o,n,d,g]={pierre:[0,4,2.0,.75],eau:[8,4,2.0,.55],orage:[16,2,4.0,.60]}[k];jouer('gestes',g*(.85+.3*Math.random()),0,o+d*(Math.random()*n|0),d-.05,.92+Math.random()*.16,pa);if(k!=='pierre')return}const n=Math.random()*5|0;jouer('doigt',(k==='pierre'?.6:1)*.30+.14*Math.random(),0,n*2,1.9,.9+Math.random()*.25,cl(ptr.x,-1,1)*.6)};
async function entrer(){if(!pret||t0>=0)return;document.body.classList.add('dedans');libre=false;if(!window.__muet){AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();if(!G){const c=AC.createDynamicsCompressor();c.threshold.value=-3;c.ratio.value=6;c.knee.value=3;c.attack.value=.002;c.release.value=.12;G=AC.createGain();G.connect(c);c.connect(AC.destination)}G.gain.cancelScheduledValues(0);G.gain.value=muet?0:1;
  t0=AC.currentTime+.10;const m=AC.createBufferSource(),g=AC.createGain();if(buf.bande){m.buffer=buf.bande;m.connect(g);g.connect(G);m.start(t0);src.m=m;src.g=g}let lt=0;horl=()=>{const o=Math.min(AC.outputLatency||0,.35);lt+=(o-lt)*(lt?.02:1);return Math.max(AC.currentTime-t0-lt,0)}}
 else{t0=0;fil=0}}
// « Neptune » prend la suite, en boucle sans couture
let ana=null,spec=null,pic=[.2,.2,.2,.2],moy=0;
const suite=(quand,monte)=>{if(!AC||src.s||!buf.suite)return;const m=AC.createBufferSource(),g=AC.createGain(),w=Math.max(AC.currentTime+.02,quand);m.buffer=buf.suite;m.loop=true;m.loopStart=.5;m.loopEnd=196.5;m.connect(g);g.connect(G);if(!ana){ana=AC.createAnalyser();ana.fftSize=1024;ana.smoothingTimeConstant=.55;spec=new Uint8Array(512)}g.connect(ana);g.gain.setValueAtTime(.0001,w);g.gain.exponentialRampToValueAtTime(1,w+monte);m.start(w,.5);src.s=m;src.sg=g};
const ecoute=dt=>{if(window.__vif){const a=window.__vif(h_);for(let i=0;i<4;i++)vif[i]=a[i];return}if(!ana||!src.s){for(let i=0;i<4;i++)vif[i]*=.9;return}ana.getByteFrequencyData(spec);const B=[[1,3],[12,60],[2,6],[40,160]];let to=0;B.forEach(([a,b],i)=>{let q=0;for(let k=a;k<b;k++)q+=spec[k];q/=(b-a)*255;pic[i]=Math.max(pic[i]*Math.exp(-dt*.03),q,.15);const x=cl(q/pic[i])**2;if(i<3)vif[i]+=(x-vif[i])*(1-Math.exp(-dt*(x>vif[i]?16:4)));else{const d=Math.max(0,q-moy);moy+=(q-moy)*(1-Math.exp(-dt*6));vif[3]=Math.max(vif[3]*Math.exp(-dt*5),cl(d*9))}})};
// aller dans un décor. avant la fin du film, la musique du film laisse place à la suivante en fondu
function decor(k){if(t0<0)return;dec=(k+DEC.length)%DEC.length;const h=h_;libre=true;document.body.classList.add('fin','libre');$('dn').textContent=DEC[dec][0];aide.dataset.t='-';
 if(AC&&src.m&&temps()<186){const w=AC.currentTime;src.g.gain.setValueAtTime(src.g.gain.value,w);src.g.gain.linearRampToValueAtTime(0,w+3);const m=src.m;src.m=null;setTimeout(()=>{try{m.stop()}catch(e){}},3400)}
 if(AC)suite(AC.currentTime,2.5);if(AC&&h>0)son('doigt')}
let horl=null,faux=0;const temps=()=>t0<0?-1:horl?horl():faux;
function stopper(){vifs.forEach(s=>{try{s.stop()}catch(e){}});vifs=[];for(const k of['m','s'])if(src[k]){try{src[k].stop()}catch(e){}src[k]=null}}
function recommencer(){stopper();dec=-1;document.body.classList.remove('libre');t0=-1;horl=null;faux=0;document.body.classList.remove('fin');sac={x:0,y:0,n:0};entrer()}
const env=(c,t)=>{if(dec>=0||t>188)return vif[c];const e=D.env,i=cl(t*30,0,e.n-2),k=i|0,f=i-k;return t<0?0:mix(e.d[c*e.n+k],e.d[c*e.n+k+1],f)/255};
// ---- jeu d'acteur
let yeuxOuverts=false,sac={x:0,y:0,n:0};const ferm=(o={})=>Object.assign({ouvre_L:0,ouvre_R:0},o),ouv=(a,o={})=>Object.assign({ouvre_L:a,ouvre_R:a},o);
const JX=[
[-99,t=>ferm()],
[11.60,t=>{const u=t-11.6,w=Math.exp(-u*.8);return ouv(ss(0,1.15,u)*(.86+.14*w),{eyeWide:.7*w*ss(0,.5,u)+.08,browOuterUp:.25*w,browInnerUp:.3*w})}],
[18.21,t=>ouv(.80,{browInnerUp:.55+.1*Math.sin(h_*1.3),eyeWide:.15,jawOpen:.035,mouthFrown:.25})],
[24.79,t=>{const u=ss(24.79,27.5,t);return ouv(.9,{browInnerUp:.6+.5*u,eyeWide:.3*u,jawOpen:.03+.12*u,mouthFrown:.4,mouthStretch:.2*u})}],
[27.5,t=>{const u=ss(27.5,30.2,t);return ouv(.95,{browInnerUp:1.15,eyeWide:.3+.4*u,jawOpen:.15+.55*u+.03*Math.sin(h_*31)*u,mouthFrown:.4*(1-u),mouthStretch:.2+.35*u,mouthUpperUp:.35*u,noseSneer:.35*u,cheekSquint:.3*u,mouthLowerDown:.3*u})}],
[31.2,t=>ferm()],
[97.0,t=>{const u=cl((t-97)/1.5);return ouv(ss(0,1,u)*.96,{browInnerUp:.55*(1-.4*u),eyeWide:.35*pulse(t,97.5,1.6),jawOpen:.05*u})}],
[104,t=>ouv(.94,{browInnerUp:.25,eyeWide:.15})],
[110.3,t=>ferm()],
[129.97,t=>{const u=ss(132,138,t);return ferm({mouthSmile:.16*u,browInnerUp:.15*u})}],
[142.9,t=>{const u=ss(142.9,146,t),v=ss(149,153,t);return ouv(.72*u,{browInnerUp:.35*u*(1-.6*v),mouthSmile:.16+.12*v,jawOpen:.03*u*(1-v),cheekSquint:.12*v})}],
[155.6,t=>ouv(.60,{mouthSmile:.30,cheekSquint:.15})],
[169.6,t=>ouv(.92,{mouthSmile:.10,browInnerUp:.25,eyeWide:.12})],
[175.9,t=>ouv(.94,{mouthSmile:.26,browInnerUp:.12,eyeWide:.1})],
[180.49,t=>{const u=ss(180.6,181.25,t),v=ss(181.45,182.5,t);return ouv((1.02+.06*u)*(1-v),{eyeWide:.55+.35*u*(1-v),browInnerUp:.2+.2*u})}],
[186.14,t=>ouv(.62,{mouthSmile:.20})]];
const CUT=[18.21,24.79,31.2,110.3,129.97,180.49,186.14];
function jeu(t){let i=JX.length-1;while(i>0&&JX[i][0]>t)i--;let o=JX[i][1](t);const d=i===1?.04:.6,a=t-JX[i][0];if(i>0&&a<d&&!CUT.includes(JX[i][0])){const p=JX[i-1][1](t),k=ss(0,1,a/d),q={};for(const e of new Set([...Object.keys(o),...Object.keys(p)]))q[e]=mix(p[e]||0,o[e]||0,k);o=q}return o}
// ---- masques : naissance, envol, regard, chute, retour en lanternes
const D_NIV=-17.5,Z0_=new pc.Vec3(0,0,1);const MQ=[];{const r=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(90210);const add=(t,id,n,R0,R1)=>{for(let i=0;i<n;i++){const k=MQ.length,u=(k*.6180339)%1,yy=(k*.7548777+.31)%1,a=Math.PI*(.95+1.10*u),R=mix(R0,R1,r()),e=Math.pow(yy,1.25)*1.15,c=Math.cos(e);MQ.push({t:t+(n>1?r()*Math.min(3.4,.5+n*.02):0),id:n>1?r()*24|0:[1,7,2,3,8,6,4][id],p:n===1?[[-25,1,14],[27,5,6],[-33,-4,-12],[35,-3,-16],[-21,14,-20],[23,16,-26],[2,24,-34]][id]:[Math.cos(a)*c*R,-7.5+Math.sin(e)*R*.80,Math.sin(a)*c*R],s:n>1?.55+r()*.75:1,r:n>1?r():[.02,.19,.31,.47,.05,.62,.14][id],w:r()*TAU,f:71.0+Math.pow(r(),.8)*8.2,v:.8+r()*.9,h:r(),g:k,d:r()})}};
 N1.slice(0,7).forEach((t,i)=>add(t,i,1,26,38));add(51.91,0,14,30,60);add(53.56,0,46,34,90);add(55.2,0,110,40,120);add(57.68,0,343,46,165);}
const NMQ=MQ.length,qt=new pc.Quat,qa=new pc.Quat,qb=new pc.Quat,m4=new pc.Mat4,v3=new pc.Vec3,UP=new pc.Vec3(0,1,0),Z0=new pc.Vec3;
const face=(q,dx,dy,dz)=>{const l=Math.hypot(dx,dy,dz)||1;q.setFromEulerAngles(-Math.asin(dy/l)*180/Math.PI,Math.atan2(dx,dz)*180/Math.PI,0)};
const LANT=[];{const r=(s=>()=>(s=(s*48271)%2147483647)/2147483647)(777);for(let i=0;i<520;i++){const z=mix(74,-330,Math.pow(r(),.72)),x=(r()*2-1)*(46+Math.abs(z-110)*.62);if(Math.abs(x)<17&&z>12){i--;continue}LANT.push({x,z,y:D_NIV-.2+r()*2.2,v:3.6+r()*5,d:r(),id:r()*24|0,s:.55+r()*.5,r:r(),w:r()*TAU})}LANT.sort((a,b)=>Math.hypot(a.x,a.z-20)-Math.hypot(b.x,b.z-20));LANT.forEach((m,i)=>m.d=Math.pow(i/520,.62)*11.5+m.d*1.2)}
const GE=7.2,GY=59,GZ=-150; // échelle et place du visage géant
const plouf=[];
function masques(t,C){const cp=C.p;D.debM(cp);let n=0;const niv=D.niv;
 if(t>=14.2&&t<18.2){ // la foule se tient derrière le visiteur : on ne la voit que dans son œil
  for(let i=5;i<110;i++){const a=i*2.39996,R=5+Math.sqrt(i)*8.6,ap=cl((t-14.5-(i%23)*.07)/.9);if(ap<=0)continue;let x=3+Math.cos(a)*R*1.25,y=4+Math.sin(a)*R*.9;if(y<-16)y=-16+(i%5);const z=40+R*.28+((i*37)%17);face(qt,3.3-x,3.4-y,9-z);D.poserM(0,x,y-(1-ss(0,1,ap))*14,z,1.02,qt,(i*7+2)%24,(i*7+2)%24,0,[.02,.11,.31,.05,.47,.14,.38][i%7]+.0013*i,0,1)}return n}
 if(t>=18.2&&t<31){ // elles sortent de l'eau derrière elle ; à chaque vacillement elles sont plus proches
  const k=t<19.85?0:t<21.45?1:t<23.1?2:3;const G=[[],[[-27,-2,-74,1.1],[33,-5,-92,1]],[[-22,-1,-44,1],[24,1,-52,1],[-46,2,-70,1],[42,-4,-64,1],[9,9,-66,.9],[-10,-4.5,-36,.95],[15,-7,-30,.9]],null][k];const su=t>24.79?ss(28.2,30.6,t):0;
  const po=(x,y,z,s,i)=>{const b=Math.sin(h_*.7+i)*.25;if(t<24.79)face(qt,-x*.35,-y*.1,130-z);else face(qt,cp[0]-x,(cp[1]-y)*.5,cp[2]-z);D.poserM(0,x,y+b-su*16,z,s,qt,(i*7+2)%24,(i*7+2)%24,0,[.02,.11,.31,.05,.47,.14,.38][i%7]+.001*i,0,1)};
  if(G)G.forEach((g,i)=>po(g[0],g[1],g[2],g[3],i));
  else{for(let i=0;i<64;i++){const a=i*2.39996,R=13.5+Math.sqrt(i)*7.0;let x=Math.cos(a)*R*1.15,y=Math.sin(a)*R*.74+4;if(y<niv-2)y=niv+(i%4)*1.9-1;if(Math.abs(x)<11&&y<11)x+=Math.sign(x||1)*9;po(x,y,-13-((i*37)%25)-Math.max(0,y)*.5,1.0,i)}}
  return n}
 if(t>=37.9&&t<104){const on=h_-onde;
  for(const m of MQ){const a=t-m.t;if(a<=0)continue;const d=m.s===1?3.2:2.6,e=out(a/d);let x=m.p[0]*e,y=mix(1,m.p[1],e),z=mix(4,m.p[2],e);const an=(m.s===1?.006:.011*Math.sin(m.w))*(h_-38)*(1+m.r*.6)*e;{const c=Math.cos(an),s=Math.sin(an);[x,z]=[c*x+s*z,-s*x+c*z]}y+=Math.sin(h_*.5+m.w)*1.1*e;let sz=m.s*(.35+.65*cl(a*3)),fe=0,br=0,ye=0,om=0;
   face(qa,-x*e,-(y-1)*e,-z*e+(1-e)*30);face(qb,cp[0]-x,cp[1]-y,cp[2]-z);if(m.s===1)qa.slerp(qa.clone(),qb,.62);{const d=Math.hypot(cp[0]-x,cp[1]-y,cp[2]-z);if(m.s!==1)sz*=ss(44,72,d)}
   // ils se rassemblent : un visage de visages
   const g=D.G,nG=D.nG,i=m.g%nG*15,cri=t>66.3?ss(66.45,67.25,t)*(1-ss(70.4,71.4,t)*.35):0;
   const as=ss(0,1,cl((t-61.6-m.d*1.15)/1.45));
   if(m.g>=nG)sz*=1-as;if(as>0&&m.g<nG){const o=j=>mix(g[i+j],g[i+6+j],cri);const br_=1+.012*Math.sin(h_*2.1)+.05*pulse(t,64.24,.5)+.03*cri*Math.sin(h_*23+m.w);const gx=o(0)*GE*br_,gy=o(1)*GE*br_+GY,gz=o(2)*GE*br_+GZ+cri*10+6*ss(64.2,66.4,t);const ar=Math.sin(as*Math.PI)*18;x=mix(x,gx,as);y=mix(y,gy,as)+ar*(m.h-.3);z=mix(z,gz,as);sz=mix(sz,g[i+12]*GE/7.6,as);face(qb,o(3)*1.0+(cp[0]-x)*.0012,o(4)*.9+(m.h-.5)*.16,o(5)+.18);qt.setFromAxisAngle(Z0_,(m.r-.5)*22);qb.mul(qt);qt.slerp(qa,qb,as);ye=t>64.2?cl((t-64.2-m.d*.25)*9):0;br=(t>64.2?(.05+.14*env(3,t)+.30*cri+.6*pulse(t,64.24,.5))*(m.r>.45?1:.3):0)*as;fe=.5*as;{const nx=o(3),ny=o(4),nz=o(5),ao=mix(g[i+13],g[i+14],cri),nl=Math.max(0,nx*-.62+ny*.60+nz*.50);om=as*(1-cl((.10+1.25*nl*nl)*Math.pow(ao,1.5)*1.15+.03))}}
   else qt.slerp(qa,qb,ss(0,1,cl((t-64.24-m.r*.35)/.7)));
   const ft=t-m.f;if(ft>0){const y0=y;y-=.5*15*ft*ft*m.v;x+=Math.sin(ft*1.4+m.w)*3*ft*.4;br*=Math.exp(-ft*1.6);ye*=ft<.25?1:0;const su=niv+.2;const flo=m.r<.30||m.g<7;
     if(y<su){const tI=Math.sqrt(Math.max(2*(y0-su)/(15*m.v),0)),af=ft-tI;if(!m.pl&&af>=0&&af<.3&&Math.hypot(x,z)<150){m.pl=t;D.onde(x,z,t,.30);}
       if(!flo||af<0){if(af>1.6)continue;y=su-Math.max(af,0)*5}
       else{const q=Math.exp(-af*1.5);y=su+.4+2.2*(m.h-.35)-3.6*q*Math.cos(af*3.4)+.22*Math.sin(h_*.9+m.w);ye=cl(af*.8-.6)*(t<85?1:.0);const R=Math.hypot(x,z),mn=17+m.h*26;if(R>74||R<mn){const k=mix(R,mn+(m.d*28),cl(af/3.5))/(R+.01);x*=k;z*=k}const fin=ss(100.5,103,t);y-=fin*6;face(qb,cp[0]*.55-x,0,cp[2]*.55-z);{const qz=new pc.Quat().setFromEulerAngles(-9+4*Math.sin(h_*.6+m.w),(m.r-.15)*60,9*Math.sin(h_*.5+m.w*2)+(m.d-.5)*22);qb.mul(qz)}qa.setFromAxisAngle(v3.set(Math.cos(m.w),.3,Math.sin(m.w)).normalize(),ft*70*m.v);qt.mul(qa);qt.slerp(qt.clone(),qb,1-q)}}
     if(y>=su+1.2||!flo){qa.setFromAxisAngle(v3.set(Math.cos(m.w),.3,Math.sin(m.w)).normalize(),ft*70*m.v);qt.mul(qa)}}
   else{m.pl=0;if(as<1){qa.setFromEulerAngles(Math.sin(h_*.6+m.w)*5*(1-as),Math.sin(h_*.43+m.w)*6*(1-as),Math.sin(h_*.5+m.w*2)*7*(1-as));qt.mul(qa)}}
   if(on>0&&on<4){const dx=x-ondeP.x,dy=y-ondeP.y,dz=z-ondeP.z,q=Math.hypot(dx,dy,dz)+1,w=16*Math.exp(-Math.pow((q-on*70)/16,2))*Math.exp(-on*.5);x+=dx/q*w;y+=dy/q*w;z+=dz/q*w}
   if(as<1){const ax=cp[0],ay=cp[1]-1,az=cp[2],al=Math.hypot(ax,ay,az),u=(x*ax+(y-1)*ay+z*az)/al;if(u>10){const qx=x-ax/al*u,qy=y-1-ay/al*u,qz=z-az/al*u,r_=Math.hypot(qx,qy,qz)+.01,mn=(17+Math.max(0,u-al*.35)*.55)*ss(8,26,u);if(r_<mn){const k=mn/r_-1;x+=qx*k;y+=Math.max(qy*k,y<-4?0:-99);z+=qz*k}}}
   const op=as>0?Math.min(cri,.98):0;D.poserM(0,x,y,z,sz,qt,(m.id%24)+op,4,0,m.r,fe,ye,br,om*(t>71?Math.exp(-(t-71)*1.2):1))}return 0}
 if(t>=110.3&&t<130){const cv_=t-123.4;for(const m of LANT){const a=t-110.3-m.d;const mo=Math.max(a-.9,0);let y=m.y+m.v*mo*.95+Math.max(t-118.5,0)*m.v*.30*ss(0,2,mo),x=m.x+Math.sin(h_*.35+m.w)*2.4,z=m.z+Math.cos(h_*.3+m.w)*2;let s=m.s,l=ss(0,.9,a)*(1+1.4*Math.exp(-Math.max(a,0)*1.5));const le=ss(.9,3.4,a);y+=.25*Math.sin(h_*.9+m.w)*(1-le);const on=h_-onde;if(on>0&&on<4){const dx=x-ondeP.x,dy=y-ondeP.y,q=Math.hypot(dx,dy,z-ondeP.z)+1;const w=12*Math.exp(-Math.pow((q-on*80)/18,2));y+=w;l+=w*.16}
   face(qa,cp[0]*.5-x,0,cp[2]*.5-z);qt.setFromEulerAngles(-9,(m.r-.5)*50,(m.s-.8)*50);qa.mul(qt);face(qb,cp[0]-x,(cp[1]-y)*.4,cp[2]-z);qt.setFromEulerAngles(Math.sin(h_*.5+m.w)*6,Math.sin(h_*.37+m.w)*16,Math.sin(h_*.6+m.w)*5);qb.mul(qt);qt.slerp(qa,qb,le);
   if(cv_>0){const k=cl((cv_-m.r*2.4)/3.9),e=k*k*k;if(k>=1)continue;const an=e*4.5+k*1.2;const X=x*(1-e),Z=(z)*(1-e),c=Math.cos(an),q=Math.sin(an);x=c*X+q*Z;z=-q*X+c*Z;y=mix(y,1.5,e);s*=1-.72*e;l=(l+e*.9)*(1-.66*ss(.35,.95,e));face(qb,-x,1.5-y,-z);qt.slerp(qt.clone(),qb,cl(k*3))}
   {const d=Math.hypot(x-cp[0],y-cp[1],z-cp[2]);s*=ss(9,32,d);l*=mix(.34,1,ss(14,66,d))}D.poserM(0,x,y,z,s,qt,m.id,m.id,l,m.r,.35)}return 0}
 return 0}
function libreM(){const pm=D.poserM.bind(D);D.poserM=(a,x,y,z,s,q,i,j,l,r_,fe=0,ye=0,br=0,om=0)=>{const e=ecarte(x,y,z);if(e){x+=e[0];y+=e[1];z+=e[2];ye=Math.min(1,ye+e[3]*(T_>37&&T_<84?.9:0));l=(l||0)*(1+1.6*e[3]);if(T_>110&&T_<130)l+=.5*e[3]}pm(a,x,y,z,s,q,i,j,l,r_,fe,ye,br,om)}}
// ---- phalènes : attirées par la lumière du dedans, dispersées quand elle ouvre les yeux
const PAP=[];{const r=(s=>()=>(s=(s*69621)%2147483647)/2147483647)(4242);const V=[2081,4390,3924,1888,4114,978,2734,1401,615,268,4840,8040,7100,6400,5200,300];for(let i=0;i<92;i++)PAP.push({i,a:r()*TAU,b:r(),c:r(),r:r(),ty:r()*4|0,t0:84.6+Math.pow(r(),.7)*8.5,s:1.5+r()*1.3,w:r()*TAU,pose:i<15?i:-1})}
const SITE=[[2.3,6.1],[-4.3,1.2],[4.9,-.6],[-2.6,6.9],[.6,8.6],[-5.0,-2.2],[3.1,-6.3],[-1.0,-.4],[5.6,3.9],[-6.0,4.6],[1.9,.9],[-3.0,-5.4],[-.2,5.0],[4.6,8.1],[-4.4,8.8]];let site=null;
function sites(){ // points de pose sur le visage : sommet le plus proche vu de face
 const P=T.P;site=SITE.map(([x,y])=>{let b=0,d=1e9;for(let i=0;i<T.J.nm;i++){if(P[i*3+2]<2)continue;const q=(P[i*3]-x)**2+(P[i*3+1]-y)**2-P[i*3+2]*.02;if(q<d){d=q;b=i}}return b})}
function phalenes(t,inn){const on=t>84.4&&t<103.5;D.ePa.enabled=on;if(!on)return;if(!site)sites();const o=D.iPa;let n=0;const P=T.P,N=T.Nn;for(const m of PAP){const a=t-m.t0;if(a<0)continue;const fuite=cl((t-97.12-m.c*.35)/2.4);
  // vol : spirale qui se resserre, hésitante
  const k=ss(0,5.5,a),R=mix(70,15+9*m.b,k)+2.6*Math.sin(h_*1.7+m.w),an=m.a+(h_-m.t0)*(.55+.5*m.b)*(m.c>.5?1:-1)+.5*Math.sin(h_*.9+m.w),y=mix((m.b-.3)*40,2+(m.r-.45)*17,k)+1.8*Math.sin(h_*2.3+m.w)+.7*Math.sin(h_*5.1+m.w*2);let x=Math.sin(an)*R*.95,z=Math.cos(an)*R*.55+9,Y=y;const h=.05;const dx=Math.cos(an)*(m.c>.5?1:-1),dz=-Math.sin(an)*(m.c>.5?1:-1);
  // l'aile bat vite, par à-coups
  let fl=1.05*Math.sin(h_*31+m.w)*(.75+.25*Math.sin(h_*3+m.w))+.25;v3.set(-dx,-.28-.3*Math.sin(h_*2+m.w),-dz).normalize();m4.setLookAt(Z0,v3,UP);qa.setFromMat4(m4);qb.setFromEulerAngles(30,0,25*Math.sin(h_*1.3+m.w));qa.mul(qb);
  if(m.pose>=0){const ta=t-(m.t0+4.6+m.c*1.6),pz=ss(0,1,cl(ta/.9))*(1-cl(fuite*8));if(pz>0){const v=site[m.pose]*3,nx=N[v],ny=N[v+1],nz=N[v+2];const e=.16+1.2*(1-pz);x=mix(x,P[v]+nx*e,pz);Y=mix(Y,P[v+1]+ny*e,pz);z=mix(z,P[v+2]+nz*e,pz);v3.set(Math.sin(m.w)*.8,1,0);const d=v3.x*nx+v3.y*ny+v3.z*nz;v3.x-=d*nx;v3.y-=d*ny;v3.z-=d*nz;v3.normalize().mulScalar(-1);tmpB.set(nx,ny,nz);m4.setLookAt(Z0,v3,tmpB);qb.setFromMat4(m4);qa.slerp(qa.clone(),qb,pz);fl=mix(fl,.10+.10*Math.max(0,Math.sin(h_*1.9+m.w))**3+.9*pulse(t,m.t0+5.5,.3),pz)}}
  if(fuite>0){const q=Math.hypot(x,Y-1,z)+.1,e=fuite*fuite*(3-2*fuite)*(60+50*m.b);x+=x/q*e;Y+=(Y-1)/q*e+e*.35;z+=Math.abs(z/q)*e*.55;if(fuite>=1)continue}
  const s=m.s*ss(0,1,a);const i=n++*12;o[i]=x;o[i+1]=Y;o[i+2]=z;o[i+3]=s;o[i+4]=qa.x;o[i+5]=qa.y;o[i+6]=qa.z;o[i+7]=qa.w;o[i+8]=m.ty;o[i+9]=fl;o[i+10]=m.b;o[i+11]=0}
 for(let i=n;i<D.NPa;i++)o[i*12+3]=0;D.bPa.setData(o.buffer);D.ePa.mi.instancingCount=Math.max(n,1);D.mPa.setParameter('uInC',[1*inn*1.6,.62*inn*1.6,.30*inn*1.6])}
// ---- nef et voile
function nefVoile(t,L,b,dr){const on=(t>31.9&&t<76.5)||(t>129.9&&t<181.9);D.eNf.enabled=on&&!(t>169.45);if(on){D.mNf.setParameter('uNef',t>129?[1-ss(135.6,142.6,t),1-ss(168,176,t)*.0,0,1]:[0,0,0,0]);D.mNf.setParameter('uBr',L.br);D.mNf.setParameter('uBrC',L.brC);let f=0;if(t<57)for(const h of N1)f=Math.max(f,t>=h?Math.exp(-(t-h)*2.6):0);if(t>=57&&t<64.1)f=.25+.9*dr;if(t>64.2&&t<77)f=(.7+1.1*dr+2*pulse(t,64.24,.8))*(1-ss(71,75,t));D.mNf.setParameter('uFen',f*(t<129?1.9:0));D.mNf.setParameter('uFenC',t>64?[1.3,.05,.035]:[1,.98,.95])}
 // le voile : posé sur la statue, arraché par le cri, rendu le soir
 const a=t>31.36&&t<73.4,s=t>157.5&&t<179.2;D.eVo.enabled=a||s;if(!(a||s))return;const q=D.mVo;q.setParameter('uTete',T.H.data);q.setParameter('uBr',L.br);q.setParameter('uBrC',L.brC);
 if(a){const c=ss(66.3,67.0,t),v=Math.max(0,t-70.7),l=ss(31.36,37,t);q.setParameter('uVo',[mix(20,64,l)+26*c,(.55+.25*Math.sin(h_*.37))*(1+1.5*c)+.35*pulse(t,64.24,1.2),1.0+.5*c,mix(.55,.16,l)*(1-c)]);const w=V([.94,.10,-.34],[.62,.20,.76],c);q.setParameter('uVw',[...w,4.4]);q.setParameter('uVd',[v*v*9+v*6,v*v*7+v*10,v*v*42+v*26])}
 else{const l=ss(157.5,166,t)*(1-ss(176.6,179.2,t)),v=0;q.setParameter('uVo',[58*l+2,.34+.14*Math.sin(h_*.4)+v*.8,.9,.30]);q.setParameter('uVw',[-.90,.06,-.42,-1.6]);q.setParameter('uVd',[0,0,0])}}
// ---- corbeaux
const alea=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};const cp=[0,0,0],cq=[0,0,0];
function vol(s,i,t,o){const a=alea(i),b=alea(i+500),c=alea(i+900),d=alea(i+1300);
 if(s===1){const R=70+75*a,w=(.16+.07*b)*(c>.5?1:-1),g=d*6.283+t*w;o[0]=Math.cos(g)*R;o[1]=24+38*b+5*Math.sin(h_*.5+a*9);o[2]=-85+Math.sin(g)*R*.75;return 1}
 if(s===2){const u=t-(66.55+2.7*a);if(u<0||u>3.6)return 0;const k=u/2.3,f=k*k*(.35+.65*k);const X=(b-.5)*190,Y=6+c*78;o[0]=(b-.5)*16+X*f+7*Math.sin(u*3+d*6.28)*k;o[1]=mix(22+(d-.5)*12,Y,cl(k))+4*Math.sin(u*4+a*20)*k;o[2]=-84+f*265;return Math.min(u*4,1)}
 if(s===3){const u=t-129.98-.5*a*a;if(u<0||u>13)return 0;const g=d*6.283+u*(.5+.4*b)*(c>.5?1:-1)*.6,R=6+u*(9+13*b)+u*u*.5;o[0]=Math.cos(g)*R+u*u*.9;o[1]=-4+u*(3+5.5*c)+u*u*.16;o[2]=Math.sin(g)*R*.8-8-u*u*.9;return Math.min(u*3,1)*(1-cl((u-11)/2))}
 const u=t-154.5,g=u*.42+i*.021*6.283+.8*Math.sin(u*.23+a*2),R=46+22*Math.sin(u*.31+a*1.7)+30*b;o[0]=Math.cos(g)*R*1.25-10;o[1]=27+12*Math.sin(g*2+u*.4)+15*c+4*Math.sin(u*1.1+d*9);o[2]=-62+Math.sin(g)*R*.7;return ss(154.5,158,T_)*(1-ss(171,174.5,T_))}
function corbeaux(t){const s=t>33&&t<66.5?1:t>=66.5&&t<74?2:t>129.97&&t<143.5?3:t>154.5&&t<174.5?4:0;D.eCo.enabled=s>0;if(!s)return;const N=s===1?26:s===2?D.NCo:s===3?110:140,o=D.iCo;let n=0;for(let i=0;i<N;i++){const tv=s===1||s===4?h_:t;let e=vol(s,i,tv,cp);{const q=ecarte(cp[0],cp[1],cp[2],1.3);if(q){cp[0]+=q[0];cp[1]+=q[1];cp[2]+=q[2]}}if(s===1)e*=ss(33+alea(i+70)*14,35+alea(i+70)*14,t)*(1-ss(64.3,66.4,t));if(e<.01)continue;vol(s,i,tv+.06,cq);v3.set(cp[0]-cq[0],(cp[1]-cq[1]),cp[2]-cq[2]);const sp=v3.length()/.06;if(sp<.01)continue;v3.normalize();m4.setLookAt(Z0,v3,UP);qa.setFromMat4(m4);qb.setFromEulerAngles(0,0,(alea(i+40)-.5)*40+18*Math.sin(h_*.9+i));qa.mul(qb);
  const r1=alea(i+210),w=(s===2?15:s===3?12.5:8.2)+3*r1,pl=s===1||s===4?ss(-.1,.5,Math.sin(h_*(.5+.4*r1)+i*1.9)):0,x=t*w+i*2.4,f=Math.sin(x)*.78+.14,g=Math.sin(x-.95)*.95+.05;const k=n++*12;o[k]=cp[0];o[k+1]=cp[1];o[k+2]=cp[2];o[k+3]=e*(s===1?4.4:s===2?4.6:s===3?3.4:3.6)*(.8+.4*r1);o[k+4]=qa.x;o[k+5]=qa.y;o[k+6]=qa.z;o[k+7]=qa.w;o[k+8]=mix(f,.20,pl);o[k+9]=mix(g,.06+.05*Math.sin(h_*3+i),pl);o[k+10]=mix(Math.max(0,Math.cos(x)),.1,pl);o[k+11]=0}
 for(let i=n;i<D.NCo;i++)o[i*12+3]=0;D.bCo.setData(o.buffer);D.eCo.mi.instancingCount=Math.max(n,1);}
// ---- toi, dans la barque
function barqueV(t,dt,L,fl){const on=barq;D.eBa.enabled=on;if(!on)return;const v=Math.hypot(mainV.x,mainV.z);if(v>3){let c=Math.atan2(mainV.x,mainV.z),d=((c-cap+Math.PI*3)%(Math.PI*2))-Math.PI;cap+=d*(1-Math.exp(-dt*1.2))}const e=1.0;D.mBa.setParameter('uBa',[main.x-Math.sin(cap)*.34*e,D.niv+.06*Math.sin(h_*1.3),main.z-Math.cos(cap)*.34*e,cap]);D.mBa.setParameter('uBq',[.05*Math.sin(h_*.9),.03*Math.sin(h_*1.17+1),0,e]);D.mBa.setParameter('uMain',[main.x,main.y-.1,main.z]);D.mBa.setParameter('uFl',L.C*fl>.02?cl(fl):0);D.mBa.setParameter('uBr',L.br);D.mBa.setParameter('uBrC',L.brC);if(h_-sill>1.5||h_<sill){sill=h_;if(v>2.5)D.onde(main.x-Math.sin(cap)*2,main.z-Math.cos(cap)*2,h_,.035)}}
// ---- identités de la statue
const QUI=t=>{let i=-1;for(let k=0;k<7;k++)if(t>=N1[k]-.10)i=k;if(t>=N1[6]){let k=6;for(let b=N1[6]+bt;b<=t+.1&&b<70.8;b+=bt)k++;i=k}return i};let qid=-2,qk=-1;
function identite(t){ // 0 = elle. 1… = les autres
 if(t>=37.8&&t<76){const i=QUI(t),tb=i<0?0:i<7?N1[i]-.10:N1[6]+bt*(i-6)-.1;const k=i<0?0:ss(0,1,(t-tb)/.34);const A=i<=0?null:D.idw[(i*5+2)%24],B=i<0?null:D.idw[((i+1)*5+2)%24];const fin=ss(70.8,76,t);if(i!==qid||k!==qk||fin>0){const w=new Array(24);for(let j=0;j<24;j++)w[j]=mix(A?A[j]:0,B?B[j]:0,k)*(1-fin);T.identite(w,(i<0?0:i===0?k:1)*(1-fin))}qid=i;qk=k}
 else if(qid!==-2){qid=-2}}
// ---- image
// vitesse à l'écran de ce que la caméra regardait : translation, zoom, roulis
let vueA=null,vueB=null;
function elan(){const A=vueA,B=vueB;if(!A||!B||A.n!==B.n||!A.dt)return[[0,0,0,0],[.5,.5]];const X=A.c,pj=S=>{const d=[X[0]-S.p[0],X[1]-S.p[1],X[2]-S.p[2]],o=v=>d[0]*v[0]+d[1]*v[1]+d[2]*v[2],z=Math.max(o(S.F),.1);return[o(S.R)/(z*S.th*S.asp)*.5+.5,o(S.U)/(z*S.th)*.5+.5,z*S.th]},a=pj(A),b=pj(B),h=A.dt,o=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
 return[[cl((a[0]-b[0])/h,-.5,.5),cl((a[1]-b[1])/h,-.5,.5),cl(Math.log(b[2]/a[2])/h,-1.2,1.2),cl(Math.atan2(-o(B.U,A.R),o(B.U,A.U))/h,-.8,.8)],[a[0],a[1]]]}
const tmpA=new pc.Vec3,tmpB=new pc.Vec3,ray=new pc.Vec3;let inn_=0,yaw=0,pit=0,cam_={p:[0,0,60],c:[0,0,0],f:23};
function poserLumieres(L,t,fl){const set=(l,p,c,i,sp)=>{l.setPosition(p[0],p[1],p[2]);l.light.color=new pc.Color(Math.max(c[0],1e-4),Math.max(c[1],1e-4),Math.max(c[2],1e-4));l.light.intensity=Math.max(i,1e-5);if(sp){l.lookAt(0,1,2);l.rotateLocal(90,0,0)}};
 set(Lk,L.K,L.Kc,L.Ki,1);const Cc=t>5&&t<18.2?[1,.83,.66]:[1,.80,.60];set(Lc,[main.x,main.y,main.z],Cc,L.C*fl,0);Lc.lookAt(main.x*.35,main.y*.35+.6,2);Lc.rotateLocal(90,0,0);set(Lr,L.Rp,L.Rc,L.Ri);set(Lf,L.Fp,L.Fc,L.Fi);
 const q=Math.hypot(...L.sun),sd=L.sun.map(x=>x/q);Ls.light.color=new pc.Color(Math.max(L.sunC[0],1e-4),Math.max(L.sunC[1],1e-4),Math.max(L.sunC[2],1e-4));Ls.light.intensity=L.sunC[0]>.01?1:1e-5;Ls.setPosition(sd[0]*60,sd[1]*60,sd[2]*60);Ls.lookAt(0,0,0);Ls.rotateLocal(90,0,0);
 const lp=new Float32Array(16),lc=new Float32Array(12);[[L.K,260,L.Kc,L.Ki],[[main.x,main.y,main.z],90,Cc,L.C*fl],[L.Rp,200,L.Rc,L.Ri],[L.Fp,190,L.Fc,L.Fi]].forEach(([p,r,c,i],k)=>{lp.set([...p,r],k*4);lc.set(c.map(x=>x*i),k*3)});
 for(const m of[...T.mats2,...D.M]){m.setParameter('uLp[0]',lp);m.setParameter('uLc[0]',lc);m.setParameter('uSky',L.sky);m.setParameter('uGnd',L.gnd);m.setParameter('uSun',sd);m.setParameter('uSunC',L.sunC)}
 T.v3('uSky',...L.sky);T.v3('uGnd',...L.gnd);{const k=t>18.2&&t<31?.02:t>97&&t<103?.03:t>140&&t<179?.30*L.nuit+.12*L.soir+.03:t>181.3&&t<183?.42*ss(181.4,181.9,t):0;if(k)for(const q of T.mOeil)q.setParameter('uSky',[L.sky[0]+k,L.sky[1]+k*.97,L.sky[2]+k*.95])}const ld=[main.x,main.y-2,main.z-8];
 T.env([{d:L.K,k:.955,c:L.e0},{d:L.Rp,k:.90,c:L.e1},{d:[0,1,.35],k:.78,c:L.e2},{d:ld,k:.994,c:Cc.map(x=>x*L.C*fl*16)},{d:sd,k:.985,c:L.sunC.map(x=>x*(L.jour+L.soir)*4)}]);return sd}
function image(t,dt){ // t : temps de la musique (<0 : seuil)
 const C=camera(t),L=lumiere(t);T_=t;h_=dec>=0?hz:t;const macK=t>=0&&t<18.21?1:t>103&&t<110.3?ss(103,105.5,t):t>139.88&&t<143.13?1:t>=180.5&&t<186.15?1:0,gros=C.a[2]<24;
 // nouveau plan : on le peint par-dessus l'ancien
 if(C.n!==plan){const lb=C.n>=1000||plan>=1000,q=lb?1.1:KF[C.n][5];if(H&&plan>=0&&q>.05&&(lb||Math.abs(t-KF[C.n][0])<.5))H.passe(Math.max(.30,q*.62),[.35,-.5,2.7,.05,-2.8,1.2][C.n%6],...elan());plan=C.n;if(!moi.tire){moi.az=moi.el=moi.vaz=moi.vel=moi.z=moi.zo=0}}
 {// ta main sur la caméra : toujours un peu, et franchement quand tu tires
  const lib=t>=186.15||t<0||dec>=0,mk=t>5.05&&t<9?mix(.30,1,ss(6.5,9,t)):t>106&&t<110.3?1-ss(106.3,108.2,t):t>178&&t<180.5?1-ss(178.3,179.4,t):t>=180.5&&t<186.15?.35:1,A=gros?9:C.a[2]>130?13:20,B=gros?6:9;
  const k=1-Math.exp(-dt*3.2);moi.pa+=(ptr.x*A-moi.pa)*k;moi.pe+=(ptr.y*B-moi.pe)*k;if(!moi.tire){moi.az+=moi.vaz*dt;moi.el+=moi.vel*dt;const f=Math.exp(-dt*2.4);moi.vaz*=f;moi.vel*=f;if(!lib&&dec<0&&h_-moi.fin>2.6){const d=Math.exp(-dt*.9);moi.az*=d;moi.el*=d;moi.z*=d}}moi.zo+=(moi.z-moi.zo)*(1-Math.exp(-dt*6));moi.el=cl(moi.el,-30,70);moi.z=cl(moi.z,-.75,.5);
  const lim=gros?.34:1,az=(C.a[0]+(moi.pa+moi.az*lim)*mk)*Math.PI/180,rr=C.a[2]*Math.exp(moi.zo*mk*(gros?.5:1));let el=cl(C.a[1]+(moi.pe+moi.el*lim)*mk,-60,88.6)*Math.PI/180;
  if(!macK||macK<1){const mi=D.niv+1.15-C.c[1];if(rr*Math.sin(el)<mi)el=Math.asin(cl(mi/rr,-1,1))}
  C.p=[C.c[0]+rr*Math.sin(az)*Math.cos(el),C.c[1]+rr*Math.sin(el),C.c[2]+rr*Math.cos(az)*Math.cos(el)];C.az=az;
  // on ne traverse ni la pierre ni les colonnes
  if(!gros&&!macK){const q=Math.hypot(C.p[0],C.p[2]);if(q<26&&C.p[1]<16){const k=26/Math.max(q,.1);C.p[0]*=k;C.p[2]*=k}if(t>31.9&&t<76.5||t>129.9&&t<169.45){if(Math.abs(C.p[0])>98)C.p[0]=Math.sign(C.p[0])*98;if(C.p[1]<80)for(const q of D.col){const dx=C.p[0]-q[0],dz=C.p[2]-q[1],ex=q[2]+4.5-Math.abs(dx),ez=q[4]+4.5-Math.abs(dz);if(ex>0&&ez>0){if(ex<ez)C.p[0]+=Math.sign(dx||1)*ex;else C.p[2]+=Math.sign(dz||1)*ez}}}}}
 if(T.H&&macK){const k=macK;for(const n of['p','c']){v3.set(...C[n]);T.H.transformPoint(v3,v3);C[n]=V(C[n],[v3.x,v3.y,v3.z],k)}}
 const b=env(2,t),me=env(1,t),dr=env(3,t),fu=env(0,t);
 // caméra : respiration, parallaxe du regard, secousses
 const dist=Math.hypot(C.p[0]-C.c[0],C.p[1]-C.c[1],C.p[2]-C.c[2]);const sh=(pulse(t,31.36,.35)+pulse(t,64.24,.3)+pulse(t,129.97,.5))*.6+dr*dr*.10*(t>123&&t<130?1:.3);
 const px=C.p[0]+Math.sin(h_*.43)*.004*dist+Math.sin(h_*41)*sh,py=C.p[1]+Math.sin(h_*.37+1)*.004*dist+Math.cos(h_*37)*sh,pz=C.p[2];
 const asp=innerWidth/innerHeight;if(t<0&&asp<1.25)C.c[0]=0;let f=C.f*Math.PI/180,th=Math.tan(f/2);if(asp<1)th*=Math.min(1.9,.95/asp);const vis=asp>1.45?mix(Math.min(1,asp/2.39),1,t<0?1:t<129.97?0:t<156.3?1:1-ss(158,163.5,t)):1;th/=vis;const fv=2*Math.atan(th);cam.setPosition(px,py,pz);cam.lookAt(C.c[0],C.c[1],C.c[2]);if(C.r)cam.rotateLocal(0,0,C.r);cam.camera.fov=fv*180/Math.PI;cam.camera.nearClip=dist<14?.12:2;cam_={p:[px,py,pz],c:C.c,f:fv};
 const wt=cam.getWorldTransform().data;const R=[wt[0],wt[1],wt[2]],U=[wt[4],wt[5],wt[6]],F=[-wt[8],-wt[9],-wt[10]];D.mLac.setParameter('uIrL',[t>178.5&&t<180.5?ss(178.9,180.15,t):0,80,T.pup,C.az]);D.mCiel.setParameter('uCx',R.map(x=>x*th*asp));D.mCiel.setParameter('uCy',U.map(x=>x*th));D.mCiel.setParameter('uCz',F);
 vueB=vueA;vueA={p:[px,py,pz],R,U,F,th,asp,c:C.c.slice(),dt,n:C.n};
 viser([px,py,pz],R,U,F,th,asp,dt,t,gros||macK>0);
 {const c=Math.cos(C.az),k=ss(.15,-.55,c)*(t>18.2?1:0);if(k>0){const h=Math.hypot(F[0],F[2])||1;L.haloD=V(L.haloD,[F[0]/h,.05,F[2]/h],k);if(t<24.79){L.halo=mix(L.halo,.85,k);L.haloC=V(L.haloC,[.34,.115,.030],k);L.Rc=V(L.Rc,[.50,.66,1],k);L.sky=V(L.sky,[.010,.008,.012],k)}else if(t>110&&t<130)L.halo=mix(L.halo,.5,k)}}
 // ta lumière : dans le plan juste devant son visage
 const pl=mix(20,dist*.5,ss(26,18,dist)),dz=Math.max(pz-pl,4);let q=dist>30?cl((dist-21)/dist,.3,.8)*dist:dist*((t>5.05&&t<18.2)||t<0?.78:t>180.4&&t<186.2?.45:.55);q=Math.max(Math.min(q,rai.h-(gros||macK?1.1:8)),1.2);const mx=px+(F[0]+R[0]*ptr.x*th*asp+U[0]*ptr.y*th)*q,my=py+(F[1]+R[1]*ptr.x*th*asp+U[1]*ptr.y*th)*q,mz=pz+(F[2]+R[2]*ptr.x*th*asp+U[2]*ptr.y*th)*q;const loin=(t<0?false:t>18.2&&t<103||t>110.3&&t<139.89||t>143.13&&t<180.5||t>186.15)&&dist>52;barq=loin;let Mx=mx,My=my,Mz=mz;
 const nvx=plan!==planB;planB=plan;if(loin&&!nvx&&barq0){const yb=D.niv+1.95;let bx=main.x,bz=main.z;if(ptr.vu&&eau.w>0){bx=eau.x;bz=eau.z}{const q=Math.hypot(bx,bz+2);if(q<27){bx*=27/q;bz=(bz+2)*27/q-2}}const dx=bx-main.x,dz=bz-main.z,d=Math.hypot(dx,dz),vm=34,k=Math.min(1,vm/Math.max(d*1.3,1e-3));Mx=main.x+dx*k;My=yb;Mz=main.z+dz*k}
 else if(loin){const yb=D.niv+1.95;let bx,bz;if(F[1]<-.45){const k=(yb-py)/Math.min(F[1]+U[1]*ptr.y*th*.0,-.1);bx=px+(F[0]+R[0]*ptr.x*th*asp*.8)*k;bz=pz+F[2]*k-ptr.y*th*Math.abs(py-yb)*.8+((t>149&&t<157)?26:30)}else{const k=dist>120?.50:.46;bx=px+(F[0]+R[0]*ptr.x*th*asp*.85)*dist*(1-k);bz=pz+(F[2]+R[2]*ptr.x*th*asp*.85)*dist*(1-k)-(ptr.y+.15)*16}{const pr=()=>{const X=bx-px,Y=yb-py,Z=bz-pz,d=X*F[0]+Y*F[1]+Z*F[2];return[(X*U[0]+Y*U[1]+Z*U[2])/(d*th),d]};const lim=asp>1.45?-.70*mix(Math.min(1,asp/2.39),1,vis>.99?1:0):-.74;const r0=Math.hypot(F[0],F[2]);for(let i=0;i<14;i++){const[y,d]=pr();if(y>lim&&d>0)break;bx+=F[0]/r0*5;bz+=F[2]/r0*5}}const q=Math.hypot(bx,bz+2);if(q<27){bx*=27/q;bz=(bz+2)*27/q-2}Mx=bx;My=yb;Mz=bz}
 if(barq!==barq0||Math.abs(t-tDer)>.5||(nvx&&loin)){main.set(Mx,My,Mz);barq0=barq}tDer=t;
 if(t>=0&&t<5.05&&T.H){v3.set(1.3+ptr.x*3.6,-3.2+ptr.y*1.6,13.0+ptr.y*1.3+.7*ss(0,5,t));T.H.transformPoint(v3,v3);Mx=v3.x;My=v3.y;Mz=v3.z}
 if(t>=5.05&&t<11.9){const k=1-ss(10.6,11.8,t),a=1.5+ptr.x*3.0,b=.9+ptr.y*2.2,g=-3.3;const X=C.c[0]+R[0]*a+U[0]*b+F[0]*g,Y=C.c[1]+R[1]*a+U[1]*b+F[1]*g,Z=C.c[2]+R[2]*a+U[2]*b+F[2]*g;Mx=mix(Mx,X,k);My=mix(My,Y,k);Mz=mix(Mz,Z,k)}
 mainV.set(Mx-main.x,My-main.y,Mz-main.z).mulScalar(1/Math.max(dt,.008));const kM=1-Math.exp(-dt*(barq?1.5:11));main.x+=(Mx-main.x)*kM;main.y+=(My-main.y)*kM;main.z+=(Mz-main.z)*kM;if(dt===0)main.set(Mx,My,Mz);
 let fl=.90+.07*Math.sin(h_*9.1)*Math.sin(h_*5.3)+.05*Math.sin(h_*23.);
 // vacillements (18-25 s) : noir net sur le temps, et elles avancent
 const VAC=[19.85,21.45,23.1,24.3];let noir=0;if(t>18.2&&t<24.79)for(const v of VAC){const a=t-v+.10;noir=Math.max(noir,.84*ss(-.34,-.06,a)*(1-ss(.02,.30,a))*(.85+.15*Math.sin(a*70)))}fl*=1-noir;L.Ri*=1-noir*.95;L.Fi*=1-noir;L.halo*=1-noir;if(t>18.2&&t<31){const st=Math.max(pulse(t,19.91,.9),pulse(t,21.51,.9),pulse(t,23.16,1.4));L.Fi+=st*.5;L.Fp=[10,20,70];const q=cl(st*1.1);const dos=ss(.15,-.55,Math.cos(C.az));L.Rc=V(L.Rc,V([1,.05,.035],[1,.20,.07],dos),q);L.Ri+=st*3.2;L.Ri*=1-.62*dos}
 if(t>178.9&&t<180.5){const k=1-ss(179.1,180.3,t);for(const x of['Ri','nuit','lumi','halo','gr','Ki','soir','fog','bru','cos'])L[x]*=k;L.sky=V(L.sky,NO,1-k);L.gnd=V(L.gnd,NO,1-k);L.e0=V(L.e0,NO,1-k);L.e1=V(L.e1,NO,1-k);L.sunC=V(L.sunC,NO,1-k)}if(t>181.25&&t<186.15)fl*=t<181.95?1-.55*ss(181.3,181.5,t)*(.5+.5*Math.sin(h_*61))-.45*ss(181.7,181.95,t):0;if(t>=186.15)fl*=ss(186.2,189.2,t);
 if(t>=0&&t<5.0)fl*=ss(.05,1.2,t);
 // obsidienne : les contre-jours battent avec le thème
 if(t>31.3&&t<72){const p=near(N1,t,.5)+pulse(t,31.36,.9)*1.2+pulse(t,32.19,.5)*.5+pulse(t,33.59,.6)*.6;L.Ki*=.62+.5*me+.55*p;L.Ri*=.62+.4*me+.5*p;L.halo*=.7+.8*p*.5+me*.3}
 if(t>104&&t<110.3){const k=1-ss(107.6,109.5,t);L.e0=L.e0.map(x=>x*k);L.e1=L.e1.map(x=>x*k);L.e2=L.e2.map(x=>x*k);fl*=mix(.12,1,k)}
 if(t>125&&t<129.97)L.expo*=1-.42*ss(125,128.5,t);if(t>67.5&&t<69.62){L.expo*=1.7;L.Fp=[0,70,30];L.Fi+=1.8}if(t>64&&t<72){const c=ss(66.45,67.25,t)*(1-ss(70.2,71.4,t));L.Fi+=2.6*c+2*pulse(t,64.24,.5)}if(barq)L.C*=L.barC||1;const sd=poserLumieres(L,t,fl);
 // ---- elle
 let J=Object.assign({},jeu(t));const ouvert=J.ouvre_L||0;yeuxOuverts=ouvert>.5&&!(t>31&&t<97);
 // elle cligne lentement, comme une pierre qui se souvient
 let bl=0;if(yeuxOuverts&&!(t>11.5&&t<18.2)&&!(t>104&&t<110.3)&&!(t>178&&t<187)){const per=5.3,k=Math.floor(h_/per),c=(k+.25+.5*((Math.sin(k*91.7)*43758.5)%1+1)%1)*per;bl=cl(1.15-Math.abs(h_-c)/.26)}bl=Math.max(bl,cl(1.1-Math.abs(h_-cligne-.22)/.24));if(t>11.5&&t<18)bl=Math.max(bl,cl(1.1-Math.abs(t-15.9)/.20));bl=ss(0,1,bl);
 {const q=RECIT.levres;if(q&&dec<0&&t>=q.t&&t<q.t+q.a.length/q.f-.1){const x=(t-q.t)*q.f,i=x|0,a=mix(q.a[i],q.a[i+1],x-i),z=mix(q.s[i],q.s[i+1],x-i),o=a*(1-.55*z),w=.5+.5*Math.sin(h_*9.1);J.jawOpen=(J.jawOpen||0)+.20*o;J.mouthFunnel=.25*o*w;J.mouthPucker=.15*o*w;J.mouthStretch=.15*z*a;J.mouthLowerDown=.22*o*(1-w);J.mouthUpperUp=.10*o}}
 for(const s of['L','R'])J['ouvre_'+s]*=1-bl;if(J.eyeWide)J.eyeWide*=ss(0,.55,J.ouvre_L||0);const sr=pulse(h_,sursaut,.5)*(h_-sursaut<.02?0:1);J.browOuterUp=(J.browOuterUp||0)+sr*.35;
 // regard : elle suit ta lumière, par saccades
 const h=T.H?T.Hi.transformPoint(tmpA.set(main.x,main.y,main.z),tmpB):tmpB.set(0,0,30);let gx=Math.atan2(h.x,h.z-8)*57.3,gy=Math.atan2(h.y-3.5,Math.hypot(h.x,h.z-8))*57.3;const cP=T.Hi?T.Hi.transformPoint(tmpA.set(px,py,pz),ray):ray;const cx_=Math.atan2(cP.x,cP.z-8)*57.3,cy_=Math.atan2(cP.y-3.5,Math.hypot(cP.x,cP.z-8))*57.3;
 let suit=ouvert>.35?1:0;if(t>18.2&&t<31){const k=.5+.5*Math.sin(h_*2.1);gx=mix(gx,cx_,.75)+(t>23&&t<24.79?6*Math.sin(h_*7):0);gy=mix(gy,cy_,.75)}if(t>103&&t<110.3){const k=ss(103,105,t);gx=mix(gx,cx_,k);gy=mix(gy,cy_,k)}if(t>143&&t<160){gx=mix(gx,cx_,.55);gy=mix(gy,cy_,.55)}if(t>180.3&&t<186.1){gx=cx_;gy=cy_}
 gx=cl(gx,-30,30);gy=cl(gy,-20,18);if(Math.hypot(gx-sac.x,gy-sac.y)>1.6||h_>sac.n||h_<sac.n-3){sac.x=gx+Math.sin(h_*77)*.5;sac.y=gy+Math.cos(h_*53)*.4;sac.n=h_+.18+.5*Math.abs(Math.sin(h_*13))}const kg=dt?1-Math.exp(-dt*26):1;T.reg[0]+=(sac.x*suit-T.reg[0])*kg;T.reg[1]+=(sac.y*suit-T.reg[1])*kg;T.verg=cl(3.3/Math.max(h.z-8,8)*57.3*.55,0,9);if(t>106&&t<110.3){const k=1-ss(106.3,108.6,t);T.reg[0]*=k;T.reg[1]*=k;T.verg*=k}
 const ly=T.reg[1]/40;if(ouvert>.3)for(const s of['L','R'])J['ouvre_'+s]*=1+cl(ly*1.2,-.34,.14);
 // pupille : elle réagit vraiment à ta lumière
 const lumP=L.C*fl*cl(1.35-Math.hypot(h.x-T.reg[0]*.1,h.y-3.5,h.z-12)/34)+(L.jour+L.soir)*.7+L.Ki*.18;const pv=t>108.2&&t<110.3?mix(.30,.72,ss(108.2,110,t)):t>11.55&&t<12.8?mix(.72,.30,ss(11.7,12.7,t)):mix(.66,.26,cl(lumP));T.pup+=(pv-T.pup)*(dt?1-Math.exp(-dt*4.5):1);if(t>108.2&&t<110.3)T.pup=pv;if(t>178.5&&t<181.3)T.pup=.40;
 // tête : elle se tourne un peu vers toi
 T.rot.set(0,0,0);T.pos.set(0,0,0);T.W=J;
 T.efface=t<76?0:t<83?ss(76.2,79.8,t):1-ss(89.5,96.6,t);
 const enc=t<24.79?0:t<31.3?ss(24.9,30.7,t)*.90:t<70.8?1:t<79?1-ss(71.5,78.2,t):0;T.set('uEncre',enc);T.set('uVn',t<31?1:.3);
 // braise du dedans
 const coe=x=>{const k=((x/1.15+.06)%1+1)%1;return Math.exp(-Math.pow((k-.08)/.06,2))+.6*Math.exp(-Math.pow((k-.30)/.07,2))};tenu+=((ptr.bas&&t>84&&t<98?1:0)-tenu)*(1-Math.exp(-dt*2));
 let inn=0;if(t>83.5&&t<110.3)inn=(ss(84,90.5,t)*.34+ss(90.5,97.1,t)*.62+tenu*.4)*(.66+.34*coe(h_-84.5))*(1-.82*ss(98.4,101.5,t))+.45*pulse(t,97.1,.9);if(t>123.4&&t<130)inn=Math.pow(cl((t-124.2)/5.6),2)*2.0*(1+.2*dr);if(t>129.9&&t<134)inn=2.4*Math.exp(-(t-129.97)*1.4);T.set('uInt',inn);inn_=inn;T.set('uSang',t<31&&t>24?.5:.12);T.set('uCoul',1);T.set('uT',h_);T.set('uGrain',1);
 // ---- les fissures : l'encre y entre, la lumière en sort, l'or les referme
 {let rr=-9,w=.016,lu=0,or=0,co=[1,.70,.36],O=null;
  if(t>=11.62&&t<24.79){rr=mix(-1.5,3.2,ss(11.62,12.6,t))+1.3*ss(18,24.7,t);w=.011}
  else if(t>=24.79&&t<31.36){rr=mix(4.5,22,ss(24.79,30.4,t));w=.030}
  else if(t>66.3&&t<78){rr=mix(-1,26,ss(66.45,70.6,t));w=.045;lu=(.6+.5*dr)*(1-ss(71,77,t))+.0;co=V([1,.06,.035],[1,.70,.36],ss(73.2,75.9,t))}
  else if(t>=78&&t<110.3){rr=mix(-2,9,ss(84,91,t))+13*ss(91,97.1,t);w=mix(.018,.036,ss(90,97,t));lu=inn*.62+.5*pulse(t,97.1,1.4)+(t>98?.14:0)}
  else if(t>=110.3&&t<129.97){rr=22;w=.032;lu=.16+1.5*Math.pow(cl((t-123.4)/6.5),2)}
  else if(t>=129.97){rr=30;w=mix(.045,.030,ss(130,134,t));or=ss(131,136.5,t);lu=1.2*Math.exp(-(t-129.97)*.8)+.03+(L.soir+L.nuit)*(.10+.05*Math.sin(h_*1.1));if(t>178.5&&t<180.5)lu*=1-ss(179.1,180.2,t);if(t>=180.5&&t<186.15)lu=.04+.55*ss(181.7,182.1,t)*Math.exp(-Math.max(t-182.1,0)*1.0);if(t>=186.15)lu=.05}
  // tes touches ouvrent la pierre, n'importe quand
  T.to.fill(0);for(let i=0;i<4;i++){const q=toucs[i],a=q?h_-q.t:-1;if(a<0||a>9){T.ti[i]=0;continue}T.to.set([q.p.x,q.p.y,q.p.z,gros?1.6+2.6*(1-Math.exp(-a*1.6)):2.2+5.6*(1-Math.exp(-a*1.5))],i*4);T.ti[i]=(1-Math.exp(-a*14))*(1-ss(4.5,9,a))*(1+1.2*Math.exp(-a*3))}T.mMar.setParameter('uTo[0]',T.to);T.mMar.setParameter('uTi',T.ti);
  if(T.ti.some(x=>x>.001)&&w<.026)w=.026;{const k=sur.w*(ptr.bas?1.5:1)*(t<0?0:1)*(t>129.9&&t<157?.45:1);T.mMar.setParameter('uSu',[sur.p.x,sur.p.y,sur.p.z,k])}
  T.v3('uIntC',...co);T.fissures(rr,w,lu,or,O)}
 {T.v3('uFlD',main.x,main.y,main.z);Lc.light.range=dist<30&&t<20?(t<5.05?26:11.5):t>180.4&&t<186.2?13:dist<30?20:barq?170:90;const f=L.C*fl;T.v3('uFlC',f,f*.9,f*.8);T.set('uFlS',cl(f*1.5)*(t>103&&t<111?.6:1)*(dist<60?1:0));T.set('uFoule',t<18.3?ss(14.9,17.4,t)*.95:t>18.2&&t<31?.5:t>100&&t<109.3?.8*ss(100.5,104,t):0);T.set('uPen',t>129.9&&t<157?16:t>31&&t<97?12:8);T.set('uMoite',t>24.8&&t<31?.35:0);
  const lg=t>25.6&&t<31.2?[ss(25.8,28.9,t),ss(26.6,30.2,t),1,0]:t>98.4&&t<104.5?[ss(98.9,102.6,t),ss(100.2,104.6,t),0,1]:[0,0,0,0];T.mMar.setParameter('uLarme',lg)}
 T.maj();
 // ---- décors
 D.set('uT',h_);const avant=D.nL+D.nPr;masques(t,{p:[px,py,pz]});if(!(t>=14.2&&t<31)&&!(t>=37.9&&t<104)&&!(t>=110.3&&t<130))D.debM([px,py,pz]);D.finM();const aM=D.nL>0,aP=D.nPr>0;D.eMas.enabled=aM;D.eMaP.enabled=aP;const fo=(t>14.4&&t<18.21)||(t>100.5&&t<109.4);D.cFo.enabled=fo;if(fo){const e=T.yeux[0].getPosition();D.cFo.setPosition(e.x,e.y,e.z);D.cFo.lookAt(px,py,pz);const w=D.cFo.getWorldTransform().data;T.v3('uFoX',w[0],w[1],w[2]);T.v3('uFoY',w[4],w[5],w[6]);T.v3('uFoZ',-w[8],-w[9],-w[10])}const yx=t<31||(t>64.2&&t<80);D.eYe.enabled=aM&&yx;D.eYP.enabled=aP&&yx;const lan=t>110.3&&t<130?ss(110.3,112,t)*(.85+.30*dr+.18*b):0;D.eMir.enabled=false;D.eHal[0].enabled=lan>0;D.eHal[1].enabled=false;D.set('uLan',lan);D.mMas.setParameter('uBr',L.br);D.mMas.setParameter('uBrC',L.brC);D.mYeu.setParameter('uBr',L.br);D.mYeu.setParameter('uBrC',L.brC);D.mMas.setParameter('uOmb',t<31&&t>18.2?.35:0);const po=t>84&&t<104?mix(1,.26,ss(84,87,t)):t<18.2?2.6:t<31?.20+.55*(1-noir)*Math.max(pulse(t,19.91,.8),pulse(t,21.51,.8),pulse(t,23.16,1.3)):1;D.mMas.setParameter('uPorc',po);D.mYeu.setParameter('uPorc',t<18.2?2.6:t<31?Math.max(po*1.3,.42*(1-noir*.5)):1.1);
 phalenes(t,inn);D.mCo.setParameter('uBr',L.br);D.mCo.setParameter('uBrC',L.brC);
 {const on=t>62.9&&t<79;D.eNo.enabled=on;if(on){const c=t>66.3?ss(66.45,67.25,t)*(1-ss(70.4,71.4,t)*.35):0;const as=ss(62.9,64.15,t),f=t>71.4?t-71.4:0;const k=GE*(.72+.28*as)*(1+.05*pulse(t,64.24,.5));D.mNo.setParameter('uGe',[0,GY-f*f*3.4-(1-as)*26,GZ+c*10+6*ss(64.2,66.4,t),k]);D.mNo.setParameter('uCri',c);D.mNo.setParameter('uBrz',(t>64.2?.5+.5*c+1.2*pulse(t,64.24,.6)+.35*dr:0)*Math.exp(-f*.7));D.mNo.setParameter('uBr',L.br);D.mNo.setParameter('uBrC',L.brC)}}
 nefVoile(t,L,b,dr);barqueV(t,dt,L,fl);D.mCiel.setParameter('uCos',L.cos);corbeaux(t);
 // ---- l'envers
 {const fo=foudre(t);for(const q of[D.mCiel,D.mLac]){q.setParameter('uEnv',L.env)}D.mCiel.setParameter('uEnvH',L.envH);D.mCiel.setParameter('uFou',fo);
  // ses yeux sous l'eau : ouverts quand elle dort
  const od=t<0?0:t<5.05?ss(3.0,3.9,t)*(1-.8*pulse(t,3.45,.10)):t>31.6&&t<64?.34+.5*dr+.5*fo[1]:t>72&&t<84?.55*(1-ss(82,84,t)):0;const k=od*(t>170?.55:1),e=D.eRy;e.enabled=k>.01;if(e.enabled){const a=T.yeux[0].getPosition(),c=T.yeux[1].getPosition(),w=t>170?4.2:4.2;D.mRy.setParameter('uLuP[0]',new Float32Array([a.x,a.y,a.z+1.5,w,c.x,c.y,c.z+1.5,w,0,0,0,0,0,0,0,0]));D.mRy.setParameter('uLuC',t>170?[2.2*k,1.25*k,.45*k]:[3.4*k,.50*k,.36*k])}}
 // ---- eau
 const macro_=(t>=0&&t<18.21)||(t>103.2&&t<110.3)||(t>139.88&&t<143.13)||(t>=180.5&&t<186.15),lac=!macro_&&L.lac>.5;D.eLac.enabled=lac;D.cRef.enabled=lac;D.tailleRef(H?H.S.width:cv.width,H?H.S.height:cv.height);{const q=D.mLac;q.setParameter('uBr',L.br*.8+.0012);q.setParameter('uBrC',L.brC);q.setParameter('uHou',L.hou*(t>66&&t<72?1.8:1));q.setParameter('uRefK',t>110&&t<130?.62:1)}D.mLac.setParameter('uPail',L.jour+L.soir*.8);D.eBr.enabled=lac&&L.bru>.02;D.mBr.setParameter('uBru',L.bru*(1-noir));D.mBr.setParameter('uBruC',L.bruC);
 D.mCiel.setParameter('uJour',L.jour);D.mCiel.setParameter('uNuit',L.nuit);D.mCiel.setParameter('uSoir',L.soir);D.mCiel.setParameter('uHalo',L.halo*(1-L.jour));D.mCiel.setParameter('uHaloD',L.haloD);D.mCiel.setParameter('uHaloC',L.haloC);D.mCiel.setParameter('uGal',0);D.mCiel.setParameter('uEau',0);
 // floraison
 let ec=0;if(t>=136.3){ec=.0;const n=ECL.length;for(let i=0;i<n;i++)ec+=ss(0,.55,t-ECL[i]+.05)*(i<9?.052:.072);ec=Math.min(ec,1.02)}if(t>178.8)ec*=1-ss(178.9,180.35,t);const bat=t>143&&t<163?dr*.8+b*.35:0;D.eFl.enabled=ec>0;D.set('uEcl',ec);D.set('uBat',bat);D.mFl.setParameter('uTete',T.H.data);D.mFl.setParameter('uVent',t>129?1:.4);D.mFl.setParameter('uMain',sur.w>.3?[sur.p.x,sur.p.y,sur.p.z]:[eau.x,D.niv+.3,eau.z]);D.mFl.setParameter('uLumi',L.lumi*(1+.25*Math.sin(h_*1.7)));D.mFl.setParameter('uSouf',0);
 const on=h_-onde,pe=(t>143?ss(143,145.5,t)*.42:0)*(1-ss(163,171,t)*.86)*(t>182&&t<187?1-ss(182,182.5,t):1);D.ePe.enabled=pe>.01;D.mPe.setParameter('uPet',pe);D.mPe.setParameter('uSerre',t>143?mix(.35,1,out((t-143)/3))*(1+(on>0&&on<3?.25*Math.sin(Math.min(on*2,Math.PI))*Math.exp(-on):0)):1);D.mPe.setParameter('uAsc',t<163?1:-.45);D.mPe.setParameter('uBraise',L.lumi*1.5);
 D.mGr.setParameter('uGr',L.gr);D.mGr.setParameter('uGrT',L.grT);D.mGr.setParameter('uGrC',L.grC);D.mGr.setParameter('uAsc',L.asc);D.mGr.setParameter('uConv',t>123.4&&t<130?cl((t-123.4)/6.3):0);D.mGr.setParameter('uCen',[0,1.5,3]);D.mGr.setParameter('uPixel',2*th/(H?H.S.height:cv.height));D.eGr.enabled=L.gr>.01&&!macro_;
 const fV=L.C*fl;D.eFm.enabled=fV>.02&&!macro_;D.mFm.setParameter('uMain',[main.x,main.y,main.z]);D.mFm.setParameter('uFt',barq?Math.max(.62,dist*.0052):dist<30?cl(dist*.05,.5,1.6):cl(dist*.052,1.6,4.6));D.mFm.setParameter('uFl',cl(fV*(t<0?1:t<31||t>169?1:.55)));D.mFm.setParameter('uFv',[cl(-mainV.x*.006,-.55,.55)+(t>181.35&&t<182.2?-1.5*ss(181.35,181.6,t):0),0]);
 // regard de lumière
 const ray_=t>96.9&&t<103.5?Math.max(0,pulse(t,97.15,1.25)*1.4*(t>97.1?1:0)-.24):0;D.eRg.forEach((e,i)=>{e.enabled=ray_>.01;if(e.enabled){e.setPosition(T.yeux[i].getPosition());const qq=T.yeux[i].getRotation();e.setRotation(qq);e.setLocalScale(1.0,1.0,1.0)}});if(t>64.2&&t<72){const c=t>66.3?ss(66.45,67.25,t):0,k=(.35*ss(64.2,64.6,t)+.9*pulse(t,64.24,.6)+.45*c)*(1-ss(70.6,71.6,t));const bz=GZ+c*10+6*ss(64.2,66.4,t),q=k*(1+.15*Math.sin(h_*13));D.eLu.enabled=true;D.mLu.setParameter('uLuP[0]',new Float32Array([3.35*GE,3.45*GE+GY,bz+8.4*GE,46,-3.35*GE,3.45*GE+GY,bz+8.4*GE,46,0,(-4.6-2*c)*GE+GY,bz+8.5*GE,70*c,0,0,0,0]));D.mLu.setParameter('uLuC',[1.7*q,.085*q,.05*q]);D.mRg.setParameter('uRay',0)}else{D.eLu.enabled=false;D.mRg.setParameter('uRay',ray_);D.mRg.setParameter('uRayC',[1,.60,.26])}T.set('uIris',ray_*.9);
 // ---- objectif
 const eclair=t>129.3&&t<133.5?(t<129.97?Math.pow(cl((t-129.3)/.67),3)*9:9*Math.exp(-(t-129.97)*2.3)):0;
 let nr=0;if(t>=0&&t<2)nr=1-ss(.05,1.6,t);if(t>30.4&&t<31.36)nr=.90*ss(30.5,31.25,t);if(t>110.02&&t<110.3)nr=ss(110.02,110.2,t);if(t>=110.3&&t<111.3)nr=1-ss(110.3,111.3,t);
 voile.style.opacity=eclair>0?cl(eclair*.55):0;voile.style.background='#fff3e2';const ob=nr>0?1-nr:1;cf.grading.brightness=Math.max(ob*L.expo*(1+eclair*.35),.0001);cf.grading.saturation=L.sat;cf.grading.contrast=1.0;
 cf.bloom.intensity=.012+.022*cl(inn*.5)+.014*lan+.008*L.jour+.012*L.lumi;cf.dof.enabled=!Q.has('nodof')&&!mob&&!eco;const foc=macro_?dist*1.0:dist<30?dist:Math.max(dist-9,6);cf.dof.focusDistance=t>57&&t<78?dist:foc;cf.dof.focusRange=macro_?1.5:t>110&&t<130?60:t>31&&t<84?26:12;cf.dof.blurRadius=macro_?4.5:t>110&&t<130?2.4:3.6;cf.vignette.intensity=.80;cf.vignette.inner=.42;cf.vignette.outer=1.25;cf.vignette.curvature=.8;cf.fringing.intensity=macro_?4:1.6+near(TAMB,t,.2)*5*(t>110&&t<130?1:0)+5*pulse(t,64.24,.3);
 {const g=cf.volumetricFog,on=L.fog>.02&&!macro_&&noir<.5;g.enabled=!mob&&!eco&&!Q.has('nofog');if(!on)g.intensity=0;else{g.light=Ls.light;g.density=.0022;g.extinction=.45;g.intensity=L.fog;g.tint.set(...L.fogC);g.heightBase=D.niv+14;g.heightFalloff=.014;g.anisotropy=.72;g.ambientIntensity=0;g.maxDistance=340;g.steps=32;g.scale=.5}}
{const S=dev.scope,q=(k,v)=>S.resolve(k).setValue(v);const sd2=L.sun,m=Math.hypot(...sd2),W=sd2.map(x=>x/m),z=W[0]*F[0]+W[1]*F[1]+W[2]*F[2],sx=(W[0]*R[0]+W[1]*R[1]+W[2]*R[2])/Math.max(z,.01)/(th*asp),sy=(W[0]*U[0]+W[1]*U[1]+W[2]*U[2])/Math.max(z,.01)/th;
  const ry=(L.jour*.85+L.soir*.9)*cl(z*2)*(1-ss(1.3,2.4,Math.max(Math.abs(sx),Math.abs(sy))))*(t>149.6&&t<156.3?0:1);
  const st=(t>64&&t<72?.55:0)+1.1*pulse(t,97.12,1.2)*(t>97?1:0)+(t>129.3&&t<132?.8*Math.exp(-Math.abs(t-129.97)*2):0)+(t>123&&t<129.9?.35:0)+(t<0||t>169||t<31?.10:0);
  q('uQa',[L.hl,L.df,ry,st]);q('uQb',[sx*.5+.5,sy*.5+.5,2,asp]);if(H){H.taille();H.pret=true;H.vis=vis;H.lu=V(H.lu,t<0?[1,.62,.24]:t>31.3&&t<72?[1.35,.42,.20]:t>129.9&&t<156.3?[.95,.20,.06]:t>156.3&&t<169.4?[1.2,.80,.35]:[1,.62,.24],1-Math.exp(-dt*4));H.geste(ptr.tx*.5+.5,ptr.ty*.5+.5,dt,ptr.vu&&ptr.bas?1:0);{const j=t>129.97&&t<149.7;if(j!==jourC){jourC=j;document.body.classList.toggle('jour',j)}}H.co=L.co||[.38,.42,.36,.6];const dc=Math.floor(h_*73/60*2);H.gr=((dc*.6180339)%1+1)%1;H.R=macro_?6.4:t>57&&t<78?5.6:t>110&&t<129.9?6.2:8.;H.actif+=(huile-H.actif)*(1-Math.exp(-dt*3));H.ob.fill(0);if(T&&T.efface<.5&&!(t>31&&t<97))T.yeux.forEach((e,i)=>{if(!e.enabled)return;const p=e.getPosition(),w=e.getRotation().transformVector(tmpA.set(0,0,T.Ry*.86),tmpB),X=p.x+w.x-px,Y=p.y+w.y-py,Z=p.z+w.z-pz,d=X*F[0]+Y*F[1]+Z*F[2];if(d<.5)return;H.ob.set([(X*R[0]+Y*R[1]+Z*R[2])/(d*th*asp)*.5+.5,(X*U[0]+Y*U[1]+Z*U[2])/(d*th)*.5+.5,T.Ry*.46/(d*th)*.5,ss(.12,.4,T.W['ouvre_'+'LR'[i]]||0)],i*4)});if(T&&!macro_&&dist>24){const p=T.H.transformPoint(tmpA.set(0,1,9),tmpB),X=p.x-px,Y=p.y-py,Z=p.z-pz,d=X*F[0]+Y*F[1]+Z*F[2];if(d>1)H.ob.set([(X*R[0]+Y*R[1]+Z*R[2])/(d*th*asp)*.5+.5,(X*U[0]+Y*U[1]+Z*U[2])/(d*th)*.5+.5,9/(d*th)*.5,.72],8)}if(t>179.2&&t<180.5)H.ob.set([.5,.5,80/((py-D.niv)*th)*.5,ss(179.4,180.4,t)],8)}q('uQc',[H&&H.actif?L.gn*.25:L.gn,L.ct,(h_*24|0)%997,.012]);q('uQd',[Math.max(1,(H?H.S.height:cv.height)/1000),0,0,0]);q('uQs',L.ts);q('uQh',L.tl)}
 cf.update();
 // aide, fin
 const ai=t<0||dec>=0?'':t>6.6&&t<10.6?(mob?'glisse ton doigt, tu portes la lumière':'bouge, tu portes la lumière'):t>19.2&&t<23.6?'tire l’image pour tourner autour d’elle':t>46&&t<50.5?'ils fuient ta main':t>86.5&&t<94?'touche-la, maintiens pour la réchauffer':t>117.5&&t<121.5?'écarte les lanternes':t>144.5&&t<149?'touche-la':t>200.4&&t<213?(mob?'touche les flèches pour changer de décor':'change de décor avec les flèches, reste autant que tu veux'):'';if(ai!==aide.dataset.t){aide.dataset.t=ai;aide.classList.toggle('vu',!!ai);if(ai)aide.textContent=ai}
 {let n='';if(txt&&t>=0&&dec<0)for(const[a,d,x]of RECIT.lignes)if(t>a&&t<a+Math.max(d+.5,1.7)){n=x}if(n!==dit.dataset.t){dit.dataset.t=n;dit.classList.toggle('vu',!!n);if(n)dit.textContent=n}}
 if(dec<0&&t>186.6&&AC&&!src.s)suite(AC.currentTime,3);{const g=t0<0||dec>=0?'':t>.45&&t<3.3?'gd':t>188.2&&t<193.4?'ga':t>194.3&&t<198.2?'gb':'';if(g!==gen){gen=g;for(const k of['gd','ga','gb']){const e=$(k);if(e)e.classList.toggle('vu',k===g)}}}if(t>199.4&&!libre){libre=true;document.body.classList.add('fin','libre');$('dn').textContent=DEC[0][0]}}
const voile=$('v'),aide=$('a'),dit=$('n');let txt=!RECIT.voix,gen='';
let deb=0,lent=0,finChauffe,ess=0,mes=[],dern=0;const chaud=new Promise(r=>finChauffe=r);
// toutes les scènes passent une fois devant l'objectif avant que le rideau s'ouvre : plus rien à préparer pendant le film
const chauffe=[-20,.5,3.4,7,10,13,16.5,18.6,20.4,22.2,24.2,25.6,27.6,29.5,30.8,32,33.5,36,39,43,46,52,55,59,63.5,64.4,66.9,68.5,70.2,72.8,75,77,79.5,86,90,94,97.3,99.5,102,104.5,107,109.6,110.6,113,118,122,125,128,129.7,130.2,133,137.6,141,143.4,146,148.8,150.5,155,157,161,164,168,170,175,178.4,179.6,180.3,180.7,181.8,183.5,187,-20],essai=[28,58,66.5,95,120,133,146,166,170];if(window.__test&&!Q.has('chaud'))chauffe.splice(1,chauffe.length-2);
function boucle(dt){
 if(chauffe.length){const c=chauffe.shift();if(H){H.niv=chauffe.length%3;if(chauffe.length%2&&H.pret)H.passe(.5,1)}image(c<0?-30:c,.016);if(!deb)deb=performance.now();if(performance.now()-deb>25000)chauffe.length=0;if(!chauffe.length){deb=0;if(H){H.niv=0;H.tr=1}if(prep<1){prep=1;taille()}}return}
 if(finChauffe&&!window.__test){ // mesure réelle de la machine, scène lourde par scène lourde
  const n=performance.now(),d=n-dern;dern=n;if(!ess)deb=n;const k=ess%9;if(k>2)mes.push(d);const tard=n-deb>6500;image(essai[(ess/9|0)%essai.length],.016);ess++;
  if(ess%81===0||tard){mes.sort((a,b)=>a-b);const m=mes[mes.length*.7|0];mes=[];if(m>21&&ech>.45&&!document.hidden){H.niv=1;ech*=m>60?.5:m>34?.72:.85;ech=Math.max(ech,.42);if(ech<.62)eco=true;taille();if(!tard&&ess<324)return}finChauffe();finChauffe=null;plan=-1}return}
 if(finChauffe){finChauffe();finChauffe=null;plan=-1}
 dt=Math.min(dt,.1);const k=1-Math.exp(-dt*15);if(!ptr.vu){const s=app._tt=(app._tt||0)+dt;ptr.tx=.30*Math.sin(s*.45)+.05;ptr.ty=.10+.28*Math.sin(s*.33+1)}ptr.x+=(ptr.tx-ptr.x)*k;ptr.y+=(ptr.ty-ptr.y)*k;let t=temps();if(t0>=0&&!horl)faux+=dt;hz=t;ecoute(dt);if(dec>=0)t=ou();if(t0<0){app._s=(app._s||0)+dt;t=-60+((app._s*1)%59)}
 if(!window.__test){lent=lent*.97+(dt>.028?1:0)*.03;if(lent>.7&&H.niv<2){H.niv++;lent=0}}
 image(t,dt)}
window.eclore={get huile(){return H},decor:(k,h)=>{t0=0;horl=null;if(h)faux=h;decor(k);if(k<0)dec=-1},DEC,moi,lache,aller:(t,x,y,bas)=>{dec=-1;t0=0;horl=null;faux=t;if(x!==undefined){ptr.tx=ptr.x=x;ptr.ty=ptr.y=y;ptr.vu=1}ptr.bas=!!bas;document.body.classList.add('dedans')},image,get T(){return T},get D(){return D},ptr,temps,app,camP:()=>{const p=cam.getPosition();return[p.x,p.y,p.z].map(x=>Math.round(x))},get cf(){return cf},toucher};
(async()=>{try{taille();const son_=charger();const[iris,scl,mm,mo,bS,b3,b4]=await Promise.all([img('iris.webp'),img('sclere.webp'),img('masque_m.webp'),img('papillon.webp'),bin('statue.bin'),bin('masques.bin'),bin('fleurs.bin')]);
 const plat=new pc.Texture(dev,{name:'plat',width:1,height:1,format:pc.PIXELFORMAT_RGBA8,mipmaps:false,levels:[new Uint8Array([128,128,255,255])]});
 T=new Statue(app,bS,{iris,scl,plat});{const n=T.V0.length,P=T.P=new Float32Array(n),N=T.Nn=new Float32Array(n),h=T.H.data;for(let i=0;i<n;i+=3){const x=T.V0[i],y=T.V0[i+1],z=T.V0[i+2],a=T.N0[i],b=T.N0[i+1],c=T.N0[i+2];P[i]=h[0]*x+h[4]*y+h[8]*z+h[12];P[i+1]=h[1]*x+h[5]*y+h[9]*z+h[13];P[i+2]=h[2]*x+h[6]*y+h[10]*z+h[14];N[i]=h[0]*a+h[4]*b+h[8]*c;N[i+1]=h[1]*a+h[5]*b+h[9]*c;N[i+2]=h[2]*a+h[6]*b+h[10]*c}}D=new Decor(app,b3,b4,T,mm,mo);D.mLac.setParameter('uIrT',iris);libreM();cur=$('cu');
 cam=new pc.Entity();cam.addComponent('camera',{clearColor:new pc.Color(0,0,0,1),fov:23,nearClip:2,farClip:900});app.root.addChild(cam);D.reflet(cam);{const ok=new Set,f=k=>ok.has(k)||k.projection===pc.PROJECTION_ORTHOGRAPHIC;for(const e of[D.eMas,D.eMaP,D.eNo,D.eNf]){e.mi.cull=true;e.mi.isVisibleFunc=f}D._cams=ok;ok.add(cam.camera.camera);ok.add(D.cRef.camera.camera)}D.camOeil(T.mOeil);D._cams.add(D.cFo.camera.camera);if(mob)D.NPm=10;
 const lu=(type,range,o)=>{const e=new pc.Entity();e.addComponent('light',Object.assign({type,range,intensity:1e-5,falloffMode:pc.LIGHTFALLOFF_LINEAR,castShadows:false},o));app.root.addChild(e);return e};
 const sh=mob?{castShadows:true,shadowType:pc.SHADOW_PCF5_32F,shadowResolution:1024,shadowBias:.14,normalOffsetBias:.12}:{castShadows:true,shadowType:pc.SHADOW_PCF5_32F,shadowResolution:2048,shadowBias:.14,normalOffsetBias:.12};if(Q.has('pcf')||(window.__test&&!Q.has('pcss')))Object.assign(sh,{shadowType:pc.SHADOW_PCF5_32F});
 Lk=lu('spot',260,{...sh,innerConeAngle:14,outerConeAngle:24});Lc=lu('spot',90,{...sh,innerConeAngle:58,outerConeAngle:80,shadowBias:.2});Lr=lu('omni',200);Lf=lu('omni',190);Ls=lu('directional',200,{castShadows:true,shadowType:pc.SHADOW_PCF5_32F,shadowResolution:2048,shadowDistance:190,shadowBias:.18,normalOffsetBias:.14});
 H=new Huile(app,mob);cam.camera.renderTarget=H.S;cf=new pc.CameraFrame(app,cam.camera);{const C=pc.ShaderChunks.get(dev,'glsl');let x=C.get('composePS');const a='result = toneMap(',k=x.lastIndexOf(a);x=x.slice(0,k)+POST1+x.slice(k);C.set('composePS',x);C.set('composeDeclarationsPS',POST0);C.set('composeMainEndPS',POST2)}cf.rendering.renderFormats=[pc.PIXELFORMAT_RGBA16F,pc.PIXELFORMAT_RG11B10F];cf.rendering.samples=mob?2:4;cf.rendering.toneMapping=pc.TONEMAP_ACES2;cf.rendering.sharpness=.25;cf.bloom.blurLevel=14;cf.grading.enabled=true;cf.fringing.intensity=2;cf.dof.enabled=!mob;cf.dof.nearBlur=false;cf.dof.highQuality=true;cf.dof.blurRings=4;cf.dof.blurRingPoints=5;cf.volumetricFog.light=Ls.light;cf.enabled=true;cf.update();
 app.on('update',boucle);app.start();addEventListener('resize',taille);await son_;await chaud;pret=true;window.pret=1;setTimeout(()=>bin('suite.mp3').then(b=>new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,48000,48000).decodeAudioData(b)).then(x=>{buf.suite=x}).catch(()=>{}),1500);$('go').textContent='Entrer';document.body.classList.add('pret')}catch(e){console.error(e);$('go').textContent='La scène ne peut pas s\u2019afficher sur cet appareil'}})();
$('dg').onclick=()=>decor((dec<0?0:dec)-1);$('dd').onclick=()=>decor((dec<0?0:dec)+1);$('de').onclick=()=>decor(dec<0?1:dec+1);addEventListener('keydown',e=>{if(!libre||e.altKey||e.metaKey||e.ctrlKey)return;if(e.key==='ArrowRight'){decor((dec<0?0:dec)+1);e.preventDefault()}else if(e.key==='ArrowLeft'){decor((dec<0?0:dec)-1);e.preventDefault()}});
$('go').onclick=entrer;$('re').onclick=recommencer;$('ns').onclick=()=>{muet=!muet;if(G)G.gain.value=muet?0:1;$('ns').textContent=muet?'Son coupé':'Son'};$('tx').textContent=txt?'Texte':'Sans texte';$('tx').onclick=()=>{txt=!txt;$('tx').textContent=txt?'Texte':'Sans texte'};$('pe').onclick=()=>{huile=huile?0:1;$('pe').textContent=huile?'Peinture':'Sans peinture'};$('fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();
document.addEventListener('visibilitychange',()=>{if(AC){document.hidden?AC.suspend():AC.resume()}});
})();
