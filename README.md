# sayki.studio

Site de Sayki Studio : `public/index.html` et `public/assets/` (vignettes et boucles vidéo).
Les films complets sont hébergés sur Bunny Stream.

Mise en ligne : Cloudflare (Workers, contenu statique), configuré dans `wrangler.jsonc`.
Chaque envoi sur la branche `main` remet le site en ligne automatiquement.
Les modifications passent par Claude.

## Fabriquer et mettre en ligne le site (depuis le 23 décembre 2026)

Les sources sont sur la branche `staging`, dossier `outils/`. On ne modifie jamais à la main `public/index.html`, `public/films/*/index.html` ni `public/404.html` : ils sont fabriqués.

1. `python3 outils/preview-flux.py` fabrique `public/preview-flux.html` (la page).
2. `python3 outils/mise-en-ligne.py travail` met à jour la version de travail (sans statistiques, non indexée).
3. `python3 outils/mise-en-ligne.py ligne <copie de main>` fabrique les pages de sayki.studio : domaine, indexation, Leadfeeder et PostHog, liés au bandeau cookies. Copier aussi les nouveaux fichiers de `public/assets/`.

L'ancien site (avant le 23 décembre 2026) reste dans l'historique de `main` : dernier commit de l'ancienne version `93da416`.

## Pages projet (cases)
Chaque projet a une fiche `cas:{…}` dans FILMS et un texte `<template id="st-<id>">` dans `outils/base-accueil.html`. Après une modification : preview-noir.py, preview-flux.py, `outils/fiches-cases.py public`, puis mise-en-ligne.py (pour la production, lancer aussi fiches-cases.py sur le dossier public de la branche main).

## Images des cases tirées des films
`outils/images-cases.py` décrit, projet par projet, les plans choisis et leur mise en page. `page` réécrit les blocs `<!--film-->` dans `outils/base-accueil.html` ; `liste` donne les plans à extraire avec ffmpeg. Fichiers : `public/assets/cas-<id>-<seconde>.jpg` (et `v.jpg` + `v.mp4` pour les extraits animés).

## Tête 3D
Depuis le 29 déc. 2026 : `public/assets/visage2-*` (visage de Ludovic). Les noms sont fixés dans `outils/preview-flux.py`. Les anciens `visage-*` restent pour un retour arrière. Changer de tête = changer de noms de fichiers, à cause du cache.

## Cases retirés
BW+ : retiré le 29 déc. 2026 à la demande de Ludovic. Version complète (source, page et médias) au commit a90e9bc de `staging` et 6de365f de `main`.

## Éclore
Œuvre interactive dans `public/eclore/` (PlayCanvas, 20 Mo, venue de `projets/Eclore/eclore-site.zip`). Pour la mettre à jour : remplacer les fichiers, garder les balises de partage ajoutées dans `index.html`. Case : `st-eclore`.
