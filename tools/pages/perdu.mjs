// /404.html. La recherche (assets/notfound.js) lit assets/search-index.json.
import { page } from '../gabarit.mjs';

export const perdu = () => page({
  path: '/404.html', title: 'Page introuvable', desc: 'Cette page n’existe pas.', robots: 'noindex,follow', scripts: ['/assets/notfound.js'],
  corps: `<div class="wrap centre"><h1>Page introuvable</h1><p class="sous">Cette page n’existe pas, ou plus.</p><p class="appel"><a class="btn btn-bleu grand" href="/">Retour à l’accueil</a></p>
<form id="nf-search" role="search" hidden><label for="nf-q">Chercher sur le site</label><input class="saisie" id="nf-q" type="search" placeholder="prix, plombier, Lorient" autocomplete="off"><p id="nf-hint" aria-live="polite"></p><div class="nf-results" id="nf-results"></div></form></div>`,
});
