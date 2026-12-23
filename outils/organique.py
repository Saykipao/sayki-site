#!/usr/bin/env python3
"""Génère public/organique.html (aperçu « organique », staging uniquement) à partir de outils/organique.src.html."""
import re, pathlib
R=pathlib.Path(__file__).resolve().parent.parent
idx=(R/'outils/base-accueil.html').read_text(encoding='utf-8')
logo=re.search(r'<a class="hd-logo"[^>]*>(<svg viewBox="368 170 632 420".*?</svg>)',idx,re.S).group(1)
src=(R/'outils/organique.src.html').read_text(encoding='utf-8')
out=src.replace('{{LOGO}}',logo)
(R/'public/organique.html').write_text(out,encoding='utf-8')
print('écrit : public/organique.html (%d Ko)'%(len(out.encode())//1024))
