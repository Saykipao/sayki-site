#!/usr/bin/env python3
"""Crée ou met à jour l'adresse /films/<slug>/ d'un projet dans un dossier public/ : titre, référencement, plan du site, llms.txt.
  python3 outils/page-projet.py <dossier public> <domaine> <id> <secondes> <date AAAA-MM-JJ>
Lancer ensuite outils/mise-en-ligne.py. Les informations viennent de FILMS, SLUG et BUNNY (public/preview-flux.html)."""
import re, json, sys, html, pathlib
r, dom, id_, sec, date = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
src = (pathlib.Path(__file__).resolve().parent.parent / 'public/preview-flux.html').read_text(encoding='utf-8')
b = re.search(r"(?ms)^  %s:\{(.*?)\},\n(?=  \w+:\{|\};)" % id_, src)[1]
g = lambda k: (re.search(r"\b%s:'((?:[^'\\]|\\.)*)'" % k, b) or [0, ''])[1]
slug = re.search(r"const SLUG=\{.*?\b%s:'([^']+)'" % id_, src)[1]; uid = re.search(r"const BUNNY=\{.*?\b%s:'([^']+)'" % id_, src)[1]
T, D, typ, cli = g('t') + ' · ' + g('hook'), g('defi'), g('type'), g('client')
de = f'{typ}. {D}'; de = de if len(de) < 165 else de[:160].rsplit(' ', 1)[0].rstrip(',.:') + '…'
u, im, emb = f'{dom}/films/{slug}/', f'{dom}/assets/{id_}.jpg', f'https://player.mediadelivery.net/embed/788157/{uid}'
v = (r / 'films/the-mona/index.html').read_text(encoding='utf-8').replace('data-film="mona"', f'data-film="{id_}"', 1)
ld = re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)', v, re.S); j = json.loads(ld[2])
for x in j['@graph']:
    if x['@type'] == 'WebPage':
        x.update({'@id': u + '#page', 'url': u, 'name': T + ' · Sayki Studio', 'description': de, 'primaryImageOfPage': im, 'mainEntity': {'@id': u + '#video'}})
        x['breadcrumb']['itemListElement'][2].update({'name': g('t'), 'item': u})
    if x['@type'] == 'VideoObject':
        x.update({'@id': u + '#video', 'name': T, 'description': D, 'thumbnailUrl': [im], 'duration': f'PT{sec}S', 'genre': typ, 'url': u, 'embedUrl': emb, 'uploadDate': date, 'sourceOrganization': {'@type': 'Organization', 'name': cli.split(',')[0]}})
head, rest = v.split(ld[0], 1)
head = re.sub(r'<title>.*?</title>', lambda _: f'<title>{T} · Sayki Studio</title>', head)
for k, val in (('name="description"', de), ('property="og:description"', de), ('name="twitter:description"', de), ('property="og:title"', T + ' · Sayki Studio'), ('name="twitter:title"', T + ' · Sayki Studio')):
    head, n = re.subn(r'(<meta ' + k + r' content=")[^"]*', lambda m: m[1] + html.escape(val), head); assert n == 1, k
head = head.replace('/films/the-mona/', f'/films/{slug}/').replace('assets/mona.jpg', f'assets/{id_}.jpg')
v = head + ld[1] + json.dumps(j, ensure_ascii=False, separators=(',', ':')) + ld[3] + rest
def x(p, c):
    global v; v, n = re.subn(p, lambda _: c, v, count=1, flags=re.S); assert n == 1, p
cas = re.search(r"cas:\{titre:'((?:[^'\\]|\\.)*)'", b)
infos = re.findall(r"\['([^']*)','([^']*)'\]", b[b.index('infos:'):]) if cas else [('Client', cli), ('Année', g('year'))]
if g('agence') not in ('', '—', 'En direct'): infos = [infos[0], ('Agence', g('agence'))] + [i for i in infos[1:] if i[0] != 'Agence']
x(r'<span id="fpCrumb">.*?</span>', f'<span id="fpCrumb">{g("t")}</span>')
x(r'<div class="fp-head">.*?</div>', f'<div class="fp-head"><p class="kicker mono" id="fpKicker">{"" if cas else g("t") + " · " + typ}</p><h1 class="display t-xl" id="fpTitle">{cas[1] if cas else g("hook")}</h1></div>')
x(r'<dl class="fp-meta mono" id="fpMeta">.*?</dl>', '<dl class="fp-meta mono" id="fpMeta">' + ''.join(f'<div><dt>{a}</dt><dd>{c}</dd></div>' for a, c in infos) + '</dl>')
x(r'<p id="fpDefi">.*?</p>', f'<p id="fpDefi">{D}</p>')
(r / 'films' / slug).mkdir(exist_ok=True); (r / 'films' / slug / 'index.html').write_text(v, encoding='utf-8')
p = r / 'sitemap.xml'; s = p.read_text(encoding='utf-8')
s = re.sub(r'  <url><loc>%s</loc>.*?</url>\n' % re.escape(u), '', s, flags=re.S)
a = f'  <url><loc>{dom}/films/the-mona/'; assert s.count(a) == 1
p.write_text(s.replace(a, f'  <url><loc>{u}</loc><changefreq>monthly</changefreq><priority>0.8</priority><image:image><image:loc>{im}</image:loc></image:image><video:video><video:thumbnail_loc>{im}</video:thumbnail_loc><video:title>{T}</video:title><video:description>{D}</video:description><video:player_loc>{emb}</video:player_loc><video:family_friendly>yes</video:family_friendly></video:video></url>\n' + a), encoding='utf-8')
p = r / 'llms.txt'; s = p.read_text(encoding='utf-8'); s = re.sub(r'- \[[^\n]*\]\(%s\)[^\n]*\n' % re.escape(u), '', s)
m = re.search(r'- \[The Mona[^\n]*\n', s); assert m
p.write_text(s[:m.end()] + f'- [{T}]({u}) : {typ}. {D}\n' + s[m.end():], encoding='utf-8')
print('page', u)
