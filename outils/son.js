/* LE SON — la musique tourne en fond ; quand on brasse l'encre elle ralentit comme une bande qu'on retient, et l'encre a sa propre voix.
   Rien n'est préenregistré pour l'encre : un souffle d'eau, des bulles accordées sur la musique (do / sol) et de petits grains
   prélevés dans la musique elle-même, tous pilotés par la vitesse, la position et l'élan du geste. */
(function(){
var root=document.documentElement,b=document.getElementById('sonBtn'),AC=window.AudioContext||window.webkitAudioContext;
if(!b)return;if(!AC||!window.fetch){b.hidden=true;return;}
var URL_='assets/son-ambiance.mp3',L0=.12,L=82.48827,veut=true,ctx=null,brut=null,buf=null,src=null,N={},pret=false,parti=false,audible=false,raf=0,t0=0;
try{veut=localStorage.getItem('sayki-son')!=='0';}catch(e){}
function cfg(k,d){var c=window.FLUX&&FLUX.cfg;return c&&c[k]!=null?+c[k]:d;}
function va(p,v,tau){p.setTargetAtTime(v,ctx.currentTime,tau);}
/* le fichier est préparé en silence une fois la page chargée */
function charger(){return brut||(brut=fetch(URL_).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).catch(function(e){brut=null;throw e;}));}
addEventListener('load',function(){var c=navigator.connection;if(veut&&!(c&&c.saveData))setTimeout(function(){charger().catch(function(){});},2500);});
function noeuds(){
  N.mas=ctx.createGain();N.mas.gain.value=0;var lim=ctx.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=6;lim.attack.value=.004;lim.release.value=.2;N.mas.connect(lim);lim.connect(ctx.destination);
  N.duck=ctx.createGain();N.duck.connect(N.mas);
  N.fil=ctx.createBiquadFilter();N.fil.type='lowpass';N.fil.frequency.value=16000;N.fil.Q.value=.3;N.mus=ctx.createGain();N.mus.gain.value=.5;N.fil.connect(N.mus);N.mus.connect(N.duck);
  N.enc=ctx.createGain();N.enc.gain.value=1;N.enc.connect(N.duck);
  /* l'espace : une réverbération douce, fabriquée ici */
  var sr=ctx.sampleRate,n=Math.floor(sr*1.9),ir=ctx.createBuffer(2,n,sr);for(var c=0;c<2;c++){var d=ir.getChannelData(c),y=0;for(var i=0;i<n;i++){var u=i/n;y+=((Math.random()*2-1)-y)*(.42-.34*u);d[i]=y*Math.pow(1-u,2.6)*Math.min(1,i/(sr*.012));}}
  N.rev=ctx.createConvolver();N.rev.buffer=ir;N.env=ctx.createGain();N.env.gain.value=.55;N.env.connect(N.rev);N.rev.connect(N.enc);
  /* le souffle de l'eau : bruit doux, filtré par le geste */
  var m=Math.floor(sr*3),Xf=Math.floor(sr*.25),bb=ctx.createBuffer(1,m,sr),q=bb.getChannelData(0),a=0,z=0;for(i=0;i<m+Xf;i++){var w=Math.random()*2-1;a=.985*a+w*.12;z=.9*z+w*.25;var h=(a+z)*.5;if(i<m)q[i]=i<Xf?h*Math.sqrt(i/Xf):h;else q[i-m]+=h*Math.sqrt(1-(i-m)/Xf);}
  N.br=ctx.createBufferSource();N.br.buffer=bb;N.br.loop=true;N.bp=ctx.createBiquadFilter();N.bp.type='bandpass';N.bp.Q.value=3.2;N.bp.frequency.value=260;N.bp2=ctx.createBiquadFilter();N.bp2.type='bandpass';N.bp2.Q.value=6;N.bp2.frequency.value=700;
  N.g1=ctx.createGain();N.g1.gain.value=0;N.g2=ctx.createGain();N.g2.gain.value=0;N.pan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  N.br.connect(N.bp);N.br.connect(N.bp2);N.bp.connect(N.g1);N.bp2.connect(N.g2);N.g1.connect(N.pan);N.g2.connect(N.pan);N.pan.connect(N.enc);N.pan.connect(N.env);N.br.start();
}
function lancer(){if(src||!buf)return;src=ctx.createBufferSource();src.buffer=buf;src.loop=true;src.loopStart=L0;src.loopEnd=L0+L;src.playbackRate.value=.62;src.connect(N.fil);src.start(0,L0);t0=ctx.currentTime;}
/* mettre / couper : la bande reprend de la vitesse, ou s'arrête en ralentissant */
function monter(){audible=true;peindre();va(N.mas.gain,1,1.1);if(src)va(src.playbackRate,1,.5);}
function demarrer(){
  if(!ctx){ctx=new AC();noeuds();ctx.onstatechange=function(){if(ctx.state==='running'&&veut)entrer();};}
  var p=ctx.resume();if(p&&p.then)p.then(entrer,function(){});if(ctx.state==='running')entrer();
  if(!pret){pret=true;charger().then(function(x){return new Promise(function(ok,non){var r=ctx.decodeAudioData(x.slice(0),ok,non);if(r&&r.catch)r.catch(non);});}).then(function(x){buf=x;brut=null;parti=false;entrer();}).catch(function(){pret=false;});}
}
function entrer(){if(!veut||parti||!ctx||ctx.state!=='running')return;if(!buf)return;parti=true;lancer();monter();boucle();}
function couper(){veut=false;parti=false;audible=false;memo();peindre();if(!ctx)return;va(N.mas.gain,0,.35);if(src)va(src.playbackRate,.45,.45);setTimeout(function(){if(!veut&&ctx)ctx.suspend();},1900);}
function memo(){try{localStorage.setItem('sayki-son',veut?'1':'0');}catch(e){}}
function peindre(){root.classList.toggle('son-on',audible);b.setAttribute('aria-pressed',audible);var t=audible?'Couper la musique':'Mettre la musique';b.setAttribute('aria-label',t);b.title=t;}
b.addEventListener('click',function(){if(audible){couper();return;}veut=true;memo();b.classList.add('attend');setTimeout(function(){b.classList.remove('attend');},4000);demarrer();});
/* les navigateurs n'autorisent le son qu'après un premier clic ou toucher : la musique entre à ce moment-là */
function geste(e){if(!veut||audible||(e.target.closest&&e.target.closest('#sonBtn')))return;demarrer();}
['pointerup','touchend','click'].forEach(function(n){document.addEventListener(n,geste,{capture:true,passive:true});});
document.addEventListener('visibilitychange',function(){if(!ctx||!veut||!audible)return;if(document.hidden)ctx.suspend();else ctx.resume();});
/* un film avec le son : la musique s'efface */
function films(){if(!ctx)return;var f=[].some.call(document.querySelectorAll('video,audio'),function(v){return !v.paused&&!v.muted&&v.volume>0&&!v.ended;});N.duck.gain.cancelScheduledValues(ctx.currentTime);va(N.duck.gain,f?0:1,f?.18:.9);}
['play','playing','pause','ended','volumechange','emptied'].forEach(function(n){document.addEventListener(n,films,true);});
/* ---------- le geste ---------- */
var px=-1,py=-1,d=0,X=.5,Y=.5,e=0,l=0,vs=0,last=0,maj=0,bul=0,gr=0,deriv=0,anim=null;
function suit(x,y){if(px>=0)d+=Math.hypot(x-px,y-py)/innerHeight;px=x;py=y;X=x/innerWidth;Y=y/innerHeight;if(audible&&!raf)boucle();}
addEventListener('pointermove',function(o){if(o.pointerType==='touch'||!root.classList.contains('has-flux'))return;if(o.target.closest&&o.target.closest('.fp,.menu,.hd')){px=-1;return;}suit(o.clientX,o.clientY);},{passive:true});
addEventListener('touchmove',function(o){if(!root.classList.contains('a-joue')){px=-1;return;}suit(o.touches[0].clientX,o.touches[0].clientY);},{passive:true});
addEventListener('touchstart',function(o){px=-1;X=o.touches[0].clientX/innerWidth;Y=o.touches[0].clientY/innerHeight;},{passive:true});
new MutationObserver(function(){if(audible&&!raf&&root.classList.contains('a-joue'))boucle();}).observe(root,{attributes:true,attributeFilter:['class']});
var GAMME=[130.81,196,261.63,392,523.25,783.99,1046.5,1567.98];
function sortie(x,g,rv){var p=ctx.createStereoPanner?ctx.createStereoPanner():null,o=ctx.createGain();o.gain.value=g;if(p){p.pan.value=Math.max(-.85,Math.min(.85,(x-.5)*1.7));o.connect(p);}var s=p||o;s.connect(N.enc);if(rv){var r=ctx.createGain();r.gain.value=rv;s.connect(r);r.connect(N.env);}return o;}
/* une bulle : une note qui remonte en se formant, comme l'air qui s'échappe dans l'eau */
function bulle(f){var t=ctx.currentTime+Math.random()*.05,h=(1-Y)*4.2+Math.random()*2.6,n=GAMME[Math.max(0,Math.min(7,Math.floor(h)))]*(1+(Math.random()-.5)*.012),D=.09+Math.random()*.22*(1.4-f*.6),o=ctx.createOscillator(),g=ctx.createGain(),A=(.06+.12*Math.random())*(.45+.55*f)*Math.min(1,420/n+.25);
  o.type='sine';o.frequency.setValueAtTime(n*(.62+Math.random()*.14),t);o.frequency.exponentialRampToValueAtTime(n,t+D*.45);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(A,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+D);o.connect(g);g.connect(sortie(X+(Math.random()-.5)*.3,1,.9));o.start(t);o.stop(t+D+.03);}
/* un grain : un éclat de la musique, étiré ou lancé à l'octave, qui se perd dans l'espace */
function grain(f){if(!buf)return;var t=ctx.currentTime+Math.random()*.04,D=.22+Math.random()*.4,r=[.5,1,1,2,2][Math.floor(Math.random()*5)],s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createBiquadFilter(),A=.3*f;
  s.buffer=buf;s.playbackRate.setValueAtTime(r*(1-.12*f),t);s.playbackRate.linearRampToValueAtTime(r,t+D);q.type='bandpass';q.Q.value=.8;q.frequency.value=500+(1-Y)*2200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(A,t+D*.45);g.gain.linearRampToValueAtTime(0,t+D);
  s.connect(q);q.connect(g);g.connect(sortie(X+(Math.random()-.5)*.5,.6,1));s.start(t,L0+Math.random()*(L-3),D*r+.1);s.stop(t+D+.05);}
function boucle(now){
  now=now||performance.now();var dt=Math.min(.1,Math.max(.001,(now-(last||now-16))/1000));last=now;
  var touch=root.classList.contains('a-joue'),s=d/dt;d=0;vs+=(s-vs)*(1-Math.exp(-dt/.06));
  var c=Math.max(0,Math.min(1,(vs-.12)/1.9));c=Math.pow(c,.75);if(touch)c=Math.max(c,.3);
  e+=(c-e)*(1-Math.exp(-dt/(c>e?.09:.5)));l+=(c-l)*(1-Math.exp(-dt/(c>l?.45:1.5)));deriv+=((Math.random()*2-1)-deriv)*(1-Math.exp(-dt/.12));
  if(now-maj>32){maj=now;var vm=cfg('sonMusique',100)/100,ra=cfg('sonRalenti',45)/100,ve=cfg('sonEncre',100)/100;
    if(src){va(src.playbackRate,audible?1-ra*l:.45,.06);if(!anim){var w=b.querySelector('path');anim=w&&w.getAnimations&&w.getAnimations()[0]||null;}if(anim)anim.playbackRate=1-ra*1.5*l;}
    va(N.fil.frequency,16000*Math.pow(.075,l*Math.min(1,ra*2.2)),.08);va(N.mus.gain,.5*vm*(1-.12*l),.1);va(N.enc.gain,ve,.05);
    va(N.bp.frequency,170+620*e*(.55+.9*(1-Y))+90*deriv*e,.07);va(N.bp2.frequency,520+1500*e*(.4+(1-Y))+260*deriv,.05);va(N.g1.gain,.2*Math.pow(e,1.35)*(.75+1.1*deriv),.05);va(N.g2.gain,.075*e*e*(.7+1.6*Math.abs(deriv)),.04);if(N.pan.pan)va(N.pan.pan,(X-.5)*1.3,.08);}
  if(e>.06&&!document.hidden){bul+=dt*(1.2+11*e*(.5+.5*Math.random()));while(bul>1){bul-=1;bulle(e);}gr+=dt*(1.5+6.5*e);while(gr>1){gr-=1;grain(e);}}
  raf=(audible&&(e>.002||l>.002||touch||c>0))?requestAnimationFrame(boucle):0;if(!raf){last=0;e=l=0;if(anim)anim.playbackRate=1;if(audible){va(N.g1.gain,0,.05);va(N.g2.gain,0,.05);if(src)va(src.playbackRate,1,.1);va(N.fil.frequency,16000,.1);}}
}
window.SON={etat:function(){return{ctx:ctx&&ctx.state,audible:audible,tampon:!!buf,e:e,l:l,rate:src&&src.playbackRate.value,fil:N.fil&&N.fil.frequency.value,duck:N.duck&&N.duck.gain.value,vol:N.mas&&N.mas.gain.value};},noeud:function(){return{ctx:ctx,mas:N.mas};},maj:function(){if(audible&&!raf)boucle();}};
peindre();
})();
