#!/usr/bin/env python3
"""Met la fiche texte (titre, client, agence, travail, année) de toutes les pages /films/ d'un dossier public/ au format « case ».
  python3 outils/fiches-cases.py <dossier public>
Lancer après outils/preview-flux.py et avant outils/mise-en-ligne.py. Les informations viennent de FILMS (public/preview-flux.html)."""
import re, sys, pathlib
r = pathlib.Path(sys.argv[1]); src = (pathlib.Path(__file__).resolve().parent.parent / 'public/preview-flux.html').read_text(encoding='utf-8')
sl = dict(re.findall(r"(\w+):'([^']+)'", re.search(r'const SLUG=\{(.*?)\};', src)[1])); n = 0
for id_, slug in sl.items():
    p = r / 'films' / slug / 'index.html'
    if not p.exists(): print('pas de page :', id_); continue
    b = re.search(r"(?ms)^  %s:\{(.*?)\}(?=,\n  \w+:\{|\n\};)" % id_, src)[1]
    titre = re.search(r"cas:\{titre:'([^']*)'", b)[1]; infos = re.findall(r"\['([^']*)','([^']*)'\]", b[b.index('infos:'):])
    ag = (re.search(r"agence:'([^']*)'", b) or [0, ''])[1]
    if ag not in ('', '—', 'En direct'): infos.insert(1, ('Agences' if re.search(' et |,', ag) else 'Agence', ag))
    dm = re.search(r"demo:\['([^']*)','([^']*)'\]", b); demo = '<a class="cs-cta" id="fpDemo" target="_blank" rel="noopener" data-demo="haut"' + (f' href="{dm[1]}">{dm[2]} ↗</a>' if dm else ' hidden></a>')
    v = p.read_text(encoding='utf-8')
    for m, c in ((r'<div class="fp-head">.*?</div>', f'<div class="fp-head"><p class="kicker mono" id="fpKicker"></p><h1 class="display t-xl" id="fpTitle">{titre}</h1>{demo}</div>'),
                 (r'<dl class="fp-meta mono" id="fpMeta">.*?</dl>', '<dl class="fp-meta mono" id="fpMeta">' + ''.join(f'<div><dt>{a}</dt><dd>{c}</dd></div>' for a, c in infos) + '</dl>')):
        v, k = re.subn(m, lambda _: c, v, count=1, flags=re.S); assert k == 1, (id_, m)
    p.write_text(v, encoding='utf-8'); n += 1
print(n, 'fiches')
