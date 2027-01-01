# glsc-studio

Site de **StudioGLSC** — https://studio.glsc.fr/ — studio web indépendant de Gabin Lescoat (sites vitrines en Bretagne).

Site statique, sans framework ni ressource externe. Cinq onglets : Accueil, Prix, Démos, Contact, Légal.

**Règle du site : aller droit au but.** Gros texte, phrases courtes, une idée par page, le prix avant les démos. Un test refuse une accueil de plus de soixante mots.

**Toutes les pages HTML sont générées** par `node tools/build-site.mjs` : ne pas les modifier à la main (sauf `demos/<démo>/`).

| Fichier | Rôle |
| --- | --- |
| `tools/pages/*.mjs` | les pages : `accueil` (accueil, prix, démos, contact), `metiers`, `villes`, `journal` (conseils), `moi` (à propos), `papiers` (textes légaux), `suivi`, `perdu` (404), `marque` |
| `tools/gabarit.mjs` | l'en-tête, les onglets, le pied de page et le `<head>` communs à toutes les pages |
| `tools/html.mjs` | les petites aides de mise en forme |
| `tools/content/*.mjs`, `tools/content/papiers/*.html`, `tools/site.config.json` | les textes, les prix, les textes légaux et les réglages |
| `assets/studio.css`, `legal.css` | styles de tout le site ; styles des textes légaux |
| `assets/studio.js` | commun : adresse du service de demandes, photo de remplacement |
| `assets/contact.js` | formulaire « Être rappelé » |
| `assets/fonts/` | Inter |
| `assets/img/` | vitrines des démos (ordinateur et téléphone) et image de partage |
| `assets/search-index.json` | index de la recherche de la page 404 (généré) |
| `demos/<démo>/` | six démos interactives (restaurant, coiffeur, photographe, gîte, club, artisan) : une page, un `style.css`, un `app.js` chacune, socle commun dans `demos/shared/`, polices dans `demos/fonts/`. Aucune ressource externe |
| `club-demo.html`, `btp-demo.html` | anciennes adresses des démos, redirigent vers `/demos/club/` et `/demos/btp/` |

## Réglages

| Où | Quoi |
| --- | --- |
| `tools/site.config.json` | numéro public, lien de prise de rendez-vous, liens officiels, fiche Google, date de mise à jour |
| `REPLY_DELAY` (haut de `assets/studio.js`) | délai annoncé après l'envoi ; vide : aucune promesse de délai |
| `CONTACT_ENDPOINT` (haut de `assets/studio.js`) | adresse du service qui reçoit les demandes ; vide : le formulaire invite à appeler |

La photo est cherchée dans `assets/img/gabin.webp` (dépôt), sinon dans `assets/img/gabin.jpg` (déposée sur le serveur, gardée par `deploy.sh`) ; sans photo, le logo la remplace.

Le formulaire ne demande qu'un nom et un numéro ; il envoie des valeurs connues du service pour l'activité, le besoin et le délai. Les notes « En clair » des CGV (`tools/pages/papiers.mjs`) résument quelques articles : si les CGV changent, elles doivent suivre.

## Déployer

Sur le serveur, en root : `curl -fsSL https://raw.githubusercontent.com/gabinlsc/glsc-studio/main/deploy.sh | sudo bash` (ajouter `-s -- <branche>` pour une autre branche). Le script lit le dossier du site dans nginx, sauvegarde l'existant dans `/var/backups/glsc`, vérifie que le site répond et revient en arrière sinon.

## Offre et prix

Un seul abonnement affiché, avec une variante boutique, un an minimum. Les prix, la durée, le nombre de pages et le temps de modification viennent d'un seul fichier : `tools/content/offres.mjs`. `node tools/build-site.mjs` les reporte partout (jetons `{{site}}`, `{{boutique}}`…), conditions de vente et données structurées comprises. Pour changer un prix : modifier ce fichier, relancer le build, puis `node tools/build-brand.mjs partage` pour l'image de partage. Les vidéos de `promo/` affichent le prix : les refaire aussi.

## Pages de contenu et référencement

`node tools/build-site.mjs` régénère toutes les pages, le plan du site (`sitemap.xml`) et l'index de recherche.
`node tools/check-links.mjs` vérifie les liens internes, les ancres et les icônes de toutes les pages.
Pour la fiche Google, voir `docs/google-business-profile.md`.

## Vérifications

`npm ci --ignore-scripts` puis :

| Commande | Ce qu'elle contrôle |
| --- | --- |
| `npm run check` | pages générées à jour, liens et ancres, référencement (titres, descriptions, canoniques, JSON-LD), budget de poids |
| `npm test` | parcours dans Chromium (onglets, prix, formulaire, démos, suivi, marque, 404), politique CSP de production, accessibilité (axe-core) |
| `npm run lighthouse` | scores Lighthouse mobile ≥ 90 (performance) et ≥ 95 (accessibilité, bonnes pratiques, SEO) |

Le tout tourne aussi sur chaque PR (`.github/workflows/check.yml`). Si Chromium n'est pas celui de Playwright, indiquer son chemin dans `CHROMIUM_PATH`.

## Sécurité du serveur

`deploy/studio-security.conf` contient les en-têtes (CSP stricte, HSTS, Permissions-Policy…) et les règles de cache. `deploy.sh` l'installe dans `/etc/nginx/snippets/` et indique la ligne à ajouter dans le bloc `server` de nginx (`include snippets/studio-security.conf;`) : il ne modifie jamais la configuration nginx tout seul.

## Régénérer les images et les polices

`python3 tools/build-assets.py fonts | thumbs <dossier de captures> | brand` (Pillow, fonttools, brotli ; les captures des démos sont faites avec Chromium). Image de partage : `node tools/build-brand.mjs partage`. Le site, lui, n'a besoin d'aucun outil.

## Démos

- Contenu de la liste : `tools/content/demos.mjs`. La page `/demos/` et l'accueil sont régénérés par `node tools/build-site.mjs`.
- Chaque démo a son propre univers (couleurs, lettres, mise en page) : ne pas les rapprocher. Photos Unsplash : `bash tools/build-demo-photos.sh`, puis `python3 tools/build-demo-avant.py` pour la façade « avant » de l'artisan ; vitrines (ordinateur et téléphone) : `CHROMIUM_PATH=… node tools/build-demo-thumbs.mjs`.
- Chaque démo est fictive, `noindex`, sans requête externe ni script en ligne (elle passe sous la CSP de production) ; ses formulaires sont simulés.
- Tests : `tests/demos.mjs` (parcours de chaque démo), `tests/csp.mjs` et `tests/a11y.mjs` (toutes les démos).

## Centre de marque

- `/marque/` : centre de marque (page `noindex`), généré par `tools/build-site.mjs` ; styles `assets/brand.css`, script `assets/brand.js`.
- Kit : `node tools/build-brand.mjs` régénère `assets/brand/` (SVG dessinés en courbes à partir d'Inter Display, PNG via Chromium, archive `.zip`).
- Tests : `tests/marque.mjs`.
