// /a-propos/ : qui je suis.
import { ORIGIN, PHOTO, appeler, fil, orgRef, page } from '../gabarit.mjs';

export function moi() {
  page({
    path: '/a-propos/', title: 'Qui je suis', search: ['qui', 'gabin', 'lescoat', 'contact', 'studio', 'à propos'],
    desc: 'Gabin Lescoat, développeur à Rennes. Je crée les sites internet de StudioGLSC pour les artisans, commerçants et associations de Bretagne.',
    jsonld: [fil([['Accueil', '/'], ['Qui je suis', '/a-propos/']]), { '@type': 'AboutPage', name: 'Qui je suis', url: ORIGIN + '/a-propos/', mainEntity: { '@type': 'Person', name: 'Gabin Lescoat', url: 'https://glsc.fr/', worksFor: orgRef } }],
    corps: `<div class="wrap centre"><h1>Gabin Lescoat</h1><p class="sous">Développeur à Rennes</p>
<div class="feuille moi"><img src="${PHOTO}" width="320" height="320" alt="Portrait de Gabin Lescoat" data-fallback="G"><div><p>Je crée votre site moi-même. Vous m’avez au téléphone, du premier appel à la mise en ligne, et après.</p><p>Je suis en Bachelor Développement Informatique, en alternance. StudioGLSC est mon entreprise.</p><p>Je fais aussi <a href="https://games.glsc.fr" rel="noopener">des jeux</a>. Tous mes projets sont sur <a href="https://glsc.fr" rel="noopener">glsc.fr</a>.</p></div></div>
<p class="appel">${appeler}</p></div>`,
  });
}
