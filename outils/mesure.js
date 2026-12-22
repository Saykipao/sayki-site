/* MODE MESURE (?mesure=1) — ne s'affiche que si on le demande : dit à quel moment le téléphone rate des images, et ce qui se passait alors */
(function(){if(new URLSearchParams(location.search).get('mesure')!=='1')return;
var d=document.createElement('pre');d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99;margin:0;padding:10px 12px;border-radius:10px;background:rgba(0,0,0,.86);color:#b8f566;font:11px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap;pointer-events:none';document.body.appendChild(d);
var root=document.documentElement,L=[],last=0,y0=0,n=0,s=0,rates=0,pire=0,av={},js=0,h0=innerHeight,R=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=function(cb){return R(function(t){var a=performance.now();cb(t);js+=performance.now()-a;});};
function lieu(){var r='haut';[['#top','hero'],['#lede','section1'],['#films','projets'],['#manifeste','machine'],['.refs','clients'],['#services','services'],['#saiki','sayki'],['#studio','portrait'],['#contact','contact']].forEach(function(o){var e=document.querySelector(o[0]);if(e&&e.getBoundingClientRect().top<innerHeight*.5)r=o[1];});return r;}
function etat(){if(!window.FLUX)return{};var e=FLUX.etat(),v=FLUX.vol();return{fluide:e.sim&&!v.vite,encre:e.encre,couleurs:v.mg>0,natif:v.natif,clair:root.classList.contains('hd-light'),barre:innerHeight,video:[].filter.call(document.querySelectorAll('video'),function(x){return !x.paused;}).length,net:e.net,volet:v.cv};}
function f(t){var ms=last?t-last:0,y=scrollY,dy=y-y0;y0=y;last=t;var e=etat();
  if(ms&&Math.abs(dy)>.5&&ms<900){n++;s+=ms;if(ms>pire)pire=ms;if(ms>27){rates++;var ch=[];for(var k in e)if(k!=='volet'&&e[k]!==av[k])ch.push(k+':'+av[k]+'→'+e[k]);
    L.unshift(Math.round(ms)+'ms '+lieu()+(e.volet>0?' volet '+Math.round(e.volet*100)+'%':'')+' js'+Math.round(js)+(e.fluide?' FLUIDE':'')+(e.couleurs?' COULEURS':'')+(ch.length?' | '+ch.join(' '):''));L=L.slice(0,9);}
    if(n%6===0||ms>27)d.textContent='images/s en défilant : '+Math.round(1000/(s/n))+'   ratées : '+rates+'/'+n+'   pire : '+Math.round(pire)+'ms\nnetteté '+e.net+' · écran '+innerWidth+'×'+innerHeight+' @'+devicePixelRatio+' · vidéos '+e.video+'\n'+L.join('\n');}
  av=e;js=0;R(f);}
d.textContent='mode mesure : faites vos va-et-vient, puis une capture d’écran';d.style.pointerEvents='auto';d.addEventListener('click',function(){L=[];n=s=rates=pire=0;d.textContent='remis à zéro';});R(f);
})();
