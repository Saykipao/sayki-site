#!/usr/bin/env python3
"""Preview « noir premium » de sayki.studio — version 7 (21 déc. 2026).

Fabrique public/preview-noir.html à partir de public/index.html, sans toucher à index.html.
La preview vit seulement sur la version de travail (branche staging) :
https://sayki-site.ludovic-afd.workers.dev/preview-noir
Elle ne doit jamais être copiée sur main.

Direction artistique (après les retours de Ludovic) :
- noir assumé (#0C0C0C), net, sans effet WebGL sur le fond ;
- hero, studio et cartes : la révélation irisée de la v1 (loupe, décalage RGB, bord arc-en-ciel) ;
- section Films sur le papier (peint dans le fond 3D, sous les vignettes ; en CSS sans WebGL) ;
- très grands titres (100 px et plus) : liseré spectral orienté par le curseur (effet 03 du laboratoire) ;
- vignettes Films en noir et blanc adouci (noirs relevés) ; sur mobile, les vignettes se courbent comme une feuille pendant le défilement (WebGL) ;
- fin : la question « Une histoire en tête ? » seule sur le noir ; le volet noir se lève (masque horizontal)
  et découvre la réponse sur le papier, discrète et centrée : l'e-mail, le téléphone, un lien pour écrire ; la vague d'aurore (effet 05 du laboratoire) reste au bas
  de l'écran, d'abord sur le noir, puis sur le papier ; la même vague au bas du manifeste ;
- arrondis d'origine, bouton WhatsApp vert, violet réservé au survol.

Usage : python3 outils/preview-noir.py   (depuis la racine du dépôt)
Le fichier n'est écrit qu'à la fin, quand toutes les transformations ont réussi.
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'public' / 'index.html'
DST = ROOT / 'public' / 'preview-noir.html'

s = SRC.read_text(encoding='utf-8')


def sub(old, new, n=1):
    """Remplace exactement n occurrences (n=None : au moins une)."""
    global s
    c = s.count(old)
    if (n is None and c < 1) or (n is not None and c != n):
        sys.exit(f'ÉCHEC : {old[:80]!r} trouvé {c} fois (attendu {n})')
    s = s.replace(old, new)


def between(start, end):
    i = s.find(start)
    j = s.find(end, i + len(start))
    if i < 0 or j < 0:
        sys.exit(f'ÉCHEC : bloc {start[:40]!r} introuvable')
    return i, j


# ---------- Palette ----------
P = dict(nuit='#0C0C0C', nuit2='#161616', lum='#EEEDEA', cendre='#8C8B87', papier='#F4F3F0', encre2='#6B6A66')
GL = dict(bg='vec3(0.047,0.047,0.047)', tone='vec3(0.94,0.935,0.92)', light='vec3(1.0,0.99,0.97)')
LOUPE = '0.46'   # rayon du halo de révélation, en hauteur d'écran

# ---------- 0. Page de preview ----------
sub('<meta name="robots" content="noindex, nofollow">',
    '<meta name="robots" content="noindex, nofollow">\n<!-- PREVIEW « noir premium » v3 : générée par outils/preview-noir.py, ne pas copier sur main -->')
sub("if(!routing&&location.pathname!=='/') history.pushState({},'','/');",
    "if(!routing&&location.pathname!==HOME_P) history.pushState({},'',HOME_P);")
sub("const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;",
    "const HOME_P=/^\\/films\\//.test(location.pathname)?'/':location.pathname;\nconst RM=matchMedia('(prefers-reduced-motion: reduce)').matches;")
sub('<meta name="theme-color" content="#150A26">', f'<meta name="theme-color" content="{P["nuit"]}">')

# ---------- 1. Couleurs et formes de la feuille de style ----------
sub('  --nuit:#150A26;', f'  --nuit:{P["nuit"]};')
sub('  --nuit-2:#21113B;', f'  --nuit-2:{P["nuit2"]};')
sub('  --ecran:#F3EEF9;', f'  --ecran:{P["lum"]};\n  --lum:{P["lum"]};\n  --papier:{P["papier"]};\n  --encre-2:{P["encre2"]};')
sub('  --cendre:#A99DC0;', f'  --cendre:{P["cendre"]};')
sub('  --trait:rgba(243,238,249,.13);', '  --trait:color-mix(in srgb,var(--lum) 10%,transparent);')


def css_map(css):
    pc = lambda a: f'{round(float(a) * 100, 1):g}%'
    css = re.sub(r'rgba\(21,10,38,([\d.]+)\)', lambda m: f'color-mix(in srgb,var(--nuit) {pc(m.group(1))},transparent)', css)
    css = re.sub(r'rgba\(243,238,249,([\d.]+)\)', lambda m: f'color-mix(in srgb,var(--lum) {pc(m.group(1))},transparent)', css)
    css = re.sub(r'rgba\(246,243,250,([\d.]+)\)', lambda m: f'color-mix(in srgb,var(--papier) {pc(m.group(1))},transparent)', css)
    css = re.sub(r'rgba\((?:8,3,18|10,5,20),', 'rgba(0,0,0,', css)
    for a, b in [('#150A26', 'var(--nuit)'), ('#21113B', 'var(--nuit-2)'), ('#F3EEF9', 'var(--lum)'), ('#A99DC0', 'var(--cendre)'),
                 ('#F6F3FA', 'var(--papier)'), ('#5D5372', 'var(--encre-2)'), ('#4A4060', 'var(--encre-2)'), ('#0D0619', 'var(--nuit)')]:
        css = re.sub(re.escape(a), b, css, flags=re.I)
    css = css.replace('radial-gradient(120% 45% at 90% 0%,rgba(158,55,255,.42),transparent 65%),radial-gradient(110% 40% at 0% 100%,rgba(222,80,210,.26),transparent 65%)',
                      'radial-gradient(120% 45% at 90% 0%,color-mix(in srgb,var(--lum) 8%,transparent),transparent 65%)')
    css = css.replace('background:linear-gradient(200deg,rgba(158,55,255,.26),rgba(222,80,210,.03) 72%)',
                      'background:linear-gradient(200deg,color-mix(in srgb,var(--nuit) 12%,transparent),color-mix(in srgb,var(--nuit) 2%,transparent) 72%)')
    for c in ('#9E37FF 45%,rgba(158,55,255,0) 100%', '#4C5BFF 45%,rgba(76,91,255,0) 100%', '#D84FD0 45%,rgba(216,79,208,0) 100%'):
        css = css.replace(f'radial-gradient(closest-side,{c})', 'radial-gradient(closest-side,var(--lum) 0%,transparent 100%)')
    return css


parts, last = [], 0
for m in re.finditer(r'<style[^>]*>(.*?)</style>', s, flags=re.S):
    parts.append(s[last:m.start(1)]); parts.append(css_map(m.group(1))); last = m.end(1)
parts.append(s[last:])
s = ''.join(parts)
if 'rgba(21,10,38' in s.split('<script')[0] or '#150A26' in s.split('<script')[0]:
    sys.exit('ÉCHEC : il reste du mauve nuit dans la feuille de style')

# ---------- 2. Shaders ----------
sub('vec3 irid(float t){return 0.5+0.5*cos(6.28318*(vec3(0.0,0.33,0.67)+t));}\n',
    'vec3 irid(float t){return 0.5+0.5*cos(6.28318*(vec3(0.0,0.33,0.67)+t));}\n'
    f'const vec3 NBG={GL["bg"]}; const vec3 NTONE={GL["tone"]}; const vec3 NLIGHT={GL["light"]};\n'
    f'const float HALO_R={LOUPE};\n'
    'vec3 satur(vec3 c,float s){float l=dot(c,vec3(0.299,0.587,0.114)); return clamp(mix(vec3(l),c,s),0.0,1.0);}\n'
    '/* la couleur sous la loupe : plus dense, plus contrastée, un peu plus lumineuse */\n'
    'vec3 sublime(vec3 c){c=satur(c,1.3); c=(c-0.5)*1.1+0.5+0.025; return clamp(c,0.0,1.0);}\n'
    '/* noir et blanc hors de la loupe */\n'
    'vec3 mono(vec3 c){float l=dot(c,vec3(0.299,0.587,0.114)); l=clamp((l-0.45)*1.25+0.45,0.0,1.0); l=mix(l,l*l*(3.0-2.0*l),0.6); return mix(NBG*0.6,NTONE,l);}\n'
    '/* bord de la loupe : flou et organique */\n'
    'float softL(vec2 q,float d,float R,float t){vec2 dr=q/max(d,1e-4); float wob=(noise(dr*1.7+vec2(t*0.21,-t*0.17))-0.5)*0.22+(noise(dr*4.1+vec2(-t*0.31,t*0.27)+5.0)-0.5)*0.08; return smoothstep(R,R*0.5,d+wob*R-0.04);}\n',
    n=None)

# cartes films : comme la v1 — noir et blanc au repos, la couleur se révèle au survol avec le liseré irisé
END_G = 'return mix(c3,c4,(l-0.66)/0.34);}'
sub('const vec3 c1=vec3(0.165,0.078,0.314); const vec3 c2=vec3(0.294,0.118,0.58); const vec3 c3=vec3(0.541,0.239,0.941); const vec3 c4=vec3(0.706,0.486,1.0);',
    'const vec3 c1=vec3(0.19,0.19,0.188); const vec3 c2=vec3(0.36,0.358,0.352); const vec3 c3=vec3(0.62,0.616,0.606); const vec3 c4=vec3(0.88,0.876,0.865);')
sub('  vec3 duo=gmap(lum*1.08);\n', '  vec3 duo=gmap(lum*1.08);\n  duo+=(hash(uv*uRes*0.6+floor(uTime*24.0))-0.5)*0.035;\n')

# hero et studio : l'effet de la v1 (loupe, décalage RGB, révélation de la couleur au bord irisé),
# mesuré en hauteur d'écran pour que le hero ait la même taille de halo que le studio
i, j = between('const FS_HERO=COMMON+`', '`;\nconst FS_BG')
h = s[i:j]
def hs(a, b):
    global h
    if h.count(a) != 1:
        sys.exit(f'ÉCHEC hero : {a[:60]!r} trouvé {h.count(a)} fois')
    h = h.replace(a, b)
hs('uniform float uDim;', 'uniform float uDim; uniform float uVH;')
hs('  vec2 p=(uv-uMouse)*vec2(asp,1.0); float d=length(p);\n  float R=0.20+uMV*0.6;',
   '  float kv=uRes.y/max(uVH,1.0);\n  vec2 p=(uv-uMouse)*vec2(asp,1.0)*kv; float d=length(p);\n  float R=0.27+uMV*0.6;')
hs('vec3 tduo=mix(vec3(0.10,0.05,0.20),vec3(0.68,0.38,1.0),smoothstep(0.02,0.9,Lm));',
   'vec3 tduo=mix(vec3(0.03,0.03,0.03),vec3(0.80,0.795,0.78),smoothstep(0.02,0.9,Lm));')
hs('  col=mix(col,tduo,uTint*(1.0-lens*0.95));\n  col+=irid(d*3.0-uTime*0.4)*ring*0.45;',
   '''  float nR=noise(uv*vec2(asp,1.0)*3.2+uTime*0.22)*0.16;
  float Rr=0.46+uMV*0.6;
  float rev=smoothstep(Rr,Rr*0.42,d+nR-0.08)*uAct;
  float edR=smoothstep(0.0,0.5,rev)*smoothstep(1.0,0.5,rev);
  float gL=pow(clamp(Lm*1.12,0.0,1.0),1.12); gL=gL*gL*(3.0-2.0*gL);
  vec3 bw=vec3(gL)*vec3(1.0,0.99,0.97);
  bw+=(hash(uv*uRes*0.6+floor(uTime*24.0))-0.5)*0.04;
  col=mix(bw,col,rev);
  col=mix(col,tduo,uTint*(1.0-rev*0.95));
  col+=irid(d*2.5-uTime*0.35)*edR*0.42*(0.5+0.7*Lm);''')
hs('vec3 bg=vec3(0.082,0.039,0.149);', f'vec3 bg={GL["bg"]};')
hs('col=mix(col,vec3(0.082,0.039,0.149),clamp(uDim', f'col=mix(col,{GL["bg"]},clamp(uDim*(1.0-rev*0.6)')
s = s[:i] + h + s[j:]
sub('uTint:{value:0},uFade:{value:1},uEdge:{value:0},uDim:{value:0},uClip', 'uTint:{value:0},uFade:{value:1},uEdge:{value:0},uDim:{value:0},uVH:{value:900},uClip')
sub('uTint:{value:0},uFade:{value:0.2},uEdge:{value:0.3},uDim:{value:0.66},uClip', 'uTint:{value:0},uFade:{value:0.2},uEdge:{value:0.3},uDim:{value:0.66},uVH:{value:900},uClip')
sub('u.uRes.value.set(hr.width,hr.height);', 'u.uRes.value.set(hr.width,hr.height); u.uVH.value=H;')
sub('u.uRes.value.set(sr2.width,sr2.height);', 'u.uRes.value.set(sr2.width,sr2.height); u.uVH.value=H;')

# fond : un noir net, sans aucun effet (plus de lumière derrière les manifestes non plus)
# (le shader ne dessine plus rien : le fond reste un noir net)
i, j = between('const FS_BG=COMMON+`', '`;\nconst FS_ZAP')
s = s[:i] + '''const FS_BG=COMMON+`
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform vec2 uFocus; uniform float uFocusAmt; uniform float uScroll; uniform float uAlpha;
void main(){
  vec2 uv=vUv; float asp=uRes.x/uRes.y; vec2 p=vec2(uv.x*asp,uv.y);
  float fa=clamp(uFocusAmt,0.0,1.0);
  vec2 cf=vec2(uFocus.x*asp,uFocus.y); vec2 dd=p-cf;
  float glow=exp(-dot(dd,dd)/(0.42*0.42));
  gl_FragColor=vec4(NLIGHT,0.0);
}''' + s[j:]
sub('''      void main(){vec4 c=texture2D(uTex,vUv); c.a=clamp(c.a+(hash(gl_FragCoord.xy)-0.5)*0.012,0.0,1.0); gl_FragColor=c;}`}));''',
    '''uniform vec2 uFilm;
      void main(){vec4 c=texture2D(uTex,vUv); c.a=max(c.a+(hash(gl_FragCoord.xy)-0.5)*0.006,0.0);
        float inF=step(uFilm.x,vUv.y)*step(vUv.y,uFilm.y); gl_FragColor=mix(c,vec4(0.957,0.953,0.941,1.0),inF);}`}));''')
sub('    uniforms:{uTex:{value:bgRT.texture}},', '    uniforms:{uTex:{value:bgRT.texture},uFilm:{value:new THREE.Vector2(-1,-1)}},')
sub('    bgu.uFocus.value.copy(glow.f); bgu.uFocusAmt.value=glow.amt;',
    "    bgu.uFocus.value.copy(glow.f); bgu.uFocusAmt.value=glow.amt;\n    {const fe=document.getElementById('films'); if(fe){const fr=fe.getBoundingClientRect(); bgOut.material.uniforms.uFilm.value.set(1-fr.bottom/H,1-fr.top/H);}}")

# volet de transition (#wipe) : bord irisé gardé, voile noir
sub('col+=vec3(0.294,0.118,0.58)*haze;', f'col+={GL["bg"]}*haze;')

# ---------- 3. Contact : une fin en deux temps, du noir au papier ----------
# Le logo Sayki, en grain, reste au centre pendant que la page passe du noir au blanc ;
# à gauche le contact, à droite les liens ; au bout, il ne reste que le logo et l'adresse e-mail.
# Sous le curseur, le logo prend le reflet irisé du hero.
i, j = between('<section class="cta wrap" id="contact">', '\n  </section>\n\n  <footer class="ft wrap">')
old_contact = s[i:j]
m = re.search(r'<p class="visit">.*?</p>', old_contact, flags=re.S)
visit_html = m.group(0) if m else ''
m = re.search(r'<a class="hd-logo"[^>]*><svg viewBox="368 170 632 420"[^>]*>(.*?)</svg>', s, flags=re.S)
if not m or not visit_html:
    sys.exit('ÉCHEC : logo ou phrase des 85 % introuvable')
logo_paths = m.group(1)
GRAIN_F = ('<filter id="finGrain" x="-4%" y="-6%" width="108%" height="112%">'
           '<feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="7" result="w"/>'
           '<feDisplacementMap in="SourceGraphic" in2="w" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>'
           '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="g"/>'
           '<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -0.62" result="ga"/>'
           '<feComposite in="d" in2="ga" operator="in"/></filter>')
IRID = ('<linearGradient id="finIr" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">'
        '<stop offset="0" stop-color="#ff5fd2"/><stop offset=".18" stop-color="#ffb35c"/><stop offset=".34" stop-color="#f4ff7a"/>'
        '<stop offset=".5" stop-color="#5cffc0"/><stop offset=".66" stop-color="#5cd8ff"/><stop offset=".82" stop-color="#9d7bff"/>'
        '<stop offset="1" stop-color="#ff5fd2"/></linearGradient>')
new_contact = f'''<section class="cta fin" id="contact" aria-label="Contact">
    <div class="fin-in">
      <canvas class="fin-gl" aria-hidden="true"></canvas>
      <div class="fin-q">
        <h2 class="display fin-h">Une histoire<br>en <em>tête&nbsp;?</em></h2>
      </div>
      <div class="fin-w">
        <div class="fin-c">
          <a class="display fin-m" href="mailto:ludovic@sayki.studio">ludovic@sayki.studio</a>
          <a class="display fin-t" href="tel:+32475226124">+32 475 22 61 24</a>
          <a class="btn mag fin-send" href="mailto:ludovic@sayki.studio">Envoyer un e-mail →</a>
        </div>
      </div>
      <p class="fin-crumb mono"><b>Sayki</b> / Contact</p>
      <div hidden>
        <h2 data-glow><em class="zap" id="zap" data-text="zappé.">zappé.</em></h2>
        <div class="tv-wrap" id="tvWrap"><button class="tv" id="tv" type="button"><video id="tvVid" muted loop playsinline preload="none"></video></button></div>
        <p class="zap-msg" id="zapMsg"></p>
        <b id="visit">00:00</b>
      </div>
    </div>'''
s = s[:i] + new_contact + s[j:]
# le header passe en clair au-dessus du papier de la fin
sub("root.classList.toggle('hd-light',hl);", "root.classList.toggle('hd-light',hl||!!window.__finLight||!!window.__filmLight);")

# ---------- 4. Mobile : images des cartes en couleur, mises en noir et blanc par CSS ----------
n_duo = len(re.findall(r'<img class="m-duo" src="assets/[a-z0-9-]+-duo\.jpg"', s))
s, c = re.subn(r'<img class="m-duo" src="assets/([a-z0-9-]+)-duo\.jpg"', r'<img class="m-duo m-bw" src="assets/\1.jpg"', s)
if c != n_duo or c == 0:
    sys.exit('ÉCHEC : images mobiles des cartes')

# ---------- 5. Feuille de style de la preview ----------
GRAIN = ("url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E"
         "%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/%3E"
         "%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")")
CSS = '''
<style id="noir">
/* Preview « noir premium » v3 : un noir assumé, une loupe de verre, le violet réservé à l'interaction */
html,body{background:var(--nuit)}
.aura i{opacity:.05}
.aura i:nth-child(2){opacity:.035}
.aura i:nth-child(3){opacity:.03}
/* les grands titres : liseré spectral — la lettre reste nette, sa tranche se décompose à l'opposé de la lumière (le curseur) */
html.lens .lt{text-shadow:calc(var(--lsx,0px)*-1) calc(var(--lsy,0px)*-1) 0 rgba(255,46,96,var(--lsa,.8)),var(--lsx,0px) var(--lsy,0px) 0 rgba(36,168,255,var(--lsa,.8))}
/* accents : neutres au repos */
.display em,.h1 em,.st-lede em,.st-sec em{color:var(--ecran)}
.h1 em{text-shadow:none}
.kicker,.hero-k,.hero-tc b,.sec-hd sup,.cap .tc,.filters .f-labo sup,.more b,.svc-n,.svc-tags,.acc-who b,.link,
.frame .n,.frame .wk,.frame .val,.visit b,.ft-k,.st-sec h3,.st-list i,.st-half b,.ck-t b,.m-more-btn span,.marquee-t span i{color:var(--cendre)}
html:not(.h-on) #methode .frame .val{color:var(--encre-2)}
.pr-card blockquote::before{color:var(--cendre)}
.hd-sec::before{background:currentColor;opacity:.7}
.filters .f-labo i,.frame .val::before{background:var(--cendre);box-shadow:none}
.pr-av{background:var(--nuit-2)}
.pr-bar i,.pl-cur,.ld-bar i{background:var(--ecran);box-shadow:none}
#cursor .c{border-color:var(--ecran)}
.svc-fe a{border-bottom-color:color-mix(in srgb,currentColor 45%,transparent)}
.visit a,.cta-big a,.ft-ct a,.link{transition:color .3s,text-decoration-color .3s,border-color .3s}
.visit a:hover,.link:hover{color:var(--violet)}
.cta-big a{text-decoration-color:color-mix(in srgb,var(--lum) 35%,transparent)}
.cta-big a:hover{color:var(--violet);text-decoration-color:var(--violet)}
.ft-ct a:hover{color:var(--violet);border-color:var(--violet)}
/* chargement : lumière blanche */
.ld-glow{background:radial-gradient(closest-side,color-mix(in srgb,var(--lum) 10%,transparent),transparent)}
.ld-logo svg{filter:drop-shadow(0 0 18px color-mix(in srgb,var(--lum) 25%,transparent))}
/* boutons : arrondis comme avant, clairs sur le noir, noirs sur le papier ; mauve au survol */
.btn{background:var(--lum);color:var(--nuit);transition:background .35s var(--ease-out),color .35s var(--ease-out),border-color .35s var(--ease-out)}
.btn:hover{background:var(--violet);color:#fff}
.light .btn,.hd-light .hd .btn{background:var(--nuit);color:var(--lum)}
.light .btn:hover,.hd-light .hd .btn:hover{background:var(--violet);color:#fff}
.cta-m .btn:first-child{background:transparent;color:var(--lum);border:1px solid color-mix(in srgb,var(--lum) 30%,transparent)}
.cta-m .btn:first-child:hover{background:var(--violet);border-color:var(--violet);color:#fff}
.ck-yes{background:var(--lum);color:var(--nuit);border-color:var(--lum)}
.more button::before{background:var(--violet)}
/* la fin : une question sur le noir ; le volet noir se lève et découvre le contact complet sur le papier ;
   la vague d'aurore reste au bas de l'écran, d'abord sur le noir, puis sur le papier */
#contact.fin{display:block;align-content:normal;position:relative;z-index:3;height:260vh;min-height:0;padding:0;margin:0;max-width:none;--e:0;background:var(--nuit)}
.fin-in{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}
.is-smooth .fin-in{position:relative;will-change:transform}
.fin-gl{position:absolute;inset:0;width:100%;height:100%;display:block}
.fin-q{position:absolute;left:0;right:0;top:50%;z-index:1;text-align:center;translate:0 calc(-50% - var(--e)*100svh);color:var(--lum);pointer-events:none}
.fin-h{margin:0 auto;max-width:none;width:100%;text-align:center;font-size:clamp(56px,8.4vw,150px);line-height:.96;letter-spacing:-.02em;color:var(--lum)}
.fin-h em{font-style:italic}
.fin-w{position:absolute;inset:0;z-index:1;display:grid;place-items:center;padding:0 24px 12vh;color:var(--nuit);clip-path:inset(calc((1 - var(--e))*100%) 0 0 0);pointer-events:none;--ecran:var(--nuit);--cendre:var(--encre-2)}
.fin.is-end .fin-w{pointer-events:auto}
.fin-c{display:grid;justify-items:center;text-align:center}
.fin-w,.fin-w *{text-shadow:none}
.fin-m{font-family:var(--f-body);font-weight:300;font-size:clamp(26px,2.9vw,46px);line-height:1.1;letter-spacing:-.01em;color:var(--nuit);text-decoration:none;transition:color .3s;white-space:nowrap}
.fin-t{margin-top:14px;font-family:var(--f-mono);font-size:12px;letter-spacing:.16em;line-height:1;color:var(--encre-2);text-decoration:none;transition:color .3s;white-space:nowrap}
.fin-m:hover,.fin-t:hover{color:var(--violet)}
.fin-send{margin-top:clamp(30px,5vh,48px);padding:0 0 4px;background:none;border-radius:0;border-bottom:1px solid currentColor;color:var(--nuit);font-family:var(--f-mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase}
.fin-send:hover{background:none;color:var(--violet)}
.fin-crumb{position:absolute;z-index:2;left:clamp(14px,1.6vw,28px);bottom:clamp(28px,5vh,48px);margin:0;writing-mode:vertical-rl;rotate:180deg;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:color-mix(in srgb,var(--nuit) calc(var(--e)*100%),var(--cendre))}
.fin-crumb b{font-weight:400;color:color-mix(in srgb,var(--nuit) calc(var(--e)*100%),var(--lum))}
/* la vague d'aurore aussi au bas du manifeste */
.lede-gl{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:0}
#lede .pin-in>*:not(.lede-gl){position:relative;z-index:1}
@media (max-width:899px){
  #contact.fin{height:230vh}
  .fin-m{font-size:clamp(22px,6.6vw,30px)}
  .fin-w{padding:0 20px 14vh}
  .fin-crumb{display:none}
}
/* pied de page sur le papier, dans la continuité de la fin */
.ft{position:relative;z-index:3;background:var(--papier);color:var(--nuit);--ecran:var(--nuit);--cendre:var(--encre-2);--trait:color-mix(in srgb,var(--nuit) 12%,transparent);margin-top:0}
.ft address,.ft-brand p{color:var(--encre-2)}
.ft-ct a,.ft-bot a,.ft-bot button{color:var(--nuit)}
.ft-ct a:hover,.ft-bot a:hover,.ft-bot button:hover{color:var(--violet)}
.ft .ft-k{color:var(--encre-2)}
/* la section Films sur le papier (avec WebGL, le papier est peint dans le fond 3D, sous les vignettes) */
#films{--ecran:var(--nuit);--cendre:var(--encre-2);--trait:color-mix(in srgb,var(--nuit) 12%,transparent);color:var(--nuit)}
html:not(.is-gl) #films{background:var(--papier)}
#films .btn{background:var(--nuit);color:var(--lum)}
#films .btn:hover{background:var(--violet);color:#fff}
#films .filters button[aria-pressed="true"],#films .filters button[aria-pressed="true"]:hover{color:var(--papier)}
html.cur-dark #cursor .c{border-color:var(--nuit)}
html.cur-dark #cursor.big .c{background:var(--nuit);border-color:var(--nuit)}
html.cur-dark #cursor.big .l{color:var(--lum)}
#films .media .m-bw{filter:grayscale(1) contrast(.82) brightness(1.12)}
/* mobile : les vignettes du portfolio dessinées en WebGL pendant le défilement (courbure de feuille) */
.mob-gl{position:fixed;inset:0;width:100vw;height:100vh;z-index:4;pointer-events:none}
#films .film .media.gl-on>img,#films .film .media.gl-on>video{opacity:0}
#films .film .media.gl-on{background:transparent}
/* curseur « Voir le film » : blanc */
#cursor.big .c{background:var(--lum);border-color:var(--lum)}
#cursor.big .l{color:var(--nuit)}
/* sans WebGL (mobile) : vidéos et images en noir et blanc, couleur au toucher ou quand le film joue */
.hero-media video,.sv,.media .m-bw{filter:grayscale(1) contrast(1.15) brightness(.92);transition:filter .9s var(--ease-out)}
.hero.is-touch .hero-media video,.studio-sec.is-touch .sv{filter:saturate(1.3) contrast(1.08)}
.film.is-live .m-bw{filter:none}
.media video{filter:saturate(1.2)}
@media (max-width:899px){
  .film.is-live .media::before{background-color:color-mix(in srgb,var(--lum) 16%,transparent);border-color:color-mix(in srgb,var(--lum) 60%,transparent)}
  @keyframes playPulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--lum) 40%,transparent),0 8px 30px rgba(0,0,0,.4)}70%,100%{box-shadow:0 0 0 18px transparent,0 8px 30px rgba(0,0,0,.4)}}
}
</style>
'''
sub('</head>', CSS + '</head>')

# ---------- 6. Scripts de la preview ----------
JS = '''
<script>
/* les grands titres : liseré spectral, orienté par le curseur ; repère des sections claires pour le header et le curseur */
(function(){
  var root=document.documentElement, films=document.getElementById('films');
  var tx=innerWidth*.5,ty=innerHeight*.45,x=tx,y=ty;
  addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY;},{passive:true});
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches&&innerWidth>=640&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els=[];
  if(fine){ root.classList.add('lens');
    els=[].slice.call(document.querySelectorAll('.h1,.display,.mani')).filter(function(e){return !e.closest('.hd,.menu,#menu,#fp,.ld,.ft,.cta-big,.cta-row,.visit,.fin-w')&&!e.hidden;});
    els=els.filter(function(e){return !els.some(function(o){return o!==e&&o.contains(e);});});
    els.forEach(function(e){e._fs=parseFloat(getComputedStyle(e).fontSize)||40;});
    els=els.filter(function(e){return e._fs>=100;});  /* seulement les très grands titres */
    els.forEach(function(e){e.classList.add('lt');}); }
  function f(){
    var H=innerHeight;
    if(films){var fr=films.getBoundingClientRect(); window.__filmLight=fr.top<60&&fr.bottom>40; root.classList.toggle('cur-dark',ty>fr.top&&ty<fr.bottom);}
    if(fine){ x+=(tx-x)*0.1; y+=(ty-y)*0.1;
      for(var i=0;i<els.length;i++){var e=els[i], r=e.getBoundingClientRect(); if(r.bottom<-80||r.top>H+80) continue;
        var cx=Math.min(Math.max(x,r.left),r.right), cy=Math.min(Math.max(y,r.top),r.bottom);
        var dx=(r.left+r.width/2)-x, dy=(r.top+r.height/2)-y, dl=Math.hypot(dx,dy)||1;
        var near=Math.max(0,1-Math.hypot(cx-x,cy-y)/(H*0.85));
        var off=0.3+e._fs*0.028*near*near;
        e.style.setProperty('--lsx',(dx/dl*off).toFixed(2)+'px'); e.style.setProperty('--lsy',(dy/dl*off).toFixed(2)+'px'); e.style.setProperty('--lsa',(0.45+0.3*near).toFixed(2));}
    }
    requestAnimationFrame(f);}
  requestAnimationFrame(f);
})();
/* la vague d'aurore (effet 05 du laboratoire) : au bas du manifeste, et au bas de la fin où elle reste en place quand le volet se lève */
function sayAurora(cv,paper){
  var gl=cv&&cv.getContext('webgl',{antialias:false,alpha:false}); if(!gl) return null;
  var VS='attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var FS='precision highp float;varying vec2 vUv;uniform vec2 uRes;uniform float uT;uniform float uE;'+
    'float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}'+
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p*=2.02;a*=.5;}return s;}'+
    'vec3 irid(float t){return .5+.5*cos(6.28318*(t+vec3(0.,.33,.67)));}'+
    'void main(){vec2 uv=vUv;float asp=uRes.x/uRes.y;vec2 p=uv*vec2(asp,1.);'+
    'vec3 N=vec3(.047),P=vec3(.957,.953,.941);'+
    'float paper=smoothstep(uE+.0012,uE-.0012,uv.y);'+
    'float d=uv.y+.06;'+
    'float f=fbm(vec2(p.x*1.1+uT*.03,d*2.6-uT*.05)+fbm(p*1.4+uT*.02));'+
    'float band=exp(-d*2.7)*(.8+.2*sin(uT*.35));'+
    'float curt=.55+.45*sin(p.x*6.+f*6.+uT*.25);'+
    'vec3 a=irid(f*1.3+uv.x*.4+uT*.04);float k=band*curt*(.35+.6*f);'+
    'vec3 dk=N+a*k*.95;'+
    'vec3 lt=mix(P,a*.92,clamp(k*.32,0.,1.));'+
    'vec3 col=mix(dk,lt,paper);'+
    'col+=(hash(gl_FragCoord.xy+fract(uT))-.5)*.008;'+
    'gl_FragColor=vec4(col,1.);}';
  function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null;}
  var v=sh(gl.VERTEX_SHADER,VS), fr=sh(gl.FRAGMENT_SHADER,FS); if(!v||!fr) return null;
  var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,fr);gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return null;
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  gl.useProgram(pr);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  var U={r:gl.getUniformLocation(pr,'uRes'),t:gl.getUniformLocation(pr,'uT'),e:gl.getUniformLocation(pr,'uE')};
  return function(t,e){var dpr=Math.min(devicePixelRatio||1,1.5), w=Math.round(cv.clientWidth*dpr), h=Math.round(cv.clientHeight*dpr); if(!w||!h) return;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
    gl.viewport(0,0,w,h); gl.uniform2f(U.r,w,h); gl.uniform1f(U.t,t/1000); gl.uniform1f(U.e,e); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
}
/* la fin : épinglée ; une question sur le noir, puis le volet se lève et découvre le contact sur le papier */
(function(){ var sec=document.querySelector('#contact.fin'); if(!sec) return;
  var inn=sec.querySelector('.fin-in'), cv=sec.querySelector('.fin-gl'), root=document.documentElement;
  function ss(a,b,v){v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v);}
  var draw=sayAurora(cv,true); if(!draw&&cv) cv.style.display='none';
  function f(t){
    var r=sec.getBoundingClientRect(), H=innerHeight, run=Math.max(1,r.height-H), off=Math.min(Math.max(-r.top,0),run), p=off/run;
    inn.style.transform=root.classList.contains('is-smooth')?'translate3d(0,'+off.toFixed(1)+'px,0)':'';
    var e=ss(0.2,0.72,p)*1.04-0.02;
    sec.style.setProperty('--e',Math.max(0,e).toFixed(4));
    sec.classList.toggle('is-end',e>0.85);
    window.__finLight=(r.top<H*0.08)&&e>0.93;
    if(draw){ if(r.top<H&&r.bottom>0) draw(t||0,e); }
    else { var ep=(Math.max(0,e)*100).toFixed(2); inn.style.background='linear-gradient(to top,var(--papier) '+ep+'%,var(--nuit) '+ep+'%)'; }
    requestAnimationFrame(f);}
  requestAnimationFrame(f);
})();
/* la même vague au bas du manifeste */
(function(){ var pin=document.querySelector('#lede .pin-in'); if(!pin) return;
  var cv=document.createElement('canvas'); cv.className='lede-gl'; cv.setAttribute('aria-hidden','true'); pin.insertBefore(cv,pin.firstChild);
  var draw=sayAurora(cv,false); if(!draw){cv.remove(); return;}
  var sec=document.getElementById('lede');
  function f(t){var r=sec.getBoundingClientRect(); if(r.top<innerHeight&&r.bottom>0) draw(t||0,-1); requestAnimationFrame(f);}
  requestAnimationFrame(f);
})();
/* mobile (sans WebGL pour le reste du site) : les vignettes du portfolio se courbent comme une feuille
   pendant le défilement — le centre traîne, les bords suivent, une ondulation légère — puis se reposent à plat */
(function(){ var root=document.documentElement;
  function go(){ if(root.classList.contains('is-gl')||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var medias=[].slice.call(document.querySelectorAll('#films .film .media')); if(!medias.length) return;
    var cv=document.createElement('canvas'); cv.className='mob-gl'; cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv);
    var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true}); if(!gl){cv.remove(); return;}
    var VS='attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    var FS='precision highp float;varying vec2 vUv;uniform sampler2D uTex;uniform vec2 uSz;uniform vec2 uTexRes;uniform float uM;uniform float uV;uniform float uT;uniform float uLive;'+
      'vec2 cov(vec2 uv){float rs=uSz.x/uSz.y,ri=uTexRes.x/uTexRes.y;vec2 s=rs<ri?vec2(ri/rs,1.):vec2(1.,rs/ri);return (uv-.5)/s+.5;}'+
      'void main(){float w=uSz.x,h=uSz.y;vec2 px=vec2(vUv.x*w,(1.-vUv.y)*(h+2.*uM));float yc=px.y-uM;'+
      'float u=vUv.x*2.-1.;float bow=1.-u*u;'+
      'float bend=uV>0.?uV*(bow-1.):uV*bow;'+
      'float ys=yc-bend;'+
      'float xs=px.x+sin(ys/h*3.14159+uT*1.3)*uV*.12;'+
      'if(ys<0.||ys>h||xs<0.||xs>w) discard;'+
      'vec2 uv=vec2(xs/w,1.-ys/h);vec3 c=texture2D(uTex,cov(uv)).rgb;'+
      'float l=dot(c,vec3(.299,.587,.114));l=(l-.5)*.82+.5;l=clamp(l*1.12,0.,1.);'+
      'vec3 g=vec3(l);c=mix(g,c,uLive);'+
      'c*=1.-abs(bend)/max(h,1.)*.35*(.5+.5*bow);'+
      'gl_FragColor=vec4(c,1.);}';
    function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null;}
    var v=sh(gl.VERTEX_SHADER,VS), fr=sh(gl.FRAGMENT_SHADER,FS); if(!v||!fr){cv.remove();return;}
    var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,fr);gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove();return;}
    var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    gl.useProgram(pr);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    var U={};['uTex','uSz','uTexRes','uM','uV','uT','uLive'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n);});
    gl.enable(gl.SCISSOR_TEST);
    medias.forEach(function(m){ var im=m.querySelector('img'); if(!im) return; m._src=im.currentSrc||im.src; m._tex=null; m._w=16; m._h=10; m._live=0; });
    function load(m){ if(m._tex||!m._src) return; var t=gl.createTexture(); m._tex=t; gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([200,200,200,255]));
      [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);});
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      var im=new Image(); im.onload=function(){gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);m._w=im.width;m._h=im.height;m._ok=1;}; im.src=m._src; }
    root.classList.add('mob-gl-on');
    var last=scrollY, vel=0, M=70, t0=performance.now();
    function f(now){ var y=scrollY, dv=y-last; last=y; vel+=(dv-vel)*0.12; if(Math.abs(vel)<0.02) vel=0;
      var dpr=Math.min(devicePixelRatio||1,2), W=innerWidth, H=innerHeight;
      if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
      gl.scissor(0,0,cv.width,cv.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      var amt=Math.max(-46,Math.min(46,vel*2.4));
      for(var i=0;i<medias.length;i++){ var m=medias[i]; if(!m._src) continue; var r=m.getBoundingClientRect();
        if(r.bottom<-M||r.top>H+M||r.width<2) continue; load(m);
        var live=m.closest('.film').classList.contains('is-live')?1:0; m._live+=(live-m._live)*0.1;
        var gOn=m._ok&&!(live&&Math.abs(vel)<0.6); m.classList.toggle('gl-on',!!gOn); if(!gOn) continue;
        var x=Math.round(r.left*dpr), yb=Math.round((H-r.bottom-M)*dpr), w=Math.round(r.width*dpr), h=Math.round((r.height+2*M)*dpr);
        gl.viewport(x,yb,w,h); gl.scissor(x,yb,w,h);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,m._tex); gl.uniform1i(U.uTex,0);
        gl.uniform2f(U.uSz,r.width,r.height); gl.uniform2f(U.uTexRes,m._w,m._h); gl.uniform1f(U.uM,M);
        gl.uniform1f(U.uV,amt); gl.uniform1f(U.uT,(now-t0)/1000); gl.uniform1f(U.uLive,m._live);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4); }
      requestAnimationFrame(f);}
    requestAnimationFrame(f);
  }
  if(document.readyState==='complete') setTimeout(go,300); else addEventListener('load',function(){setTimeout(go,300);});
})();
/* sans WebGL : toucher le hero ou la vidéo du studio révèle la couleur un instant */
(function(){ if(document.documentElement.classList.contains('is-gl')) return;
  ['.hero','#studio'].forEach(function(sel){ var el=document.querySelector(sel); if(!el) return; var t;
    el.addEventListener('touchstart',function(){ clearTimeout(t); el.classList.add('is-touch'); },{passive:true});
    el.addEventListener('touchend',function(){ clearTimeout(t); t=setTimeout(function(){ el.classList.remove('is-touch'); },1400); },{passive:true});
  });
})();
</script>
'''
sub('</body>', JS + '</body>')

DST.write_text(s, encoding='utf-8')
print('écrit :', DST.relative_to(ROOT), f'({len(s)//1024} Ko)')
