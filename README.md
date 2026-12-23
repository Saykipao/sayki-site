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

## Pages clients protégées

`public/clients/<client>/<dossier>/index.html` : pages réservées à un client, protégées par mot de passe.
Le dépôt étant public, on n'y dépose jamais la page en clair : elle est chiffrée avec
`node outils/proteger-page.mjs <page.html ou dossier/> public/clients/<client>/<dossier>/index.html "<mot de passe>"`.
Une page en un seul fichier est chiffrée telle quelle ; pour un site en dossier, les css et js sont intégrés
et chaque image, vidéo ou fichier à télécharger est chiffré à part dans `f/`.
Le mot de passe n'est écrit nulle part dans le dépôt.

## Classement « Le mur des clients » (concours du portfolio)

`jeu-api/` : petit service Cloudflare (Worker `sayki-jeu`) qui garde le classement du portfolio `public/secoue-ton-da/`.
Cloudflare le déploie à chaque envoi sur `main` (dossier racine `/jeu-api`), indépendamment du site et de la branche `staging`.
Il répond sur `https://sayki.studio/api/jeu/…` (même domaine que le site) ; le portfolio l'appelle via `const LB_API = '/api/jeu'` dans `public/secoue-ton-da/index.html`.

- Données : table `scores` (prénom, agence, e-mail facultatif, statistiques), stockée chez Cloudflare dans l'Union européenne.
  Publics : prénom, agence, statistiques. Jamais renvoyés : e-mail, identifiant secret de la partie, durée, adresse IP (gardée sous forme de hash).
- Purge automatique chaque nuit : e-mails des non-gagnants 30 jours après la désignation du gagnant (au plus tard 90 jours
  après la fin du concours), lignes du classement 12 mois après la fin du concours.
- Concours : parties signées du 1er au 31 décembre 2026 (heure de Bruxelles), avec e-mail. Requête pour désigner le gagnant :

```sql
SELECT pid, name, agency, email, points, skills, saltos, dur, created_at
FROM scores
WHERE email IS NOT NULL AND excluded = 0 AND hidden = 0
  AND created_at >= 1796079600000   -- 2026-12-01 00:00 Bruxelles
  AND created_at <  1798758000000   -- 2027-01-01 00:00 Bruxelles
ORDER BY points DESC, skills DESC, saltos DESC
LIMIT 5;
```

- Modération : colonnes `hidden` (masqué du classement), `excluded` (exclu du prix), `winner` (gagnant désigné, avec `winner_at`).
  Page de gestion pour Ludovic : `https://sayki.studio/secoue-ton-da/gestion/` (liste avec e-mails, masquer, exclure, gagnant, supprimer).
  Elle reste fermée tant que le secret `ADMIN_TOKEN` (24 caractères au moins) n'est pas défini dans les réglages du Worker
  `sayki-jeu` chez Cloudflare ; le mot de passe n'est écrit nulle part dans le dépôt.
- Le prix est réservé aux agences et se preste entre le 1er et le 31 janvier 2027 (règlement dans `const LEGAL` de la page).
