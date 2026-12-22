/* LE GRAIN — une tuile de bruit fin, claire et sombre à parts égales, calculée une seule fois sur l'appareil (rien à télécharger) */
(function(){
function faire(){var n=512,c=document.createElement('canvas');c.width=c.height=n;var x=c.getContext('2d'),im=x.createImageData(n,n),d=im.data;
  for(var i=0;i<d.length;i+=4){var v=(Math.random()+Math.random()+Math.random()-1.5)*.62;d[i]=d[i+1]=d[i+2]=v>0?255:0;d[i+3]=Math.min(255,Math.abs(v)*255);}
  x.putImageData(im,0,0);c.toBlob(function(b){if(!b)return;var e=document.createElement('div');e.className='pell';e.setAttribute('aria-hidden','true');e.style.backgroundImage='url('+URL.createObjectURL(b)+')';document.body.appendChild(e);});}
if(window.requestIdleCallback)requestIdleCallback(faire,{timeout:1500});else setTimeout(faire,300);
})();
