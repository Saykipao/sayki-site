#!/usr/bin/env python3
"""Preview « noir premium » de sayki.studio (brief du 21 déc. 2026).

Fabrique public/preview-noir.html à partir de public/index.html, sans toucher à index.html.
La preview vit seulement sur la version de travail (branche staging) :
https://sayki-site.ludovic-afd.workers.dev/preview-noir
Elle ne doit jamais être copiée sur main.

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
        sys.exit(f'ÉCHEC : {old[:70]!r} trouvé {c} fois (attendu {n})')
    s = s.replace(old, new)


def resub(pat, new, n=1, flags=re.S):
    global s
    s2, c = re.subn(pat, new, s, flags=flags)
    if c != n:
        sys.exit(f'ÉCHEC : motif {pat[:70]!r} trouvé {c} fois (attendu {n})')
    s = s2


NUIT, NUIT2, ECRAN, CENDRE = '#0A0A0D', '#131317', '#ECE8E1', '#8E8A84'

# ---------- 0. Page de preview : jamais indexée, retour à la preview après un film ----------
sub('<meta name="robots" content="noindex, nofollow">',
    '<meta name="robots" content="noindex, nofollow">\n<!-- PREVIEW « noir premium » : générée par outils/preview-noir.py, ne pas copier sur main -->')
sub("if(!routing&&location.pathname!=='/') history.pushState({},'','/');",
    "if(!routing&&location.pathname!==HOME_P) history.pushState({},'',HOME_P);")
sub("const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;",
    "const HOME_P=/^\\/films\\//.test(location.pathname)?'/':location.pathname;\nconst RM=matchMedia('(prefers-reduced-motion: reduce)').matches;")

# ---------- 1. Palette : noir légèrement bleuté, blanc cassé, gris neutre ----------
sub('<meta name="theme-color" content="#150A26">', f'<meta name="theme-color" content="{NUIT}">')
sub('  --nuit:#150A26;', f'  --nuit:{NUIT};')
sub('  --nuit-2:#21113B;', f'  --nuit-2:{NUIT2};')
sub('  --ecran:#F3EEF9;', f'  --ecran:{ECRAN};')
sub('  --cendre:#A99DC0;', f'  --cendre:{CENDRE};')
sub('  --trait:rgba(243,238,249,.13);', '  --trait:rgba(236,232,225,.10);')
# couleurs codées en dur : voiles et ombres (ancien mauve nuit) → nouveau noir ; textes lavande → blanc cassé
sub('rgba(21,10,38,', 'rgba(10,10,13,', None)
sub('rgba(8,3,18,', 'rgba(0,0,0,', None)
sub('rgba(10,5,20,', 'rgba(5,5,7,', None)
sub('rgba(243,238,249,', 'rgba(236,232,225,', None)
s = re.sub(r'#0[dD]0619', '#060608', s)

# ---------- 2. Shaders ----------
# fond des shaders hero/studio : l'ancien mauve nuit (0.082,0.039,0.149) devient le nouveau noir
sub('vec3 bg=vec3(0.082,0.039,0.149);', 'vec3 bg=vec3(0.039,0.039,0.051);')
sub('col=mix(col,vec3(0.082,0.039,0.149),clamp(uDim', 'col=mix(col,vec3(0.039,0.039,0.051),clamp(uDim')
# teinte « film ouvert » : neutre au lieu de violet
sub('vec3 tduo=mix(vec3(0.10,0.05,0.20),vec3(0.68,0.38,1.0),smoothstep(0.02,0.9,Lm));',
    'vec3 tduo=mix(vec3(0.03,0.03,0.035),vec3(0.80,0.79,0.76),smoothstep(0.02,0.9,Lm));')
# hero et studio : noir et blanc profond au repos, couleur révélée sous le curseur
# (masque organique, décalage RGB et liseré irisé, comme les cartes), léger grain sur le noir et blanc
sub('  col=mix(col,tduo,uTint*(1.0-lens*0.95));\n  col+=irid(d*3.0-uTime*0.4)*ring*0.45;',
    '''  float nR=noise(uv*vec2(asp,1.0)*3.2+uTime*0.22)*0.16;
  float Rr=0.34+uMV*0.6;
  float rev=smoothstep(Rr,Rr*0.42,d+nR-0.08)*uAct;
  float edR=smoothstep(0.0,0.5,rev)*smoothstep(1.0,0.5,rev);
  float gL=pow(clamp(Lm*1.12,0.0,1.0),1.12); gL=gL*gL*(3.0-2.0*gL);
  vec3 bw=vec3(gL)*vec3(1.0,0.985,0.955);
  bw+=(hash(uv*uRes*0.6+floor(uTime*24.0))-0.5)*0.045;
  col=mix(bw,col,rev);
  col=mix(col,tduo,uTint*(1.0-rev*0.95));
  col+=irid(d*2.5-uTime*0.35)*edR*0.32*(0.4+0.8*Lm);''')
# cartes films : dégradé noir → gris → blanc cassé au repos (au lieu du violet), léger grain ; le survol révèle la couleur
sub('const vec3 c1=vec3(0.165,0.078,0.314); const vec3 c2=vec3(0.294,0.118,0.58); const vec3 c3=vec3(0.541,0.239,0.941); const vec3 c4=vec3(0.706,0.486,1.0);',
    'const vec3 c1=vec3(0.03,0.03,0.037); const vec3 c2=vec3(0.20,0.20,0.21); const vec3 c3=vec3(0.56,0.55,0.53); const vec3 c4=vec3(0.93,0.91,0.88);')
sub('  vec3 duo=gmap(lum*1.08);\n',
    '  vec3 duo=gmap(lum*1.08);\n  duo+=(hash(uv*uRes*0.6+floor(uTime*24.0))-0.5)*0.04;\n')
# halos d'ambiance : plus de grandes nappes qui teintent le fond ; seulement une petite lumière
# sous le curseur et autour de ce qui est survolé, sur du noir
sub('  vec3 col=vec3(0.62,0.22,1.0)*b1*0.5+vec3(0.28,0.33,1.0)*b2*0.4+vec3(0.92,0.3,0.82)*b3*0.26+vec3(0.72,0.48,1.0)*bm*0.32+vec3(0.66,0.3,1.0)*bf*0.55;',
    '  bm=blob(p,cm,0.15); bf=blob(p,cf,0.24)*uFocusAmt;\n  vec3 col=vec3(0.62,0.22,1.0)*bm*0.34+vec3(0.28,0.33,1.0)*bf*0.3+vec3(0.92,0.3,0.82)*bf*bm*0.3;')
sub('  float e=b1+b2+b3+bf;', '  float e=bm+bf;')
sub('bf=blob(p,cf,0.24)*uFocusAmt;', 'bf=blob(p,cf,0.17)*uFocusAmt;')
# volet de transition (#wipe) : même mécanique, la traînée violette ne teinte plus le fond
sub('      gl_FragColor=vec4(col,haze);}', '      gl_FragColor=vec4(col,haze*0.5);}')
sub('  float a=clamp(m,0.0,0.8)*uAlpha;', '  float a=clamp(m,0.0,0.45)*uAlpha;')

# ---------- 3. Sections claires (Services, Méthode) : sur fond noir ----------
sub('''  html:not(.h-on) #methode{--ecran:#F3EEF9;--cendre:rgba(236,232,225,.74);''',
    f'''  html:not(.h-on) #methode{{--ecran:{ECRAN};--cendre:rgba(236,232,225,.74);''')
# le header ne passe plus en clair au-dessus de ces sections
sub("root.classList.toggle('hd-light',hl);", "root.classList.toggle('hd-light',false);")

# ---------- 4. Contact : la télé à zapper disparaît, un bloc sobre reste ----------
# les éléments restent dans la page mais cachés, pour que les scripts qui les visent ne cassent pas
sub('<h2 class="display t-hero split" data-glow>Vous n’avez pas <em class="zap" id="zap" data-text="zappé.">zappé.</em></h2>',
    '<!-- emplacement du titre : à écrire par Ludovic -->\n        <h2 class="display t-hero split" data-glow hidden>Vous n’avez pas <em class="zap" id="zap" data-text="zappé.">zappé.</em></h2>')
sub('<div class="tv-wrap" id="tvWrap">', '<div class="tv-wrap" id="tvWrap" hidden>')
sub('<p class="zap-msg" id="zapMsg" aria-live="polite">', '<p class="zap-msg" id="zapMsg" aria-live="polite" hidden>')

# ---------- 5. Mobile (sans WebGL) : images des cartes en couleur, mises en noir et blanc par CSS ----------
resub(r'<img class="m-duo" src="assets/([a-z0-9-]+)-duo\.jpg"', r'<img class="m-duo m-bw" src="assets/\1.jpg"', n=len(re.findall(r'<img class="m-duo" src="assets/[a-z0-9-]+-duo\.jpg"', s)))

# ---------- 6. Feuille de style de la preview (après la feuille principale) ----------
CSS = f'''
<style id="noir">
/* Preview « noir premium » : fond noir partout, violet seulement pour l'interaction et la lumière des effets */
html,body{{background:var(--nuit)}}
.aura{{display:none!important}}
/* sections autrefois claires */
.light{{--ecran:{ECRAN};--cendre:{CENDRE};--trait:rgba(236,232,225,.10);--violet-clair:#C08BFF;background:var(--nuit);color:var(--ecran)}}
@media (max-width:899px){{
  html:not(.h-on) #methode{{background:var(--nuit)}}
  html:not(.h-on) #methode .frame{{background:var(--nuit-2);box-shadow:0 -16px 44px rgba(0,0,0,.6);border-top:1px solid var(--trait)}}
  html:not(.h-on) #methode .frame h3{{color:var(--ecran)}}
  html:not(.h-on) #methode .frame p{{color:#B5B0A8}}
  html:not(.h-on) #methode .frame .val{{color:var(--cendre);border-top-color:var(--trait)}}
  html:not(.h-on) #methode .frame .n::before{{background:linear-gradient(200deg,rgba(236,232,225,.14),rgba(236,232,225,.02) 72%);-webkit-background-clip:text;background-clip:text}}
}}
/* accents : neutres au repos */
.display em,.h1 em,.st-lede em,.st-sec em{{color:var(--ecran)}}
.kicker,.hero-k,.hero-tc b,.sec-hd sup,.cap .tc,.filters .f-labo sup,.more b,.svc-n,.svc-tags,.acc-who b,.link,
.frame .n,.frame .wk,.frame .val,.visit b,.ft-k,.st-sec h3,.st-list i,.st-half b,.ck-t b,.m-more-btn span,.marquee-t span i{{color:var(--cendre)}}
.pr-card blockquote::before{{color:var(--cendre)}}
.hd-sec::before{{background:var(--ecran)}}
.filters .f-labo i,.frame .val::before{{background:var(--ecran);box-shadow:none}}
.pr-av{{background:var(--nuit-2)}}
.pr-bar i,.pl-cur,.ld-bar i{{background:var(--ecran);box-shadow:none}}
.ld-glow{{background:radial-gradient(closest-side,rgba(236,232,225,.10),transparent)}}
#cursor .c{{border-color:var(--ecran)}}
.svc-fe a{{border-bottom-color:rgba(236,232,225,.45)}}
.visit a{{transition:color .3s}}
.visit a:hover{{color:var(--violet)}}
.cta-big a{{text-decoration-color:rgba(236,232,225,.4)}}
.cta-big a:hover{{color:var(--violet);text-decoration-color:var(--violet)}}
.ft-ct a:hover{{color:var(--violet);border-color:var(--violet)}}
/* boutons : blanc cassé au repos, mauve au survol */
.btn{{background:var(--ecran);color:var(--nuit);transition:background .35s var(--ease-out),color .35s var(--ease-out),border-color .35s var(--ease-out)}}
.btn:hover{{background:var(--violet);color:#fff}}
.cta-m .btn:first-child{{background:transparent;color:var(--ecran);border:1px solid rgba(236,232,225,.35)}}
.cta-m .btn:first-child:hover{{background:var(--violet);border-color:var(--violet);color:#fff}}
.ck-yes{{background:var(--ecran);color:var(--nuit);border-color:var(--ecran)}}
.more button::before{{background:var(--violet)}}
/* contact : bloc sobre sur fond noir (réservation, e-mail, téléphone) */
.cta{{min-height:auto;padding-top:clamp(120px,12vw,220px);padding-bottom:clamp(80px,8vw,140px)}}
.cta-stage{{grid-template-columns:minmax(0,1fr)}}
.cta-head{{align-self:start}}
.cta-foot{{grid-column:1;max-width:none;margin-top:0}}
.cta-foot .visit,.cta .lead{{max-width:46ch}}
.cta-foot .cta-row{{align-items:flex-end;gap:28px clamp(40px,6vw,120px)}}
@media (min-width:900px){{.cta-row .cta-book{{display:inline-flex}}}}
@media (max-width:899px){{.cta-row .cta-book{{display:inline-flex;width:100%;justify-content:center}}}}
/* WhatsApp : monochrome */
.wa-btn{{background:var(--nuit);color:var(--ecran);border:1px solid rgba(236,232,225,.35);box-shadow:0 10px 30px rgba(0,0,0,.6)}}
.wa-btn:hover{{background:var(--violet);border-color:var(--violet);color:#fff}}
.wa-l{{background:var(--ecran);color:var(--nuit)}}
/* sans WebGL (mobile, petites machines) : vidéos et images en noir et blanc, couleur au toucher ou quand le film joue */
.hero-media video,.sv,.media .m-bw{{filter:grayscale(1) contrast(1.18) brightness(.96);transition:filter .9s var(--ease-out)}}
.hero.is-touch .hero-media video,.studio-sec.is-touch .sv{{filter:none}}
.film.is-live .m-bw{{filter:none}}
.media video{{filter:none}}
@media (max-width:899px){{
  .film.is-live .media::before{{background-color:rgba(236,232,225,.16);border-color:rgba(236,232,225,.6)}}
  @keyframes playPulse{{0%{{box-shadow:0 0 0 0 rgba(236,232,225,.4),0 8px 30px rgba(0,0,0,.4)}}70%,100%{{box-shadow:0 0 0 18px rgba(236,232,225,0),0 8px 30px rgba(0,0,0,.4)}}}}
}}
</style>
'''
sub('</head>', CSS + '</head>')

# ---------- 7. Révélation de la couleur au toucher (hero et studio, sans WebGL) ----------
JS = '''
<script>
/* preview noir : sans WebGL, toucher le hero ou la vidéo du studio révèle la couleur un instant */
(function(){ if(document.documentElement.classList.contains('is-gl')) return;
  [['.hero','.hero'],['#studio','#studio']].forEach(function(p){ var el=document.querySelector(p[0]); if(!el) return; var t;
    el.addEventListener('touchstart',function(){ clearTimeout(t); el.classList.add('is-touch'); },{passive:true});
    el.addEventListener('touchend',function(){ clearTimeout(t); t=setTimeout(function(){ el.classList.remove('is-touch'); },1400); },{passive:true});
  });
})();
</script>
'''
sub('</body>', JS + '</body>')

DST.write_text(s, encoding='utf-8')
print('écrit :', DST.relative_to(ROOT), f'({len(s)//1024} Ko)')
