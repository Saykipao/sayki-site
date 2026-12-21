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
- coins droits, sections claires sur papier, violet réservé à l'interaction.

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
    # coins droits partout (seuls les vrais cercles restent ronds)
    css = re.sub(r'border-radius:(?:999px|16px|4px)', 'border-radius:0', css)
    return css


parts, last = [], 0
for m in re.finditer(r'<style[^>]*>(.*?)</style>', s, flags=re.S):
    parts.append(s[last:m.start(1)]); parts.append(css_map(m.group(1))); last = m.end(1)
parts.append(s[last:])
s = ''.join(parts)
if 'rgba(21,10,38' in s.split('<script')[0] or '#150A26' in s.split('<script')[0]:
    sys.exit('ÉCHEC : il reste du mauve nuit dans la feuille de style')
# la section claire qui monte : coins droits aussi
sub("round ${(e*56).toFixed(1)}px ${(e*56).toFixed(1)}px 0 0)", "round 0)")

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

# fond : un noir net. Plus de nappes, de trame ni de grain ; seulement une lumière douce et lisse
# derrière le texte des manifestes (avec un tramage invisible pour éviter les paliers dans le dégradé)
i, j = between('const FS_BG=COMMON+`', '`;\nconst FS_ZAP')
s = s[:i] + '''const FS_BG=COMMON+`
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform vec2 uFocus; uniform float uFocusAmt; uniform float uScroll; uniform float uAlpha;
void main(){
  vec2 uv=vUv; float asp=uRes.x/uRes.y; vec2 p=vec2(uv.x*asp,uv.y);
  float fa=clamp(uFocusAmt,0.0,1.0);
  vec2 cf=vec2(uFocus.x*asp,uFocus.y); vec2 dd=p-cf;
  float glow=exp(-dot(dd,dd)/(0.42*0.42));
  gl_FragColor=vec4(NLIGHT,clamp(glow*fa*0.09*uAlpha,0.0,1.0));
}''' + s[j:]
sub('''      void main(){vec4 c=texture2D(uTex,vUv); c.a=clamp(c.a+(hash(gl_FragCoord.xy)-0.5)*0.012,0.0,1.0); gl_FragColor=c;}`}));''',
    '''      void main(){vec4 c=texture2D(uTex,vUv); c.a=max(c.a+(hash(gl_FragCoord.xy)-0.5)*0.006,0.0); gl_FragColor=c;}`}));''')

# volet de transition (#wipe) : bord irisé gardé, voile noir
sub('col+=vec3(0.294,0.118,0.58)*haze;', f'col+={GL["bg"]}*haze;')

# ---------- 3. Contact : la télé à zapper disparaît, un bloc sobre reste ----------
sub('<h2 class="display t-hero split" data-glow>Vous n’avez pas <em class="zap" id="zap" data-text="zappé.">zappé.</em></h2>',
    '<!-- emplacement du titre : à écrire par Ludovic -->\n        <h2 class="display t-hero split" data-glow hidden>Vous n’avez pas <em class="zap" id="zap" data-text="zappé.">zappé.</em></h2>')
sub('<div class="tv-wrap" id="tvWrap">', '<div class="tv-wrap" id="tvWrap" hidden>')
sub('<p class="zap-msg" id="zapMsg" aria-live="polite">', '<p class="zap-msg" id="zapMsg" aria-live="polite" hidden>')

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
/* boutons : rectangles nets, clairs sur le noir, noirs sur le papier ; mauve au survol */
.btn{border-radius:0;padding:16px 24px;letter-spacing:.01em;background:var(--lum);color:var(--nuit);transition:background .35s var(--ease-out),color .35s var(--ease-out),border-color .35s var(--ease-out)}
.btn:hover{background:var(--violet);color:#fff}
.light .btn,.hd-light .hd .btn{background:var(--nuit);color:var(--lum)}
.light .btn:hover,.hd-light .hd .btn:hover{background:var(--violet);color:#fff}
.cta-m .btn:first-child{background:transparent;color:var(--lum);border:1px solid color-mix(in srgb,var(--lum) 30%,transparent)}
.cta-m .btn:first-child:hover{background:var(--violet);border-color:var(--violet);color:#fff}
.ck-yes{background:var(--lum);color:var(--nuit);border-color:var(--lum)}
.more button::before{background:var(--violet)}
/* contact : bloc sobre (réservation, e-mail, téléphone) */
.cta{min-height:auto;padding-top:clamp(120px,12vw,220px);padding-bottom:clamp(80px,8vw,140px)}
.cta-stage{grid-template-columns:minmax(0,1fr)}
.cta-head{align-self:start}
.cta-foot{grid-column:1;max-width:none;margin-top:0}
.cta-foot .visit,.cta .lead{max-width:46ch}
.cta-foot .cta-row{align-items:flex-end;gap:28px clamp(40px,6vw,120px)}
@media (min-width:900px){.cta-row .cta-book{display:inline-flex}}
@media (max-width:899px){.cta-row .cta-book{display:inline-flex;width:100%;justify-content:center}}
/* WhatsApp : monochrome, carré */
.wa-btn{border-radius:0;background:var(--nuit);color:var(--lum);border:1px solid color-mix(in srgb,var(--lum) 30%,transparent);box-shadow:none}
.wa-btn:hover{background:var(--violet);border-color:var(--violet);color:#fff}
.wa-l{background:var(--lum);color:var(--nuit)}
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
  var els=[].slice.call(document.querySelectorAll('.h1,.display,.mani,.mv-under p')).filter(function(e){return !e.closest('.hd,.menu,#menu,#fp,.ld,.ft,.cta-big,.cta-row,.visit')&&!e.hidden;});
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
