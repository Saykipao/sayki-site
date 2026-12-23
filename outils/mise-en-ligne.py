#!/usr/bin/env python3
"""Fabrique les pages du site à partir de public/preview-flux.html (la version validée).

  python3 outils/mise-en-ligne.py travail            -> pages de la version de travail (public/ de cette branche, sans statistiques, noindex)
  python3 outils/mise-en-ligne.py ligne <dossier>    -> pages de sayki.studio (<dossier>/public d'une copie de la branche main)

Pages écrites : index.html, films/*/index.html (titre, référencement et texte de chaque film repris de la page existante), 404.html.
En ligne : domaine sayki.studio, indexation, Leadfeeder (outils/traceurs.html) et PostHog, tous deux soumis au bandeau cookies.
Rien n'est écrit si une étape échoue.
"""
import re, sys, pathlib
ICI = pathlib.Path(__file__).resolve().parent
mode = sys.argv[1]; ligne = mode == 'ligne'
assert mode in ('ligne', 'travail')
PUB = pathlib.Path(sys.argv[2]) / 'public' if ligne else ICI.parent / 'public'
TRAV, PROD = 'https://sayki-site.ludovic-afd.workers.dev', 'https://sayki.studio'
PH = 'phc_kMXgZRGFE86MCGkyeY5pncC39QXzkis2kxg9nQdzzt5V'

def un(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:90]); return s.replace(a, b)
def rx(s, m, b):
    r, n = re.subn(m, lambda _: b, s, flags=re.S); assert n == 1, (n, m[:90]); return r

s = (ICI.parent / 'public/preview-flux.html').read_text(encoding='utf-8')
s = un(s, '<title>[eau] ', '<title>')
s = rx(s, r'<!-- PREVIEW .*?-->\n', '')
if ligne:
    s = s.replace(TRAV, PROD)
    s = un(s, '<meta name="robots" content="noindex, nofollow">', '<meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1">')
    s = un(s, "const PH_KEY='';", "const PH_KEY='%s';" % PH)
    s = un(s, 'viewport-fit=cover">\n', 'viewport-fit=cover">\n' + (ICI / 'traceurs.html').read_text(encoding='utf-8').rstrip('\n') + '\n')
    assert 'workers.dev' not in s

sortie = {'index.html': s}
sans_h1 = un(un(s, '<h1 class="vs-h1 duo" data-encre>', '<div class="vs-h1 duo" data-encre>'), 'l’on <em>montre.</em></span></h1>', 'l’on <em>montre.</em></span></div>')
TETE = r'<title>.*?</title>\n.*?<script type="application/ld\+json">.*?</script>\n'
theme = re.search(r'<meta name="theme-color" content="[^"]*">', s).group(0)
for f in sorted(PUB.glob('films/*/index.html')):
    v = f.read_text(encoding='utf-8'); p = sans_h1
    p = un(p, '<html lang="fr-BE">', re.search(r'<html lang="fr-BE" data-film="[^"]+">', v).group(0))
    tete = re.search(TETE, v, re.S).group(0)
    p = rx(p, TETE, rx(tete, r'<meta name="theme-color" content="[^"]*">', theme))
    for m in (r'<span class="mono">Films / <span id="fpCrumb">.*?</span></span>', r'<div class="fp-head">.*?</div>',
              r'<dl class="fp-meta mono" id="fpMeta">.*?</dl>', r'<p id="fpDefi">.*?</p>'):
        p = rx(p, m, re.search(m, v, re.S).group(0))
    assert p.count('<h1') == 1
    sortie[str(f.relative_to(PUB))] = p
n = rx(s, TETE, '<title>Page introuvable · Sayki Studio</title>\n<meta name="robots" content="noindex">\n<link rel="icon" href="/favicon.ico" sizes="48x48">\n')
sortie['404.html'] = un(n, '</head>', '<script>location.replace("/")</script>\n</head>') if n.count('</head>') == 1 else n
assert len(sortie) == 24, len(sortie)
for k, t in sortie.items(): (PUB / k).write_text(t, encoding='utf-8')
print(mode, ':', len(sortie), 'pages écrites dans', PUB)
