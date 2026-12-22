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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pathway+Extreme:wght@900&display=swap">
</head>'''
sub('</head>',css)
sub('</body>','<script>\n'+js+'\n</script>\n</body>')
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
(R/'public/preview-flux.html').write_text(s,encoding='utf-8')
print('écrit : public/preview-flux.html (%d Ko)'%(len(s.encode())//1024))
