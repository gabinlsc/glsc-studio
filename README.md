# glsc-studio

Site de **StudioGLSC** — https://studio.glsc.fr/ — studio web indépendant de Gabin Lescoat (sites vitrines en Bretagne).

Site statique, sans framework ni ressource externe. Le site est une rue commerçante : six boutiques fictives (les démos), et une septième au nom du visiteur, quel que soit son métier.

**Toutes les pages HTML sont générées** par `node tools/build-site.mjs` : ne pas les modifier à la main (sauf `demos/<démo>/`).

| Fichier | Rôle |
| --- | --- |
| `tools/pages/*.mjs` | les pages : `accueil`, `demos`, `metiers`, `villes`, `journal`, `moi` (à propos), `papiers` (textes légaux), `suivi`, `perdu` (404), `marque` |
| `tools/gabarit.mjs` | l'en-tête, le menu, le pied de page et le `<head>` communs à toutes les pages |
| `tools/dessins.mjs`, `tools/html.mjs` | les dessins SVG (maisons, passants, carte, phare) et les petites aides de mise en forme |
| `tools/content/*.mjs`, `tools/content/papiers/*.html`, `tools/site.config.json` | les textes, les prix, les textes légaux et les réglages |
| `assets/studio.css`, `assets/rue.css` | styles communs (thèmes clair et sombre) ; styles de la page d'accueil |
| `assets/studio.js` | commun : thème, menu mobile, photo de remplacement |
| `assets/home.js`, `assets/apercu.js` | accueil : boutique du visiteur, rue, jour et nuit, calcul du prix, formulaire ; `apercu.js` associe un métier écrit librement à un aperçu |
| `assets/pages.js` | petites interactions des pages intérieures |
| `assets/fonts/` | Inter, et les enseignes des démos (`enseigne-*.woff2`, réduites aux lettres utiles) |
| `assets/img/` | vitrines des démos (ordinateur et téléphone) et image de partage |
| `assets/search-index.json` | index de la recherche de la page 404 (généré) |
| `demos/<démo>/` | six démos interactives (restaurant, coiffeur, photographe, gîte, club, artisan) : une page, un `style.css`, un `app.js` chacune, socle commun dans `demos/shared/`, polices dans `demos/fonts/`. Aucune ressource externe |
| `club-demo.html`, `btp-demo.html` | anciennes adresses des démos, redirigent vers `/demos/club/` et `/demos/btp/` |

## Réglages

| Où | Quoi |
| --- | --- |
| `tools/site.config.json` | numéro public, lien de prise de rendez-vous, liens officiels, fiche Google, date de mise à jour |
| `REPLY_DELAY` (haut de `assets/studio.js`) | délai annoncé après l'envoi ; vide : aucune promesse de délai |
| `CONTACT_ENDPOINT` (haut de `assets/studio.js`) | adresse du service qui reçoit les demandes ; vide : le formulaire prépare un e-mail dans la messagerie du visiteur |

La photo est cherchée dans `assets/img/gabin.webp` (dépôt), sinon dans `assets/img/gabin.jpg` (déposée sur le serveur, gardée par `deploy.sh`) ; sans photo, le logo la remplace.

Le service de demandes n'accepte que des valeurs connues pour l'activité et le besoin : le métier exact du visiteur part dans le message. Les notes « En clair » des CGV (`tools/pages/papiers.mjs`) résument quatre articles : si les CGV changent, elles doivent suivre.

## Déployer

Sur le serveur, en root : `curl -fsSL https://raw.githubusercontent.com/gabinlsc/glsc-studio/main/deploy.sh | sudo bash` (ajouter `-s -- <branche>` pour une autre branche). Le script lit le dossier du site dans nginx, sauvegarde l'existant dans `/var/backups/glsc`, vérifie que le site répond et revient en arrière sinon.

## Offre et prix

Tout ce qui touche à l'offre (gammes Express, Vitrine, Boutique, Pack Lancement, abonnements Sérénité, options à la carte, parrainage) vient d'un seul fichier : `tools/content/offres.mjs`. `node tools/build-site.mjs` le reporte dans l'accueil, le calcul du prix, les questions, les données structurées, les pages métiers, villes et journal (jetons `{{express}}`, `{{pack}}`…), les articles 3 et 10 des CGV et `assets/offres.js` (lu par le calcul du prix et par les films). Pour changer un prix : le modifier dans ce fichier, relancer le build, puis refaire les films (`promo/`). Le service de demandes du portfolio (`deploy/studio/server.mjs`, liste `SERVICES`) doit accepter les noms de besoins de `SERVICES` dans `offres.mjs`.

## Pages de contenu et référencement

`node tools/build-site.mjs` régénère toutes les pages, le plan du site (`sitemap.xml`) et l'index de recherche.
`node tools/check-links.mjs` vérifie les liens internes, les ancres et les icônes de toutes les pages.
Pour la fiche Google, voir `docs/google-business-profile.md`.

## Vérifications

`npm ci --ignore-scripts` puis :

| Commande | Ce qu'elle contrôle |
| --- | --- |
| `npm run check` | pages générées à jour, liens et ancres, référencement (titres, descriptions, canoniques, JSON-LD), budget de poids |
| `npm test` | parcours dans Chromium (boutique du visiteur, prix, formulaire, démos, suivi, marque, 404), politique CSP de production, accessibilité (axe-core) |
| `npm run lighthouse` | scores Lighthouse mobile ≥ 90 (performance) et ≥ 95 (accessibilité, bonnes pratiques, SEO) |

Le tout tourne aussi sur chaque PR (`.github/workflows/check.yml`). Si Chromium n'est pas celui de Playwright, indiquer son chemin dans `CHROMIUM_PATH`.

## Sécurité du serveur

`deploy/studio-security.conf` contient les en-têtes (CSP stricte, HSTS, Permissions-Policy…) et les règles de cache. `deploy.sh` l'installe dans `/etc/nginx/snippets/` et indique la ligne à ajouter dans le bloc `server` de nginx (`include snippets/studio-security.conf;`) : il ne modifie jamais la configuration nginx tout seul.

## Régénérer les images et les polices

`python3 tools/build-assets.py fonts | thumbs <dossier de captures> | brand` (Pillow, fonttools, brotli ; les captures des démos sont faites avec Chromium). Le site, lui, n'a besoin d'aucun outil.

## Démos

- Contenu de la liste : `tools/content/demos.mjs`. La page `/demos/` et les boutiques de l'accueil sont régénérées par `node tools/build-site.mjs`.
- Visuels : `python3 tools/build-demo-images.py` (paysages et affiches illustrés, sans banque d'images ni photo) ; vitrines (ordinateur et téléphone) : `CHROMIUM_PATH=… node tools/build-demo-thumbs.mjs`.
- Chaque démo est fictive, `noindex`, sans requête externe ni script en ligne (elle passe sous la CSP de production) ; ses formulaires sont simulés.
- Tests : `tests/demos.mjs` (parcours de chaque démo), `tests/csp.mjs` et `tests/a11y.mjs` (toutes les démos).

## Animations, film et centre de marque

- Les animations (passants, nuages, grue, phare) sont en CSS, coupées avec `prefers-reduced-motion`. Aucune dépendance.
- Le film se télécharge sur `/marque/`. Il montre l'ancien habillage du site : à refaire (`promo/`) avant de le remettre sur l'accueil.
- `/marque/` : centre de marque (page `noindex`), généré par `tools/build-site.mjs` ; styles `assets/brand.css`, script `assets/brand.js`.
- Kit : `node tools/build-brand.mjs` régénère `assets/brand/` (SVG dessinés en courbes à partir d'Inter Display, PNG via Chromium, archive `.zip`).
- Tests : `tests/marque.mjs`.
