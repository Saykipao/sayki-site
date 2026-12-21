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
# 3. sections claires et grands mots
sub('<section class="sec wrap" id="films">','<section class="sec wrap" id="films" data-flux-paper>')
sub('<div class="light" id="light">','<div class="light" id="light" data-flux-paper>')
sub('<p class="display mani" id="mani0">','<p class="display mani" id="mani0" data-giant="CONVICTION">')
sub('<p class="display mani" id="mani">','<p class="display mani" id="mani" data-giant="MA|VISION">')
sub('<h2 class="display mani st-big">','<h2 class="display mani st-big" data-giant="LE|STUDIO">')
# 4. CSS
css='''<style>
/* l'eau : une seule toile derrière toute la page */
#flux{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:0;pointer-events:none;display:block}
.has-flux .light,.has-flux #films,.has-flux html:not(.is-gl) #films{background:transparent !important;clip-path:none !important}
.has-flux .lede-gl{display:none}
/* quand l'eau claire passe, le texte des sections sombres passe à l'encre */
#lede,#manifeste,#studio{transition:color 1.6s cubic-bezier(.22,1,.36,1)}
#lede .mani,#manifeste .mani,#studio .st2,#lede .mv-under,#lede .kicker,#manifeste .kicker{transition:color 1.6s cubic-bezier(.22,1,.36,1),text-shadow 1.6s}
.is-washed{--ecran:#141414;--lum:#141414;--cendre:#55534f;color:#141414}
.is-washed .mani,.is-washed .mani em .mw,.is-washed .kicker,.is-washed p{color:#141414 !important;text-shadow:none !important}
.is-washed .studio-veil{opacity:.15}
</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pathway+Extreme:wght@900&display=swap">
</head>'''
sub('</head>',css)
sub('</body>','<script>\n'+js+'\n</script>\n</body>')
sub('<title>','<title>[eau] ')
(R/'public/preview-flux.html').write_text(s,encoding='utf-8')
print('écrit : public/preview-flux.html (%d Ko)'%(len(s.encode())//1024))
