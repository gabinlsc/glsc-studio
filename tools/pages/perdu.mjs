// /404.html : le bout de la rue. La recherche (assets/notfound.js) lit assets/search-index.json.
import { BOUT_DE_RUE } from '../dessins.mjs';
import { page } from '../gabarit.mjs';

export const perdu = () => page({
  path: '/404.html', title: 'Page introuvable', desc: 'Cette page n’existe pas, ou plus.', robots: 'noindex,follow', classe: 'perdu', styles: ['/assets/notfound.css'], scripts: ['/assets/notfound.js'], finDePage: null,
  corps: `<div class="ciel-perdu" aria-hidden="true">${BOUT_DE_RUE}</div><div class="wrap bout"><h1>Vous êtes au bout de la rue.</h1><p class="chapeau">Cette page n’existe pas, ou plus. Le phare vous ramène.</p><p class="rangee"><a class="btn btn-blanc" href="/">Revenir à la rue</a><a href="/#offres">Voir les tarifs</a></p>
<form id="nf-search" role="search" hidden><label for="nf-q">Chercher une page du site</label><input class="saisie" id="nf-q" type="search" placeholder="tarifs, plombier, Lorient" autocomplete="off"><p id="nf-hint" aria-live="polite"></p><div class="nf-results" id="nf-results"></div></form></div>`,
});
