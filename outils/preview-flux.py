#!/usr/bin/env python3
"""Génère public/preview-flux.html : la mise en page de preview-noir + l'eau (flux calme) derrière tout.
Staging uniquement. À relancer après preview-noir.py."""
import pathlib, sys
R=pathlib.Path(__file__).resolve().parent.parent
s=(R/'public/preview-noir.html').read_text(encoding='utf-8')
js=(R/'outils/flux-calme.js').read_text(encoding='utf-8')
def sub(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit('introuvable (%d) : %s'%(c,a[:90]))
    s=s.replace(a,b)
# 1. plus d'aurores séparées : une seule eau
sub("  var cv=document.createElement('canvas'); cv.className='aur-top';","  if(1) return; var cv=document.createElement('canvas'); cv.className='aur-top';")
sub("  var cv=document.createElement('canvas'); cv.className='aur-fix';","  if(1) return; var cv=document.createElement('canvas'); cv.className='aur-fix';")
# 2. le papier des films n'est plus peint par le WebGL ni par le CSS : c'est l'eau claire
sub("bgOut.material.uniforms.uFilm.value.set(1-fr.bottom/H,1-fr.top/H);","bgOut.material.uniforms.uFilm.value.set(-1,-1);")
# 3. sections claires (les grands mots et leurs vagues blanches sont retirés à la demande de Ludovic)
sub('<section class="sec wrap" id="films">','<section class="sec wrap" id="films" data-flux-paper>')
sub('          <a class="btn mag fin-send" href="mailto:ludovic@sayki.studio">Envoyer un e-mail →</a>\n        </div>',
    '          <a class="btn mag fin-send" href="mailto:ludovic@sayki.studio">Envoyer un e-mail →</a>\n        </div>\n        <p class="fx-ft mono">© 2026 Sayki Studio SRL · Route de Perwez 149, 5310 Aische-en-Refail · TVA BE0776985836 · <a href="https://www.linkedin.com/in/ludovic-pahaut-9755912b/" target="_blank" rel="noopener">LinkedIn</a> · <button type="button" class="ck-open" onclick="document.getElementById(\'ckOpen\').click()">Cookies</button> · <a href="/mentions-legales/">Mentions légales</a></p>')
sub('<div class="light" id="light">','<div class="light" id="light" data-flux-paper data-flux-from="services">')
sub('<section class="sec wrap svc-hd" id="services">','<section class="sec wrap svc-hd light" id="services">')
# 4. CSS
css='''<style>
/* l'eau : une seule toile derrière toute la page */
#flux{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:0;pointer-events:none;display:block}
.has-flux .light,.has-flux #films,.has-flux html:not(.is-gl) #films{background:transparent !important;clip-path:none !important}
.has-flux .lede-gl{display:none}
.flux-hero #heroMedia{opacity:.001 !important}
.flux-hero #top.hero::before{display:none}
/* quand l'eau claire passe, le texte des sections sombres passe à l'encre */
#lede,#manifeste,#studio{transition:color 1.6s cubic-bezier(.22,1,.36,1)}
#lede .mani,#manifeste .mani,#studio .st2,#lede .mv-under,#lede .kicker,#manifeste .kicker{transition:color 1.6s cubic-bezier(.22,1,.36,1),text-shadow 1.6s}
.is-washed{--ecran:#141414;--lum:#141414;--cendre:#55534f;color:#141414}
.is-washed .mani,.is-washed .mani em .mw,.is-washed .kicker,.is-washed p{color:#141414 !important;text-shadow:none !important}
.is-washed .studio-veil{opacity:.15}
.fin.fin-flow .fin-q{align-content:center}
/* hero : plus d'air à gauche et en bas dans la vidéo */
#top.hero{padding-left:calc(var(--hm) + clamp(48px,8vw,168px)) !important;padding-bottom:calc(var(--hm) + clamp(56px,8.5vw,168px)) !important}
@media (max-width:760px){#top.hero{padding-left:calc(var(--hm) + 30px) !important;padding-bottom:calc(var(--hm) + 44px) !important}}
#top .hero-roles{position:relative;z-index:1;margin:0 0 clamp(18px,2.6vh,30px);font-size:clamp(14px,1.15vw,18px);line-height:1.45;color:#fff;opacity:0;transform:translateY(12px);transition:opacity 1s .2s,transform 1.2s cubic-bezier(.16,1,.3,1) .2s}
.is-in #top .hero-roles,html:not(.js-intro) #top .hero-roles{opacity:1;transform:none}
@media (max-width:760px){#top .hero-roles br{display:none}#top .hero-roles{font-size:13.5px;text-wrap:balance;max-width:32ch}}
#top .hero-bot{justify-content:flex-end}
/* du blanc après « Films de marque » */
.has-flux #light{padding-bottom:clamp(160px,26vh,320px)}
/* le sélecteur d'essai des effets drapeau (1 courbe, 2 deux côtés…) n'apparaît plus : la variante retenue reste active */
.flag-pick{display:none !important}
/* Services : plus de grand titre (gardé pour la lecture d'écran) */
.has-flux #services h2{position:absolute !important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
/* hero : le gros titre dans la police à empattements des manifestes */
#top .h1{font-family:var(--f-display) !important;font-weight:400 !important;letter-spacing:-.03em !important;line-height:.9 !important;font-size:clamp(34px,min(4.4vw, calc((100svh - 400px) / 2.2)),104px) !important}
@media (max-width:760px){#top .h1{white-space:normal !important;text-wrap:balance !important;font-size:clamp(34px,10.5vw,56px) !important}#top .h1 .ln{white-space:normal}}
#top .h1 em{font-style:italic !important}
/* respirations : du noir sous les logos, du noir au-dessus du studio */
.has-flux .refs{padding-bottom:clamp(220px,40vh,460px) !important}
.has-flux #studio{margin-top:clamp(110px,20vh,240px)}
/* contact : la question reste immobile, puis s'efface quand l'adresse apparaît */
.has-flux #contact:not(.fin-flow) .fin-q{translate:0 -50% !important}
.has-flux #contact.fx-q .fin-q{opacity:0 !important;filter:blur(12px) !important}
.has-flux #contact.fx-show .fin-q{opacity:0 !important;filter:blur(12px) !important}
/* contact : les coordonnées sont dessinées dans l'eau ; le texte de la page reste pour cliquer et lire à l'écran */
.has-flux.flux-lede #contact .fin-c .fin-m,.has-flux.flux-lede #contact .fin-c .fin-t,.has-flux.flux-lede #contact .fin-c .fin-send{color:transparent !important;border-color:transparent !important}
.has-flux #contact .fin-w{clip-path:none !important}
/* pied de page : une seule ligne dans le contact */
.has-flux .ft{display:none !important}
.fx-ft{position:absolute;left:0;right:0;bottom:clamp(18px,3.4vh,34px);margin:0;padding:0 24px;text-align:center;font-size:10.5px;letter-spacing:.06em;line-height:1.7;color:color-mix(in srgb,var(--nuit) 60%,transparent);pointer-events:auto;text-wrap:balance}
.fx-ft a,.fx-ft button{color:inherit;text-decoration:none;border-bottom:1px solid transparent}.fx-ft a:hover,.fx-ft button:hover{border-color:currentColor}
.fin.fin-flow .fx-ft{position:fixed;z-index:2;bottom:calc(92px + env(safe-area-inset-bottom,0px))}
.has-flux #contact:not(.fx-show) .fx-ft{visibility:hidden;pointer-events:none}
.has-flux #contact .fx-ft{opacity:0;transition:opacity 1s}.has-flux #contact.fx-show .fx-ft{opacity:1}
/* plus d'épinglage des manifestes : le texte n'est plus révélé au défilement, il se révèle dans l'eau */
.has-flux .manifesto{height:auto !important}
.has-flux .manifesto .pin-in{height:auto !important;min-height:100svh;position:relative !important;top:auto !important;transform:none !important;padding-block:var(--sec)}
@supports (height:100dvh){.has-flux .manifesto .pin-in{min-height:100dvh}}
/* premier manifeste : le texte vit dans l'eau (dessiné par le moteur) ; le texte de la page reste pour la lecture d'écran et la sélection */
.flux-lede :is(#lede,#manifeste) .mani,.flux-lede :is(#lede,#manifeste) .mani em,.flux-lede :is(#lede,#manifeste) .mani .mw,.flux-lede #lede .mv-under,.flux-lede #lede .mv-under p,.flux-lede #lede .mv-under .mw,.flux-lede :is(#lede,#manifeste) .kicker{color:transparent !important;text-shadow:none !important;opacity:1 !important}
/* la fin : plus de volet à bord droit, c'est l'eau qui monte (le papier vient du fluide) */
.has-flux #contact.fin,.has-flux #contact.fin.is-white,.has-flux #contact.fin.fin-flow{background:transparent !important}
.has-flux #contact .fin-gl,.has-flux #contact .fin-gl2{display:none !important}
.has-flux #contact .fin-w{clip-path:none !important;background:transparent !important}
.has-flux #contact .fin-c{opacity:0;filter:blur(14px);transition:opacity 1.3s cubic-bezier(.22,1,.36,1),filter 1.3s cubic-bezier(.22,1,.36,1);pointer-events:none}
.has-flux #contact.fx-show .fin-c{opacity:1;filter:none;pointer-events:auto}
.has-flux #contact .fin-q{transition:opacity .55s,filter .55s}
.has-flux #contact.fx-show .fin-q{opacity:0;filter:blur(12px)}
</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&text=%E6%89%8D%E6%B0%97&display=swap">
</head>'''
sub('</head>',css)
sub('</body>','''<script>
/* aperçu : trois mises en page du hero à comparer (?mise=a, b ou c) */
(function(){var R=document.documentElement,m=(new URLSearchParams(location.search).get('mise')||(function(){try{return localStorage.getItem('sayki-mise')}catch(e){}})()||'a');if(!/^[abc]$/.test(m))m='a';
  var d=document.createElement('div');d.className='mise';d.setAttribute('role','group');d.setAttribute('aria-label','Mise en page du hero');
  d.innerHTML=[['a','A · Bloc'],['b','B · Affiche'],['c','C · Cinémascope']].map(function(x){return '<button type="button" data-m="'+x[0]+'">'+x[1]+'</button>';}).join('');document.body.appendChild(d);
  function set(v){R.dataset.mise=v;try{localStorage.setItem('sayki-mise',v)}catch(e){}[].forEach.call(d.children,function(b){b.setAttribute('aria-pressed',b.dataset.m===v?'true':'false');});dispatchEvent(new Event('mise'));}
  d.addEventListener('click',function(e){var b=e.target.closest('button');if(b)set(b.dataset.m);});set(m);
  (function f(){d.classList.toggle('off',document.getElementById('top').getBoundingClientRect().bottom<innerHeight*.4);setTimeout(f,250);})();})();
</script>
<script>\n'''+js+'\n</script>\n</body>')
sub('<title>','<title>[eau] ')
# plus de halo (lentille arc-en-ciel) sur les vidéos du hero et du studio : un effet de trop avec l'eau
sub("hero.actT=1;","hero.actT=0;")
sub("studio.actT=1;","studio.actT=0;")
# vignettes du portfolio : la couleur se révèle depuis le curseur (bord doux et irrégulier), sans halo ni dédoublement
sub("  float m=smoothstep(R,R-0.22,d+n);\n  float edge=smoothstep(0.0,0.5,m)*smoothstep(1.0,0.5,m);\n  vec2 dir=normalize(p+1e-5)/vec2(asp,1.0);\n  vec2 off=dir*edge*0.03+vec2(0.0,uVel*0.0009);",
    "  float m=smoothstep(R,R-0.22,d+n);\n  float edge=0.0;\n  vec2 off=vec2(0.0,uVel*0.0009);")
# révélation : depuis le curseur, l'image passe d'abord au noir (l'ombre), puis la couleur sort du noir (la lumière)
sub("  float R=uHover*(0.25+1.6*max(asp,1.0));\n  float n=noise(uv*vec2(asp,1.0)*4.0+uTime*0.25)*0.22;\n  float m=smoothstep(R,R-0.22,d+n);",
    "  float full=0.25+1.6*max(asp,1.0);\n  float n=noise(uv*vec2(asp,1.0)*4.0+uTime*0.25)*0.22+noise(uv*vec2(asp,1.0)*11.0-uTime*0.4)*0.08;\n  float Rd=0.0;\n  float Rc=smoothstep(0.0,1.0,uHover)*full;\n  float md=smoothstep(Rd,Rd-0.3,d+n);\n  float m=smoothstep(Rc,Rc-0.38,d+n*1.3);")
# studio : le nom à la place de « Le studio »
sub('<p class="mono kicker">Le studio</p>','<p class="mono kicker">Ludovic Pahaut</p>')
# hero : le nouveau titre en trois lignes
sub('''      <span class="ln"><span style="--d:0">Je fais vivre les univers</span></span>
      <span class="ln"><span style="--d:1">de marques à travers</span></span>
      <span class="ln"><span style="--d:2">le design, l’animation</span></span>
      <span class="ln"><span style="--d:3">et la narration.</span></span>''','''      <span class="ln"><span style="--d:0">Je révèle les univers des marques à travers</span></span>
      <span class="ln"><span style="--d:1">le design, l’animation et la narration.</span></span>''')
# contact : sans la phrase d'introduction, la question devient « révéler »
sub('        <p class="fin-k">J’ai créé le studio Sayki il y a maintenant plus de 5 ans, une manière pour moi de collaborer facilement, autant avec des agences que des entreprises, ou des studios.</p>\n','')
sub('<h2 class="display fin-h">Un univers<br>à faire <em>vivre&nbsp;?</em></h2>','<h2 class="display fin-h">Un univers<br>à <em>révéler&nbsp;?</em></h2>')
# hero : les métiers au-dessus du gros titre, sur deux lignes
sub('      <p class="hero-sub"><span>Art &amp; Creative director, Multidisciplinary designer, Creative technologist, AI Filmmaker</span></p>\n','')
sub('    <h1 class="h1">\n      <span class="ln"><span style="--d:0">Je révèle','    <p class="hero-roles">Art &amp; Creative director, Multidisciplinary designer, <br>Creative technologist, AI Filmmaker</p>\n    <h1 class="h1">\n      <span class="ln"><span style="--d:0">Je révèle')
# vision : « révèle » à la place de « libère »
sub('où l’IA libère les artistes','où l’IA révèle les artistes')
sub("it.h+=(it.ht-it.h)*(it.ht>it.h?0.045:0.06);","it.h+=(it.ht-it.h)*(it.ht>it.h?0.035:0.05);")
# en quittant une vignette, l'aurore continue dans l'eau autour d'elle
sub("media.addEventListener('mouseleave',()=>{if(!it.trans&&!busy&&!filmOn) it.ht=0;});",
    "media.addEventListener('mouseleave',()=>{if(!it.trans&&!busy&&!filmOn){it.ht=0;window.dispatchEvent(new CustomEvent('flux-unhover',{detail:{el:media}}));}});")
# au survol, l'anneau d'aurore de la vignette continue au-delà de son cadre, sur le blanc
sub("media.addEventListener('mouseenter',()=>{it.ht=1;ensureVid(it);it.vid.play().catch(()=>{});});",
    "media.addEventListener('mouseenter',(e)=>{window.dispatchEvent(new CustomEvent('flux-hover',{detail:{el:media,x:e.clientX,y:e.clientY}}));it.ht=1;ensureVid(it);it.vid.play().catch(()=>{});});")
sub("it.uv+=(vt-it.uv)*0.08;","it.uv+=(vt-it.uv)*0.03;")
sub("  vec3 col=mix(duo,real,m);\n  col+=irid(d*2.5-uTime*0.35)*edge*0.55;","  vec3 col=mix(duo,real,m);")
sub("  vec3 col=mix(duo,real,m);","  vec3 col=mix(duo,real,m);\n  float e1=0.0, e2=m*(1.0-m)*4.0;\n  float ps=clamp(0.25+0.55*e2+(noise(uv*vec2(asp,1.0)*2.5+uTime*0.12)-0.5)*0.7,0.0,1.0);\n  vec3 aur=mix(vec3(0.03,0.10,0.32),vec3(0.0,0.42,0.52),smoothstep(0.0,0.35,ps));aur=mix(aur,vec3(0.10,0.86,0.46),smoothstep(0.3,0.7,ps));aur=mix(aur,vec3(0.72,0.96,0.40),smoothstep(0.72,1.0,ps));\n  col+=aur*e2*0.9;")
# la vidéo du hero est dessinée par l'eau (ses bords s'y mélangent) : on éteint l'autre rendu
sub("hero.mesh.visible=hr.bottom>0&&hr.width>0;","hero.mesh.visible=hr.bottom>0&&hr.width>0&&!document.documentElement.classList.contains('flux-hero');")
# =====================================================================
# Textes « ombre et lumière » (document de Ludovic, 22 déc. 2026)
# Chaque grande phrase est écrite deux fois : .duo-o se lit sur le noir, .duo-l sur le papier.
# Le dernier mot (celui qui bascule) est en italique.
# =====================================================================
import re
def bloc(debut,fin,neuf):
    global s
    if s.count(debut)!=1: sys.exit('bloc introuvable (%d) : %s'%(s.count(debut),debut[:80]))
    i=s.index(debut); j=s.index(fin,i)+len(fin); s=s[:i]+neuf+s[j:]
def duo(tag,cls,o,l,attrs=''):
    return '<%s class="%s duo" data-water%s><span class="duo-o">%s</span> <span class="duo-l">%s</span></%s>'%(tag,cls,attrs,o,l,tag)
# hero
i=s.index('    <div class="hero-media" id="heroMedia">'); j=s.index('    </div>\n',i)+len('    </div>\n')
media=s[i:j]
bloc('    <div class="hero-media" id="heroMedia">','  </section>\n','''    <div class="hero-bl">
      '''+duo('h1','h1','Éclairer, c’est choisir <br>ce qu’on <em>montre.</em>','Éclairer, c’est choisir <br>ce qu’on <em>cache.</em>')+'''
      <div class="hero-side">
        <p class="hero-p" data-water>Je révèle les univers des marques à travers le design, la narration et le mouvement.</p>
        <a class="down" href="#films" data-water data-ul><span>Mes projets</span> <span aria-hidden="true">↓</span></a>
      </div>
    </div>
    <div class="hero-strip">
      <p class="hero-roles" data-water>Art &amp; Creative director, Multidisciplinary designer, Creative technologist, AI Filmmaker</p>
      <p class="hero-hint" aria-hidden="true"><i></i><span class="hh-s">Chaque phrase en cache une autre. Éclairez-la.</span><span class="hh-t">Chaque phrase en cache une autre. Touchez-la.</span></p>
    </div>
'''+media+'''    <div class="hero-tc mono" aria-hidden="true" hidden><b id="heroTc">00:00:00:00</b></div>
  </section>
''')
# section 1
bloc('      <p class="display mani" id="mani0">','</div>\n','      <div class="ld">\n      '+duo('h2','display mani','Quand tout est possible,<br>il devient facile <br class="bm">de <em>créer.</em>','Quand tout est possible,<br>il devient difficile <br class="bm">de <em>choisir.</em>',' id="mani0"')+'''
      <div class="mv-mission mv-under ld-a">
        <p data-water>C’est notre devoir de créatifs de trouver de nouveaux chemins pour apporter aux marques plus de goût, de meilleures idées et des histoires qui restent une fois la magie éteinte.</p>
      </div>
      <div class="mv-mission mv-under ld-b">
        <p class="mono kicker" data-water>Ma mission</p>
        <p data-water>Aider les métiers créatifs et les marques à sublimer une simple idée en une création mémorable, en utilisant l’IA comme accélérateur de talent et non comme accélérateur de contenu.</p>
      </div>
      </div>
''')
# projets
sub('data-cursor="Voir|plus"><span>Voir plus</span>','data-cursor="Révéler|plus"><span>Révéler plus</span>')
# vision
bloc('      <p class="mono kicker">Ma vision</p>\n      <p class="display mani" id="mani">','jamais pu voir le jour autrement.</em></p>\n','      '+duo('h2','display mani','La machine<br>sait <em>comment.</em>','L’artiste<br>sait <em>pourquoi.</em>',' id="mani"')+'\n')
s=s.replace('sait <em>pourquoi.</em></span></h2>\n','''sait <em>pourquoi.</em></span></h2>
      <div class="mv-mission mv-under">
        <p class="mono kicker" data-water>Ma vision</p>
        <p data-water>Je crois à une hybridation des métiers, où l’IA révèle les artistes au lieu de les remplacer, pour donner vie à des idées qui n’auraient jamais pu voir le jour autrement.</p>
      </div>
''',1)
sub('aria-label="Ma mission et ma vision"','aria-label="Ma vision"')
# Sayki Studio : 才気 seul dans le noir ; la lumière en donne le sens
sub('  <section class="studio-sec" id="studio">','''  <section class="manifesto saiki" id="saiki" aria-label="Sayki Studio">
    <div class="pin-in wrap">
      <p class="mono kicker" data-water>Sayki Studio</p>
      <div class="sk duo" data-water>
        <span class="sk-c"><span class="duo-o" lang="ja" aria-hidden="true">才</span><span class="duo-l"><b><i class="ja" lang="ja">才</i> <em>sai</em></b> le talent, le don</span></span>
        <span class="sk-c"><span class="duo-o" lang="ja" aria-hidden="true">気</span><span class="duo-l"><b><i class="ja" lang="ja">気</i> <em>ki</em></b> l’esprit, l’énergie</span></span>
      </div>
    </div>
  </section>

  <section class="studio-sec" id="studio">''')
bloc('        <h2 class="display mani st-title" id="mani2">','        </div>\n','''        <h2 class="display mani st-title" id="mani2">Depuis 20 ans, je mets mon talent et mon esprit <em>au service des bonnes idées.</em></h2>
        <div class="st2-txt">
          <p>Je suis directeur artistique et designer multidisciplinaire, mon parcours me mène aujourd’hui à la réalisation vidéo et à la création d’univers de marques.</p>
          <p>J’utilise l’IA pour apporter aux marques et aux agences ma sensibilité et une combinaison entre technicité et direction artistique. Elle me permet de livrer des projets remarquables, dans des budgets et des délais adaptés à nos nouvelles réalités.</p>
        </div>
''')
s=s.replace('class="roll" href="#studio"','class="roll" href="#saiki"').replace('class="big" href="#studio"','class="big" href="#saiki"')
sub("['#studio','Studio'],['#contact','Contact']]\n","['#saiki','Studio'],['#studio','Studio'],['#contact','Contact']]\n")
# le menu passe au noir quand le papier l'atteint
sub('window.__finLight=w.top<40;','window.__finLight=w.top<H*.1;')
# contact
bloc('        <h2 class="display fin-h">','</h2>\n','        '+duo('h2','display fin-h','Tout projet<br>commence<br>dans le <em>noir.</em>','Tout projet<br>finit<br>dans la <em>lumière.</em>')+'\n')
sub('<a class="fin-m" ','<a class="fin-m" data-water ')
sub('<a class="fin-t" ','<a class="fin-t" data-water ')
sub('<a class="btn mag fin-send" ','<a class="btn fin-send" data-water data-ul ')
sub('</head>',"""<style>
/* ===== ombre et lumière : deux phrases au même endroit ===== */
.duo{text-wrap:wrap !important;max-width:none !important}
.duo>span{display:block;white-space:nowrap}
.duo .duo-l{color:var(--ecran)}
html:not(.flux-lede) .duo .duo-o{color:color-mix(in srgb,var(--lum) 56%,transparent)}
html:not(.flux-lede) .duo>.duo-l{margin-top:.35em}
html:not(.flux-lede) .duo .duo-o em{color:inherit}
.flux-lede .duo:not(.sk){display:grid !important;justify-items:start}
.flux-lede .duo:not(.sk)>span{grid-area:1/1}
.flux-lede [data-water],.flux-lede [data-water] *{color:transparent !important;text-shadow:none !important;opacity:1 !important;border-color:transparent !important;transition:none !important}
/* hero : la phrase et son texte forment un seul bloc ; trois mises en page (A bloc, B affiche, C cinémascope) */
#top.hero{--in:calc(var(--hm) + clamp(0px,1.2vw,28px));--st:clamp(58px,8.4vh,84px);display:block !important;height:100svh;min-height:600px !important;padding:0 !important;text-align:left}
#top .hero-media{position:absolute;inset:clamp(56px,7vh,96px) 0 auto auto;z-index:0;width:67vw;height:min(74svh,52vw);aspect-ratio:auto;overflow:hidden}
#top .hero-bl{position:absolute;z-index:1;left:var(--in);bottom:calc(var(--st) + clamp(34px,6.4vh,76px));display:flex;flex-direction:column;align-items:flex-start;gap:clamp(22px,3.4vh,40px);padding-top:.2em}
#top .h1{display:block;text-transform:none;letter-spacing:-.028em !important;line-height:.98 !important;font-size:clamp(40px,min(5.7vw,12svh),150px) !important;align-items:start;margin:0;padding-top:.12em}
#top .hero-side{display:flex;align-items:flex-end;gap:clamp(32px,3.6vw,72px)}
#top .hero-p{margin:0;max-width:20.5em;font-size:clamp(15px,1.12vw,23px);line-height:1.48;color:var(--lum);text-wrap:balance}
#top .down{margin:0;flex:none;font-size:clamp(14px,1.05vw,21px);color:var(--lum)}
/* B : affiche, tout sur l'axe */
[data-mise=b] #top .hero-media{inset:clamp(64px,8vh,110px) auto auto 13vw;width:74vw;height:min(66svh,48vw)}
[data-mise=b] #top .hero-bl{left:0;right:0;align-items:center;text-align:center;bottom:calc(var(--st) + clamp(22px,4.2vh,52px));gap:clamp(18px,2.6vh,32px)}
[data-mise=b] #top .h1.duo,[data-mise=b] #top .h1.duo>span{text-align:center !important}
[data-mise=b] #top .h1.duo{justify-items:center;font-size:clamp(38px,min(5.2vw,10.6svh),136px) !important}
[data-mise=b] #top .hero-side{flex-direction:column;align-items:center;gap:clamp(16px,2.4vh,28px)}
[data-mise=b] #top .hero-p{max-width:32em}
/* C : cinémascope, la phrase d'une seule ligne sous l'image */
[data-mise=c] #top .hero-media{width:88vw;height:min(70svh,46vw)}
[data-mise=c] #top .h1 br{display:none}
[data-mise=c] #top .h1{font-size:clamp(34px,min(5.3vw,13svh),150px) !important}
[data-mise=c] #top .hero-bl{bottom:calc(var(--st) + clamp(28px,5.4vh,64px));gap:clamp(14px,2.2vh,28px)}
[data-mise=c] #top .hero-side{align-items:baseline}
[data-mise=c] #top .hero-p{max-width:none;white-space:nowrap}
@media (min-width:900px){[data-mise=b] #top .hero-strip{justify-content:center !important}}
/* le choix, le temps de la comparaison */
.mise{position:fixed;z-index:30;left:50%;top:clamp(20px,3vh,30px);translate:-50% 0;display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(30,30,30,.82);transition:opacity .4s}
.mise button{all:unset;cursor:pointer;padding:7px 14px;border-radius:999px;font:500 12.5px/1 var(--f-body);color:#d8d6d0}
.mise button[aria-pressed=true]{background:#f4f3f0;color:#141414}
.mise button:focus-visible{outline:2px solid #fff}
.mise.off{opacity:0;pointer-events:none}
@media (max-width:899px){.mise{display:none}}
#top .hero-strip{position:absolute;z-index:2;left:var(--in);right:var(--in);bottom:0;height:var(--st);display:flex;align-items:center;justify-content:flex-start;gap:clamp(28px,3.4vw,84px);border-top:1px solid color-mix(in srgb,var(--lum) 16%,transparent)}
#top .hero-roles{margin:0;max-width:none;font-size:clamp(12px,.88vw,18px);line-height:1.5;color:color-mix(in srgb,var(--lum) 66%,transparent);opacity:1;transform:none}
#top .hero-hint{display:flex;align-items:center;gap:.75em;margin:0;flex:none;font-size:clamp(12px,.88vw,18px);line-height:1.5;color:var(--lum);transition:opacity .9s ease}
#top .hero-hint i{flex:none;width:7px;height:7px;border-radius:50%;background:var(--lum);box-shadow:0 0 14px 3px color-mix(in srgb,var(--lum) 45%,transparent);animation:hhP 2.8s ease-in-out infinite}
@keyframes hhP{0%,100%{opacity:.25}50%{opacity:1}}
#top .hero-strip{transition:opacity 1.4s ease 1.5s}
.js-intro:not(.is-in) #top .hero-strip{opacity:0}
.flux-lede.a-eclaire #top .hero-hint{opacity:0}
html:not(.flux-lede) #top .hero-hint{display:none}
.hh-t{display:none}@media (hover:none){.hh-s{display:none}.hh-t{display:inline}}
@media (min-width:900px) and (max-aspect-ratio:11/10){#top .hero-media{width:82vw;height:60svh}[data-mise=b] #top .hero-media{left:6vw;width:88vw;height:58svh}[data-mise=c] #top .hero-media{width:94vw;height:62svh}}
/* section 1 et vision : la phrase à gauche, le texte à droite */
.mv-under p:not(.kicker){margin:0 !important;font-size:clamp(17px,1.3vw,22px) !important;line-height:1.42 !important;max-width:36ch !important}
.mv-under p+.kicker{margin-top:clamp(28px,4.4vh,48px) !important}
.mv-under .kicker{margin-bottom:14px !important}
#mani.duo,#mani0.duo{font-size:clamp(40px,min(7vw,17svh),150px);line-height:.94}
@media (min-width:1000px){#manifeste .pin-in{grid-template-columns:minmax(0,1fr) minmax(0,min(25rem,29vw));column-gap:clamp(40px,6vw,120px);align-items:end}}
/* section 1 : un seul bloc au centre de l'écran. La phrase sur deux lignes, le devoir à gauche, la mission à droite, plus bas */
@media (min-width:900px){
  #lede .pin-in{display:flex !important;justify-content:center;align-items:center}
  #lede .ld{--t:clamp(46px,min(5.5vw,12.5svh),160px);flex:none;width:calc(var(--t)*11.6);display:grid;grid-template-columns:minmax(0,5fr) minmax(0,5fr);column-gap:calc(var(--t)*1.6)}
  #lede #mani0.duo{grid-column:1/-1;justify-self:start;margin:0 !important;font-size:var(--t);line-height:.98}
  #lede .bm{display:none}
  #lede .ld-a{margin:clamp(34px,6vh,84px) 0 0}
  #lede .ld-b{margin:clamp(110px,17.5vh,250px) 0 0}
  #lede .mv-under p:not(.kicker){font-size:clamp(16px,1.28vw,29px) !important;max-width:none !important;text-wrap:pretty}
}
/* 才気 : seul dans le noir, en très grand ; son sens dans la lumière */
.saiki .pin-in{justify-items:center;text-align:center}
.saiki .kicker{margin:0 0 clamp(10px,2vh,24px)}
.sk{display:flex;justify-content:center;gap:clamp(0px,1.4vw,28px)}
.sk .sk-c{display:grid;place-items:center;white-space:normal}
.sk .sk-c>span{display:block}
.flux-lede .sk .sk-c>span{grid-area:1/1}
.sk .duo-o{font-family:"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif;font-weight:500;font-size:min(43vw,30rem,62svh);line-height:1.1}
.sk .duo-l{font-family:var(--f-display);font-size:clamp(21px,2.3vw,44px);line-height:1.12;letter-spacing:-.015em;text-align:center}
.sk .duo-l b{display:block;font-weight:400;font-size:1.5em;line-height:1.15}
.sk .duo-l .ja{font-family:"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif;font-style:normal;font-weight:500;font-size:.86em}
.has-flux #studio{margin-top:0 !important}
/* contact : la question devient une affirmation que le papier vient éclairer */
#contact .fin-h.duo{width:auto;font-size:clamp(56px,8.4vw,150px);line-height:.94}
.flux-lede #contact .fin-h.duo{justify-items:center;justify-content:center}
.has-flux #contact.fin:not(.fin-flow){height:330vh !important}
.has-flux #contact.fx-q .fin-q,.has-flux #contact.fx-show .fin-q{opacity:1 !important;filter:none !important}
.has-flux #contact.fx-show .fin-q{pointer-events:none}
.has-flux .fin.fin-flow .fin-qb{height:275vh;height:275svh}
.has-flux .fin.fin-flow .fin-w{margin-top:-140vh;margin-top:-140svh;min-height:175vh;min-height:175svh;pointer-events:none}
.has-flux .fin.fin-flow.fx-show .fin-w{pointer-events:auto}
@media (max-width:899px){
  #top.hero{--in:calc(var(--hm) + 4px);--st:66px;min-height:560px !important}
  :root #top .hero-media{inset:70px 0 auto 0 !important;width:100%;height:56svh}
  :root #top .hero-bl{left:var(--in);right:var(--in);bottom:calc(var(--st) + 30px);gap:22px;align-items:flex-start;text-align:left}
  :root #top .h1.duo{font-size:clamp(33px,10vw,88px) !important;justify-items:start}
  :root #top .h1 br{display:inline}
  :root #top .hero-side{flex-direction:row;align-items:flex-end;gap:22px;width:100%;justify-content:space-between}
  :root #top .hero-p{font-size:14.5px;max-width:27ch;white-space:normal}
  :root #top .down{font-size:14.5px;white-space:nowrap}
  #top .hero-roles{display:none}
}
@media (max-width:899px) and (max-height:640px){:root #top .hero-media{height:48svh}}
@media (max-width:899px){
  #mani.duo,#mani0.duo{font-size:clamp(30px,10.4vw,84px)}
  #lede #mani0.duo{margin-left:0 !important;margin-right:0 !important}
  #contact .fin-h.duo{font-size:clamp(44px,15vw,120px)}
}
</style>
</head>""")
# rappel sans WebGL ni animation : les deux phrases s'affichent l'une sous l'autre
(R/'public/preview-flux.html').write_text(s,encoding='utf-8')
print('écrit : public/preview-flux.html (%d Ko)'%(len(s.encode())//1024))
