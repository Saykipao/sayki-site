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
.fin.fin-flow .fx-ft{bottom:calc(92px + env(safe-area-inset-bottom,0px))}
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
.has-flux #contact .fin-c{pointer-events:none}
.has-flux #contact.fx-show .fin-c{pointer-events:auto}
.has-flux #contact .fin-q{transition:opacity .55s,filter .55s}
.has-flux #contact.fx-show .fin-q{opacity:0;filter:blur(12px)}
</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&text=%E6%89%8D%E6%B0%97&display=swap">
</head>'''
sub('</head>',css)
sub('</body>','''<script>\n'''+js+'\n</script>\n<script>\n'+(R/'outils/mesure.js').read_text(encoding='utf-8')+'\n</script>\n<script>\n'+(R/'outils/grain.js').read_text(encoding='utf-8')+'\n</script>\n<script>\n'+(R/'outils/son.js').read_text(encoding='utf-8')+'\n</script>\n</body>')
# le son : un bouton dans l'en-tête, avant le menu
sub('  <button class="hd-menu mono" id="menuBtn"','  <button class="hd-son" id="sonBtn" type="button" aria-pressed="false" aria-label="Mettre la musique"><span class="hd-son-t">Son</span><svg viewBox="0 0 28 14" aria-hidden="true"><path d="M-14 7q3.5-6 7 0t7 0 7 0 7 0 7 0 7 0 7 0 7 0" vector-effect="non-scaling-stroke"/></svg></button>\n  <button class="hd-menu mono" id="menuBtn"')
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
sub('<p class="mono kicker">Le studio</p>','<p class="mono kicker" data-water>Ludovic Pahaut</p>')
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
sub("  vec3 col=mix(duo,real,m);","  vec3 col=mix(duo,real,m);\n  float e1=0.0, e2=m*(1.0-m)*4.0;\n  float ps=clamp(0.25+0.55*e2+(noise(uv*vec2(asp,1.0)*2.5+uTime*0.12)-0.5)*0.7,0.0,1.0);\n  vec3 aur=mix(uAu[0],uAu[1],smoothstep(0.0,0.35,ps));aur=mix(aur,uAu[2],smoothstep(0.3,0.7,ps));aur=mix(aur,uAu[3],smoothstep(0.72,1.0,ps));\n  col+=aur*e2*0.9;")
# les vignettes partagent les couleurs d'aurore de l'eau
sub("uniform float uHover; uniform vec2 uMouse; uniform float uTime; uniform float uVel; uniform float uAlpha; uniform float uProg; uniform float uPar;","uniform float uHover; uniform vec2 uMouse; uniform float uTime; uniform float uVel; uniform float uAlpha; uniform float uProg; uniform float uPar; uniform vec3 uAu[4];")
sub("uAlpha:{value:0},uProg:{value:0},uPar:{value:0}}});","uAlpha:{value:0},uProg:{value:0},uPar:{value:0},uAu:{value:window.__AU||(window.__AU=[[.03,.10,.32],[0,.42,.52],[.10,.86,.46],[.72,.96,.40]].map(c=>new THREE.Vector3(...c)))}}});")
# le studio et le mur de clients sont dessinés par l'eau : la souris y révèle la lumière comme ailleurs
sub('<p class="refs-l mono wrap">','<p class="refs-l mono wrap" data-water>')
sub("studio.mesh.visible=sr2.bottom>0&&sr2.top<H;","studio.mesh.visible=sr2.bottom>0&&sr2.top<H&&!document.documentElement.classList.contains('flux-hero');")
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
      '''+duo('h1','h1','Éclairer, c’est<br>choisir ce que<br>l’on <em>cache.</em>','Éclairer, c’est<br>choisir ce que<br>l’on <em>montre.</em>')+'''
      <div class="hero-side">
        <p class="hero-p" data-water>Je révèle les univers des marques à travers le design, la narration et le mouvement.</p>
        <a class="down" href="#films" data-water data-ul><span>Mes projets</span> <span aria-hidden="true">↓</span></a>
      </div>
    </div>
    <div class="hero-strip">
      <p class="hero-roles" data-water>Art &amp; Creative director, Multidisciplinary designer, Creative technologist, AI Filmmaker</p>
    </div>
'''+media+'''    <div class="hero-tc mono" aria-hidden="true" hidden><b id="heroTc">00:00:00:00</b></div>
  </section>
''')
# section 1
bloc('      <p class="display mani" id="mani0">','</div>\n','      <div class="s1">\n      '+duo('h2','display mani','Quand tout est possible,<br>il devient facile <br class="bm">de <em>créer.</em>','Quand tout est possible,<br>il devient difficile <br class="bm">de <em>choisir.</em>',' id="mani0"')+'''
      <div class="mv-mission mv-under s1-a">
        <p class="duo" data-water><span class="duo-o">C’est notre devoir de créatifs de trouver de nouveaux chemins pour apporter aux marques plus de goût, de meilleures idées et des histoires qui restent une fois la magie éteinte.</span> <span class="duo-l">C’est mon besoin d’artiste de trouver de nouveaux mondes pour apporter aux gens plus d’émotion, de belles images et des histoires qui restent une fois la lumière éteinte.</span></p>
      </div>
      <div class="mv-mission mv-under s1-b">
        <p class="mono kicker" data-water>Ma mission</p>
        <p class="duo" data-water><span class="duo-o">Aider les métiers créatifs et les marques à sublimer une simple idée en une création mémorable, en utilisant l’IA comme accélérateur de talent et non comme accélérateur de contenu.</span> <span class="duo-l">Aider l’enfant que je suis resté à transformer un simple dessin en un monde à explorer, en utilisant l’IA comme accélérateur de rêves et non comme accélérateur de contenu.</span></p>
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
        <p class="duo" data-water><span class="duo-o">Je crois à une hybridation des métiers, où l’IA révèle les artistes au lieu de les remplacer, pour donner vie à des idées qui n’auraient jamais pu voir le jour autrement.</span> <span class="duo-l">Je crois à une hybridation des émotions, où ma part d’ombre révèle la lumière au lieu de l’éteindre, pour donner vie à des histoires qui n’auraient jamais pu voir le jour autrement.</span></p>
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
bloc('        <h2 class="display mani st-title" id="mani2">','        </div>\n','''        <h2 class="display mani st-title" id="mani2" data-water>Depuis 20 ans, je mets mon talent et mon esprit <em>au service des bonnes idées.</em></h2>
        <div class="st2-txt">
          <p data-water>Je suis directeur artistique et designer multidisciplinaire, mon parcours me mène aujourd’hui à la réalisation vidéo et à la création d’univers de marques.</p>
          <p data-water>J’utilise l’IA pour apporter aux marques et aux agences ma sensibilité et une combinaison entre technicité et direction artistique. Elle me permet de livrer des projets remarquables, dans des budgets et des délais adaptés à nos nouvelles réalités.</p>
        </div>
''')
s=s.replace('class="roll" href="#studio"','class="roll" href="#saiki"').replace('class="big" href="#studio"','class="big" href="#saiki"')
sub("['#studio','Studio'],['#contact','Contact']]\n","['#saiki','Studio'],['#studio','Studio'],['#contact','Contact']]\n")
# le menu passe au noir quand le papier l'atteint
sub('window.__finLight=w.top<40;','window.__finLight=w.top<H*.1;')
# anciens effets du contact : invisibles depuis l'eau, mais ils tournaient encore (deux toiles WebGL)
sub("var ov=sayAuroraOv(cv), ov2=sayAuroraOv(cv2);","var ov=null, ov2=null;")
sub("var draw=sayAurora(cv,true); if(!draw&&cv)","var draw=null; if(!draw&&cv)")
sub("    else { var ep=(Math.max(0,e)*100)","    else if(!root.classList.contains('has-flux')) { var ep=(Math.max(0,e)*100)")
# images des vignettes : décodées hors du dessin, avant d'arriver à l'écran, et envoyées à la carte graphique une par image
sub("im.onload=function(){ gl.bindTexture(gl.TEXTURE_2D,t);","var pret=function(){ file.push(function(){ gl.bindTexture(gl.TEXTURE_2D,t);")
sub("m._ok=1; dirty=true; }; im.src=m._src; }","m._ok=1; dirty=true; }); }; im.src=m._src; if(im.decode) im.decode().then(pret,function(){ if(im.complete&&im.naturalWidth) pret(); else im.onload=pret; }); else im.onload=pret; }\n    var file=[];")
# vignettes mobiles : une seule toile collée à la page, dessinée directement (avant : une toile par vignette, recopiée à chaque image)
def entre(a,b,neuf):
    global s
    if s.count(a)!=1: sys.exit('introuvable (%d) : %s'%(s.count(a),a[:80]))
    i=s.index(a); j=s.index(b,i); s=s[:i]+neuf+s[j:]
sub("var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,depth:false,stencil:false,preserveDrawingBuffer:true});","var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});")
sub("float Z=0.;vec2 C=uV*.5;","float Z=0.;vec2 C=uR.xy+uR.zw*.5;")
sub("O3.step(v*.003+acc*.07);","O3.step(v*.003+acc*.07); if(mode===4){")
sub("gl.bufferSubData(gl.ARRAY_BUFFER,0,SB);","gl.bufferSubData(gl.ARRAY_BUFFER,0,SB); }")
entre("      var c=document.createElement('canvas'); c.className='flag-cv';","    var dirty=true;","""    });
    cv.className='flag-cv'; cv.setAttribute('aria-hidden','true'); var fxc=document.getElementById('flux'), HT=0, PD=0, CWf=0;
    if(fxc) fxc.parentNode.insertBefore(cv,fxc.nextSibling); else document.body.insertBefore(cv,document.body.firstChild);
    function cadre(){ cv.style.cssText='position:fixed;top:0;height:100vh;height:100lvh'; HT=cv.offsetHeight||innerHeight; PD=Math.round(HT*.12); CWf=innerWidth;
      cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:'+(HT+2*PD)+'px;z-index:0;pointer-events:none;will-change:transform;visibility:hidden'; cv.width=Math.round(CWf*dpr); cv.height=Math.round((HT+2*PD)*dpr); vu=false; }
    var vu=false;
""")
sub("    var last=scrollY, vel=0, pvel=0, amp=0,","    cadre();\n    var last=scrollY, vel=0, pvel=0, amp=0,")
entre("      for(var i=0;i<medias.length;i++){ var m=medias[i]; if(!m._src) continue;","      requestAnimationFrame(f);}\n    addEventListener('resize'","""      if(file.length) file.shift()();
      if(fr.top<H*2.5&&fr.bottom>-H) for(var pi=0;pi<medias.length;pi++){ var pm0=medias[pi]; if(pm0._tex||!pm0._src) continue; var pr=pm0.getBoundingClientRect(); if(pr.width&&pr.top<H*2.5&&pr.bottom>-H){ load(pm0); break; } }
      var CHf=HT+2*PD, ici=fr.bottom>-PD&&fr.top<H+PD;
      if(ici!==vu){ vu=ici; cv.style.visibility=ici?'visible':'hidden'; d=true; }
      if(ici){ var liste=[], bouge=moving||d, sg='';
        for(var i=0;i<medias.length;i++){ var m=medias[i]; if(!m._src) continue; var r=m.getBoundingClientRect(); if(r.bottom<-PD-60||r.top>H+PD+60||!r.width) continue;
          load(m); if(!m._ok) continue;
          var live=m._film.classList.contains('is-live')&&m._vid&&m._vid.readyState>=2&&m._vid.videoWidth>0;
          m._live+=((live?1:0)-m._live)*0.12; m._neuve=live&&m._vid.currentTime!==m._ct; if(live) m._ct=m._vid.currentTime;
          if(m._neuve||(live&&m._live<.98)||(!live&&m._live>.02)||!m._on) bouge=true; m._islive=live; sg+=i+':'+Math.round(r.top+y)+'x'+Math.round(r.width)+' '; liste.push([m,r]); }
        if(sg!==f.sg){ f.sg=sg; bouge=true; }
        if(bouge){ cv.style.transform='translate3d(0,'+(y-PD)+'px,0)'; gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform2f(U.uV,CWf,CHf); gl.uniform1f(U.uD,H*1.25); gl.uniform1f(U.uAmp,amp); gl.uniform1f(U.uT,T); gl.uniform1f(U.uTy,Ty); gl.uniform1f(U.uMode,mode); gl.uniform1f(U.uSv,sv); gl.uniform1f(U.uVH,H); gl.uniform1f(U.uOff,-PD); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(U.uTex,0); gl.uniform1f(U.uAl,1);
          liste.forEach(function(e){ var m=e[0], r=e[1], live=m._islive;
            if(live){ if(!m._vt){m._vt=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,m._vt); texParams(); m._neuve=true;} gl.bindTexture(gl.TEXTURE_2D,m._vt);
              if(m._neuve){ gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true); try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m._vid);}catch(x){live=false;} } }
            if(!live) gl.bindTexture(gl.TEXTURE_2D,m._tex);
            if(m._rad==null) m._rad=parseFloat(getComputedStyle(m).borderTopLeftRadius)||0;
            gl.uniform4f(U.uR,r.left,r.top+PD,r.width,r.height); gl.uniform2f(U.uSz,r.width,r.height); gl.uniform1f(U.uSeed,m._seed); gl.uniform1f(U.uRad,m._rad); gl.uniform1f(U.uPosY,m._py);
            gl.uniform2f(U.uTexRes,live?m._vid.videoWidth:m._w,live?m._vid.videoHeight:m._h); gl.uniform1f(U.uLive,live?Math.max(m._live,.0001):0);
            gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
            if(!m._on){ m._on=1; m.classList.add('gl-on'); } }); } }
""")
sub("    addEventListener('resize',function(){dirty=true;});\n    requestAnimationFrame(f);","    addEventListener('resize',function(){dirty=true; if(innerWidth!==CWf) cadre();});\n    requestAnimationFrame(f);")
# Ludovic Pahaut : l'artiste dans l'ombre, l'homme dans la lumière
def paire(o,l,attrs=''): 
    global s
    i=s.index(o); assert s.count(o)==1,o[:60]
    s=s.replace(o,'<span class="duo-o">'+o+'</span> <span class="duo-l">'+l+'</span>')
paire('Depuis 20 ans, je mets mon talent et mon esprit <em>au service des bonnes idées.</em>','Depuis toujours, je mets<br>mon cœur et mon temps<br><em>au service de ceux que j’aime.</em>')
s=s.replace('Depuis 20 ans, je mets mon talent et mon esprit <em>','Depuis 20 ans, je mets<br>mon talent et mon esprit<br><em>')
paire('Je suis directeur artistique et designer multidisciplinaire, mon parcours me mène aujourd’hui à la réalisation vidéo et à la création d’univers de marques.','Je suis un mari et le père de deux enfants, mon parcours me mène aujourd’hui du footing du dimanche au film du soir, avec de la musique entre les deux.')
paire('J’utilise l’IA pour apporter aux marques et aux agences ma sensibilité et une combinaison entre technicité et direction artistique. Elle me permet de livrer des projets remarquables, dans des budgets et des délais adaptés à nos nouvelles réalités.','J’éteins l’IA pour apporter à ma femme et à mes enfants ma présence et une combinaison entre bons petits plats et jeux vidéo. Ils me permettent de vivre des moments remarquables, sans budget ni délai, loin de toutes nos nouvelles réalités.')
sub('<h2 class="display mani st-title" id="mani2" data-water><span class="duo-o">','<h2 class="display mani st-title duo" id="mani2" data-water><span class="duo-o">')
s=s.replace('<p data-water><span class="duo-o">','<p class="duo" data-water><span class="duo-o">')
# le portrait : une version légère sur téléphone et tablette (l'original en 1920 px était renvoyé à la carte graphique à chaque image)
sub('id="svDuo" src="assets/studio.mp4" poster="assets/studio.jpg" autoplay muted loop playsinline preload="auto"></video>','id="svDuo" poster="assets/studio.jpg" autoplay muted loop playsinline preload="auto"><source src="assets/studio-m.mp4" type="video/mp4" media="(max-width: 600px)"><source src="assets/studio-t.mp4" type="video/mp4" media="(max-width: 1024px)"><source src="assets/studio.mp4" type="video/mp4"></video>')
# la couleur du navigateur (barre d'adresse, fond) change une fois le geste terminé, pas en plein milieu du volet
sub("function sayChrome(light,end){ var k=(light?1:0)+(end?2:0); if(k===sayChromeState) return; sayChromeState=k;","var sayChromeT=0,sayChromeV=null; addEventListener('scroll',function(){ sayChromeT=performance.now(); },{passive:true});\nfunction sayChrome(light,end){ var k=(light?1:0)+(end?2:0); if(k===sayChromeState||performance.now()-sayChromeT<350) return; sayChromeState=k;")
# une vidéo sortie de l'écran ne s'arrête qu'après quelques secondes : la relancer coûte cher au téléphone quand on fait des va-et-vient
sub("if(v.paused&&!v.dataset.hold) v.play().catch(()=>{});} else if(!v.paused) v.pause();})","clearTimeout(v._zz); if(v.paused&&!v.dataset.hold) v.play().catch(()=>{});} else {clearTimeout(v._zz); v._zz=setTimeout(()=>{if(!v.paused) v.pause();},6000);}})")
# mobile, bas de page : la phrase puis les infos défilent comme une vraie page (rien n'est déplacé par calcul) ; le fond du navigateur suit le papier
sub("    sec.classList.add('fin-flow','is-end'); var fw=sec.querySelector('.fin-w');","    sec.classList.add('fin-flow','is-end'); var fw=sec.querySelector('.fin-w'), fond=null; fw.appendChild(fw.querySelector('.fx-ft')); window.__fondNat=true;")
sub("      window.__finLight=w.top<H*.1;","      var fd=w.top<H; if(fd!==fond){ fond=fd; document.documentElement.style.backgroundColor=document.body.style.backgroundColor=fd?'#f1f0ec':''; document.documentElement.style.overscrollBehaviorY=fd?'none':''; }\n      window.__finLight=w.top<H*.1;")
sub("  document.documentElement.style.backgroundColor=end?","  if(window.__fondNat) return;\n  document.documentElement.style.backgroundColor=end?")
# services : quatre métiers, trois exemples chacun, rien d'autre
SERV=[('Sites, apps<br> et expériences',['Site web','Application et MVP','Site immersif 3D','Jeu web','Gamification']),
 ('Branding et<br> univers de marque',['Logo et identité visuelle','Brand book','Visual design','Direction artistique','Film de notoriété','Publicité vidéo']),
 ('Personnages<br> et animation',['Mascotte de marque','Character sheet','Film d’animation explicatif','Publicité narrative']),
 ('IP pour films et<br> séries d’animation',['Direction artistique et créative','Character design','Création d’univers','Teaser','Site de présentation'])]
i=s.index('  <div class="svc wrap"'); j=s.index('</p>\n  </div>',s.index('<p class="svc-incl',i))+len('</p>\n  </div>')
s=s[:i]+'  <div class="svc wrap" aria-label="Services">\n    <p class="display svc-qui">Services en direction artistique, <br>créative et développement.</p>\n'+''.join('    <article class="svc-row"><h3 class="display svc-name"><span>%s</span></h3><ul class="svc-l">%s</ul></article>\n'%(n,''.join('<li>%s</li>'%x for x in l)) for n,l in SERV)+'  </div>'+s[j:]
# chargement : la barre est dessinée par l'eau, le site s'ouvre sans volet
sub("ldBar.style.setProperty('--p',shown.toFixed(4));","ldBar.style.setProperty('--p',shown.toFixed(4)); window.__charge=shown;")
sub("    setTimeout(()=>{ intro(true);\n","    if(root.classList.contains('has-flux')){ setTimeout(()=>{ intro(true); ld.classList.add('gone'); setTimeout(()=>{ld.hidden=true; root.classList.remove('is-loading');},700); },260); return; }\n    setTimeout(()=>{ intro(true);\n")
# le bouton Contact mène aux coordonnées, tout au bout
sub("  window.scrollTo({top:Math.max(0,y),behavior:","  window.scrollTo({top:sel==='#contact'?document.documentElement.scrollHeight:Math.max(0,y),behavior:")
# contact
bloc('        <h2 class="display fin-h">','</h2>\n','        <h2 class="display fin-h duo" data-water><span>Tout projet<br>commence<br>dans le <em>noir…</em></span></h2>\n')
# le volet découvre la suite de la phrase ; les coordonnées arrivent en continuant à défiler
sub('        <div class="fin-c">','        <div class="fin-roll"><div class="fin-l"><p class="display fin-h duo" data-water><span>et prend vie<br>dans la <em>lumière.</em></span></p></div><div class="fin-p">\n        <div class="fin-c">')
sub('<a href="/mentions-legales/">Mentions légales</a></p>\n      </div>\n      <p class="fin-crumb','<a href="/mentions-legales/">Mentions légales</a></p>\n        </div></div>\n      </div>\n      <p class="fin-crumb')
sub("run=Math.max(1,r.height-IH0), off=Math.min(Math.max(-r.top,0),run), p=off/run;","run=Math.max(1,r.height-IH0), off=Math.min(Math.max(-r.top,0),run), p=Math.min(1,off/(IH0*2.3));")
sub("(function g(t){ var w=fw.getBoundingClientRect(), H=innerHeight;","(function g(t){ var w=fw.getBoundingClientRect(), H=innerHeight;")
sub("  var eS=0;\n  if(!root.classList.contains('is-smooth')&&matchMedia","  window.__finRoll=1;\n  var eS=0;\n  if(!root.classList.contains('is-smooth')&&matchMedia")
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
/* hero : la phrase et son texte forment un seul bloc , ancré en bas à gauche */
:root{--gx:max(var(--pad),calc((100% - 1560px)/2))}
/* le menu et le hero suivent la grille du site */
@media (min-width:900px){.has-flux .hd{padding-left:var(--gx) !important;padding-right:var(--gx) !important}}
#top.hero{--in:var(--gx);--st:clamp(58px,8.4vh,84px);display:block !important;height:100svh;min-height:600px !important;padding:0 !important;text-align:left}
#top .hero-media{position:absolute;inset:clamp(56px,7vh,96px) 0 auto auto;z-index:0;width:min(67vw,calc(100vw - (100vw - 1560px)/2 - 520px));height:min(74svh,52vw);aspect-ratio:auto;overflow:hidden}
#top .hero-bl{position:absolute;z-index:1;left:var(--in);right:var(--in);bottom:calc(var(--st) + clamp(34px,6.4vh,76px));display:flex;flex-direction:column;align-items:flex-start;gap:clamp(22px,3.4vh,40px);padding-top:.2em}
#top .h1{display:block;text-transform:none;letter-spacing:-.028em !important;line-height:.92 !important;font-size:clamp(48px,min(9vw,17.5svh),196px) !important;align-items:start;margin:0;padding-top:.12em}
#top .hero-side{width:100%;justify-content:space-between;display:flex;align-items:baseline;gap:clamp(32px,3.6vw,72px)}
#top .hero-p{margin:0;white-space:nowrap;font-size:clamp(15px,1.12vw,23px);line-height:1.48;color:var(--lum)}
#cursor:not(.big) .c{width:var(--cur,12px);height:var(--cur,12px);margin:calc(var(--cur,12px)/-2) 0 0 calc(var(--cur,12px)/-2)}
#top .down{margin:0;flex:none;font-size:clamp(14px,1.05vw,21px);color:var(--lum)}
#top .hero-strip{position:absolute;z-index:2;left:var(--in);right:var(--in);bottom:0;height:var(--st);display:flex;align-items:center;justify-content:flex-start;gap:clamp(28px,3.4vw,84px);border-top:1px solid color-mix(in srgb,var(--lum) 16%,transparent)}
#top .hero-roles{margin:0;max-width:none;font-size:clamp(12px,.88vw,18px);line-height:1.5;color:color-mix(in srgb,var(--lum) 66%,transparent);opacity:1;transform:none}
#top .hero-strip{transition:opacity 1.4s ease 1.5s}
.js-intro:not(.is-in) #top .hero-strip{opacity:0}
@media (min-width:900px) and (max-aspect-ratio:11/10){#top .hero-media{width:82vw;height:60svh}}
/* section 1 et vision : la phrase à gauche, le texte à droite */
.mv-under p:not(.kicker){margin:0 !important;font-size:clamp(17px,1.3vw,22px) !important;line-height:1.42 !important;max-width:36ch !important}
.mv-under p+.kicker{margin-top:clamp(28px,4.4vh,48px) !important}
.mv-under .kicker{margin-bottom:14px !important}
#mani.duo,#mani0.duo{font-size:clamp(40px,min(7vw,17svh),150px);line-height:.94}
@media (min-width:1000px){#manifeste .pin-in{grid-template-columns:minmax(0,1fr) minmax(0,min(25rem,29vw));column-gap:clamp(40px,6vw,120px);align-items:end}}
/* section 1 : sur la grille du site. La phrase sur deux lignes, le devoir à gauche, la mission sur la colonne de droite des services, plus bas */
@media (min-width:900px){
  #lede .pin-in{display:flex !important;align-items:center}
  #lede .s1{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);column-gap:clamp(32px,6vw,120px)}
  #lede #mani0.duo{grid-column:1/-1;justify-self:start;margin:0 !important}
  #lede .bm{display:none}
  #lede .s1-a{margin:clamp(34px,6vh,84px) 0 0}
  #lede .s1-b{margin:clamp(110px,17.5vh,250px) 0 0}
  #lede .mv-under p:not(.kicker){font-size:clamp(16px,1.3vw,22px) !important;max-width:27em !important;text-wrap:pretty}
}
.flux-lede .mwall{border-color:transparent}.flux-lede .refs:not(.natif) .mwall-r span{color:transparent !important;animation:none !important;opacity:1 !important}
.flux-hero #studioMedia{opacity:.001 !important}
/* chargement : l'écran laisse voir l'eau, le filet d'aurore remplace la barre */
.ld-shine{background-image:linear-gradient(105deg,transparent 30%,rgba(255,255,255,0) 38%,#006b85 44%,#1adb75 50%,#b8f566 56%,rgba(255,255,255,0) 62%,transparent 70%) !important}
.ld-bar i{background:linear-gradient(90deg,#006b85,#1adb75 55%,#b8f566) !important;box-shadow:0 0 14px rgba(26,219,117,.5) !important}
.has-flux .ld{background:transparent}.has-flux .ld-glow{display:none}
.has-flux .ld-bar{width:min(260px,58vw);background:none;height:2px}.has-flux .ld-bar i{opacity:0}
.has-flux.is-loading:not(.is-in) :is(main,.hd,.crumb-fix,.wa-btn,.fp,#gl){visibility:hidden}
/* première visite au doigt */
.seuil{position:fixed;inset:0;z-index:38;display:grid;place-items:center;text-align:center;touch-action:none;transition:opacity .5s}
.seuil.fini{opacity:0;pointer-events:none}.seuil[hidden]{display:none}
.is-loading:not(.is-in) .seuil{visibility:hidden}
.seuil .duo{margin:0 0 27svh;justify-items:center;font-size:clamp(36px,min(12.4vw,8.4svh),84px);line-height:.96;letter-spacing:-.022em}
.flux-lede .seuil .duo:not(.sk){justify-items:center}
.seuil-dit{position:absolute;left:0;right:0;top:calc(66svh + 54px);margin:0;font:400 15px/1.4 var(--f-body);color:color-mix(in srgb,var(--lum) 78%,transparent);transition:opacity .4s}
.seuil-pret .seuil-dit{opacity:0}
.seuil.souris{cursor:none}
.seuil.souris .duo{margin:0 0 17svh;font-size:clamp(56px,min(8vw,16svh),170px)}.seuil.souris .seuil-pt{display:none}.seuil.souris .seuil-dit{top:auto;bottom:17svh;font-size:clamp(15px,1.15vw,20px)}
.seuil.souris .seuil-ok{bottom:14svh}
@media (max-height:520px){.seuil .duo{margin-bottom:34svh}.seuil-pt{top:70svh;width:46px;height:46px;margin:-23px 0 0 -23px}.seuil-dit{top:auto;bottom:max(3.4svh,14px);padding-right:46vw}.seuil .seuil-ok{bottom:20px}}
.seuil-pt{position:absolute;left:50%;top:66svh;width:70px;height:70px;margin:-35px 0 0 -35px;border:1.5px solid var(--lum);border-radius:50%;opacity:.9;animation:seuilPt 2s cubic-bezier(.45,0,.35,1) infinite;transition:opacity .3s}
@keyframes seuilPt{0%,100%{transform:scale(1)}50%{transform:scale(.62)}}
.a-joue .seuil-pt,.seuil-pret .seuil-pt{opacity:0}
.seuil button{all:unset;position:absolute;left:50%;translate:-50% 0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.seuil .seuil-ok{bottom:max(13svh,84px);min-width:104px;padding:17px 0;border-radius:999px;background:var(--lum) !important;color:var(--nuit);font:500 17px/1 var(--f-body);text-align:center;box-shadow:0 0 0 1px rgba(11,11,11,.16),0 10px 34px rgba(11,11,11,.2);opacity:0;visibility:hidden;scale:.86;transition:opacity .5s,scale .6s cubic-bezier(.16,1,.3,1),visibility .5s}
.seuil-pret .seuil .seuil-ok{opacity:1;visibility:visible;scale:1}
.seuil .seuil-non{bottom:max(3.4svh,22px);padding:12px 18px;font:400 14px/1 var(--f-body);color:color-mix(in srgb,var(--lum) 62%,transparent);opacity:0;animation:seuilNon .6s 5s forwards}
@keyframes seuilNon{to{opacity:1}}.seuil-pret .seuil .seuil-non{visibility:hidden}
.seuil button:focus-visible{outline:2px solid var(--lum);outline-offset:4px}
.seuil-on{overflow:hidden}.seuil-on .hd{z-index:39}.seuil-on :is(main,.hd-nav,.hd-menu,.hd .btn,.hd-tel,.crumb-fix,.wa-btn,.ck,.fp,.flag-cv){visibility:hidden !important}
/* grain : une texture fine fabriquée au chargement, simplement posée par-dessus (aucun mode de fusion, donc presque gratuit) ; elle frémit sur ordinateur, reste fixe sur mobile */
body::after{content:none !important}
.pell{position:fixed;left:0;top:0;width:calc(100% + 256px);height:calc(100lvh + 256px);z-index:9;pointer-events:none;opacity:var(--pell,.14);background-size:256px 256px;will-change:transform}
@media (hover:hover) and (min-width:900px) and (prefers-reduced-motion:no-preference){.pell{animation:pell .8s step-end infinite}}
@keyframes pell{0%{transform:translate3d(0,0,0)}12.5%{transform:translate3d(-97px,-41px,0)}25%{transform:translate3d(-23px,-173px,0)}37.5%{transform:translate3d(-201px,-88px,0)}50%{transform:translate3d(-64px,-231px,0)}62.5%{transform:translate3d(-158px,-12px,0)}75%{transform:translate3d(-239px,-139px,0)}87.5%{transform:translate3d(-117px,-196px,0)}}
#studio .duo>span,.mv-under .duo>span{white-space:normal}#studio #mani2.duo>span{max-width:none;white-space:nowrap}@media (max-width:899px){#studio #mani2.st-title{font-size:clamp(20px,8.1vw,64px)}}#studio p.duo>span{max-width:38ch}
/* la hauteur des sections ne suit pas la barre d'adresse du téléphone : sinon toute la page se décale dès qu'on change de sens */
@supports (height:100svh){.has-flux .pin-in{height:100svh}.has-flux .manifesto .pin-in{height:auto !important;min-height:100svh}}
/* mobile : dans le noir, le vrai texte (voir « textes natifs » dans le moteur) */
.flux-lede .natif:not(#_) [data-water],.flux-lede .natif:not(#_) [data-water] *{color:var(--tn3) !important}
.flux-lede .natif:not(#_) :is(.hero-p,.down,.st-title,.st2-txt,.fin-h):is([data-water],[data-water] *),.flux-lede .natif:not(#_) :is(.hero-p,.down,.st-title,.st2-txt,.fin-h) *{color:var(--tn2) !important}
.flux-lede .natif:not(#_):not(#_) .duo-o,.flux-lede .natif:not(#_):not(#_) .duo-o *{color:var(--tn1) !important}
.flux-lede .natif .duo-l{visibility:hidden}
.flux-lede .natif:not(#_) [data-ul]{border-color:var(--tn3) !important}
.flux-lede .natif .mwall{border-color:rgb(33,33,33)}
.flux-lede .natif:not(#_) .mwall-r span{color:rgb(255,252,247) !important;animation:mur9 9s linear infinite !important;opacity:.17}
@keyframes mur9{0%{opacity:.17;animation-timing-function:cubic-bezier(.37,0,.63,1)}45%{opacity:.94}55%{opacity:.94;animation-timing-function:cubic-bezier(.37,0,.63,1)}100%{opacity:.17}}
/* mobile : le volet est un vrai papier que le téléphone déplace (voir « volet natif » dans le moteur) */
.fin-bord{position:absolute;left:0;width:100%;z-index:5;pointer-events:none;display:none}
#contact.papier .fin-bord{display:block}
.has-flux #contact.fin-flow .fin-w::before{content:"";position:absolute;left:0;right:0;top:-12lvh;bottom:0;background:#f1f0ec;opacity:0;transition:opacity .4s;pointer-events:none}
.has-flux #contact.fin-flow.papier .fin-w::before{opacity:1;transition-duration:.22s}
.flux-lede #contact.papier:not(#_):not(#_) .fin-w :is([data-water],[data-water] *){color:#121112 !important}
/* le footer est la fin : rien à défiler après, pas de rebond ; le bouton WhatsApp s'efface, le contact est déjà là */
@media (hover:hover) and (pointer:fine){html{overscroll-behavior-y:none}}
.has-flux .fin.fin-flow .fx-ft{bottom:calc(22px + env(safe-area-inset-bottom,0px))}
html:has(#contact.fx-show) .wa-btn{opacity:0 !important;pointer-events:none !important}
.flux-lede #contact.papier:not(#_):not(#_) .fin-w [data-ul]{border-color:#121112 !important}
/* services : le métier en grand, ses exemples en face, sur la colonne de droite */
.svc .svc-row{grid-template-columns:minmax(0,1fr) auto;gap:22px clamp(32px,5vw,96px);align-items:start;padding-block:clamp(34px,3.5vw,64px)}
.svc .svc-name{font-size:clamp(46px,6.9vw,128px);line-height:.95;letter-spacing:-.025em;margin:0;white-space:nowrap}
.svc-l{list-style:none;margin:0;text-align:right;white-space:nowrap;padding:clamp(4px,.75vw,14px) 0 0;display:grid;gap:.22em;font-size:clamp(19px,1.72vw,31px);line-height:1.28;letter-spacing:-.012em}
@media (max-width:860px){.svc .svc-row{grid-template-columns:minmax(0,1fr);padding-block:34px 36px}.svc .svc-name{font-size:clamp(40px,13.4vw,92px)}.svc-l{padding:0;text-align:left;white-space:normal;font-size:clamp(18px,4.9vw,26px)}}
.is-smooth #contact .fin-in{will-change:transform}
/* téléphone couché : tout l'écran de fin tient sans se toucher */
@media (max-height:520px){#contact .fin-roll .fin-h.duo{font-size:clamp(30px,14svh,64px) !important}.fin-roll{gap:14px;padding:26px 20px 58px}.fin.fin-flow .fin-roll{height:100svh}#contact .fin-send{margin-top:14px}#contact .fin-m{font-size:22px}.has-flux .fin.fin-flow .fx-ft{bottom:10px}}
/* le bouton du son : une petite houle, plate quand la musique est coupée */
.hd-son{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:9px;cursor:pointer;font-size:14px;font-weight:500;line-height:1;padding:12px 4px;margin-left:8px;-webkit-tap-highlight-color:transparent}
.hd-son svg{width:28px;height:14px;flex:none;overflow:hidden}
.hd-son path{fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;transform-origin:0 7px;scale:1 .06;transition:scale .7s cubic-bezier(.16,1,.3,1);animation:sonHoule 1.9s linear infinite paused}
.son-on .hd-son path{scale:1 .92;animation-play-state:running}
.hd-son.attend path{scale:1 .4;animation-play-state:running}
@keyframes sonHoule{to{transform:translateX(14px)}}
.hd-son:focus-visible{outline:2px solid currentColor;outline-offset:4px;border-radius:6px}
@media (max-width:860px){.hd-son{margin-left:auto;padding:14px 8px}.hd-son+.hd-menu{margin-left:0}.hd-son{gap:7px}.hd-son svg{width:21px}.hd-son-t{font-family:var(--f-mono,monospace);font-weight:400;font-size:12px;letter-spacing:.06em;text-transform:uppercase}}
@media (min-width:861px){.hd-nav{translate:0 4px}}
@media (max-width:374px){.hd{gap:8px !important}.hd-son{padding:14px 4px}}
@media (max-width:340px){.hd-son svg{display:none}html:not(.son-on) .hd-son-t{text-decoration:line-through}}
@media (prefers-reduced-motion:reduce){.hd-son path{animation:none}}
/* tactile : un appui long sert à jouer avec l'encre, jamais à sélectionner */
@media (hover:none),(max-width:899px){html{-webkit-tap-highlight-color:transparent}body,body *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea{-webkit-user-select:text !important;user-select:text !important}}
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
#contact.fin:not(.fin-flow){height:260vh !important}
#contact .fin.fin-flow .fin-w,.fin.fin-flow .fin-w{min-height:117vh;min-height:117lvh}
html:not(.has-flux) #contact :is(.fin-gl,.fin-gl2){display:none !important}
/* la fin : la phrase et, juste dessous, les coordonnées ; l'ensemble est centré, le footer ferme la page */
.fin-roll{position:absolute;left:0;right:0;top:0;height:100vh;height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(34px,6vh,72px);text-align:center;box-sizing:border-box;padding:0 20px}
.fin-l{pointer-events:none}.fin-l .fin-h{color:var(--nuit)}.fin-p{position:static}
.fin-roll .fin-c{position:static !important;height:auto !important;padding:0 !important}
.fin.fin-flow .fin-roll{height:100vh;height:100lvh}
.fin.fin-flow .fin-w>.fx-ft{z-index:2}
.fin.fin-flow .fin-roll{position:fixed;z-index:1}.fin.fin-flow .fin-c{position:static;height:auto;padding:0}
.has-flux #contact.fx-q .fin-q,.has-flux #contact.fx-show .fin-q{opacity:1 !important;filter:none !important}
.has-flux #contact.fx-show .fin-q{pointer-events:none}
.has-flux .fin.fin-flow .fin-qb{height:252vh;height:calc(135svh + 117lvh)}
.has-flux .fin.fin-flow .fin-w{margin-top:-117vh;margin-top:-117lvh;min-height:117vh;min-height:117lvh;pointer-events:none}
.has-flux .fin.fin-flow.fx-show .fin-w{pointer-events:auto}
@media (max-width:899px){
  #top.hero{--in:var(--pad);--st:66px;min-height:560px !important}
  :root #top .hero-media{inset:70px 0 auto 0 !important;width:100%;height:56svh}
  :root #top .hero-bl{left:var(--in);right:var(--in);bottom:calc(var(--st) + 30px);gap:22px;align-items:flex-start;text-align:left}
  :root #top .h1.duo{font-size:clamp(46px,min(16vw,11.5svh),150px) !important;justify-items:start}
  :root #top .h1 br{display:inline}
  :root #top .hero-side{flex-direction:row;align-items:flex-end;gap:22px;width:100%;justify-content:space-between}
  :root #top .hero-p{font-size:14.5px;max-width:27ch;white-space:normal}
  :root #top .down{font-size:14.5px;white-space:nowrap}
  #top .hero-roles{font-size:clamp(11.5px,3.15vw,15px);line-height:1.45;max-width:none;text-wrap:balance}
  #top.hero{--st:calc(62px + env(safe-area-inset-bottom,0px))}#top .hero-strip{padding-bottom:env(safe-area-inset-bottom,0px)}
}
@media (max-width:420px){#top.hero{--in:16px}}
@media (max-width:899px) and (max-height:640px){:root #top .hero-media{height:48svh}}
@media (max-width:899px){
  #mani.duo,#mani0.duo{font-size:clamp(30px,10.4vw,84px)}
  #lede #mani0.duo{margin-left:0 !important;margin-right:0 !important}
  #contact .fin-h.duo{font-size:clamp(44px,15vw,120px)}
}
</style>
</head>""")
# rappel sans WebGL ni animation : les deux phrases s'affichent l'une sous l'autre
# ===== LE NOUVEAU DÉBUT : une seule section, la tête, à la place du héros, de « Quand tout est possible » et de Sayki Studio =====
V=R/'outils/visage'
i=s.index('  <section class="hero wrap" id="top"'); j=s.index('  <section class="sec wrap" id="films"',i)
s=s[:i]+V.joinpath('section.html').read_text(encoding='utf-8')+'\n\n'+s[j:]
i=s.index('  <section class="manifesto saiki" id="saiki"'); j=s.index('  <section class="studio-sec" id="studio">',i); s=s[:i]+s[j:]
sub('href="#saiki">Studio</a>','href="#studio">Studio</a>',2)
sub("['#saiki','Studio'],","")
sub("['#lede','Conviction'],","['#saiki','Studio'],['#lede','Conviction'],['#visage .der','Mission'],")
# ce que les anciens scripts du site cherchent encore : des éléments vides, hors de la page
sub('</main>','</main>\n<div id="anciens" hidden><div id="heroMedia"><video id="heroVid" muted></video></div><b id="heroTc"></b><div id="lede0"><div class="pin-in"><p id="mani0"></p></div></div></div>')
sub("ledeSec=$('#lede')","ledeSec=$('#lede0')")
sub("    new Promise(r=>{if(heroVid.readyState>=3) r(); else {heroVid.addEventListener('canplay',r,{once:true}); heroVid.addEventListener('error',r,{once:true});}}),\n","    new Promise(r=>{window.__visagePret=r; if(document.documentElement.dataset.film||document.documentElement.classList.contains('vs-pret')||document.documentElement.classList.contains('vs-sans')) r();}),\n")
sub('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori','<link rel="preload" href="assets/visage2-tete.json" as="fetch" crossorigin>\n<link rel="preload" href="assets/visage2-peau.webp" as="image" crossorigin>\n<link rel="preload" href="assets/visage2-grain.webp" as="image" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori')
k=s.rindex('</style>\n</head>'); s=s[:k]+V.joinpath('style.css').read_text(encoding='utf-8')+s[k:]
v=V.joinpath('visage.js').read_text(encoding='utf-8')
def vs(a,b,n=1):
    global v
    assert v.count(a)==n,('visage.js',a[:90],v.count(a)); v=v.replace(a,b)
for f in ('frontiere','relief-ao','grain','peau'): vs("'%s.webp'"%f,"'assets/visage2-%s.webp'"%f)
vs("fetch('tete.json')","fetch('assets/visage2-tete.json')")
vs("'500 40px Mincho'","'500 40px \"Shippori Mincho\"'"); vs("var MIN='Mincho,", "var MIN='\"Shippori Mincho\",")
vs("root.classList.add('sans')","root.classList.add('vs-sans');if(window.__visagePret)__visagePret()"); vs("root.classList.add('pret');T0=performance.now();lancee=true;","root.classList.add('vs-pret');if(window.__visagePret)__visagePret();T0=performance.now();lancee=true;")
# matières choisies : aurore pour 才, encre flottante pour 気 ; plus rien n'est lu ni écrit dans le navigateur
i=v.index("try{var g0=JSON.parse(localStorage"); j=v.index("catch(e){}",i)+10; v=v[:i]+v[j:]
i=v.index("try{localStorage.setItem('sayki-matieres-2'"); j=v.index("catch(e){}",i)+10; v=v[:i]+v[j:]
# main au repos : l'encre passe d'elle-même sur la phrase, puis les signes, pour donner envie de jouer
vs("function geste(dt){\n","""var AU={t:0,q:'',d:0,y:0,m:0};
function seul(dt){var now=performance.now(),y=sec.getBoundingClientRect().top;if(Math.abs(y-AU.y)>1)AU.m=now;AU.y=y;
  var SG=!BT&&PO.m<.3;/* sur les signes, le passage part dès qu'ils arrivent, même en plein défilement */if(CALME||pm.on||(SG?now-pm.t<900||now-T0<900:now-Math.max(pm.t,AU.m,T0)<3000)){AU.t=0;AU.d=0;return null;}
  var L=[],ar=CW/CH;if(SG)KP.forEach(function(K){var w=K[2]*.95/ar;L.push([K[0]-w,1-K[1]-K[2]*.62,w*2,K[2]*1.24]);});
  else{var T=TXT.filter(function(T){return T.duo&&T.a>.9&&T.el.tagName!=='P';})[0]||TXT.filter(function(T){return T.duo&&T.a>.9;})[0];if(T)L.push([T.r[0],T.r[1]+.02,T.r[2],T.r[3]-.04]);}
  var q=L.length+(T?TXT.indexOf(T):'s');if(!L.length||q!==AU.q){AU.q=q;AU.t=0;AU.d=0;if(!L.length)return null;}
  AU.t+=dt;var R=[];L.forEach(function(r){var n=Math.max(1,Math.min(4,Math.ceil(r[3]/.135)));if(SG)n=2;for(var i=0;i<n;i++)R.push([r,i,n]);});if(SG)R=[R[0],R[2],R[1],R[3]];
  var D=SG?1.05:1.3,k=Math.floor(AU.t/D);if(k>=R.length){AU.d=0;if(AU.t>R.length*D+(SG?3.5:11))AU.t=0;return null;}
  var z=R[k],r=z[0],u=AU.t/D-k;u=u*u*(3-2*u);if(z[1]%2)u=1-u;var P=[r[0]+r[2]*(-.02+1.04*u),1-(r[1]+r[3]*((z[1]+.5)/z[2]+.05*Math.sin(u*6)))],o=AU.d&&(z[1]>0&&!SG||AU.k===k)?AU.d:P;AU.k=k;AU.d=P;return[o,P];}
function geste(dt){var a=pm.path.length<2&&!pm.att&&seul(dt);if(!a){geste0(dt);return;}var o=pm.path,lu=pm.lu;pm.path=a;geste0(dt);pm.path=o;pm.lu=lu;}
function geste0(dt){
  if(pm.att)return;
""")
vs("if(AC.her>.9){if(","if(AC.her>.9&&PH0>.12)q='';else if(AC.her>.9){if(")
# le héros reste en place et s'efface en fondu
vs("*rp(.0,.2,T.cy);","*rp(.0,.2,T.cy);if(T.he){T.a=1-rp(.04,.4,hq);var hv=T.a<.02?'hidden':'';if(hv!==T.hv){T.hv=hv;T.el.style.visibility=hv;}}")
vs("  TXT.forEach(function(T){var b=T.el.getBoundingClientRect();T.r=","  var hq=PH0=-q.top/CH;if(pose&&root.classList.contains('is-smooth'))pose.style.transform='translate3d(0,'+Math.max(0,Math.min(pose.parentNode.offsetHeight-pose.offsetHeight,-q.top)).toFixed(2)+'px,0)';\n  TXT.forEach(function(T){var b=T.el.getBoundingClientRect();T.r=")
vs("function recit(dt){","var PH0=0,pose=sec.querySelector('.vs-pose');\nfunction recit(dt){")
# LA FIN : la même tête revient sur le papier blanc du contact, en porcelaine ; l'encre lui donne ses couleurs. Même modèle, même toile : rien de plus à charger
vs("{alpha:false,antialias:true","{alpha:true,antialias:true"); vs("canvas:cv,context:gl,antialias:true}","canvas:cv,context:gl,antialias:true,alpha:true}")
vs("uRv:{value:1},uCam:{value:new V3()},\n","uRv:{value:1},uBl:{value:0},uCam:{value:new V3()},\n")
vs("uniform float uDep,uTnt,uCours,uFa,uRv,uGp,uPw,uNk;","uniform float uDep,uTnt,uCours,uFa,uRv,uGp,uPw,uNk,uBl;")
vs("E=ouvre(jaA);","E=mix(ouvre(jaA),1.,uBl);")
vs("*mix(1.5,.35,wm)*(1.-.62*uGp)","*mix(1.5,mix(.75,.35,k),wm)*(1.-.62*uGp*(1.-uBl))")
vs("  float wv=fbm(vP.xy*1.25","  /* le grain de la peau, aussi lisible sur le blanc que sur le noir : le relief des pores et des plis, éclairé en lumière rasante */\n  vec3 rz=normalize(vec3(-.45,.75,.6));float pore=(dot(Nd,rz)-dot(N,rz))*plat;lum*=clamp(1.+pore*mix((1.-k)*.32,.34,uBl),.75,1.18);\n  float ombP=smoothstep(-.55,.62,dot(Nd,rz)),bdP=pow(1.-nv,2.5);vec3 porc=mix(vec3(.60,.61,.635),vec3(1.,.999,.996),ombP)*mix(.66,1.,smoothstep(.1,.85,ao));porc*=1.-.2*bdP;lum=mix(lum,porc.g,uBl);/* contact : l'argile reste noire, comme au début ; ce que l'encre révèle est éclairé en plein jour */porc+=coat*.12+pow(nh,40.)*.10*sh*step(0.,nl);\n  \n  float wv=fbm(vP.xy*1.25")
vs("function image3d(dt,now,dessine){\n  temps+=dt;U.t.value=temps%4000;taille();recit(dt);","""var BT=false,BA=0,bout=document.createElement('div');bout.id='bout';bout.setAttribute('aria-hidden','true');document.body.appendChild(bout);
function finBlanche(){var v=window.FLUX&&FLUX.vol&&root.classList.contains('has-flux')?FLUX.vol().cv:0,o=v>.9?rp(.12,.55,window.__gFin||0):0;if(o>0&&!BT){BT=true;BA=0;window.__bout=true;root.classList.add('bout-la');bout.appendChild(cv);H.uBl.value=1;pm.path=[];SEG=[];MS=[];TXT.forEach(function(T){T.a=0;});dye&&[dye.r,dye.w,peau.r,peau.w].forEach(function(x){R.setRenderTarget(x);R.setClearColor(0,0);R.clear();});yaw=-.1;vy=0;PTS.forEach(function(L){L.forEach(function(p){p.c=0;});});}
  else if(o<=0&&BT){BT=false;window.__bout=false;root.classList.remove('bout-la');scn.insertBefore(cv,scn.firstChild);H.uBl.value=0;pm.path=[];SEG=[];MS=[];[dye.r,dye.w,peau.r,peau.w].forEach(function(x){R.setRenderTarget(x);R.setClearColor(0,0);R.clear();});}
  if(BT){BA+=(1-BA)*.05;bout.style.opacity=(o*BA).toFixed(3);}return BT;}
function poseFin(){HTOP=0;AC.her=AC.sai=AC.par=AC.gau=AC.ext=0;AC.dep=1;LIRE=.8;var P=PO,p=CW/CH<.9;P.m=1;var gf=window.__gFin||0;gf=1-Math.pow(1-gf,3);P.g=.8;P.b=p?-.34:-.36;P.p=p?-.26:-.25;P.s=p?.8:Math.min(.94,.64*CW/CH);P.x=(p?.62:.745)+(1-gf)*(p?.55:.32);P.y=(p?.185:-.045)*HV-dec*(1-(p?.6:0))*P.s;P.t=.12+.5*(.5+.5*Math.sin(temps*.09));}
function doigt(x,y){if(!BT)return;var q=[x/CW,1-y/CH];pm.path.push(q);pm.x=q[0];pm.y=q[1];pm.vu=true;pm.t=performance.now();}
addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;if(BT&&!pm.path.length)doigt(e.clientX,e.clientY);doigt(e.clientX,e.clientY);},{passive:true});
addEventListener('touchstart',function(e){if(BT){pm.path=[];doigt(e.touches[0].clientX,e.touches[0].clientY);}},{passive:true});
addEventListener('touchmove',function(e){doigt(e.touches[0].clientX,e.touches[0].clientY);},{passive:true});
function image3d(dt,now,dessine){
  temps+=dt;U.t.value=temps%4000;taille();if(BT)poseFin();else recit(dt);""")
vs("H.uNk.value=CW/CH<.9?.2*AC.her:0;","H.uNk.value=BT?(CW/CH<.9?.3:.1):CW/CH<.9?.2*AC.her:0;")
vs("H.uDep.value=AC.dep;","H.uDep.value=BT?.12:AC.dep;")
vs("R.setRenderTarget(null);R.clear();blit(G.fond,null);","R.setRenderTarget(null);R.setClearColor(0,0);R.clear();if(!BT)blit(G.fond,null);")
vs("var qr=sec.getBoundingClientRect();if(qr.bottom","var qr=sec.getBoundingClientRect();finBlanche();if(BT&&(MOB&&(boucle.p=!boucle.p)))return;if(!BT)if(qr.bottom")
vs("qualite(ms);image3d(Math.min(ms/1000,1/28),now,true);indice(now);","if(!BT||!MOB)qualite(ms);image3d(Math.min(ms/1000,BT?1/20:1/28),now,true);if(!BT)indice(now);")
vs("if(T)L.push([T.r[0],T.r[1]+.02,T.r[2],T.r[3]-.04]);}","if(BT&&!(window.__gFin>.55)){T=0;}else if(BT){var b=BO[2],x0=Math.max(.02,b[0]),x1=Math.min(.98,b[2]),y0=Math.max(.02,1-b[3]),y1=Math.min(.95,1-b[1]);T=0;if(CW/CH<.9){var hh=y1-y0;y1=y0+hh*.86;y0+=hh*.36;}if(x1>x0&&y1>y0)L.push([x0,y0,x1-x0,y1-y0]);}else if(T)L.push([T.r[0],T.r[1]+.02,T.r[2],T.r[3]-.04]);}")
# « Quand tout est possible » et la mission : un des deux visages est entièrement éclairé ; dès qu'on joue avec la lumière, c'est l'autre qui s'allume et le premier s'éteint
vs("uBl:{value:0},","uBl:{value:0},uPl:{value:new V3()},"); vs("uPw,uNk,uBl;","uPw,uNk,uBl;uniform vec3 uPl;")
vs("float jb0=max(jaA,bordE(pe.r,nP)),wm=ouvre(jb0);","float jb0=max(jaA,bordE(pe.r,nP));float hp=clamp((vP.y+.95)/1.95,0.,1.)+(nP-.5)*.34,pn=clamp((uPl.x*1.55-hp-.1)*2.6,0.,1.1),po=clamp((uPl.y*1.55-hp-.1)*2.6,0.,1.1);jb0*=1.-uPl.z*k;jb0=max(jb0,mix(po,pn,k));E=max(E,.72*smoothstep(.3,1.,mix(po,pn,k)));float wm=ouvre(jb0);")
vs("EV[s]+=(Math.min(1,n/Math.max(1,L.length)*2.2)-EV[s])","EV[s]+=(Math.max(s?H.uPl.value.y:H.uPl.value.x,Math.min(1,n/Math.max(1,L.length)*2.2))-EV[s])")
vs("son[s]=1;if(window.SONV)","son[s]=1;if(window.SONV&&(H.uPl.value.x+H.uPl.value.y<.05||performance.now()-pm.t<4000))")
vs("  geste(dt);histoire(dt);encre(dt);","  geste(dt);var pv=BT?0:rp(.5,.95,AC.dep),jx=pm.ec!==undefined&&temps-pm.ec<4.5?1:0;PX+=Math.max(-dt/1.5,Math.min(dt/1.1,jx-PX));if(pv<.01)PX=jx;var px=PX*PX*(3-2*PX);H.uPl.value.set(pv*(1-px),pv*px,pv*px);histoire(dt);encre(dt);")
vs("var PH0=0,pose=","var PH0=0,PX=0,pose=")
# les deux grandes phrases ont échangé leur place ; les paragraphes restent où ils étaient
sub('<span class="duo-o">Depuis 20 ans, je mets<br>mon talent et mon esprit<br><em>au service des bonnes idées.</em></span> <span class="duo-l">Depuis toujours, je mets<br>mon cœur et mon temps<br><em>au service de ceux que j’aime.</em></span></h2>\n        <div class="st2-txt">','<span class="duo-o">Quand tout est<br>possible, il devient<br>facile de <em>créer.</em></span> <span class="duo-l">Quand tout est<br>possible, il devient<br>difficile de <em>choisir.</em></span></h2>\n        <div class="st2-txt">')
# contact : l'ancien fond noir pouvait rester si la page démarrait avant l'encre ; il s'efface dès qu'elle est là
sub("+'%,var(--nuit) '+ep+'%)'; }","+'%,var(--nuit) '+ep+'%)'; } else if(inn.style.background) inn.style.background='';")
# contact en deux temps : la phrase seule au centre ; puis, au défilement, elle va à gauche, les coordonnées arrivent dessous et la tête entre à droite
sub('<span>et prend vie<br>dans la <em>lumière.</em></span>','<span><span class="li">et prend vie</span><br><span class="li">dans la <em>lumière.</em></span></span>')
sub('/* la même vague au bas des deux manifestes (conviction et « Ma vision ») */','''(function(){ var root=document.documentElement,sec=document.querySelector('#contact'),roll=sec&&sec.querySelector('.fin-roll'); if(!roll) return;
  var L=roll.querySelector('.fin-l'),I=roll.querySelector('.fin-c'),li=[].slice.call(L.querySelectorAll('.li')),w=sec.querySelector('.fin-w'),g=0,cle=''; window.__gFin=0;
  (function f(){ requestAnimationFrame(f); if(!root.classList.contains('has-flux')) return; var r=sec.getBoundingClientRect(),H=innerHeight; if(r.top>H*1.5&&cle&&!g) return;
    var flow=sec.classList.contains('fin-flow'),t=flow?(-w.getBoundingClientRect().top/H-.2)/.62:(-r.top/H-1.72)/.72; t=Math.min(1,Math.max(0,t)); var nt=performance.now();g+=(t-g)*(1-Math.exp(-Math.min(.2,(nt-(f.t||nt-16))/1000)*9));f.t=nt; if(Math.abs(t-g)<.0015) g=t; window.__gFin=g;
    var k=[g.toFixed(4),roll.clientWidth,roll.clientHeight,L.offsetWidth,L.offsetTop,li[1].offsetWidth].join(); if(k===cle) return; cle=k;
    var e=g*g*(3-2*g),u=1-e,tw=Math.max.apply(0,li.map(function(x){return x.offsetWidth;}));
    L.style.transform='translate3d('+((roll.clientWidth/2-L.offsetLeft-tw/2)*u).toFixed(1)+'px,'+((roll.clientHeight/2-L.offsetTop-L.offsetHeight/2)*u).toFixed(1)+'px,0)';
    li.forEach(function(x){x.style.transform='translate3d('+((tw-x.offsetWidth)/2*u).toFixed(1)+'px,0,0)';});
    var c=Math.min(1,Math.max(0,(g-.5)/.45)); c=c*c*(3-2*c); I.style.opacity=c.toFixed(3); I.style.transform='translate3d(0,'+((1-c)*26).toFixed(1)+'px,0)'; I.style.visibility=c<.02?'hidden':''; sec.style.setProperty('--gi',c.toFixed(3));
  })(); })();
/* la même vague au bas des deux manifestes (conviction et « Ma vision ») */''')
# la couleur ne fait presque plus gonfler les traits : le nez et les lèvres gardent leur finesse
vs("(clamp(h,-.6,.6)*.03+k*(uF.y*.016+sin(t*1.05)*.0035)+(1.-k)*(uF.x*.007))","(clamp(h,-.6,.6)*.007+k*(uF.y*.002+sin(t*1.05)*.002)+(1.-k)*(uF.x*.002))")
vs("T*(det.x-gH.x*3.2-gR.x*.35)+B*(det.y-gH.y*3.2-gR.y*.35)","T*(det.x-gH.x*1.2-gR.x*.2)+B*(det.y-gH.y*1.2-gR.y*.2)")
# « Révéler plus » : un seul bouton, sans disque au curseur ni rond
sub(' data-cursor="Révéler|plus"',''); sub('id="moreN">+7</b><i aria-hidden="true"></i>','id="moreN">+8</b>')
# l'invitation ne se pose jamais sur un texte
vs("if(T){pm.tl=pm.tl||now;","if(T&&TXT.some(function(U){if(U.a<.05)return false;var u=U.el.getBoundingClientRect();return u.bottom>CH-90&&u.top<CH;}))T=null;if(T){pm.tl=pm.tl||now;")
# la scène attend la fin du chargement et de la leçon ; elle dort derrière un film ouvert
vs("if(!lancee||document.hidden)return;","if(!lancee||document.hidden)return;if(/\\b(seuil-on|is-loading|is-locked)\\b/.test(root.className)){dern=0;T0=performance.now();return;}")
# le bas de la scène devient transparent quand la vague de Projets arrive, pour qu'elle passe devant
vs("  HTOP=cv.getBoundingClientRect().top;","  if(root.classList.contains('has-flux')){var bv=Math.round(1000*rp(1.14,.97,q.bottom/CH))/1000;if(bv!==recit.b){recit.b=bv;scn.style.webkitMaskImage=scn.style.maskImage=bv?'linear-gradient(to top,transparent '+(8*bv).toFixed(1)+'%,rgba(0,0,0,.13) '+(18*bv).toFixed(1)+'%,rgba(0,0,0,.5) '+(33*bv).toFixed(1)+'%,rgba(0,0,0,.87) '+(48*bv).toFixed(1)+'%,#000 '+(60*bv).toFixed(1)+'%)':'';}}\n  HTOP=cv.getBoundingClientRect().top;")
# téléphone : vrai texte tant que le doigt ne le touche pas ; un simple défilement ne dépose pas d'encre
vs("if(T.bas&&va!==T.a)T.el.style.opacity=T.a;","if(TACT){var na=!(temps-(T.tou===undefined?-1e9:T.tou)<(LIRE>.4?11:5)/1);if(na!==T.nat){T.nat=na;T.el.classList.toggle('vs-nat',na);}if(va!==T.a)T.el.style.opacity=na||T.bas?T.a:1;}else if(T.bas&&va!==T.a)T.el.style.opacity=T.a;")
vs("if(Z[0]<0||Z[0]>1||Z[1]<0||Z[1]>1)return;pm.ec=temps;","if(Z[0]<0||Z[0]>1||Z[1]<0||Z[1]>1)return;pm.ec=temps;T.tou=temps;")
vs("uf.uTa.value.set(vus[0]?vus[0].a:0,vus[1]?vus[1].a:0,vus[2]?vus[2].a:0)","uf.uTa.value.set(vus[0]&&!vus[0].nat?vus[0].a:0,vus[1]&&!vus[1].nat?vus[1].a:0,vus[2]&&!vus[2].nat?vus[2].a:0)")
vs("pm.t0=e.timeStamp;pm.p0=p;SEG.push({s:[p[0],p[1],p[0],p[1]],k:.6});touche([p,[p[0]+.001,p[1]]]);}});","pm.t0=e.timeStamp;pm.p0=p;pm.att=function(){pm.att=null;clearTimeout(pm.ti);SEG.push({s:[p[0],p[1],p[0],p[1]],k:.6});touche([p,[p[0]+.001,p[1]]]);};clearTimeout(pm.ti);pm.ti=setTimeout(function(){if(pm.att)pm.att();},130);}});\nsec.addEventListener('pointercancel',function(){clearTimeout(pm.ti);pm.att=null;});sec.addEventListener('pointerup',function(){if(pm.att)pm.att();});")

# le chargement attend vraiment la tête (30 s au plus) et sa barre avance avec ce qui arrive ; rien de lourd ne lui prend le réseau
sub("(done/jobs.length)*0.9+Math.min(e/2600,1)*0.1)","((done+(window.__tete||0))/(jobs.length+1))*0.9+Math.min(e/2600,1)*0.1)")
sub("(done>=jobs.length&&e>1300)||e>7000?1:","(done>=jobs.length&&e>1300)||(e>9000&&/vs-(pret|sans)/.test(document.documentElement.className))||e>30000?1:")
sub('id="svDuo" poster="assets/studio.jpg" autoplay muted loop playsinline preload="auto"','id="svDuo" poster="assets/studio.jpg" muted loop playsinline preload="none"')
vs("function plus(){nb++;","function plus(){nb++;window.__tete=Math.min(1,nb/NBT);")
vs("function maillage(){return fetch('assets/visage2-tete.json').then(","function maillage(n){return fetch('assets/visage2-tete.json').then(")
i=v.index("function charger(){Promise.all([maillage(),"); v=v[:i]+v[i:].replace("maillage()","maillage().catch(function(){return new Promise(function(r){setTimeout(r,800);}).then(maillage);})",1).replace("fontes])","Promise.race([fontes,new Promise(function(r){setTimeout(r,5000);})])])",1)
# ===== MOBILE : la tête =====
# le doigt est géré par le site (appui long ou geste horizontal = la page se fige et on joue ; sinon elle défile)
i=v.index("sec.addEventListener('pointerdown',function(e){if(e.pointerType==='touch'){"); j=v.index("sec.addEventListener('pointermove',",i); v=v[:i]+v[j:]
vs("if(e.pointerType==='touch'&&!pm.on)return;","if(e.pointerType==='touch')return;")
vs("function fin(e){if(e.pointerType==='touch'||e.type==='pointerleave')","function fin(e){if(e.pointerType==='touch')return;if(e.type==='pointerleave')")
i=v.index("addEventListener('touchstart',function(e){if(BT)"); j=v.index("function image3d(",i); v=v[:i]+"""function tactile(q,x,y,u){var p=[x/CW,1-(y-HTOP)/CH];
  if(q==='fin'){pm.on=false;pm.path=[];pm.t=performance.now();return;}
  if(q==='tape'){pm.t=AU.m=-1e9;AU.t=0;AU.d=0;AU.hop=true;return;}
  pm.x=p[0];pm.y=p[1];pm.vu=true;pm.t=performance.now();
  if(q==='monte'){SEG.push({s:[p[0],p[1],p[0],p[1]],k:.05+.05*u});return;}
  if(q==='debut'){pm.on=true;pm.path=[p];SEG.push({s:[p[0],p[1],p[0],p[1]],k:.5});touche([p,[p[0]+.001,p[1]]]);return;}
  pm.path.push(p);}
"""+v[j:]
vs("window.VISAGE={montre:montre,","window.VISAGE={doigt:tactile,montre:montre,")
vs("if(CALME||pm.on||(SG?","if(CALME||pm.on||!AU.hop&&(SG?"); vs("now-Math.max(pm.t,AU.m,T0)<3000))","now-Math.max(pm.t,AU.m,T0)<(TACT?2200:3000)))")
vs("if(k>=R.length){AU.d=0;","if(k>=R.length){AU.d=0;AU.hop=false;")
s=s.replace("Passez le doigt sur la phrase","Appuyez et glissez sur la phrase")
v=v.replace("'Passez le doigt sur la phrase'","'Appuyez et glissez sur la phrase'").replace("'Passez le doigt sur un signe ou sur un visage'","'Appuyez et glissez sur un signe'").replace("'Passez le doigt sur le texte'","'Appuyez et glissez sur le texte'")
# le passage automatique pousse moins l'encre : plus de taches qui dérivent sur le bord
vs("push(a[0]+ex*q,a[1]+ey*q,ex*c*C.elan,ey*c*C.elan,C.rayon*C.courant);","push(a[0]+ex*q,a[1]+ey*q,ex*c*C.elan*DOUX,ey*c*C.elan*DOUX,C.rayon*C.courant);")
vs("pm.path=a;geste0(dt);","pm.path=a;DOUX=TACT?.12:.45;geste0(dt);DOUX=1;"); vs("var AU={t:0,","var DOUX=1,AU={hop:false,t:0,")
# tout est préparé pendant le chargement : la première image de chaque scène ne saute plus
vs("root.classList.add('vs-pret');if(window.__visagePret)__visagePret();T0=performance.now();","T0=performance.now()-9e3;try{SEG.push({s:[.5,.5,.6,.6],k:.5});MS.push({s:[.4,.4,.6,.6],q:2,t:0});image3d(1/60,performance.now(),true);H.uBl.value=1;R.setRenderTarget(null);R.render(scene,cam);H.uBl.value=0;image3d(1/60,performance.now(),true);var pxl=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pxl);nettoie();}catch(e){}root.classList.add('vs-pret');if(window.__visagePret)__visagePret();T0=performance.now();")
vs("var DOUX=1,","function nettoie(){SEG=[];MS=[];pm.path=[];[dye.r,dye.w,vel.r,vel.w,pr.r,pr.w,peau.r,peau.w].forEach(function(x){R.setRenderTarget(x);R.setClearColor(0,0);R.clear();});R.setRenderTarget(null);PTS.forEach(function(L){L.forEach(function(p){p.c=0;});});}\nvar DOUX=1,")
# au repos (aucune encre), la simulation s'arrête : c'est là qu'on défile, tout le calcul va à la tête
vs("  geste(dt);var pv=","  geste(dt);if(SEG.length||MS.length||pm.path.length>1){VIF=temps;PROPRE=false;}var actif3=temps-VIF<14;if(!actif3&&!PROPRE){PROPRE=true;nettoie();}var pv=")
vs("histoire(dt);encre(dt);","histoire(dt);if(actif3)encre(dt);")
vs("while(reste>=1/61){","if(!actif3)reste=0;while(reste>=1/61){"); vs("var PH0=0,","var VIF=-1e9,PROPRE=true,OMB=0,PH0=0,")
# l'ombre portée, une image sur deux sur téléphone
vs("H.uOmb.value=null;mesh.material=ombreM;","if(!MOB||(OMB=(OMB+1)%2)===1||OMB2){OMB2=false;H.uOmb.value=null;mesh.material=ombreM;"); vs("H.uOmb.value=om.depthTexture;mesh.material=tete;\n","H.uOmb.value=om.depthTexture;mesh.material=tete;OM2=H.uOM.value.clone();}else H.uOM.value.copy(OM2);\n"); vs("OMB=0,PH0","OMB=0,OM2=null,OMB2=true,PH0")
if v.count("MOB?768:1024")==2: v=v.replace("MOB?768:1024","MOB?640:1024")
v=v.replace("for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*.011;","for(int i=0;i<NOM;i++){float r=sqrt((float(i)+.5)/float(NOM))*.011;").replace("return s/8.;}","return s/float(NOM);}")
vs("fragmentShader:'varying vec3 vP,vN,vW;","fragmentShader:'#define NOM '+(MOB?4:8)+'\\nvarying vec3 vP,vN,vW;")
# netteté : on part plus léger, et on n'allège encore que si ça sert (en économie d'énergie, l'iPhone plafonne à 30 images : inutile de baisser la qualité)
vs("NET=MOB?[1.6,1.3,1.05,.85]","NET=MOB?[1.4,1.15,.95,.8]")
i=v.index("function qualite(ms){"); j=v.index("\n",i); v=v[:i]+"var QP=0,QF=false;function qualite(ms){if(ms>160||QF)return;if(qw<50){qw++;return;}qn++;qs+=ms;if(qn<40)return;var m=qs/qn;qn=qs=0;if(QP){if(m>QP*.9){ni--;QF=true;return;}QP=0;}if(m>21.5&&ni<NET.length-1){QP=m;ni++;qw=25;}}"+v[j:]
# la tête suit le défilement en temps réel, même quand l'appareil peine
vs("function recit(dt){","function recit(dt){dt=Math.min(.2,Math.max(dt,DTR));"); vs("OMB=0,OM2","DTR=0,OMB=0,OM2"); vs("var ms=now-(dern||now-16);dern=now;","var ms=now-(dern||now-16);dern=now;DTR=ms/1000;")
# lectures de la page d'abord, écritures ensuite : pas de recalcul de mise en page à chaque image
vs("  TXT.forEach(function(T){var b=T.el.getBoundingClientRect();T.r=","  TXT.forEach(function(T){T.b=T.el.getBoundingClientRect();});\n  TXT.forEach(function(T){var b=T.b;T.r=")
# le fondu du bas se fait dans l'image, plus par un masque de la page
i=v.index("scn.style.webkitMaskImage=scn.style.maskImage="); j=v.index(":'';}}",i)+5; v=v[:i]+"G.voile.uniforms.b.value=bv;}"+v[j:]
vs(" /* la peau : l'encre qui passe"," voile:pass(P+'uniform float b;void main(){float y=vUv.y;float a=y<.18*b?mix(0.,.13,smoothstep(.08*b,.18*b,y)):y<.33*b?mix(.13,.5,(y-.18*b)/(.15*b)):y<.48*b?mix(.5,.87,(y-.33*b)/(.15*b)):mix(.87,1.,smoothstep(.48*b,.6*b,y));gl_FragColor=vec4(0.,0.,0.,a);}',{b:0}),\n /* la peau : l'encre qui passe")
# le texte passe toujours devant la tête
vs(" voile:pass("," sur:pass(P+'uniform sampler2D uDye,uT0,uT1,uT2;uniform float t;uniform vec2 res;uniform vec3 uTa,uTe;uniform vec4 uR0,uR1,uR2;'+NOISE+COUL+'vec2 tx(sampler2D T,vec4 r,vec2 s){if(r.z<=0.)return vec2(0.);vec2 q=(s-r.xy)/r.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec2(0.);return texture2D(T,q).rg;}void main(){vec2 s0=vec2(vUv.x,1.-vUv.y);vec2 w0=tx(uT0,uR0,s0)*uTa.x+tx(uT1,uR1,s0)*uTa.y+tx(uT2,uR2,s0)*uTa.z;if(w0.r+w0.g<.004)discard;float a=texture2D(uDye,vUv).a,ar=res.x/res.y;vec2 v=vUv*vec2(ar,1.);float n=(a>.02&&a<1.2)?fbm(v*uTr.z+t*.02):.5;float wm=ouvre(bordE(a,n));gl_FragColor=vec4(mix(vec3(1.,.99,.97),vec3(.07,.068,.072),wm),mix(min(1.,w0.r)*uTe.x,min(1.,w0.g),wm));}',{uDye:U.uDye,uT0:null,uT1:null,uT2:null,uR0:new V4(),uR1:new V4(),uR2:new V4(),uTa:new V3(),uTe:new V3(1,1,0),t:U.t,res:U.res,uN:U.uN,uCo:U.uCo,uAu:U.uAu,uTr:U.uTr}),\n voile:pass(")
vs("/* ---------- la tête ---------- */","[G.sur,G.voile].forEach(function(m){m.transparent=true;m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;});G.sur.blendSrc=THREE.SrcAlphaFactor;G.sur.blendDst=THREE.OneMinusSrcAlphaFactor;G.sur.blendSrcAlpha=THREE.OneFactor;G.sur.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;G.voile.blendSrc=THREE.ZeroFactor;G.voile.blendDst=THREE.SrcAlphaFactor;G.voile.blendSrcAlpha=THREE.ZeroFactor;G.voile.blendDstAlpha=THREE.SrcAlphaFactor;\n/* ---------- la tête ---------- */")
vs("if(!BT)blit(G.fond,null);R.render(scene,cam);","var tx3=!BT&&uf.uTa.value.x+uf.uTa.value.y+uf.uTa.value.z>.01;if(tx3){var sg=G.sur.uniforms;['uT0','uT1','uT2'].forEach(function(n){sg[n].value=uf[n].value;});['uR0','uR1','uR2','uTa','uTe'].forEach(function(n){sg[n].value.copy(uf[n].value);});uf.uTa.value.set(0,0,0);}if(!BT)blit(G.fond,null);R.render(scene,cam);if(!BT&&G.voile.uniforms.b.value>.001)blit(G.voile,null);if(tx3)blit(G.sur,null);")
# les signes, sous le menu et non dessous ; la tête un peu plus haute quand un texte l'accompagne
vs("po=por?[[.3,.215],[.7,.8]]","po=por?[[.31,Math.max(.265,(96+fs*.5)/CH)],[.69,.79]]")
vs("P.s=1;P.y=por?.2*HV*M:0;","var fp=por?Math.min(1,HV/3.1):1;P.s=por?fp*(.8+.06*AC.dep):1;P.y=por?.225*HV*M:0;")
vs("Y=i?CH*.8:CH*.145;","Y=i?CH*.8:Math.max(CH*.145,78+b*1.9);")
vs("P.s+=(k[2]-P.s)*g;","P.s+=(k[2]*fp-P.s)*g;")
vs("*rp(.48,.6,T.cy)","*rp(.3,.42,T.cy)")
# vrai texte tant qu'il n'y a pas d'encre à l'écran ; dès qu'on défile, l'encre s'efface vite et le vrai texte reprend la main
vs("var na=!(temps-(T.tou===undefined?-1e9:T.tou)<(LIRE>.4?11:5)/1);","var na=!(temps-VIF<14);")
vs("ad:1.9*(1-.8*LIRE)}","ad:1.9*(1-.8*LIRE)*FUITE}"); vs("var DOUX=1,","var FUITE=1,DEFY=null,DEFT=-1e9;\nvar DOUX=1,")
vs("  geste(dt);if(SEG.length||","  var yy=sec.getBoundingClientRect().top;if(TACT&&!BT){if(DEFY!==null&&Math.abs(yy-DEFY)>1.5&&!pm.on&&PO.m>=.3){DEFT=temps;if(PO.m>=.3)VIF=Math.min(VIF,temps-12.9);}DEFY=yy;}FUITE=temps-DEFT<1.2?7:1;\n  geste(dt);if(SEG.length||")
# l'invitation ne s'écrit plus sur la vague
vs("function indice(now){var q='';","function indice(now){var q='';if(sec.getBoundingClientRect().bottom<CH*1.12){if(dq){dq='';dit.classList.remove('la');}return;}")
# la matière de la tête ne calcule que ce qui se voit : l'argile là où c'est l'ombre, les couleurs là où c'est la lumière (même image, bien moins de travail)
vs("sh=ombre(),dif=","sh=nl>0.?ombre():1.,dif=")
vs("vec3 clay=vec3(1.,.99,.975)*(arg","vec3 clay=vec3(0.);if(wm<.997)clay=vec3(1.,.99,.975)*(arg")
vs("float coat=studio(Rf,E,kl)*(.045+.75*fr);","float coat=0.;if(wm>.003)coat=studio(Rf,E,kl)*(.045+.75*fr);")
vs("  if(k<.999){\n","  if(k<.999&&wm>.003){\n"); vs("  if(k>.001){\n","  if(k>.001&&wm>.003){\n")
vs("float vo=0.;for(int i=0;i<6;i++){","float vo=0.;if(k<.999&&E<.99)for(int i=0;i<6;i++){")
# contact : les couleurs arrivent d'elles-mêmes dès que la tête est là, et reviennent régulièrement
vs("!AU.hop&&(SG?","!AU.hop&&(BT?now-pm.t<1200:SG?"); vs("(SG?3.5:11)","(BT?3:SG?3.5:11)")
# la tête s'éclaire vite, et tout de suite si on défile : jamais noire sur noir
vs("  var IN=Math.min(1,(now-T0)/3400+AVA);","  if(lancee)AVA=Math.min(1,AVA+dt*(PH0>.012?3.5:.55));var IN=Math.min(1,(now-T0)/3400+AVA);")
# la fin : la tête tient toujours entre le menu et la phrase
vs("P.s=p?.8:","var lib=p?Math.max(.3,Math.min(.7,(motFin?motFin.offsetTop:CH*.6)/CH-.072)):0;P.s=p?lib*HV/1.52:"); vs("P.y=(p?.185:-.045)*HV","P.y=(p?.5-.118-lib*.5:-.045)*HV"); vs("function poseFin(){","var motFin=document.querySelector('#contact .fin-l');\nfunction poseFin(){")
# la fin : la tête entre avec la phrase, sans attendre
vs("o=v>.9?rp(.12,.55,window.__gFin||0):0;","o=v>.9?rp(.02,.34,window.__gFin||0):0;"); vs("BA+=(1-BA)*.05;","BA=Math.min(1,BA+DTR/.35);")
# statistiques : une section compte comme vue quand elle passe au milieu de l'écran (les sections plus hautes que trois écrans, Projets et Contact, n'atteignaient jamais 35 %)
sub("{threshold:.35});\n    SECS.forEach","{rootMargin:'-49% 0px -49% 0px',threshold:0});\n    SECS.forEach")
# chargement : la barre avance selon le temps réel, pas selon le nombre d'images (appareils lents, onglet en arrière-plan)
sub("shown+=(goal-shown)*0.08; if(goal===1&&shown>0.995) shown=1;","shown+=(goal-shown)*(1-Math.pow(0.92,Math.max(1,(n-(tick.d||n))/16.7))); tick.d=n; if(goal===1&&shown>0.995) shown=1;")
# en-tête : version claire dès que le papier des services arrive dessous (le bord du papier suit le haut de la section, pas celui du calque)
sub("let hl=r.top<=56&&r.bottom>56;","let hl=(light._sv||(light._sv=$('#services'))).getBoundingClientRect().top<=14&&r.bottom>56;")
s=s.replace('</body>','<script>\n'+v+'\n</script>\n</body>',1) if s.count('</body>')==1 else 1/0
(R/'public/preview-flux.html').write_text(s,encoding='utf-8')
print('écrit : public/preview-flux.html (%d Ko)'%(len(s.encode())//1024))
