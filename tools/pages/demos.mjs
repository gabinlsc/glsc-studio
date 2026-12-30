// /demos/ : les six boutiques. Chaque enseigne ouvre sa devanture (assets/pages.js) ; sans JavaScript, les six se suivent.
import { esc } from '../html.mjs';
import * as D from '../dessins.mjs';
import { fil, page } from '../gabarit.mjs';

const devanture = (d, i) => `<article class="demo${i ? '' : ' vue'}" id="${d.slug}">
  <div class="haut boutiques"><div class="wrap">${D.AVANT_TOIT}
    <div class="magasin"><h2 class="e-${d.slug}">${esc(d.name)}</h2><div class="devantures">
      <a href="/demos/${d.slug}/" aria-label="Entrer dans le site ${esc(d.name)}"><img src="/assets/img/demo-${d.slug}.webp" width="960" height="600"${i ? ' loading="lazy"' : ''} alt="${esc(d.alt)}"></a>
      <a href="/demos/${d.slug}/" tabindex="-1" aria-hidden="true"><img src="/assets/img/demo-${d.slug}-mobile.webp" width="390" height="844"${i ? ' loading="lazy"' : ''} alt=""></a>
    </div></div></div></div>
  <div class="bitume-demo"><div class="wrap essais"><div><p>${esc(d.sector)}. ${esc(d.blurb)}</p><h3>À essayer</h3><ul>${d.tries.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div><a class="btn btn-blanc" href="/demos/${d.slug}/">Entrer dans le site</a></div></div>
</article>`;

export function demos(liste) {
  page({
    path: '/demos/', title: 'Démos de sites web par métier', scripts: ['/assets/pages.js'], jsonld: [fil([['Accueil', '/'], ['Démos', '/demos/']])],
    desc: 'Six démos interactives de sites vitrines : restaurant, coiffeur, photographe, gîte, club, artisan du bâtiment. Carte, réservation, calendrier, billetterie, estimation.',
    search: ['démo', 'exemples', 'réalisations', 'restaurant', 'coiffeur', 'photographe', 'gîte', 'club', 'artisan'],
    corps: `<section class="haut"><div class="wrap ouverture"><h1>Poussez les portes.</h1><p class="chapeau">Six commerces inventés, six sites qui marchent. Réservez, cherchez une date, cliquez partout : vous ne pouvez rien casser.</p>
<nav class="enseignes" aria-label="Choisir un commerce">${liste.map((d, i) => `<a class="e-${d.slug}" href="#${d.slug}"${i ? '' : ' aria-current="true"'}>${esc(d.name)}</a>`).join('')}</nav></div></section>
${liste.map(devanture).join('\n')}
<section class="section wrap duo bas"><div class="large"><h2>Votre métier n’est pas dans la rue ?</h2><p class="chapeau">Ces six-là montrent ce que je sais faire, pas tout ce que je peux faire. Écrivez votre activité sur la page d’accueil : une boutique ouvre à votre nom.</p><a class="btn btn-bleu" href="/#accueil">Ouvrir ma boutique</a><p class="discret apres-bouton">Noms, prix et avis fictifs. Les formulaires des démos sont simulés : rien n’est envoyé.</p></div><div class="file" aria-hidden="true">${[{ ...D.LEA, manteau: D.C.bleu, plus: D.SAC }, D.YANN, { ...D.NOAM, manteau: D.C.clair, plus: D.PAIN }].map((p) => `<span>${D.personnage(p)}</span>`).join('')}</div></section>`,
  });
}
