#!/usr/bin/env python3
"""Preview « noir premium » de sayki.studio — version 2 (21 déc. 2026).

Fabrique public/preview-noir.html à partir de public/index.html, sans toucher à index.html.
La preview vit seulement sur la version de travail (branche staging) :
https://sayki-site.ludovic-afd.workers.dev/preview-noir
Elle ne doit jamais être copiée sur main.

Direction artistique de la v2 :
- un noir « pas noir » : trois tons au choix (Graphite, Ardoise, Tabac), qu'on change avec ?ton=… ;
- les sections claires (Services, Méthode) restent claires, sur un papier assorti au ton ;
- une seule lumière sur tout le site : un halo qui suit le curseur, de la même taille partout.
  Sur les vidéos (hero, studio, cartes) il révèle la couleur de l'image ; sur le fond il éclaire
  le graphite. Dans les manifestes, il vient se poser derrière le texte ;
- la profondeur du fond d'avant, en nuances de gris ;
- plus d'arc-en-ciel : les bords des halos prennent les couleurs de la vidéo, le reste est en lumière blanche ;
- le violet ne sert plus qu'à l'interaction (survol des boutons et des liens).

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


# ---------- Les trois tons ----------
# nuit : le fond ; nuit-2 : surfaces ; lum : le texte clair ; cendre : texte secondaire ;
# papier : fond des sections claires ; encre-2 : texte secondaire sur papier ;
# bg / tone / light : les mêmes valeurs pour les shaders (fond, blancs de l'image en noir et blanc, lumière du halo)
TONS = {
    'graphite': dict(nom='Graphite', nuit='#1C1B19', nuit2='#262522', lum='#EDE9E2', cendre='#908B83', papier='#F3F0EA', encre2='#6B675F',
                     bg='vec3(0.110,0.106,0.098)', tone='vec3(0.93,0.91,0.87)', light='vec3(1.0,0.97,0.92)'),
    'ardoise':  dict(nom='Ardoise', nuit='#181A1D', nuit2='#212428', lum='#E9EAEC', cendre='#898D93', papier='#F1F2F3', encre2='#63676D',
                     bg='vec3(0.094,0.102,0.114)', tone='vec3(0.90,0.915,0.93)', light='vec3(0.94,0.97,1.0)'),
    'tabac':    dict(nom='Tabac', nuit='#1E1A16', nuit2='#29231E', lum='#EFE7DB', cendre='#978C7E', papier='#F4EEE5', encre2='#716759',
                     bg='vec3(0.118,0.102,0.086)', tone='vec3(0.95,0.91,0.84)', light='vec3(1.0,0.95,0.86)'),
}
DEF = TONS['graphite']

# ---------- 0. Page de preview : jamais indexée ; retour à la preview après un film ----------
sub('<meta name="robots" content="noindex, nofollow">',
    '<meta name="robots" content="noindex, nofollow">\n<!-- PREVIEW « noir premium » v2 : générée par outils/preview-noir.py, ne pas copier sur main -->')
sub("if(!routing&&location.pathname!=='/') history.pushState({},'','/');",
    "if(!routing&&location.pathname!==HOME_P) history.pushState({},'',HOME_P);")
sub("const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;",
    "const HOME_P=/^\\/films\\//.test(location.pathname)?'/':location.pathname;\nconst RM=matchMedia('(prefers-reduced-motion: reduce)').matches;")

# choix du ton (avant tout le reste, pour les styles et les shaders)
js_tons = ','.join(f"{k}:{{bg:'{v['bg']}',tone:'{v['tone']}',light:'{v['light']}',nuit:'{v['nuit']}'}}" for k, v in TONS.items())
HEAD_JS = ('<script>(function(){var T={' + js_tons + '};var q=null;'
           "try{q=new URLSearchParams(location.search).get('ton');if(q&&T[q])localStorage.setItem('sayki-ton',q);else q=localStorage.getItem('sayki-ton');}catch(e){}"
           "if(!T[q])q='graphite';window.NOIR=T[q];NOIR.id=q;document.documentElement.setAttribute('data-ton',q);"
           "var m=document.querySelector('meta[name=theme-color]');if(m)m.content=T[q].nuit;})();</script>\n")
sub('<meta name="theme-color" content="#150A26">', f'<meta name="theme-color" content="{DEF["nuit"]}">\n' + HEAD_JS)

# ---------- 1. Couleurs de la feuille de style ----------
sub('  --nuit:#150A26;', f'  --nuit:{DEF["nuit"]};')
sub('  --nuit-2:#21113B;', f'  --nuit-2:{DEF["nuit2"]};')
sub('  --ecran:#F3EEF9;', f'  --ecran:{DEF["lum"]};\n  --lum:{DEF["lum"]};\n  --papier:{DEF["papier"]};\n  --encre-2:{DEF["encre2"]};')
sub('  --cendre:#A99DC0;', f'  --cendre:{DEF["cendre"]};')
sub('  --trait:rgba(243,238,249,.13);', '  --trait:color-mix(in srgb,var(--lum) 11%,transparent);')


def css_map(css):
    pc = lambda a: f'{round(float(a) * 100, 1):g}%'
    css = re.sub(r'rgba\(21,10,38,([\d.]+)\)', lambda m: f'color-mix(in srgb,var(--nuit) {pc(m.group(1))},transparent)', css)
    css = re.sub(r'rgba\(243,238,249,([\d.]+)\)', lambda m: f'color-mix(in srgb,var(--lum) {pc(m.group(1))},transparent)', css)
    css = re.sub(r'rgba\(246,243,250,([\d.]+)\)', lambda m: f'color-mix(in srgb,var(--papier) {pc(m.group(1))},transparent)', css)
    css = re.sub(r'rgba\((?:8,3,18|10,5,20),', 'rgba(0,0,0,', css)
    for a, b in [('#150A26', 'var(--nuit)'), ('#21113B', 'var(--nuit-2)'), ('#F3EEF9', 'var(--lum)'), ('#A99DC0', 'var(--cendre)'),
                 ('#F6F3FA', 'var(--papier)'), ('#5D5372', 'var(--encre-2)'), ('#4A4060', 'var(--encre-2)'), ('#0D0619', 'var(--nuit)')]:
        css = re.sub(re.escape(a), b, css, flags=re.I)
    # méthode sur mobile : les nappes violettes deviennent des lumières grises, les numéros en encre légère
    css = css.replace('radial-gradient(120% 45% at 90% 0%,rgba(158,55,255,.42),transparent 65%),radial-gradient(110% 40% at 0% 100%,rgba(222,80,210,.26),transparent 65%)',
                      'radial-gradient(120% 45% at 90% 0%,color-mix(in srgb,var(--lum) 13%,transparent),transparent 65%),radial-gradient(110% 40% at 0% 100%,color-mix(in srgb,var(--lum) 6%,transparent),transparent 65%)')
    css = css.replace('background:linear-gradient(200deg,rgba(158,55,255,.26),rgba(222,80,210,.03) 72%)',
                      'background:linear-gradient(200deg,color-mix(in srgb,var(--nuit) 13%,transparent),color-mix(in srgb,var(--nuit) 2%,transparent) 72%)')
    # aura (fond sans WebGL, sur mobile) : la même profondeur, en gris
    css = css.replace('radial-gradient(closest-side,#9E37FF 45%,rgba(158,55,255,0) 100%)', 'radial-gradient(closest-side,var(--lum) 0%,transparent 100%)')
    css = css.replace('radial-gradient(closest-side,#4C5BFF 45%,rgba(76,91,255,0) 100%)', 'radial-gradient(closest-side,var(--lum) 0%,transparent 100%)')
    css = css.replace('radial-gradient(closest-side,#D84FD0 45%,rgba(216,79,208,0) 100%)', 'radial-gradient(closest-side,var(--lum) 0%,transparent 100%)')
    return css


parts, last = [], 0
for m in re.finditer(r'<style[^>]*>(.*?)</style>', s, flags=re.S):
    parts.append(s[last:m.start(1)])
    parts.append(css_map(m.group(1)))
    last = m.end(1)
parts.append(s[last:])
s = ''.join(parts)
if 'rgba(21,10,38' in s.split('<script')[0] or '#150A26' in s.split('<script')[0]:
    sys.exit('ÉCHEC : il reste du mauve nuit dans la feuille de style')

# ---------- 2. Shaders ----------
# palette et halo communs à tous les shaders
sub('vec3 irid(float t){return 0.5+0.5*cos(6.28318*(vec3(0.0,0.33,0.67)+t));}\n',
    'vec3 irid(float t){return 0.5+0.5*cos(6.28318*(vec3(0.0,0.33,0.67)+t));}\n'
    'const vec3 NBG=${NOIR.bg}; const vec3 NTONE=${NOIR.tone}; const vec3 NLIGHT=${NOIR.light};\n'
    '/* la lumière du site : un halo au bord organique, de la même taille partout (en hauteurs d’écran) */\n'
    'const float HALO_R=0.44;\n'
    'float haloM(vec2 q,float R,float t){float L=length(q); vec2 dr=q/max(L,1e-4);\n'
    '  float wob=(noise(dr*1.7+vec2(t*0.21,-t*0.17))-0.5)*0.24+(noise(dr*4.1+vec2(-t*0.31,t*0.27)+5.0)-0.5)*0.10;\n'
    '  return smoothstep(R,R*0.2,L+wob*R);}\n', n=None)

# cartes films : noir et blanc dans le ton au repos, couleur au survol ; le bord prend les couleurs du film
END_G = 'return mix(c3,c4,(l-0.66)/0.34);}'
i, j = between('const vec3 c1=vec3(0.165,0.078,0.314);', END_G)
s = s[:i] + 'vec3 gmap(float l){l=clamp(l,0.0,1.0); l=mix(l,l*l*(3.0-2.0*l),0.55); return mix(NBG*0.55,NTONE,l);}' + s[j + len(END_G):]
sub('  vec3 duo=gmap(lum*1.08);\n  vec3 col=mix(duo,real,m);\n  col+=irid(d*2.5-uTime*0.35)*edge*0.55;',
    '  vec3 duo=gmap(lum*1.08)+(hash(uv*uRes*0.6+floor(uTime*24.0))-0.5)*0.04;\n'
    '  vec3 col=mix(duo,real,m);\n'
    '  vec3 sat=clamp(mix(vec3(dot(real,vec3(0.299,0.587,0.114))),real,1.55),0.0,1.0);\n'
    '  col+=sat*edge*0.32;')

# hero et studio : noir et blanc dans le ton ; le halo révèle la couleur, son bord brille des couleurs de la vidéo ;
# les fondus passent par la transparence, pour que le fond (et sa lumière) continue sans coupure sous l'image
i, j = between('const FS_HERO=COMMON+`', '`;\nconst FS_BG')
hero_old = s[i:j]
k = hero_old.find('  vec2 p=(uv-uMouse)*vec2(asp,1.0); float d=length(p);')
if k < 0:
    sys.exit('ÉCHEC : corps du shader hero introuvable')
head = hero_old[:k]
if 'uniform float uDim;' not in head:
    sys.exit('ÉCHEC : en-tête du shader hero')
hero_new = head.replace('uniform float uDim;', 'uniform float uDim; uniform float uVH;') + '''  float k=uRes.y/max(uVH,1.0);
  vec2 q=(uv-uMouse)*vec2(asp,1.0)*k; float d=length(q);
  float hm=haloM(q,HALO_R,uTime)*uAct;
  float ring=hm*(1.0-hm)*4.0;
  float lens=smoothstep(HALO_R*0.9,0.0,d)*uAct;
  vec2 duv=uv-(uv-uMouse)*lens*0.05;
  duv.y-=uScroll*0.08;
  vec2 dir=normalize(q+1e-5)/vec2(asp,1.0);
  vec2 off=dir*(ring*0.006+lens*0.002)+vec2(uMV*0.02+uScroll*0.01,0.0);
  vec2 cu=cover(duv,uRes,uVidRes);
  vec3 real=vec3(texture2D(uVid,cover(duv+off,uRes,uVidRes)).r, texture2D(uVid,cu).g, texture2D(uVid,cover(duv-off,uRes,uVidRes)).b);
  float Lm=dot(real,vec3(0.299,0.587,0.114));
  float gL=clamp((Lm-0.45)*1.25+0.45,0.0,1.0); gL=mix(gL,gL*gL*(3.0-2.0*gL),0.6);
  vec3 bw=mix(NBG*0.55,NTONE,gL);
  bw+=(hash(uv*uRes*0.6+floor(uTime*24.0))-0.5)*0.04;
  vec3 sat=clamp(mix(vec3(Lm),real,1.55),0.0,1.0);
  vec3 col=mix(bw,real,hm);
  col+=sat*ring*0.22;
  col=mix(col,bw*0.8,uTint*(1.0-hm));
  float vis=1.0;
  vis*=mix(mix(1.0,0.2,uFade),1.0,smoothstep(0.0,0.62,uv.y));
  vis*=mix(mix(1.0,0.5,uFade),1.0,smoothstep(1.0,0.82,uv.y));
  float v=length((uv-0.5)*vec2(asp*0.7,1.0)); vis*=smoothstep(1.15,0.35,v)*0.35*uFade+(1.0-0.35*uFade);
  vis*=1.0-uScroll*0.85;
  float n=noise(vec2(uv.x*6.0,uTime*0.5))*0.12;
  float w=smoothstep(uIntro*1.3-0.15,uIntro*1.3-0.15+0.08,1.0-uv.y+n);
  float e=smoothstep(0.0,0.5,1.0-w)*smoothstep(1.0,0.5,1.0-w);
  vis*=1.0-w;
  col+=NLIGHT*e*0.45*(1.0-uIntro*0.2);
  col+=(hash(uv*uRes+fract(uTime))-0.5)*0.03;
  col=mix(col,NBG,clamp(uDim*(0.62+0.25*smoothstep(0.75,0.0,uv.x)+0.3*smoothstep(0.55,0.1,uv.y)),0.0,0.93));
  float ea=uEdge>0.0?smoothstep(0.0,uEdge,uv.y)*smoothstep(1.0,1.0-uEdge,uv.y):1.0;
  gl_FragColor=vec4(col,uAlpha*ea*clamp(vis+e*0.5,0.0,1.0));
}'''
s = s[:i] + hero_new + s[j:]

# fond : la profondeur d'avant, en lumière grise, et la même lumière que le hero sous le curseur,
# qui vient se poser derrière le texte des manifestes (ou du titre survolé)
i, j = between('const FS_BG=COMMON+`', '`;\nconst FS_ZAP')
bg_old = s[i:j]
k1 = bg_old.find('  vec2 c1='); k2 = bg_old.find('  vec2 cm=')
if k1 < 0 or k2 < 0:
    sys.exit('ÉCHEC : shader de fond introuvable')
centres = bg_old[k1:k2]
bg_new = '''const FS_BG=COMMON+`
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform vec2 uFocus; uniform float uFocusAmt; uniform float uScroll; uniform float uAlpha;
float blob(vec2 p,vec2 c,float r){vec2 d=p-c;return exp(-dot(d,d)/(r*r));}
void main(){
  vec2 uv=vUv; float asp=uRes.x/uRes.y; vec2 p0=vec2(uv.x*asp,uv.y); vec2 p=p0;
  float t=uTime*0.06, s=uScroll;
  vec2 w=vec2(noise(uv*1.8+t*2.0),noise(uv*1.8-t*2.0+7.0))-0.5; p+=w*0.4;
''' + centres + '''  float amb=blob(p,c1,0.46)*0.55+blob(p,c2,0.4)*0.42+blob(p,c3,0.32)*0.3;
  float fa=clamp(uFocusAmt,0.0,1.0);
  vec2 cm=vec2(uMouse.x*asp,uMouse.y), cf=vec2(uFocus.x*asp,uFocus.y);
  vec2 lc=mix(cm,cf,fa*0.85);
  float R=HALO_R*(1.0+fa*0.3);
  float hm=haloM(p0-lc,R,uTime);
  float core=smoothstep(R*1.2,0.0,length(p0-lc));
  float df=length(p0-cf), ph=fract(uTime*0.22);
  float pulse=smoothstep(0.03,0.0,abs(df-(0.12+ph*0.55)))*(1.0-ph)*fa;
  float a=(amb*0.30+hm*0.22+core*0.07+pulse*0.10)*uAlpha;
  a+=(hash(uv*uRes+fract(uTime))-0.5)*0.015;
  gl_FragColor=vec4(NLIGHT,clamp(a,0.0,1.0));
}'''
s = s[:i] + bg_new + s[j:]

# la lumière du fond suit le curseur au même rythme que celle du hero
sub('glow.m.x+=(mx/W-glow.m.x)*0.04; glow.m.y+=((1-my/H)-glow.m.y)*0.04;',
    'glow.m.x+=(mx/W-glow.m.x)*0.075; glow.m.y+=((1-my/H)-glow.m.y)*0.075;')
# hauteur d'écran transmise au hero et au studio (halo de la même taille partout)
sub('uTint:{value:0},uFade:{value:1},uEdge:{value:0},uDim:{value:0},uClip', 'uTint:{value:0},uFade:{value:1},uEdge:{value:0},uDim:{value:0},uVH:{value:900},uClip')
sub('uTint:{value:0},uFade:{value:0.2},uEdge:{value:0.3},uDim:{value:0.66},uClip', 'uTint:{value:0},uFade:{value:0.2},uEdge:{value:0.3},uDim:{value:0.66},uVH:{value:900},uClip')
sub('u.uRes.value.set(hr.width,hr.height);', 'u.uRes.value.set(hr.width,hr.height); u.uVH.value=H;')
sub('u.uRes.value.set(sr2.width,sr2.height);', 'u.uRes.value.set(sr2.width,sr2.height); u.uVH.value=H;')

# volet de transition (#wipe) : même mécanique, lumière blanche et voile dans le ton
sub('vec3 col=irid(d/w*0.22-uT*0.35+x*0.12)*edge*0.3;', 'vec3 col=${NOIR.light}*edge*0.26;')
sub('col+=vec3(0.294,0.118,0.58)*haze;', 'col+=${NOIR.bg}*0.7*haze;')

# ---------- 3. Contact : la télé à zapper disparaît, un bloc sobre reste ----------
sub('<h2 class="display t-hero split" data-glow>Vous n’avez pas <em class="zap" id="zap" data-text="zappé.">zappé.</em></h2>',
    '<!-- emplacement du titre : à écrire par Ludovic -->\n        <h2 class="display t-hero split" data-glow hidden>Vous n’avez pas <em class="zap" id="zap" data-text="zappé.">zappé.</em></h2>')
sub('<div class="tv-wrap" id="tvWrap">', '<div class="tv-wrap" id="tvWrap" hidden>')
sub('<p class="zap-msg" id="zapMsg" aria-live="polite">', '<p class="zap-msg" id="zapMsg" aria-live="polite" hidden>')

# ---------- 4. Mobile (sans WebGL) : images des cartes en couleur, mises en noir et blanc par CSS ----------
n_duo = len(re.findall(r'<img class="m-duo" src="assets/[a-z0-9-]+-duo\.jpg"', s))
s, c = re.subn(r'<img class="m-duo" src="assets/([a-z0-9-]+)-duo\.jpg"', r'<img class="m-duo m-bw" src="assets/\1.jpg"', s)
if c != n_duo or c == 0:
    sys.exit('ÉCHEC : images mobiles des cartes')

# ---------- 5. Feuille de style de la preview ----------
tons_css = '\n'.join(
    f'html[data-ton="{k}"]{{--nuit:{v["nuit"]};--nuit-2:{v["nuit2"]};--ecran:{v["lum"]};--lum:{v["lum"]};--cendre:{v["cendre"]};--papier:{v["papier"]};--encre-2:{v["encre2"]}}}'
    for k, v in TONS.items())
CSS = '''
<style id="noir">
/* Preview « noir premium » v2 : un noir pas noir, une seule lumière, le violet réservé à l'interaction */
''' + tons_css + '''
html,body{background:var(--nuit)}
/* fond sans WebGL : la profondeur en gris */
.aura i{opacity:.07}
.aura i:nth-child(2){opacity:.05}
.aura i:nth-child(3){opacity:.04}
/* accents : neutres au repos */
.display em,.h1 em,.st-lede em,.st-sec em{color:var(--ecran)}
.h1 em{text-shadow:0 2px 40px rgba(0,0,0,.35)}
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
.cta-big a{text-decoration-color:color-mix(in srgb,var(--lum) 40%,transparent)}
.cta-big a:hover{color:var(--violet);text-decoration-color:var(--violet)}
.ft-ct a:hover{color:var(--violet);border-color:var(--violet)}
/* chargement : lumière blanche au lieu du violet et de l'arc-en-ciel */
.ld-glow{background:radial-gradient(closest-side,color-mix(in srgb,var(--lum) 12%,transparent),transparent)}
.ld-logo svg{filter:drop-shadow(0 0 18px color-mix(in srgb,var(--lum) 30%,transparent))}
.ld-shine{background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,0) 40%,rgba(255,255,255,.55) 50%,rgba(255,255,255,0) 60%,transparent 70%) 0 0/250% 100%}
/* boutons : clairs sur le sombre, sombres sur le papier ; mauve au survol partout */
.btn{background:var(--lum);color:var(--nuit);transition:background .35s var(--ease-out),color .35s var(--ease-out),border-color .35s var(--ease-out)}
.btn:hover{background:var(--violet);color:#fff}
.light .btn,.hd-light .hd .btn{background:var(--nuit);color:var(--lum)}
.light .btn:hover,.hd-light .hd .btn:hover{background:var(--violet);color:#fff}
.cta-m .btn:first-child{background:transparent;color:var(--lum);border:1px solid color-mix(in srgb,var(--lum) 35%,transparent)}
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
/* WhatsApp : monochrome */
.wa-btn{background:var(--nuit);color:var(--lum);border:1px solid color-mix(in srgb,var(--lum) 35%,transparent);box-shadow:0 10px 30px rgba(0,0,0,.45)}
.wa-btn:hover{background:var(--violet);border-color:var(--violet);color:#fff}
.wa-l{background:var(--lum);color:var(--nuit)}
/* sans WebGL (mobile) : vidéos et images en noir et blanc, couleur au toucher ou quand le film joue */
.hero-media video,.sv,.media .m-bw{filter:grayscale(1) contrast(1.12) brightness(.95) sepia(.08);transition:filter .9s var(--ease-out)}
.hero.is-touch .hero-media video,.studio-sec.is-touch .sv{filter:none}
.film.is-live .m-bw{filter:none}
.media video{filter:none}
@media (max-width:899px){
  .film.is-live .media::before{background-color:color-mix(in srgb,var(--lum) 16%,transparent);border-color:color-mix(in srgb,var(--lum) 60%,transparent)}
  @keyframes playPulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--lum) 40%,transparent),0 8px 30px rgba(0,0,0,.4)}70%,100%{box-shadow:0 0 0 18px transparent,0 8px 30px rgba(0,0,0,.4)}}
}
/* sélecteur de ton (preview seulement) */
.ton-sw{position:fixed;left:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;background:color-mix(in srgb,var(--nuit) 82%,transparent);border:1px solid color-mix(in srgb,var(--lum) 18%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font:500 11px/1 var(--f-mono);letter-spacing:.08em;text-transform:uppercase}
.ton-sw span{padding:0 10px 0 8px;color:var(--cendre)}
.ton-sw a{padding:8px 11px;border-radius:999px;color:var(--lum);text-decoration:none;transition:background .3s,color .3s}
.ton-sw a:hover{background:var(--violet);color:#fff}
html[data-ton="graphite"] .ton-sw a[data-t="graphite"],html[data-ton="ardoise"] .ton-sw a[data-t="ardoise"],html[data-ton="tabac"] .ton-sw a[data-t="tabac"]{background:var(--lum);color:var(--nuit)}
</style>
'''
sub('</head>', CSS + '</head>')

# ---------- 6. Révélation au toucher (sans WebGL) et sélecteur de ton ----------
links = ''.join(f'<a href="?ton={k}" data-t="{k}">{v["nom"]}</a>' for k, v in TONS.items())
JS = '''
<div class="ton-sw" aria-label="Ton du noir (preview)"><span>Ton</span>''' + links + '''</div>
<script>
/* preview noir : sans WebGL, toucher le hero ou la vidéo du studio révèle la couleur un instant */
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
