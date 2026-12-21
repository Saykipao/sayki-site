#!/usr/bin/env python3
"""Preview « noir premium » de sayki.studio — version 5 (21 déc. 2026).

Fabrique public/preview-noir.html à partir de public/index.html, sans toucher à index.html.
La preview vit seulement sur la version de travail (branche staging) :
https://sayki-site.ludovic-afd.workers.dev/preview-noir
Elle ne doit jamais être copiée sur main.

Direction artistique (après les retours de Ludovic sur les v2 à v4) :
- un noir assumé (#0C0C0C), net : plus d'effets WebGL sur le fond (ni nappes, ni trame, ni grain) ;
  seule une lumière douce et lisse se pose derrière le texte des manifestes ;
- l'effet de révélation de la v1, celui qu'il préférait : loupe, décalage RGB, couleur révélée au bord
  irisé (arc-en-ciel) ; mesuré en hauteur d'écran pour que le halo du hero soit aussi grand que celui du studio ;
- les cartes films comme en v1 (noir et blanc, couleur au survol avec liseré irisé) ;
- les grands textes se révèlent en pleine lumière sous le halo ;
- arrondis d'origine, sections claires sur papier, violet réservé à l'interaction.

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
    'const vec3 c1=vec3(0.03,0.03,0.03); const vec3 c2=vec3(0.20,0.20,0.20); const vec3 c3=vec3(0.56,0.555,0.54); const vec3 c4=vec3(0.94,0.935,0.92);')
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
    '''      void main(){vec4 c=texture2D(uTex,vUv); c.a=max(c.a+(hash(gl_FragCoord.xy)-0.5)*0.006,0.0); gl_FragColor=c;}`}));''')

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
      <div class="fin-ring" aria-hidden="true"></div><div class="fin-paper" aria-hidden="true"></div>
      <div class="fin-emb" aria-hidden="true">
        <svg class="fin-logo" viewBox="368 170 632 420" xmlns="http://www.w3.org/2000/svg"><defs>{GRAIN_F}</defs><g filter="url(#finGrain)" fill="currentColor">{logo_paths}</g></svg>
        <svg class="fin-logo fin-irid" viewBox="368 170 632 420" xmlns="http://www.w3.org/2000/svg"><defs>{IRID}</defs><g filter="url(#finGrain)" fill="url(#finIr)">{logo_paths}</g></svg>
      </div>
      <div class="fin-l">
        <p class="mono kicker">Une histoire en tête ?</p>
        {visit_html}
        <p class="lead">Trente minutes pour parler de votre histoire. Café offert si vous passez au studio.</p>
        <a class="btn mag cta-book" href="https://calendly.com/ludovic-sayki/30min" target="_blank" rel="noopener">Réserver mes 30 minutes →</a>
        <div class="fin-big"><a class="display" href="mailto:ludovic@sayki.studio">ludovic@sayki.studio</a><a class="display" href="tel:+32475226124">+32 475 22 61 24</a></div>
      </div>
      <div class="fin-r">
        <p class="mono fin-k">Ailleurs</p>
        <a href="https://www.linkedin.com/in/ludovic-pahaut-9755912b/" target="_blank" rel="noopener">LinkedIn</a>
        <a href="https://shaike.ai/shaiker/ludovic-pahaut/" target="_blank" rel="noopener">SHAIKE</a>
        <a href="https://calendly.com/ludovic-sayki/30min" target="_blank" rel="noopener">Calendly</a>
      </div>
      <a class="fin-mail mono" href="mailto:ludovic@sayki.studio">ludovic@sayki.studio</a>
      <p class="fin-crumb mono"><b>Sayki</b> / Contact</p>
      <div hidden>
        <h2 data-glow><em class="zap" id="zap" data-text="zappé.">zappé.</em></h2>
        <div class="tv-wrap" id="tvWrap"><button class="tv" id="tv" type="button"><video id="tvVid" muted loop playsinline preload="none"></video></button></div>
        <p class="zap-msg" id="zapMsg"></p>
      </div>
    </div>'''
s = s[:i] + new_contact + s[j:]
# le header passe en clair au-dessus du papier de la fin
sub("root.classList.toggle('hd-light',hl);", "root.classList.toggle('hd-light',hl||!!window.__finLight);")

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
/* la loupe sur les grands textes : le texte se révèle en pleine lumière sous la loupe */
html.lens .lt{-webkit-mask-image:radial-gradient(circle var(--lr,360px) at var(--lx,50%) var(--ly,50%),#000 calc(var(--lr,360px) * .42),rgba(0,0,0,var(--lo,.34)) var(--lr,360px));mask-image:radial-gradient(circle var(--lr,360px) at var(--lx,50%) var(--ly,50%),#000 calc(var(--lr,360px) * .42),rgba(0,0,0,var(--lo,.34)) var(--lr,360px))}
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
/* la fin : du noir au papier, le logo en grain reste au centre */
#contact.fin{display:block;align-content:normal;position:relative;z-index:3;height:260vh;min-height:0;padding:0;margin:0;max-width:none;--q:0;--o:0;--m:0;--ir:0px;background:var(--nuit)}
.fin-paper,.fin-ring{position:absolute;inset:0;pointer-events:none}
.fin-ring{background:conic-gradient(from var(--ia,0deg) at 50% 50%,#ff5fd2,#ffb35c,#f4ff7a,#5cffc0,#5cd8ff,#9d7bff,#ff5fd2);clip-path:circle(calc(var(--ir) + 2.5px) at 50% 50%);opacity:calc(var(--q) * (1 - var(--q)) * 4.5)}
.fin-paper{background:var(--papier);clip-path:circle(var(--ir) at 50% 50%)}
.fin-in{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}
.is-smooth .fin-in{position:relative;will-change:transform}
.fin-emb{position:absolute;left:50%;top:50%;width:min(62vw,860px);translate:-50% -48%;scale:calc(1 - var(--q)*.06);color:color-mix(in srgb,#E6E5E1 calc(var(--q)*100%),#1D1D1C);pointer-events:none}
.fin-logo{display:block;width:100%;height:auto;overflow:visible}
.fin-irid{position:absolute;inset:0;opacity:calc(.9 - var(--q)*.3);-webkit-mask-image:radial-gradient(circle var(--fr,230px) at var(--fx,-999px) var(--fy,-999px),#000 0,#000 30%,transparent 100%);mask-image:radial-gradient(circle var(--fr,230px) at var(--fx,-999px) var(--fy,-999px),#000 0,#000 30%,transparent 100%)}
.fin-l{position:absolute;left:clamp(24px,9vw,190px);top:50%;translate:0 calc(-50% - var(--o)*40px);width:min(30rem,calc(100vw - 48px));opacity:calc(1 - var(--o));color:var(--lum)}
.fin-l .kicker{margin:0 0 22px}
.fin-l .visit{margin:0 0 14px;font-size:clamp(15px,1.15vw,18px);line-height:1.55}
.fin-l .lead{margin:0 0 30px;color:var(--cendre);font-size:clamp(14px,1vw,16px)}
.fin-l .cta-book{display:inline-flex}
.fin-big{display:grid;gap:2px;margin-top:clamp(28px,4vh,48px)}
.fin-big a{white-space:nowrap;font-size:clamp(28px,2.6vw,44px);line-height:1.12;color:var(--lum);text-decoration:none;transition:color .3s;width:max-content}
.fin-big a:hover{color:var(--violet)}
.fin-r{position:absolute;right:clamp(24px,9vw,190px);top:58%;display:grid;gap:6px;opacity:calc(1 - var(--o));font-size:14px}
.fin-r .fin-k{margin:0 0 12px;color:var(--lum);font-size:11px;letter-spacing:.14em;text-transform:uppercase}
.fin-r a{color:var(--cendre);text-decoration:none;transition:color .3s}
.fin-r a:hover{color:var(--violet)}
.fin.is-gone .fin-l,.fin.is-gone .fin-r{pointer-events:none}
.fin-mail{position:absolute;left:50%;top:50%;translate:-50% -50%;opacity:var(--m);font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--nuit);text-decoration:none;white-space:nowrap;transition:color .3s;pointer-events:none}
.fin.is-end .fin-mail{pointer-events:auto}
.fin-mail:hover{color:var(--violet)}
.fin-crumb{position:absolute;left:clamp(14px,1.6vw,28px);bottom:clamp(28px,5vh,48px);margin:0;writing-mode:vertical-rl;rotate:180deg;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:color-mix(in srgb,var(--nuit) calc(var(--q)*100%),var(--cendre))}
.fin-crumb b{font-weight:400;color:color-mix(in srgb,var(--nuit) calc(var(--q)*100%),var(--lum))}
@media (max-width:899px){
  #contact.fin{height:220vh}
  .fin-emb{width:92vw;translate:-50% -30%}
  .fin-l{top:16%;translate:0 calc(var(--o)*-40px)}
  .fin-r{top:auto;bottom:12%;left:clamp(24px,9vw,190px);right:auto}
  .fin-l .cta-book{width:100%;justify-content:center}
}
/* pied de page sur le papier, dans la continuité de la fin */
.ft{position:relative;z-index:3;background:var(--papier);color:var(--nuit);--ecran:var(--nuit);--cendre:var(--encre-2);--trait:color-mix(in srgb,var(--nuit) 12%,transparent);margin-top:0}
.ft address,.ft-brand p{color:var(--encre-2)}
.ft-ct a,.ft-bot a,.ft-bot button{color:var(--nuit)}
.ft-ct a:hover,.ft-bot a:hover,.ft-bot button:hover{color:var(--violet)}
.ft .ft-k{color:var(--encre-2)}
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
/* la loupe sur les grands textes : suit le curseur au même rythme que la loupe WebGL */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||innerWidth<640||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root=document.documentElement; root.classList.add('lens');
  var els=[].slice.call(document.querySelectorAll('.h1,.display,.mani,.mv-under p')).filter(function(e){return !e.closest('.hd,.menu,#menu,#fp,.ld,.ft,.cta-big,.cta-row,.visit,.fin')&&!e.hidden;});
  els=els.filter(function(e){return !els.some(function(o){return o!==e&&o.contains(e);});});
  els.forEach(function(e){e.classList.add('lt'); if(e.closest('.hero')) e.style.setProperty('--lo','.5');});
  var tx=innerWidth*.5,ty=innerHeight*.45,x=tx,y=ty;
  addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY;},{passive:true});
  function f(){x+=(tx-x)*0.075; y+=(ty-y)*0.075;
    root.style.setProperty('--lr',(''' + LOUPE + '''*innerHeight).toFixed(1)+'px');
    for(var i=0;i<els.length;i++){var r=els[i].getBoundingClientRect(); if(r.bottom<-80||r.top>innerHeight+80) continue;
      els[i].style.setProperty('--lx',(x-r.left).toFixed(1)+'px'); els[i].style.setProperty('--ly',(y-r.top).toFixed(1)+'px');}
    requestAnimationFrame(f);}
  requestAnimationFrame(f);
})();
/* la fin : épinglée, du noir au papier ; reflet irisé du logo sous le curseur */
(function(){ var sec=document.querySelector('#contact.fin'); if(!sec) return;
  var inn=sec.querySelector('.fin-in'), emb=sec.querySelector('.fin-emb'), gr=document.getElementById('finIr'), root=document.documentElement;
  var tx=-999,ty=-999,x=-999,y=-999;
  addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY; if(x<-900){x=tx;y=ty;}},{passive:true});
  function ss(a,b,v){v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v);}
  function f(t){
    var r=sec.getBoundingClientRect(), H=innerHeight, run=Math.max(1,r.height-H), off=Math.min(Math.max(-r.top,0),run), p=off/run;
    inn.style.transform=root.classList.contains('is-smooth')?'translate3d(0,'+off.toFixed(1)+'px,0)':'';
    var q=ss(0.3,0.72,p), o=ss(0.12,0.4,p), m=ss(0.66,0.88,p);
    sec.style.setProperty('--q',q.toFixed(3)); sec.style.setProperty('--ir',(q*Math.hypot(innerWidth,H)*0.52).toFixed(1)+'px'); sec.style.setProperty('--ia',(((t||0)/40)%360).toFixed(1)+'deg'); sec.style.setProperty('--o',o.toFixed(3)); sec.style.setProperty('--m',m.toFixed(3));
    sec.classList.toggle('is-gone',o>0.5); sec.classList.toggle('is-end',m>0.5);
    window.__finLight=(r.top<H*0.08)&&q>0.92;
    x+=(tx-x)*0.12; y+=(ty-y)*0.12;
    if(r.top<H&&r.bottom>0){ var e=emb.getBoundingClientRect();
      emb.style.setProperty('--fx',(x-e.left).toFixed(1)+'px'); emb.style.setProperty('--fy',(y-e.top).toFixed(1)+'px');
      emb.style.setProperty('--fr',Math.round(Math.min(e.width*0.3,280))+'px');
      if(gr) gr.setAttribute('gradientTransform','rotate('+(((t||0)/80)%360).toFixed(1)+' .5 .5)'); }
    requestAnimationFrame(f);}
  requestAnimationFrame(f);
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
