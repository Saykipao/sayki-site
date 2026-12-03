# sayki.studio

Site de Sayki Studio : `public/index.html` et `public/assets/` (vignettes et boucles vidéo).
Les films complets sont hébergés sur Bunny Stream.

Mise en ligne : Cloudflare (Workers, contenu statique), configuré dans `wrangler.jsonc`.
Chaque envoi sur la branche `main` remet le site en ligne automatiquement.
Les modifications passent par Claude.

## Pages clients protégées

`public/clients/<client>/<dossier>/index.html` : pages réservées à un client, protégées par mot de passe.
Le dépôt étant public, on n'y dépose jamais la page en clair : elle est chiffrée avec
`node outils/proteger-page.mjs <page.html ou dossier/> public/clients/<client>/<dossier>/index.html "<mot de passe>"`.
Une page en un seul fichier est chiffrée telle quelle ; pour un site en dossier, les css et js sont intégrés
et chaque image, vidéo ou fichier à télécharger est chiffré à part dans `f/`.
Le mot de passe n'est écrit nulle part dans le dépôt.

## Concours « Secouer le DA » (classement)

`jeu-api/` : petit service Cloudflare (Worker `sayki-jeu`) qui garde le classement du concours du portfolio
`public/freelance/`. Il est déployé par Cloudflare à chaque envoi sur `main` (dossier racine `jeu-api`),
indépendamment du site et de la branche `staging`. Les inscriptions (prénom, nom, agence, e-mail, temps)
sont stockées chez Cloudflare, dans l'Union européenne ; seuls le prénom, l'agence et le temps sont publics.
