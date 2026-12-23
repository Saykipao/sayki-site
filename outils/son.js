/* LE SON — la musique tourne en fond, à vitesse constante, et l'encre a sa propre voix.
   Rien n'est préenregistré pour l'encre : un souffle d'eau et de petits grains
   prélevés dans la musique elle-même, tous pilotés par la vitesse, la position et l'élan du geste. */
(function(){
var root=document.documentElement,b=document.getElementById('sonBtn'),AC=window.AudioContext||window.webkitAudioContext;
if(!b)return;if(!AC||!window.fetch){b.hidden=true;return;}
var URL_='assets/son-ambiance.mp3',L0=.12,L=82.48827,veut=false,ctx=null,brut=null,buf=null,src=null,N={},pret=false,parti=false,audible=false,raf=0,t0=0;
try{veut=localStorage.getItem('sayki-son')==='1';}catch(e){}
function cfg(k,d){var c=window.FLUX&&FLUX.cfg;return c&&c[k]!=null?+c[k]:d;}
function va(p,v,tau){p.setTargetAtTime(v,ctx.currentTime,tau);}
/* le fichier est préparé en silence une fois la page chargée */
function charger(){return brut||(brut=fetch(URL_).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).catch(function(e){brut=null;throw e;}));}
addEventListener('load',function(){var c=navigator.connection;if(!(c&&c.saveData))(function att(){if(document.getElementById('visage')&&!/vs-(pret|sans)/.test(document.documentElement.className)){setTimeout(att,500);return;}setTimeout(function(){charger().catch(function(){});},2500);})();});
function noeuds(){
  N.mas=ctx.createGain();N.mas.gain.value=0;var lim=ctx.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=6;lim.attack.value=.004;lim.release.value=.2;N.mas.connect(lim);lim.connect(ctx.destination);
  N.duck=ctx.createGain();N.duck.connect(N.mas);
  N.mus=ctx.createGain();N.mus.gain.value=.5;/* devant les visages, la musique est étouffée comme derrière une porte ; la révélation l'ouvre */N.lp=ctx.createBiquadFilter();N.lp.type='lowpass';N.lp.frequency.value=18000;N.lp.Q.value=.4;N.mus.connect(N.lp);N.lp.connect(N.duck);
  N.enc=ctx.createGain();N.enc.gain.value=1;N.enc.connect(N.duck);
  /* l'espace : une réverbération douce, fabriquée ici */
  var sr=ctx.sampleRate,n=Math.floor(sr*1.9),ir=ctx.createBuffer(2,n,sr);for(var c=0;c<2;c++){var d=ir.getChannelData(c),y=0;for(var i=0;i<n;i++){var u=i/n;y+=((Math.random()*2-1)-y)*(.42-.34*u);d[i]=y*Math.pow(1-u,2.6)*Math.min(1,i/(sr*.012));}}
  N.rev=ctx.createConvolver();N.rev.buffer=ir;N.env=ctx.createGain();N.env.gain.value=.55;N.env.connect(N.rev);N.rev.connect(N.duck);N.ki=ctx.createGain();N.ki.gain.value=0;N.lp.connect(N.ki);N.ki.connect(N.rev);
  /* le souffle de l'eau : bruit doux, filtré par le geste */
  var m=Math.floor(sr*3),Xf=Math.floor(sr*.25),bb=ctx.createBuffer(1,m,sr),q=bb.getChannelData(0),a=0,z=0;for(i=0;i<m+Xf;i++){var w=Math.random()*2-1;a=.985*a+w*.12;z=.9*z+w*.25;var h=(a+z)*.5;if(i<m)q[i]=i<Xf?h*Math.sqrt(i/Xf):h;else q[i-m]+=h*Math.sqrt(1-(i-m)/Xf);}
  N.br=ctx.createBufferSource();N.br.buffer=bb;N.br.loop=true;N.bp=ctx.createBiquadFilter();N.bp.type='bandpass';N.bp.Q.value=3.2;N.bp.frequency.value=260;N.bp2=ctx.createBiquadFilter();N.bp2.type='bandpass';N.bp2.Q.value=6;N.bp2.frequency.value=700;
  N.g1=ctx.createGain();N.g1.gain.value=0;N.g2=ctx.createGain();N.g2.gain.value=0;N.pan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  N.br.connect(N.bp);N.br.connect(N.bp2);N.bp.connect(N.g1);N.bp2.connect(N.g2);N.g1.connect(N.pan);N.g2.connect(N.pan);N.pan.connect(N.enc);N.pan.connect(N.env);N.br.start();
}
function lancer(){if(src||!buf)return;src=ctx.createBufferSource();src.buffer=buf;src.loop=true;src.loopStart=L0;src.loopEnd=L0+L;src.connect(N.mus);src.start(0,L0);t0=ctx.currentTime;}
/* mettre / couper : en fondu */
function monter(){audible=true;peindre();va(N.mas.gain,1,1.1);}
function demarrer(){
  if(!ctx){ctx=new AC();noeuds();ctx.onstatechange=function(){if(ctx.state==='running'&&veut)entrer();};}
  var p=ctx.resume();if(p&&p.then)p.then(entrer,function(){});if(ctx.state==='running')entrer();
  if(!pret){pret=true;charger().then(function(x){return new Promise(function(ok,non){var r=ctx.decodeAudioData(x.slice(0),ok,non);if(r&&r.catch)r.catch(non);});}).then(function(x){buf=x;brut=null;parti=false;entrer();}).catch(function(){pret=false;});}
}
function entrer(){if(!veut||parti||!ctx||ctx.state!=='running')return;if(!buf)return;parti=true;lancer();monter();boucle();}
function couper(){veut=false;parti=false;audible=false;memo();peindre();if(!ctx)return;va(N.mas.gain,0,.35);setTimeout(function(){if(!veut&&ctx)ctx.suspend();},1900);}
function memo(){try{localStorage.setItem('sayki-son',veut?'1':'0');}catch(e){}}
function peindre(){root.classList.toggle('son-on',audible);b.setAttribute('aria-pressed',audible);var t=audible?'Couper la musique':'Mettre la musique';b.setAttribute('aria-label',t);b.title=t;}
var lance=false;
b.addEventListener('click',function(){if(audible){lance=false;couper();return;}lance=true;veut=true;memo();b.classList.add('attend');setTimeout(function(){b.classList.remove('attend');},4000);demarrer();});
/* les navigateurs n'autorisent le son qu'après un premier clic ou toucher : la musique entre à ce moment-là */
function geste(e){if(!veut||audible||root.classList.contains('seuil-on')||(e.target.closest&&e.target.closest('#sonBtn,.seuil-son')))return;demarrer();}
['pointerup','touchend','click'].forEach(function(n){document.addEventListener(n,geste,{capture:true,passive:true});});
document.addEventListener('visibilitychange',function(){if(!ctx||!veut||!audible)return;if(document.hidden)ctx.suspend();else ctx.resume();});
/* un film avec le son : la musique s'efface */
function films(){if(!ctx)return;var f=[].some.call(document.querySelectorAll('video,audio'),function(v){return !v.paused&&!v.muted&&v.volume>0&&!v.ended;});N.duck.gain.cancelScheduledValues(ctx.currentTime);va(N.duck.gain,f?0:1,f?.18:.9);}
['play','playing','pause','ended','volumechange','emptied'].forEach(function(n){document.addEventListener(n,films,true);});
/* ---------- le geste ---------- */
var px=-1,py=-1,d=0,X=.5,Y=.5,e=0,vs=0,last=0,maj=0,gr=0,deriv=0;
var vig=false;
function encre(){return vig&&root.classList.contains('has-flux')||!!(window.FLUX&&FLUX.encre&&FLUX.encre(Y*innerHeight));}
function suit(x,y){X=x/innerWidth;Y=y/innerHeight;if(!encre()){px=-1;d=0;return;}if(px>=0)d+=Math.hypot(x-px,y-py)/innerHeight;px=x;py=y;if(audible&&!raf)boucle();}
addEventListener('pointermove',function(o){if(o.pointerType==='touch'||!root.classList.contains('has-flux'))return;if(o.target.closest&&o.target.closest('.fp,.menu,.hd')){px=-1;return;}vig=!!(o.target.closest&&o.target.closest('#grid .media'));suit(o.clientX,o.clientY);},{passive:true});
addEventListener('touchmove',function(o){if(!root.classList.contains('a-joue')){px=-1;return;}suit(o.touches[0].clientX,o.touches[0].clientY);},{passive:true});
addEventListener('touchstart',function(o){px=-1;X=o.touches[0].clientX/innerWidth;Y=o.touches[0].clientY/innerHeight;},{passive:true});
new MutationObserver(function(){if(audible&&!raf&&root.classList.contains('a-joue'))boucle();}).observe(root,{attributes:true,attributeFilter:['class']});
function sortie(x,g,rv){var p=ctx.createStereoPanner?ctx.createStereoPanner():null,o=ctx.createGain();o.gain.value=g;if(p){p.pan.value=Math.max(-.85,Math.min(.85,(x-.5)*1.7));o.connect(p);}var s=p||o;s.connect(N.enc);if(rv){var r=ctx.createGain();r.gain.value=rv;s.connect(r);r.connect(N.env);}return o;}
/* un grain : un éclat de la musique, étiré ou lancé à l'octave, qui se perd dans l'espace */
function grain(f){if(!buf)return;var t=ctx.currentTime+Math.random()*.04,D=.22+Math.random()*.4,r=[.5,1,1,2,2][Math.floor(Math.random()*5)],s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createBiquadFilter(),A=.3*f;
  s.buffer=buf;s.playbackRate.setValueAtTime(r*(1-.12*f),t);s.playbackRate.linearRampToValueAtTime(r,t+D);q.type='bandpass';q.Q.value=.8;q.frequency.value=500+(1-Y)*2200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(A,t+D*.45);g.gain.linearRampToValueAtTime(0,t+D);
  s.connect(q);q.connect(g);g.connect(sortie(X+(Math.random()-.5)*.5,.6,1));s.start(t,L0+Math.random()*(L-3),D*r+.1);s.stop(t+D+.05);}
function boucle(now){
  now=now||performance.now();var dt=Math.min(.1,Math.max(.001,(now-(last||now-16))/1000));last=now;
  var touch=root.classList.contains('a-joue'),s=d/dt;d=0;vs+=(s-vs)*(1-Math.exp(-dt/.06));
  var c=Math.max(0,Math.min(1,(vs-.12)/1.9));c=Math.pow(c,.75);var ici=encre();if(!ici)c=0;else if(touch)c=Math.max(c,.3);
  e+=(c-e)*(1-Math.exp(-dt/(c>e?.09:ici?.5:.1)));deriv+=((Math.random()*2-1)-deriv)*(1-Math.exp(-dt/.12));
  if(now-maj>32){maj=now;var vm=cfg('sonMusique',100)/100,ve=cfg('sonEncre',100)/100;
    va(N.mus.gain,.5*vm,.1);/* hors de l'encre, sa voix se tait tout de suite, réverbération comprise */va(N.enc.gain,ici?ve:0,ici?.05:.09);
    va(N.bp.frequency,170+620*e*(.55+.9*(1-Y))+90*deriv*e,.07);va(N.bp2.frequency,520+1500*e*(.4+(1-Y))+260*deriv,.05);va(N.g1.gain,.2*Math.pow(e,1.35)*(.75+1.1*deriv),.05);va(N.g2.gain,.075*e*e*(.7+1.6*Math.abs(deriv)),.04);if(N.pan.pan)va(N.pan.pan,(X-.5)*1.3,.08);}
  if(e>.06&&!document.hidden){gr+=dt*(1.5+6.5*e);while(gr>1){gr-=1;grain(e);}}
  raf=(audible&&(e>.002||touch||c>0))?requestAnimationFrame(boucle):0;if(!raf){last=0;e=0;if(audible){va(N.g1.gain,0,.05);va(N.g2.gain,0,.05);}}
}
/* les visages : le filtre s'ouvre avec la part révélée, 気 envoie la musique dans la réverbération, et chaque éveil a son éclat */
function eclat(x,y,oct,f){if(!buf||!audible)return;var t=ctx.currentTime+Math.random()*.05,D=.22+Math.random()*.45,s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createBiquadFilter(),o=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();s.buffer=buf;s.playbackRate.value=oct;q.type='bandpass';q.Q.value=.8;q.frequency.value=500+y*2200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3*f,t+D*.45);g.gain.linearRampToValueAtTime(0,t+D);if(p.pan)p.pan.value=(x-.5)*1.7;o.gain.value=.6;s.connect(q);q.connect(g);g.connect(o);o.connect(p);p.connect(N.duck);p.connect(N.env);s.start(t,L0+Math.random()*(L-3),D*oct+.1);s.stop(t+D+.05);}
var vsE=document.getElementById('visage'),porte=true;
setInterval(function(){if(!ctx||!audible||!window.VISAGE||!vsE)return;var r=vsE.getBoundingClientRect(),la=r.bottom>innerHeight*.55&&!root.classList.contains('vs-sans');if(!la){if(!porte){porte=true;va(N.lp.frequency,18000,.5);va(N.ki.gain,0,.4);}return;}porte=false;var S=VISAGE.etat(),o=Math.max(S.f[0]*.72,S.f[1]*.72,Math.max(S.touche[0],S.touche[1])*.5)+.28*Math.min(S.f[0],S.f[1]);va(N.lp.frequency,420*Math.pow(43,Math.min(1,o)),.25);va(N.ki.gain,.55*S.f[1],.4);},60);
window.SONV={eveil:function(s){var n=0,h=setInterval(function(){if(++n>20){clearInterval(h);return;}eclat(s?.75:.25,s?.15:.9,s?.5:2,.75*(1-n/24));},105);}};
window.SON={muet:function(){if(!audible&&!lance)veut=false;},voix:function(){return N.enc;},etat:function(){return{ctx:ctx&&ctx.state,audible:audible,tampon:!!buf,e:e,rate:src&&src.playbackRate.value,duck:N.duck&&N.duck.gain.value,vol:N.mas&&N.mas.gain.value,lp:N.lp&&N.lp.frequency.value,ki:N.ki&&N.ki.gain.value};},noeud:function(){return{ctx:ctx,mas:N.mas};},maj:function(){if(audible&&!raf)boucle();}};
peindre();
})();
