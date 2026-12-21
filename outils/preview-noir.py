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
- vignettes Films en noir et blanc adouci (noirs relevés) ; sur mobile, les vignettes laissent au défilement des traces qui s'estompent, légèrement irisées (WebGL) ;
- fin : la question « Une histoire en tête ? » seule sur le noir ; le volet noir se lève (masque horizontal)
  et découvre la réponse sur le papier, discrète et centrée : l'e-mail, le téléphone, un lien pour écrire ; la vague d'aurore (effet 05 du laboratoire) reste au bas
  de l'écran, d'abord sur le noir, puis sur le papier ; la même vague au bas du premier manifeste, puis fixée au bas de l'écran de « Ma vision » jusqu'au Studio ;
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
# clients et partenaires : sur ordinateur aussi, le mur de noms (2 lignes, grand corps) à la place du bandeau
sub("function frame(){ raf=0; if(innerWidth>=900) return; const t=target();", "function frame(){ raf=0; const t=target();")
sub("@media (max-width:899px) and (prefers-reduced-motion:reduce){.mwall-r span{animation:none;opacity:.8}}",
"""@media (max-width:899px) and (prefers-reduced-motion:reduce){.mwall-r span{animation:none;opacity:.8}}
@keyframes wallGlowD{0%,100%{opacity:.16}45%,55%{opacity:1}}
@media (min-width:900px){
  .refs .marquee{display:none}
  .mwall{display:grid;gap:clamp(2px,.4vw,8px);overflow:hidden;padding:clamp(28px,3vw,56px) 0;border-block:1px solid var(--trait)}
  .mwall-r{display:flex;gap:clamp(36px,3.4vw,64px);white-space:nowrap;width:max-content;will-change:transform;backface-visibility:hidden;contain:layout paint}
  .mwall-r span{font-family:var(--f-display);font-size:clamp(48px,5.4vw,104px);line-height:1.04;letter-spacing:-.025em;color:var(--ecran);opacity:.18;animation:wallGlowD 9s ease-in-out infinite;will-change:opacity;animation-delay:calc(var(--k,0) * -0.41s)}
  .mwall-r span:nth-child(even){font-style:italic}
}
@media (min-width:900px) and (prefers-reduced-motion:reduce){.mwall-r span{animation:none;opacity:.8}}""")
# hero : vidéo dans un cadre, titres de Ludovic, repères verticaux
sub('<div class="hero-tc mono" aria-hidden="true"><span>Showreel 2026 · 16:9 · 24 i/s</span><span>TC <b id="heroTc">00:00:00:00</b></span></div>',
    '<div class="hero-tc mono" aria-hidden="true"><span>Showreel 2026 · 16:9 · 24 i/s</span><span>TC <b id="heroTc">00:00:00:00</b></span></div>\n    <div class="hero-aur" aria-hidden="true"><canvas></canvas></div>')
sub('<p class="hero-k mono"><span class="ln"><span style="--d:0">Studio multidisciplinaire<b class="hk-s"> · </b><br class="hk-br">Direction artistique et créative</span></span></p>',
    '<p class="hero-k mono"><span class="ln"><span style="--d:0">Ludovic Pahaut</span></span></p>')
sub("""      <span class="ln"><span style="--d:0">Vos clients oublient les pubs.</span></span>
      <span class="ln ln-h"><span style="--d:1">Ils retiennent les <em>histoires.</em></span></span>""",
"""      <span class="ln"><span style="--d:0">Art <em>&amp;</em> Creative director</span></span>
      <span class="ln"><span style="--d:1">Multidisciplinary designer</span></span>
      <span class="ln"><span style="--d:2">Creative technologist</span></span>
      <span class="ln"><span style="--d:3">AI <em>Filmmaker</em></span></span>""")
sub('<p class="hero-sub"><span><span class="nw">Directeur artistique, partenaire des agences et des marques,</span> <span class="nw">je réinjecte de la narration dans la communication, de l’idée à la version finale.</span></span>',
    '<p class="hero-sub"><span>Partenaire des agences et des marques, je réinjecte du goût et de la narration dans la communication.</span>')
sub('<span class="mono"><i>Concepts créatifs</i> / <i>Films et publicités IA</i> / <i>Branding et communication</i> / <i>Personnages et univers de marque</i></span></p>\n      <a class="down"',
    '<span class="mono"><i>Concepts créatifs</i> / <i>Films et publicités narratives</i> / <i>Personnages et univers de marque</i> / <i>Branding et communication</i> / <i>MVP, apps et sites web</i></span></p>\n      <a class="down"')
# studio + agences : une seule section, la vidéo fixe et le texte qui défile par-dessus (textes de Ludovic)
sub('    <div class="studio-in wrap">\n      <div class="st-grid">\n        <div class="st-main">\n          <h2 class="display t-xl split" data-glow>Le <em>studio</em></h2>\n          <p class="studio-lead">Directeur artistique et designer multidisciplinaire, mon parcours me mène aujourd’hui à la réalisation IA et la création d’univers de marque.</p>\n          <p class="studio-p">J’utilise l’IA pour apporter aux marques et aux entreprises mon œil d’expert en apportant ma sensibilité, de bonnes idées et surtout une combinaison entre technicité et direction artistique qui me permette de livrer des projets de qualité publicitaire dans des budgets et des délais adaptés à nos nouvelles réalités.</p>\n          <div class="m-fold" id="foldStudio"><div class="m-fold-in">\n            <p class="studio-p">Ma manière de travailler vient de mes 20 années pour et dans des agences de communication. J’ai commencé comme graphiste, ensuite web designer chez Havas, avant de cofonder l’agence Hilarious, où j’ai dirigé l’équipe design pendant près de dix ans\u202f: activations digitales, jeux, identités et campagnes pour Proximus, Tomorrowland, les Diables Rouges ou L’Oréal.</p>\n            <p class="studio-p">J’ai créé le studio Sayki il y a maintenant plus de 5\xa0ans, une manière pour moi de collaborer facilement, autant avec des agences que des entreprises, ou des studios.</p>\n          </div></div>\n          <div class="st-row"><button class="m-more-btn mono" type="button" aria-expanded="false" aria-controls="foldStudio"><b>Lire la suite</b><span aria-hidden="true">+</span></button><a class="st-badge" href="https://shaike.ai/shaiker/ludovic-pahaut/" target="_blank" rel="noopener" aria-label="Créateur certifié SHAIKE, voir le profil"><img src="assets/shaike-certified.png" alt="SHAIKE Certified Creator" width="180" height="116" loading="lazy" decoding="async"></a></div>\n        </div>\n        <dl class="st-facts">\n          <div><dt class="display">20+</dt><dd>ans de direction artistique</dd></div>\n          <div><dt class="display">15+</dt><dd>clients accompagnés</dd></div>\n          <div><dt class="display">30</dt><dd>jours, du brief au film livré</dd></div>\n        </dl>\n      </div>\n    </div>\n', '    <div class="studio-in st2 wrap">\n      <div class="st2-b st2-b1">\n        <p class="mono kicker">Le studio</p>\n        <h2 class="display mani st-big">Je fais vivre les univers de marques à travers <em>le design, l’animation et la narration.</em></h2>\n      </div>\n      <div class="st2-b st2-b2">\n        <p class="st2-lead">Directeur artistique et designer multidisciplinaire, mon parcours me mène aujourd’hui à la réalisation vidéo et la création d’univers de marques.</p>\n        <p>J’utilise l’IA pour apporter aux marques et aux entreprises mon œil d’expert en apportant ma sensibilité, de bonnes idées et surtout une combinaison entre technicité et direction artistique qui me permette de livrer des projets design, animés et narratifs de qualité publicitaire dans des budgets et des délais adaptés à nos nouvelles réalités.</p>\n      </div>\n      <div class="st2-b st2-b3">\n        <p>Mon parcours de plus de 20 ans dans la communication digitale, la gamification et la création d’univers variés pour des centaines de clients me permet aujourd’hui d’avoir une vision précise et pertinente des différents métiers de la communication.</p>\n        <a class="st-badge" href="https://shaike.ai/shaiker/ludovic-pahaut/" target="_blank" rel="noopener" aria-label="Créateur certifié SHAIKE, voir le profil"><img src="assets/shaike-certified.png" alt="SHAIKE Certified Creator" width="180" height="116" loading="lazy" decoding="async"></a>\n      </div>\n      <div class="st2-b st2-b4" id="agences" aria-labelledby="ag-t">\n        <p class="mono kicker">Agences et boîtes de prod</p>\n        <h2 class="display mani" id="mani2"><span id="ag-t">La manière de produire change,<br class="m-br"> <em>pas les bonnes idées.</em></span></h2>\n      </div>\n      <div class="st2-b st2-b5">\n        <p>Partenaire des agences depuis vingt ans, je rejoins vos équipes créa sur les pitchs, en production graphique et vidéo, et je crée avec elles des concepts créatifs, jeux et gamification compris. On parle la même langue, car on fait le même métier : je suis directeur artistique avant d’être réalisateur.</p>\n        <p>Aujourd’hui, maîtriser la suite Adobe ne suffit plus. J’accompagne vos équipes pour qu’elles gagnent en autonomie avec l’IA, sans perdre ce qui fait leur valeur : leur regard de créatifs.</p>\n      </div>\n    </div>\n')
sub('  <section class="sec ag-sec" id="agences" aria-labelledby="ag-t">\n    <div class="wrap">\n      <div class="ag-hd"><p class="mono kicker">Agences et boîtes de prod</p><h2 class="display t-xl split" id="ag-t" data-glow>Pour les <em>agences</em></h2></div>\n      <div class="ag-grid">\n        <p class="display mani" id="mani2">La manière de produire change,<br class="m-br"> <em>pas les bonnes idées.</em></p>\n        <div class="ag-txt">\n          <p>Partenaire des agences depuis vingt ans, je rejoins vos équipes créa sur les pitchs, en production graphique et vidéo, et je crée avec elles des concepts créatifs, jeux et gamification compris. On parle la même langue, car on fait le même métier\u202f: je suis directeur artistique avant d’être réalisateur.</p>\n          <p>Aujourd’hui, maîtriser la suite Adobe ne suffit plus. J’accompagne vos équipes pour qu’elles gagnent en autonomie avec l’IA, sans perdre ce qui fait leur valeur\u202f: leur regard de créatifs.</p>\n        </div>\n      </div>\n      <div class="ag-band">\n        <div class="ag-who"><p class="mono">Ils travaillent déjà avec moi</p><ul><li>Hilarious</li><li>Nikita Concept</li><li>Tree Agency</li><li>BeeSight</li></ul></div>\n        <a class="btn ag-btn" href="mailto:ludovic@sayki.studio?subject=Prochain%20pitch">Parlons de votre prochain pitch <span aria-hidden="true">→</span></a>\n      </div>\n    </div>\n  </section>\n', '')
sub("const sr2={left:sr.left,top:sr.top-ext,width:sr.width,height:sr.height+ext*2}; sr2.bottom=sr2.top+sr2.height;",
    "const stT=Math.min(Math.max(sr.top,0),sr.bottom-H); const sr2={left:sr.left,top:stT-ext*0.5,width:sr.width,height:H+ext}; sr2.bottom=sr2.top+sr2.height;")
for _n in ('Publicité narrative','Personnages et univers','Films de marque'):
    sub('<span class="roll-src" aria-hidden="true">'+_n+'</span>', '<span aria-hidden="true">'+_n+'</span>')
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
      <div class="fin-qb"><div class="fin-q">
        <h2 class="display fin-h">Un univers<br>à faire <em>vivre&nbsp;?</em></h2>
      </div></div>
      <div class="fin-w">
        <div class="fin-c">
          <a class="fin-m" href="mailto:ludovic@sayki.studio">ludovic@sayki.studio</a>
          <a class="fin-t" href="tel:+32475226124">+32 475 22 61 24</a>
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
sub("root.classList.toggle('hd-light',hl);", "root.classList.toggle('hd-light',hl||!!window.__finLight||!!window.__filmLight); window.sayChrome&&sayChrome(hl||!!window.__finLight||!!window.__filmLight,!!window.__finLight);")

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
.aura{display:none}   /* fond noir assumé : plus de halos gris derrière (ils s'arrêtaient net sur la fin) */
/* ---- hero : la vidéo dans un cadre, l'aurore qui passe derrière, dans la marge ---- */
/* largeur de la fenêtre : le cadre, le menu et les textes du hero sortent de la colonne centrale */
:root{--hm:clamp(16px,2.9vw,54px);--hin:clamp(18px,2.6vw,48px)}
.hd.wrap{padding-left:max(var(--hm), env(safe-area-inset-left,0px));padding-right:max(var(--hm), env(safe-area-inset-right,0px))}
#top.hero{--ht:clamp(84px,calc(5vw + 44px),124px);align-items:flex-start;justify-content:flex-end;text-align:left;
  padding-left:calc(var(--hm) + clamp(30px,5vw,96px));padding-right:calc(var(--hm) + var(--hin));
  padding-top:calc(var(--ht) + 40px);padding-bottom:calc(var(--hm) + clamp(36px,5.4vw,96px))}
#top .hero-media{inset:var(--ht) var(--hm) var(--hm);overflow:hidden}
#top.hero::before{inset:var(--ht) var(--hm) var(--hm);background:linear-gradient(to right,color-mix(in srgb,var(--nuit) 60%,transparent) 0%,color-mix(in srgb,var(--nuit) 30%,transparent) 45%,transparent 75%),linear-gradient(to top,color-mix(in srgb,var(--nuit) 80%,transparent) 0%,color-mix(in srgb,var(--nuit) 30%,transparent) 45%,transparent 70%)}
.hero-aur{position:absolute;inset:0;z-index:0;pointer-events:none;padding:var(--ht) var(--hm) var(--hm);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.hero-aur{display:none}
.aur-top{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:0;pointer-events:none;display:block}
#top .hero-k{margin:0 0 clamp(14px,2vh,24px);font-size:12px;letter-spacing:.2em;color:color-mix(in srgb,var(--lum) 78%,transparent)}
/* le très gros texte : Geist serrée, juste au-dessus de la phrase */
#top .h1{font-family:var(--f-body);font-weight:500;font-style:normal;text-transform:none;letter-spacing:-.05em;line-height:.94;
  font-size:clamp(30px,min(6.9vw, calc((100svh - 470px) / 3.7)),132px);align-items:flex-start;text-align:left;text-wrap:nowrap;white-space:nowrap;text-shadow:0 2px 60px color-mix(in srgb,var(--nuit) 50%,transparent)}
#top .h1 em{font-family:inherit;font-style:normal;font-weight:inherit;font-size:1em;line-height:inherit;letter-spacing:inherit;color:inherit;padding-left:0;text-shadow:inherit}
#top .h1 .ln{padding:.1em .12em .12em;margin:-.1em -.12em -.12em}
#top .hero-bot{position:relative;left:auto;right:auto;bottom:auto;width:100%;padding-inline:0;margin-top:clamp(22px,3.4vh,40px)}
#top .hero-bot .down{margin-left:auto;align-self:flex-end}
#top .hero-sub{gap:14px;max-width:min(52ch,62vw)}
#top .hero-sub span:first-child{font-size:clamp(16px,1.35vw,21px);line-height:1.45}
/* repères verticaux, comme sur la fin : le showreel à droite, dans le cadre */
#top .hero-tc{display:none !important;gap:22px;top:50%;bottom:auto;right:calc(var(--hm) + clamp(10px,1.1vw,18px));translate:0 -50%;writing-mode:vertical-rl;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:color-mix(in srgb,var(--lum) 70%,transparent);z-index:2}
#top .hero-tc b{color:var(--lum);font-weight:400}
@media (max-width:640px){#top .h1{font-size:clamp(24px,7.4vw,40px);line-height:.96}#top .hero-sub{max-width:none}#top .hero-tc{right:calc(var(--hm) + 6px)}}
/* le nom de la section, à la verticale, sur toutes les sections (ordinateur et tablette) */
.crumb-fix{position:fixed;z-index:15;left:clamp(12px,1.05vw,18px);bottom:clamp(28px,5vh,48px);margin:0;writing-mode:vertical-rl;rotate:180deg;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#EEEDEA;mix-blend-mode:difference;pointer-events:none;opacity:0;transition:opacity .5s}
.crumb-fix.is-on{opacity:.72}
.crumb-fix b{font-weight:400;opacity:1}
.crumb-fix span{display:inline-block;transition:opacity .35s,translate .35s}
.crumb-fix.is-swap span{opacity:0;translate:0 -6px}
.fin-crumb{display:none !important}
.hd-sec{display:none !important}   /* la section est déjà indiquée à la verticale */
#methode{display:none !important}
#films .more i{background:var(--nuit)}
#films .more i::before,#films .more i::after{background:var(--papier)}   /* le + reste lisible sur le papier */
/* ---- studio + agences : la vidéo reste fixe, le texte défile par-dessus en colonnes étroites calées dans la grille ---- */
#studio.studio-sec{display:block;min-height:0;padding:0;align-content:normal;clip-path:none}
#studio .studio-media{position:sticky;inset:auto;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;
  -webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 14%,#000 86%,transparent 100%);mask-image:linear-gradient(to bottom,transparent 0%,#000 14%,#000 86%,transparent 100%)}
#studio .studio-veil{background:color-mix(in srgb,var(--nuit) 58%,transparent)}
.st2{position:relative;z-index:1;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:clamp(16px,2vw,32px);padding-top:clamp(160px,34vh,380px);padding-bottom:clamp(160px,36vh,420px)}
.st2-b{min-width:0}
.st2-b+.st2-b{margin-top:clamp(120px,30vh,340px)}
.st2-b1{grid-column:1/span 8}
.st2-b2{grid-column:8/span 4}
.st2-b3{grid-column:2/span 4}
.st2-b4{grid-column:1/span 8}
.st2-b5{grid-column:8/span 4}
.st2 .kicker{margin:0 0 clamp(16px,2.4vh,28px)}
.st2 .mani{margin:0;max-width:16ch;font-size:var(--t-l)}
#studio .st-big em,#mani2 em{font-style:italic}
.st2-b p:not(.kicker):not(.mani){margin:0;font-size:clamp(16px,1.15vw,18px);line-height:1.62;color:color-mix(in srgb,var(--lum) 86%,transparent);max-width:38ch}
.st2-b p:not(.kicker):not(.mani)+p{margin-top:1.1em}
.st2 .st2-lead{font-size:clamp(19px,1.5vw,24px) !important;line-height:1.42 !important;color:var(--lum) !important}
.st2 .st-badge{display:inline-block;margin-top:28px}
.st2 .st-badge img{width:112px;height:auto;display:block;opacity:.9}
@media (max-width:899px){
  .st2{grid-template-columns:minmax(0,1fr);padding-top:26vh;padding-bottom:30vh}
  .st2-b1,.st2-b2,.st2-b3,.st2-b4,.st2-b5{grid-column:1}
  .st2-b+.st2-b{margin-top:18vh}
  .st2-b2,.st2-b5{padding-left:14vw}
  .st2-b3{padding-right:10vw}
  .st2 .mani{max-width:13ch}
  #mani2{white-space:normal;font-size:var(--t-l)}
}   /* méthode retirée de l'aperçu (ton « page de vente ») ; le contenu reste dans le code */
/* studio : une grande phrase comme le premier manifeste, puis trois paragraphes courts */
.st-man{display:grid;gap:0}
.st-k{margin:0 0 clamp(16px,2.4vh,28px)}
#studio .st-big{margin:0;max-width:17ch;font-size:var(--t-l)}
#studio .st-big em{font-style:italic}
.st-under{margin-top:clamp(36px,6vh,72px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px clamp(28px,3.4vw,64px);align-items:start}
.st-under p{margin:0;font-size:clamp(15px,1.08vw,17px);line-height:1.6;color:color-mix(in srgb,var(--lum) 84%,transparent);max-width:40ch}
.st-under .st-lead{font-size:clamp(17px,1.3vw,21px);line-height:1.45;color:var(--lum)}
.st-under .st-badge{grid-column:1/-1;justify-self:start;margin-top:8px}
.st-under .st-badge img{width:120px;height:auto;display:block}
@media (max-width:899px){.st-under{grid-template-columns:minmax(0,1fr)}#studio .st-big{max-width:13ch}}
/* chargement : logo plus petit, sans phrase, barre aux couleurs de l'aurore */
.ld-logo{width:min(134px,32vw)}
.ld-say{display:none !important}
.ld-bar{height:2px;border-radius:2px;width:min(130px,34vw)}
.ld-bar i{background:linear-gradient(90deg,#3D4DC4,#9E29FA 50%,#FF3C9E) !important;box-shadow:0 0 12px rgba(158,41,250,.45) !important}
@media (max-width:899px){.crumb-fix{display:none}}
/* les grands titres : liseré spectral — la lettre reste nette, sa tranche se décompose à l'opposé de la lumière (le curseur) */
html.lens .lt,html.lens-t .lt{text-shadow:calc(var(--lsx,0px)*-1) calc(var(--lsy,0px)*-1) 0 rgba(255,46,96,var(--lsa,.8)),var(--lsx,0px) var(--lsy,0px) 0 rgba(36,168,255,var(--lsa,.8))}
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
.fin-in{position:sticky;top:0;height:100vh;height:100lvh;overflow:hidden}
#contact.fin.is-white{background:var(--papier)}
.is-smooth .fin-in{position:relative;will-change:transform}
.fin-gl{position:absolute;inset:0;width:100%;height:100%;display:block}
.fin-qb{display:contents}
.fin-q{position:absolute;left:0;right:0;top:50%;top:50svh;z-index:1;text-align:center;translate:0 calc(-50% - var(--qy,0px));color:var(--lum);pointer-events:none}
.fin-h{margin:0 auto;max-width:none;width:100%;text-align:center;font-size:clamp(56px,8.4vw,150px);line-height:.96;letter-spacing:-.02em;color:var(--lum)}
.fin-h em{font-style:italic}
.fin-w{position:absolute;inset:0;bottom:auto;height:100%;height:100svh;z-index:1;display:grid;place-items:center;padding:0 24px;color:var(--nuit);clip-path:inset(calc((1 - var(--e))*100%) 0 0 0);pointer-events:none;--ecran:var(--nuit);--cendre:var(--encre-2)}
.fin.is-end .fin-w{pointer-events:auto}
.fin-c{display:grid;justify-items:center;text-align:center}
.fin-w,.fin-w *{text-shadow:none}
.fin-m{font-family:var(--f-body);font-weight:300;font-size:clamp(26px,2.9vw,46px);line-height:1.1;letter-spacing:-.01em;color:var(--nuit);text-decoration:none;transition:color .3s;white-space:nowrap}
.fin-t{margin-top:14px;font-family:var(--f-mono);font-size:12px;letter-spacing:.16em;line-height:1;color:var(--encre-2);text-decoration:none;transition:color .3s;white-space:nowrap}
@media (hover:hover){.fin-m:hover,.fin-t:hover{color:var(--violet)}}
.fin-send{margin-top:clamp(30px,5vh,48px);padding:0 0 4px;background:none;border-radius:0;border-bottom:1px solid currentColor;color:var(--nuit);font-family:var(--f-mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase}
.fin-send:hover{background:none;color:var(--violet)}
.fin-crumb{position:absolute;z-index:2;left:clamp(14px,1.6vw,28px);bottom:clamp(28px,5vh,48px);margin:0;writing-mode:vertical-rl;rotate:180deg;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:color-mix(in srgb,var(--nuit) calc(var(--e)*100%),var(--cendre))}
.fin-crumb b{font-weight:400;color:color-mix(in srgb,var(--nuit) calc(var(--e)*100%),var(--lum))}
/* la vague d'aurore aussi au bas du manifeste */
.lede-gl{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:0}
.aur-fix{position:fixed;inset:0;width:100vw;height:100vh;height:100lvh;z-index:6;pointer-events:none}
#lede .pin-in>*:not(.lede-gl),#manifeste .pin-in>*:not(.lede-gl){position:relative;z-index:1}
@media (max-width:899px){
  #contact.fin{height:230vh}
  .fin-m{font-size:min(5.6vw,28px);white-space:nowrap}
  .fin-c{width:100%}
  .fin-crumb{display:none}
}
/* tactile : le volet sans aucun calcul de position — le défilement natif du téléphone le fait lui-même (rien ne peut trembler).
   La question reste à l'écran sur le noir, puis le papier monte et la pousse vers le haut, comme sur ordinateur ;
   la vague reste fixée au bas de l'écran pendant tout ce temps, sur le noir puis sur le papier. */
#contact.fin.fin-flow{height:auto;background:var(--nuit)}
.fin.fin-flow .fin-in{position:relative;top:auto;height:auto;overflow:visible}
.fin.fin-flow .fin-gl{position:sticky;top:0;height:100vh;height:100lvh;margin-bottom:-100vh;margin-bottom:-100lvh;z-index:1;pointer-events:none}
.fin.fin-flow .fin-qb{display:block;position:relative;height:135vh;height:135svh}
.fin.fin-flow .fin-q{position:sticky;top:0;translate:none;height:100vh;height:100svh;display:grid;place-items:center;padding:0 24px;z-index:3}
/* le papier est un masque : son contenu (vague et coordonnées) est fixé à l'écran et déjà en place, le bord du papier le découvre */
.fin.fin-flow .fin-w{position:relative;inset:auto;display:block;height:auto;min-height:100vh;min-height:100svh;clip-path:inset(0);pointer-events:auto;background:var(--papier);z-index:4}
.fin.fin-flow .fin-gl2{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:0;pointer-events:none;display:block}
.fin.fin-flow .fin-c{position:fixed;left:0;right:0;top:0;height:100vh;height:100svh;display:grid;place-content:center;justify-items:center;padding:0 24px;z-index:1}
.fin.fin-flow .fin-crumb{display:none}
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
/* mobile : une toile WebGL par-dessus la page, qui ne dessine que les traces des vignettes (jamais les vignettes elles-mêmes) */
#films .media.gl-on{background:transparent;overflow:visible}
#films{overflow-x:clip}
.flag-pick{position:fixed;left:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:20;display:flex;flex-wrap:wrap;gap:4px;max-width:calc(100vw - 100px);padding:5px;border-radius:14px;background:color-mix(in srgb,var(--nuit) 82%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);opacity:0;pointer-events:none;transition:opacity .4s}
.flag-pick.is-on{opacity:1;pointer-events:auto}
.flag-pick button{font:500 10px/1 var(--f-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--lum);background:none;border:0;border-radius:9px;padding:8px 9px;cursor:pointer}
.flag-pick button[aria-pressed="true"]{background:var(--lum);color:var(--nuit)}
#films .media.gl-on img,#films .media.gl-on video{opacity:.001 !important}
/* curseur « Voir le film » : blanc */
#cursor.big .c{background:var(--lum);border-color:var(--lum)}
#cursor.big .l{color:var(--nuit)}
/* sans WebGL (mobile) : vidéos et images en noir et blanc, couleur au toucher ou quand le film joue */
.media .m-bw{filter:grayscale(1) contrast(1.15) brightness(.92);transition:filter .9s var(--ease-out)}
@media (hover:hover) and (pointer:fine){.hero-media video,.sv{filter:grayscale(1) contrast(1.15) brightness(.92);transition:filter .9s var(--ease-out)}}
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
    els=els.filter(function(e){return e._fs>=100||e.classList.contains('svc-name');});  /* les très grands titres, et les noms des services */
    els.forEach(function(e){e.classList.add('lt'); var row=e.closest('.svc-row'); if(row){ e._row=row; e._h=0;
      row.addEventListener('mouseenter',function(){e._hov=1;}); row.addEventListener('mouseleave',function(){e._hov=0;}); }}); }
  /* tactile : les noms des services prennent le liseré en passant au centre de l'écran, et il s'ouvre avec la vitesse du défilement */
  var svT=[], ly=scrollY, sv=0;
  if(!fine&&!matchMedia('(prefers-reduced-motion: reduce)').matches){ root.classList.add('lens-t');
    svT=[].slice.call(document.querySelectorAll('.svc-name')); svT.forEach(function(e){e.classList.add('lt'); e._fs=parseFloat(getComputedStyle(e).fontSize)||40;}); }
  function f(){
    var H=innerHeight;
    if(films){var fr=films.getBoundingClientRect(); window.__filmLight=fr.top<60&&fr.bottom>40; root.classList.toggle('cur-dark',ty>fr.top&&ty<fr.bottom);}
    if(fine){ x+=(tx-x)*0.1; y+=(ty-y)*0.1;
      for(var i=0;i<els.length;i++){var e=els[i], r=e.getBoundingClientRect(); if(r.bottom<-80||r.top>H+80) continue;
        var cx=Math.min(Math.max(x,r.left),r.right), cy=Math.min(Math.max(y,r.top),r.bottom);
        var dx=(r.left+r.width/2)-x, dy=(r.top+r.height/2)-y, dl=Math.hypot(dx,dy)||1;
        var near=Math.max(0,1-Math.hypot(cx-x,cy-y)/(H*0.85));
        var off=0.3+e._fs*0.028*near*near;
        if(e._row){ e._h+=((e._hov?1:0)-e._h)*0.12; off+=e._h*e._fs*0.018; near=Math.max(near,e._h); }   /* au survol de la ligne, le liseré s'ouvre */
        e.style.setProperty('--lsx',(dx/dl*off).toFixed(2)+'px'); e.style.setProperty('--lsy',(dy/dl*off).toFixed(2)+'px'); e.style.setProperty('--lsa',(0.45+0.3*near).toFixed(2));}
    }
    if(svT.length){ var yy=scrollY; sv+=((yy-ly)-sv)*0.2; ly=yy;
      for(var k=0;k<svT.length;k++){ var t=svT[k], q=t.getBoundingClientRect(); if(q.bottom<-80||q.top>H+80) continue;
        var c=(q.top+q.height/2)/H-0.5, nr=Math.max(0,1-Math.abs(c)/0.55);
        var o=0.4+t._fs*0.03*nr*nr+Math.min(Math.abs(sv),40)*0.05, sg=c<0?-1:1;
        t.style.setProperty('--lsx',(o*0.35).toFixed(2)+'px'); t.style.setProperty('--lsy',(sg*o).toFixed(2)+'px'); t.style.setProperty('--lsa',(0.45+0.35*nr).toFixed(2)); } }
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
    'vec3 irid(float t){return vec3(.62+.38*cos(6.28318*t),.16+.14*cos(6.28318*(t+.5)),.66+.34*cos(6.28318*(t+.3)));}'+   /* aurore sans vert : roses, prunes, bleus, violets */
    'void main(){vec2 uv=vUv;float asp=uRes.x/uRes.y;vec2 p=uv*vec2(asp,1.);'+
    'vec3 N=vec3(.047),P=vec3(.957,.953,.941);'+
    'float paper=smoothstep(uE+.0012,uE-.0012,uv.y);'+
    'float d=uv.y+.06;'+
    'float f=fbm(vec2(p.x*1.1+uT*.03,d*2.6-uT*.05)+fbm(p*1.4+uT*.02));'+
    'float band=exp(-d*2.7)*(.8+.2*sin(uT*.35))*(1.-smoothstep(.38,.85,uv.y));'+
    'float curt=.55+.45*sin(p.x*6.+f*6.+uT*.25);'+
    'vec3 a=irid(f*1.3+uv.x*.4+uT*.04);float k=band*curt*(.35+.6*f);'+
    'vec3 dk=N+a*k*.95;'+
    'vec3 ac=clamp(mix(vec3(dot(a,vec3(.333))),a,1.5),0.,1.);float kl=exp(-d*1.7)*curt*(.4+.75*f)*1.25;vec3 lt=mix(P,ac*.93,clamp(kl,0.,.9));'+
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
function sayAuroraOv(cv,o){ o=o||{};
  var gl=cv&&cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false}); if(!gl) return null;
  var VS='attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var FS='precision highp float;varying vec2 vUv;uniform vec2 uRes;uniform float uT;uniform float uE;uniform float uDec;uniform float uFt;uniform float uG;'+
    'float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}'+
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p*=2.02;a*=.5;}return s;}'+
    'vec3 irid(float t){return vec3(.62+.38*cos(6.28318*t),.16+.14*cos(6.28318*(t+.5)),.66+.34*cos(6.28318*(t+.3)));}'+   /* aurore sans vert : roses, prunes, bleus, violets */
    'void main(){vec2 uv=vUv;float asp=uRes.x/uRes.y;vec2 p=uv*vec2(asp,1.);'+
    'float paper=smoothstep(uE+.002,uE-.002,uv.y);float d=uv.y+.06;'+
    'float f=fbm(vec2(p.x*1.1+uT*.03,d*2.6-uT*.05)+fbm(p*1.4+uT*.02));'+
    'float curt=.55+.45*sin(p.x*6.+f*6.+uT*.25);vec3 a=irid(f*1.3+uv.x*.4+uT*.04);'+
    'float kd=clamp(exp(-d*uDec)*mix(1.,1.-smoothstep(.38,.85,uv.y),uFt)*(.8+.2*sin(uT*.35))*curt*(.35+.6*f)*.95*uG,0.,1.);'+
    'vec3 ac=clamp(mix(vec3(dot(a,vec3(.333))),a,1.5),0.,1.);float kl=clamp(exp(-d*1.7)*curt*(.4+.75*f)*1.25,0.,.9);'+
    'vec3 c=mix(a,ac*.93,paper);float al=mix(kd,kl,paper);gl_FragColor=vec4(c*al,al);}';
  function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null;}
  var v=sh(gl.VERTEX_SHADER,VS), fr=sh(gl.FRAGMENT_SHADER,FS); if(!v||!fr) return null;
  var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,fr);gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return null;
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  gl.useProgram(pr);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  var U={r:gl.getUniformLocation(pr,'uRes'),t:gl.getUniformLocation(pr,'uT'),e:gl.getUniformLocation(pr,'uE')};
  gl.uniform1f(gl.getUniformLocation(pr,'uDec'),o.dec||2.7); gl.uniform1f(gl.getUniformLocation(pr,'uFt'),o.ft==null?1:o.ft); gl.uniform1f(gl.getUniformLocation(pr,'uG'),o.g||1);
  return function(t,e){var dpr=Math.min(devicePixelRatio||1,1.5), w=Math.round(cv.clientWidth*dpr*.7), h=Math.round(cv.clientHeight*dpr*.7); if(!w||!h) return;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
    gl.viewport(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.r,w,h); gl.uniform1f(U.t,t/1000); gl.uniform1f(U.e,e); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
}
/* hero et premier manifeste : une seule et même aurore, fixée à l'écran derrière la page ;
   on la voit dans la marge du cadre du hero, puis sous « L'IA a rendu la création visuelle facile », sans coupure */
(function(){ var lede=document.getElementById('lede'); if(!lede) return;
  var cv=document.createElement('canvas'); cv.className='aur-top'; cv.setAttribute('aria-hidden','true'); document.body.insertBefore(cv,document.body.firstChild);
  var ov=sayAuroraOv(cv); if(!ov){cv.remove(); return;}
  var on=true;
  (function g(t){ var vis=lede.getBoundingClientRect().bottom>0;
    if(vis){ ov(t||0,-1); if(!on){on=true; cv.style.visibility='';} } else if(on){ on=false; cv.style.visibility='hidden'; }
    requestAnimationFrame(g); })(); })();
/* studio : sur ordinateur, le défilement doux (transform) empêche le sticky ; on garde la vidéo DOM à l'écran en JS */
(function(){ var sec=document.getElementById('studio'), m=document.getElementById('studioMedia'); if(!sec||!m) return;
  (function f(){ if(document.documentElement.classList.contains('is-smooth')){ var r=sec.getBoundingClientRect(), H=innerHeight; var y=Math.min(Math.max(-r.top,0),Math.max(0,r.height-H)); m.style.translate='0 '+y.toFixed(1)+'px'; }
    else if(m.style.translate) m.style.translate='';
    requestAnimationFrame(f); })(); })();
/* studio : la grande phrase s'allume mot à mot, comme les manifestes */
(function(){ var el=document.querySelector('#studio .st-big'); if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function proc(node,parent){ if(node.nodeType===3){ node.textContent.split(/(\s+)/).forEach(function(t){ if(!t) return; if(/^\s+$/.test(t)){parent.appendChild(document.createTextNode(' '));return;} var w=document.createElement('span'); w.className='mw'; w.textContent=t; parent.appendChild(w); }); }
    else if(node.nodeType===1){ var c=node.cloneNode(false); parent.appendChild(c); [].slice.call(node.childNodes).forEach(function(n){proc(n,c);}); } }
  var frag=document.createDocumentFragment(); [].slice.call(el.childNodes).forEach(function(n){proc(n,frag);}); el.textContent=''; el.appendChild(frag);
  var ws=[].slice.call(el.querySelectorAll('.mw'));
  (function f(){ var r=el.getBoundingClientRect(), H=innerHeight; if(r.bottom>-50&&r.top<H+50){ var pr=Math.min(Math.max((H*0.88-r.top)/(H*0.5),0),1), lit=pr*(ws.length+1)-0.5;
      for(var i=0;i<ws.length;i++) ws[i].style.opacity=(0.14+0.86*Math.min(Math.max(lit-i,0),1)).toFixed(3); }
    requestAnimationFrame(f); })(); })();
/* le repère vertical « Sayki / section » */
(function(){ if(innerWidth<900) return;
  var L=[['#top','Accueil'],['#lede','Conviction'],['#films','Films'],['#manifeste','Vision'],['.refs','Clients'],['#services','Services'],['#light','Services'],['#studio','Studio'],['#agences','Agences'],['#contact','Contact']]
    .map(function(x){return [document.querySelector(x[0]),x[1]];}).filter(function(x){return x[0];});
  var el=document.createElement('p'); el.className='crumb-fix mono'; el.setAttribute('aria-hidden','true'); el.innerHTML='<b>Sayki</b> / <span></span>'; document.body.appendChild(el);
  var sp=el.querySelector('span'), cur='', tm=0;
  function tick(){ var H=innerHeight, name=L[0][1];
    for(var i=0;i<L.length;i++){ var r=L[i][0].getBoundingClientRect(); if(r.top<=H*0.5&&r.bottom>0) name=L[i][1]; }
    if(name!==cur){ var first=!cur; cur=name; clearTimeout(tm);
      if(first){ sp.textContent=name; el.classList.add('is-on'); }
      else { el.classList.add('is-swap'); tm=setTimeout(function(){ sp.textContent=cur; el.classList.remove('is-swap'); },300); } }
    setTimeout(function(){requestAnimationFrame(tick);},120); }
  setTimeout(tick,600); })();
/* Safari teinte sa barre d'adresse et le rebond de fin de page avec la couleur de la page : on la suit (noir ou papier) */
var sayChromeState=null;
function sayChrome(light,end){ var k=(light?1:0)+(end?2:0); if(k===sayChromeState) return; sayChromeState=k;
  var m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content',light?'#F4F3F0':'#0C0C0C');
  document.documentElement.style.backgroundColor=end?'#F4F3F0':''; document.body.style.backgroundColor=end?'#F4F3F0':''; }
/* la fin : épinglée ; une question sur le noir, puis le volet se lève et découvre le contact sur le papier */
(function(){ var sec=document.querySelector('#contact.fin'); if(!sec) return;
  var inn=sec.querySelector('.fin-in'), cv=sec.querySelector('.fin-gl'), root=document.documentElement;
  function ss(a,b,v){v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v);}
  var eS=0;
  if(!root.classList.contains('is-smooth')&&matchMedia('(hover:none),(max-width:899px)').matches){
    sec.classList.add('fin-flow','is-end'); var fw=sec.querySelector('.fin-w');
    var cv2=document.createElement('canvas'); cv2.className='fin-gl2'; cv2.setAttribute('aria-hidden','true'); fw.insertBefore(cv2,fw.firstChild);
    var ov=sayAuroraOv(cv), ov2=sayAuroraOv(cv2); if(!ov&&cv) cv.style.display='none'; if(!ov2) cv2.style.display='none';
    (function g(t){ var w=fw.getBoundingClientRect(), H=innerHeight;
      window.__finLight=w.top<40;
      if(ov){ var c=cv.getBoundingClientRect(); if(c.bottom>0&&c.top<H&&w.top>0) ov(t||0,-1); }   /* la vague sur le noir */
      if(ov2&&w.top<H&&w.bottom>0) ov2(t||0,2);                                                /* la même vague sur le papier, sous le masque */
      requestAnimationFrame(g); })();
    return; }
  var draw=sayAurora(cv,true); if(!draw&&cv) cv.style.display='none';
  function f(t){
    var r=sec.getBoundingClientRect(), H=innerHeight, IH0=inn.clientHeight||H, run=Math.max(1,r.height-IH0), off=Math.min(Math.max(-r.top,0),run), p=off/run;
    inn.style.transform=root.classList.contains('is-smooth')?'translate3d(0,'+off.toFixed(1)+'px,0)':'';
    var et=Math.min(1,ss(0.2,0.68,p)*1.04-0.02); eS+=(et-eS)*0.16; if(Math.abs(et-eS)<0.002||eS>0.985&&et>=1) eS=et; var e=eS, IH=IH0;
    sec.style.setProperty('--e',Math.max(0,e).toFixed(4)); sec.style.setProperty('--qy',(Math.max(0,e)*IH).toFixed(1)+'px');
    sec.classList.toggle('is-white',e>=1);
    sec.classList.toggle('is-end',e>0.85);
    window.__finLight=window.__finLight?(e>0.8&&r.top<IH*0.3):(e>0.93&&r.top<IH*0.08);
    if(draw){ if(r.top<H&&r.bottom>0) draw(t||0,e); }
    else { var ep=(Math.max(0,e)*100).toFixed(2); inn.style.background='linear-gradient(to top,var(--papier) '+ep+'%,var(--nuit) '+ep+'%)'; }
    requestAnimationFrame(f);}
  requestAnimationFrame(f);
})();
/* la même vague au bas des deux manifestes (conviction et « Ma vision ») */
[].forEach(function(id){   /* (le manifeste partage désormais la vague du hero : une seule toile fixe) */ var sec=document.getElementById(id), pin=sec&&sec.querySelector('.pin-in'); if(!pin) return;
  var cv=document.createElement('canvas'); cv.className='lede-gl'; cv.setAttribute('aria-hidden','true'); pin.insertBefore(cv,pin.firstChild);
  var draw=sayAurora(cv,false); if(!draw){cv.remove(); return;}
  function f(t){var r=sec.getBoundingClientRect(); if(r.top<innerHeight&&r.bottom>0) draw(t||0,-1); requestAnimationFrame(f);}
  requestAnimationFrame(f);
});
/* mobile et tablette (sans WebGL pour le reste du site) : les vignettes des films deviennent des toiles WebGL
   qui ondulent comme un drapeau au gré du défilement — vagues qui traversent l'image, centre qui traîne derrière
   les bords, lumière qui glisse sur les plis — puis se reposent à plat, nettes, avec un léger ressort.
   Quand une vidéo joue, c'est elle qui ondule. Légendes, boutons et défilement restent ceux de la page. */
(function(){ var root=document.documentElement;
  function go(){ if(root.classList.contains('is-gl')||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var films=document.getElementById('films'); var medias=[].slice.call(document.querySelectorAll('#films .film .media')); if(!films||!medias.length) return;
    var cv=document.createElement('canvas');   /* hors page : on y dessine, puis on recopie dans la toile de chaque vignette */
    var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,depth:false,stencil:false,preserveDrawingBuffer:true});
    var M=110;
    if(!gl){cv.remove(); return;}
    var VS='precision highp float;attribute vec2 a;attribute vec2 b;uniform vec4 uR;uniform vec2 uV;uniform float uD;uniform float uAmp;uniform float uT;uniform float uTy;uniform float uSeed;uniform float uMode;uniform float uSv;uniform float uOff;uniform float uVH;'+
      'varying vec2 vUv;varying float vSh;'+
      'float wv(vec2 q){return sin(q.x*3.3-uT*2.6+uSeed)*.55+sin(q.y*2.7-uTy*2.4+q.x*1.3+uSeed*1.7)*.45;}'+
      'void main(){vec2 q=a;float A=uAmp;float bow=sin(3.14159*q.x);'+
      'vec2 P=uR.xy+q*uR.zw;'+
      'float w=wv(q);float sl=(wv(q+vec2(.02,0.))-w)/.02;float Z=0.;vec2 C=uV*.5;float sv=uSv;vSh=0.;'+
      /* 1 · courbe : le milieu de l'image traîne derrière ses bords (l'effet de référence des sites primés) */
      'if(uMode<1.5){P.y+=sv*1.15*bow;vSh=-cos(3.14159*q.x)*sv/60.*.25;}'+
      /* 2 · deux côtés : le milieu suit la page, les deux côtés traînent, comme des ailes */
      'else if(uMode<2.5){float e=1.-bow;P.y+=sv*1.1*e;Z=-abs(sv)*.9*e;vSh=-abs(sv)/60.*e*.35;}'+
      /* 3 · tambour : les images s'enroulent sur un cylindre, en haut et en bas de l'écran */
      'else if(uMode<3.5){float ys=(uOff+P.y)/uVH*2.-1.;Z=-min(abs(sv),50.)/50.*ys*ys*uVH*.32;C=vec2(uV.x*.5,uVH*.5-uOff);P.y+=sv*.5*bow;vSh=-abs(sv)/60.*ys*ys*.6;}'+
      /* 4 · drapeau : tenu à gauche, le côté droit flotte */
      'else{P.y+=b.x;Z=abs(b.x)*1.05+w*abs(A)*.9*q.x;vSh=b.y*.35+sl*q.x*clamp(abs(A)/45.,0.,1.)*.6;}'+
      'float D=uD;vec2 S=C+(P-C)*D/(D-Z);vUv=q;'+
      'gl_Position=vec4(S.x/uV.x*2.-1.,1.-S.y/uV.y*2.,0.,1.);}';
    var FS='precision mediump float;varying vec2 vUv;varying float vSh;uniform sampler2D uTex;uniform vec2 uSz;uniform vec2 uTexRes;uniform float uPosY;uniform float uLive;uniform float uAl;uniform float uRad;'+
      'void main(){float rs=uSz.x/uSz.y,ri=uTexRes.x/uTexRes.y;vec2 s=rs<ri?vec2(ri/rs,1.):vec2(1.,rs/ri);vec2 pos=vec2(.5,1.-uPosY);'+
      'vec2 uv=vec2(vUv.x,1.-vUv.y);uv=uv/s+(1.-1./s)*pos;'+
      'vec3 c=texture2D(uTex,uv).rgb;float l=dot(c,vec3(.299,.587,.114));vec3 bw=vec3(clamp(((l-.5)*.82+.5)*1.12,0.,1.));'+
      'vec3 col=mix(c,vec3(l),-.2);c=mix(bw,col,uLive);'+
      'c*=1.+vSh*.16;c+=max(vSh,0.)*.05;'+                               /* la lumière glisse sur les plis */
      'vec2 p=vUv*uSz;vec2 d=abs(p-uSz*.5)-(uSz*.5-uRad);float m=length(max(d,0.))+min(max(d.x,d.y),0.)-uRad;float al=clamp(.5-m,0.,1.)*uAl;'+
      'gl_FragColor=vec4(c*al,al);}';
    function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null;}
    var v=sh(gl.VERTEX_SHADER,VS), fr=sh(gl.FRAGMENT_SHADER,FS); if(!v||!fr){cv.remove(); return;}
    var pr=gl.createProgram(); gl.attachShader(pr,v); gl.attachShader(pr,fr); gl.bindAttribLocation(pr,0,'a'); gl.bindAttribLocation(pr,1,'b'); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove(); return;}
    var U={}; ['uMode','uSv','uOff','uVH','uD','uR','uV','uAmp','uT','uTy','uSeed','uTex','uSz','uTexRes','uPosY','uLive','uAl','uRad'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n);});
    /* une grille fine : la toile */
    var NX=36, NY=22, vt=[], ix=[];
    for(var j=0;j<=NY;j++) for(var i=0;i<=NX;i++) vt.push(i/NX,j/NY);
    for(j=0;j<NY;j++) for(i=0;i<NX;i++){ var k=j*(NX+1)+i; ix.push(k,k+1,k+NX+1, k+1,k+NX+2,k+NX+1); }
    var vb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vt),gl.STATIC_DRAW);
    var ib=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
    gl.useProgram(pr); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    /* la toile : tenue par ses bords gauche et droit, elle a du poids et prend l'air. Trois modes de vibration, comme un vrai tissu :
       le ventre (le milieu reste en arrière quand la page part, se creuse pendant le défilement, repart dans l'autre sens à l'arrêt),
       la bascule (le bord qui suit traîne plus que celui qui mène) et un petit pli secondaire. */
    var GX=NX+1, GY=NY+1, NN=GX*GY, SB=new Float32Array(NN*2);
    function osc(w,z){return {m:0,v:0,w:w,z:z,step:function(f){var a=-w*w*this.m-2*z*w*this.v+f; this.v+=a; this.m=Math.max(-48,Math.min(48,this.m+this.v));}};}
    var O1=osc(.14,.24), O2=osc(.2,.22), O3=osc(.36,.3);
    var bb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,bb); gl.bufferData(gl.ARRAY_BUFFER,SB,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,2,gl.FLOAT,false,0,0);
    function sim(v,acc){ O1.step(v*.011+acc*.14); O2.step(acc*.32); O3.step(v*.003+acc*.07);
      var PI=Math.PI;
      for(var j=0;j<GY;j++){ var y=j/NY, ty=(2*y-1)*.8;
        for(var i=0;i<GX;i++){ var x=i/NX, h=PI/2, s1=Math.sin(h*x), c1=Math.cos(h*x)*.5, s3=Math.sin(3*h*x), c3=Math.cos(3*h*x)*.5, n=j*GX+i;
          SB[2*n]=O1.m*s1+O2.m*s1*ty+O3.m*s3*.6;
          SB[2*n+1]=(O1.m*c1*PI+O2.m*c1*PI*ty+O3.m*c3*3*PI*.6)/NX; } }
      gl.bindBuffer(gl.ARRAY_BUFFER,bb); gl.bufferSubData(gl.ARRAY_BUFFER,0,SB);
      return Math.abs(O1.m)+Math.abs(O2.m)+Math.abs(O3.m)+(Math.abs(O1.v)+Math.abs(O2.v)+Math.abs(O3.v))*4; }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    function texParams(){[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);}); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);}
    medias.forEach(function(m,n){ var im=m.querySelector('img'); m._src=im?(im.currentSrc||im.src):null; m._vid=m.querySelector('video'); m._film=m.closest('.film'); m._seed=n*1.37; m._live=0;
      m._py=m.classList.contains('v')?0.34:0.5;
      var c=document.createElement('canvas'); c.className='flag-cv'; c.setAttribute('aria-hidden','true'); c.style.cssText='position:absolute;left:-'+M+'px;top:-'+M+'px;width:calc(100% + '+2*M+'px);height:calc(100% + '+2*M+'px);pointer-events:none;z-index:0;opacity:0';
      m.insertBefore(c,m.firstChild); m._cv=c; m._cx=null; });
    var dirty=true;
    function load(m){ if(m._tex||!m._src) return; var t=gl.createTexture(); m._tex=t;
      var im=new Image(); im.decoding='async'; im.onload=function(){ gl.bindTexture(gl.TEXTURE_2D,t); texParams(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im); m._w=im.naturalWidth; m._h=im.naturalHeight; m._ok=1; dirty=true; }; im.src=m._src; }
    var dpr=Math.min(devicePixelRatio||1,2);
    var last=scrollY, vel=0, pvel=0, amp=0, av=0, T=0, Ty=0, energy=0, sv=0;
    /* aperçu : quatre variantes à comparer sur le téléphone (1 courbe, 2 deux côtés, 3 tambour, 4 drapeau) */
    var mode=+(new URLSearchParams(location.search).get('flag'))||+(function(){try{return localStorage.getItem('sayki-flag')}catch(e){}})()||2;
    var pick=document.createElement('div'); pick.className='flag-pick'; pick.innerHTML=['Courbe','Deux côtés','Tambour','Drapeau'].map(function(l,i){return '<button type="button" data-m="'+(i+1)+'">'+(i+1)+' · '+l+'</button>';}).join('');
    document.body.appendChild(pick);
    function setMode(m){ mode=m; [].forEach.call(pick.children,function(b){b.setAttribute('aria-pressed',+b.dataset.m===m?'true':'false');}); try{localStorage.setItem('sayki-flag',m)}catch(e){} dirty=true; }
    pick.addEventListener('click',function(ev){var b=ev.target.closest('button'); if(b) setMode(+b.dataset.m);}); setMode(mode);
    function f(){ var H=innerHeight;
      var y=scrollY, dv=y-last; last=y; pvel=vel; vel+=(dv-vel)*0.35;
      energy=sim(Math.max(-60,Math.min(60,vel)),Math.max(-20,Math.min(20,vel-pvel)));
      var tgt=Math.max(-40,Math.min(40,vel*1.1)); sv+=(Math.max(-50,Math.min(50,vel))-sv)*0.12; av+=(tgt-amp)*0.11; av*=0.8; amp+=av;   /* un ressort : le drapeau se repose avec un dernier pli */
      T+=0.016*(1+Math.min(Math.abs(vel),40)*0.07); Ty+=0.016*Math.max(-40,Math.min(40,vel))*0.09;   /* les plis descendent quand la page monte, et l'inverse */
      var fr=films.getBoundingClientRect(); pick.classList.toggle('is-on',fr.top<H*0.6&&fr.bottom>H*0.4);
      var moving=dv!==0||Math.abs(amp)>0.04||Math.abs(av)>0.04||energy>0.05||Math.abs(sv)>0.05, d=dirty; dirty=false;
      for(var i=0;i<medias.length;i++){ var m=medias[i]; if(!m._src) continue; var r=m.getBoundingClientRect(); if(r.bottom<-160||r.top>H+160||!r.width) continue;
        load(m); if(!m._ok) continue;
        var live=m._film.classList.contains('is-live')&&m._vid&&m._vid.readyState>=2&&m._vid.videoWidth>0;
        m._live+=((live?1:0)-m._live)*0.12;
        var w=r.width, h=r.height, cw=Math.round((w+2*M)*dpr), ch=Math.round((h+2*M)*dpr);
        if(!(moving||live||d||!m._on||m._cv.width!==cw||m._cv.height!==ch)) continue;
        if(m._cv.width!==cw||m._cv.height!==ch){ m._cv.width=cw; m._cv.height=ch; m._cx=m._cv.getContext('2d'); }
        if(cv.width<cw||cv.height<ch){ cv.width=Math.max(cv.width,cw); cv.height=Math.max(cv.height,ch); }
        gl.viewport(0,0,cw,ch); gl.enable(gl.SCISSOR_TEST); gl.scissor(0,0,cw,ch); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
        gl.uniform2f(U.uV,w+2*M,h+2*M); gl.uniform1f(U.uD,H*1.25); gl.uniform1f(U.uAmp,amp); gl.uniform1f(U.uT,T); gl.uniform1f(U.uTy,Ty); gl.uniform1f(U.uMode,mode); gl.uniform1f(U.uSv,sv); gl.uniform1f(U.uOff,r.top-M); gl.uniform1f(U.uVH,H); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(U.uTex,0);
        if(live){ if(!m._vt){m._vt=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,m._vt); texParams();} gl.bindTexture(gl.TEXTURE_2D,m._vt); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
          try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m._vid);}catch(e){live=false;} }
        if(!live) gl.bindTexture(gl.TEXTURE_2D,m._tex);
        gl.uniform4f(U.uR,M,M,w,h); gl.uniform2f(U.uSz,w,h); gl.uniform1f(U.uSeed,m._seed);
        gl.uniform2f(U.uTexRes,live?m._vid.videoWidth:m._w,live?m._vid.videoHeight:m._h); gl.uniform1f(U.uPosY,m._py);
        gl.uniform1f(U.uLive,live?Math.max(m._live,.0001):0); if(m._rad==null) m._rad=parseFloat(getComputedStyle(m).borderTopLeftRadius)||0; gl.uniform1f(U.uRad,m._rad);
        gl.uniform1f(U.uAl,1);
        gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
        m._cx.clearRect(0,0,cw,ch); m._cx.drawImage(cv,0,cv.height-ch,cw,ch,0,0,cw,ch);
        if(!m._on){ m._on=1; m._cv.style.opacity='1'; m.classList.add('gl-on'); }
      }
      requestAnimationFrame(f);}
    addEventListener('resize',function(){dirty=true;});
    requestAnimationFrame(f);
  }
  if(document.readyState==='complete') setTimeout(go,300); else addEventListener('load',function(){setTimeout(go,300);});
})();
/* de « Ma vision » jusqu'au Studio : la vague d'aurore reste fixée au bas de l'écran, sur le noir comme sur le papier */
(function(){ var man=document.getElementById('manifeste'), stu=document.getElementById('studio'), lt=document.getElementById('light'); if(!man||!stu) return;
  var cv=document.createElement('canvas'); cv.className='aur-fix'; cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv);
  var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false}); if(!gl){cv.remove(); return;}
  var VS='attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var FS='precision highp float;varying vec2 vUv;uniform vec2 uRes;uniform float uT;uniform float uAmt;uniform vec2 uL;'+
    'float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}'+
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p*=2.02;a*=.5;}return s;}'+
    'vec3 irid(float t){return vec3(.62+.38*cos(6.28318*t),.16+.14*cos(6.28318*(t+.5)),.66+.34*cos(6.28318*(t+.3)));}'+   /* aurore sans vert : roses, prunes, bleus, violets */
    'void main(){vec2 uv=vUv;float asp=uRes.x/uRes.y;vec2 p=uv*vec2(asp,1.);float d=uv.y+.06;'+
    'float f=fbm(vec2(p.x*1.1+uT*.03,d*2.6-uT*.05)+fbm(p*1.4+uT*.02));'+
    'float band=exp(-d*2.7)*(.8+.2*sin(uT*.35));float curt=.55+.45*sin(p.x*6.+f*6.+uT*.25);'+
    'vec3 a=irid(f*1.3+uv.x*.4+uT*.04);float k=band*curt*(.35+.6*f)*uAmt;'+
    'float onP=step(uL.x,uv.y)*step(uv.y,uL.y);'+
    'float al=mix(clamp(k*.95,0.,1.),clamp(k*.32,0.,1.),onP);'+
    'gl_FragColor=vec4(mix(a,a*.92,onP)*al,al);}';
  function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null;}
  var v=sh(gl.VERTEX_SHADER,VS), fr=sh(gl.FRAGMENT_SHADER,FS); if(!v||!fr){cv.remove(); return;}
  var pr=gl.createProgram(); gl.attachShader(pr,v); gl.attachShader(pr,fr); gl.bindAttribLocation(pr,0,'p'); gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove(); return;}
  var b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  gl.useProgram(pr); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  var U={r:gl.getUniformLocation(pr,'uRes'),t:gl.getUniformLocation(pr,'uT'),a:gl.getUniformLocation(pr,'uAmt'),l:gl.getUniformLocation(pr,'uL')};
  var amt=0, shown=false;
  function f(t){ var H=innerHeight, mr=man.getBoundingClientRect(), sr=stu.getBoundingClientRect();
    var on=mr.top<H*0.6&&sr.top>H*0.75; amt+=((on?1:0)-amt)*0.06; if(amt<0.003&&!on) amt=0;
    if(amt>0||shown){ var s=Math.min(devicePixelRatio||1,1.5), w=Math.round(innerWidth*s*.6), h=Math.round(H*s*.6);
      if(cv.width!==w||cv.height!==h){cv.width=w; cv.height=h;}
      gl.viewport(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      var lr=lt?lt.getBoundingClientRect():{top:0,bottom:0};
      gl.uniform2f(U.r,w,h); gl.uniform1f(U.t,(t||0)/1000); gl.uniform1f(U.a,amt); gl.uniform2f(U.l,1-lr.bottom/H,1-lr.top/H);
      if(amt>0) gl.drawArrays(gl.TRIANGLE_STRIP,0,4); shown=amt>0; }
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
