// /sites-pour/ : une page par métier (textes : tools/content/metiers.mjs). La page d'entrée est celle du métier qui n'est pas dans la liste.
import { esc, questions } from '../html.mjs';
import * as D from '../dessins.mjs';
import { faqLd, fil, orgRef, page } from '../gabarit.mjs';

// Le téléphone : six zones, dans l'ordre des six choses à montrer.
const ZONES = [[26, 150], [188, 58], [258, 120], [390, 70], [472, 60], [544, 36]];
const TELEPHONE = `<svg class="telephone" viewBox="0 0 300 610" aria-hidden="true"><rect x="6" y="6" width="288" height="598" rx="34" fill="#FFFFFF" stroke="#0B1220" stroke-width="10"/>${ZONES.map(([y, h], i) => `<rect class="zone${i ? '' : ' vue'}" x="22" y="${y}" width="256" height="${h}" rx="8"/>`).join('')}</svg>`;

const corps = (m, METIERS, { index }) => `<section class="haut metier"><div class="wrap ouverture-basse">
<nav class="puces" aria-label="Choisir un métier">${METIERS.map((x) => `<a href="/sites-pour/${x.slug}/"${x === m ? ' aria-current="page"' : ''}>${esc(x.name)}</a>`).join('')}<a href="/sites-pour/"${index ? ' aria-current="page"' : ''}>Un autre métier</a></nav>
<div class="duo bas"><div class="large texte"><h1${index ? ' id="titre-metier"' : ''}>${esc(m.title)}</h1>${index ? '<div class="champ"><label for="autre-metier">Votre activité</label><input class="saisie" id="autre-metier" type="text" maxlength="40" autocomplete="off" placeholder="fabricant de voiles"></div>' : ''}<p class="chapeau">${esc(m.lead)}</p></div>
<div><h2>Ce qu’ils cherchent en arrivant</h2><ul class="bulles">${m.searches.map((s) => `<li>${esc(s)}</li>`).join('')}</ul><div class="gens" aria-hidden="true">${[D.NOAM, D.YANN, D.LEA].map((p) => `<span>${D.personnage(p)}</span>`).join('')}</div></div></div></div><div class="sol"></div></section>
<section class="section wrap duo centre">${TELEPHONE}<div class="large"><h2>Six choses à mettre en vitrine.</h2><div class="vitrines">${m.must.map(([t, p], i) => `<details${i ? '' : ' open'}><summary>${esc(t)}</summary><p>${esc(p)}</p></details>`).join('')}</div></div></section>
<section class="sombre"><div class="wrap duo"><h2>Et ce qu’on laisse à la cave.</h2><ul class="cave large">${m.avoid.map((a) => `<li>${D.CROIX}<span>${esc(a)}</span></li>`).join('')}</ul></div></section>
<section class="pale"><div class="wrap duo"><div><h2>Quelle taille de boutique ?</h2><p class="fit">${esc(m.fit)}</p><a class="btn btn-bleu" href="/#offres">Calculer mon prix</a></div><div>${questions(m.faq)}</div></div></section>`;

export function metiers(METIERS, AUTRE, ARTICLES, prixExpress) {
  for (const m of METIERS) {
    const path = `/sites-pour/${m.slug}/`;
    const aussi = m.related.map((s) => ARTICLES.find((a) => a.slug === s)).filter(Boolean).map((a) => [`/blog/${a.slug}/`, a.title, a.desc])
      .concat(m.related.map((s) => METIERS.find((x) => x.slug === s)).filter(Boolean).map((x) => [`/sites-pour/${x.slug}/`, `Site pour ${x.name[0].toLowerCase() + x.name.slice(1)}`, x.short]));
    page({
      path, title: m.title, desc: m.desc, scripts: ['/assets/pages.js'], search: [m.name, m.short, 'site', 'web', 'devis'],
      jsonld: [fil([['Accueil', '/'], ['Sites par métier', '/sites-pour/'], [m.name, path]]), faqLd(m.faq), { '@type': 'Service', name: m.title, serviceType: 'Création de site vitrine', provider: orgRef, areaServed: 'Bretagne', offers: { '@type': 'Offer', name: 'Express', price: String(prixExpress), priceCurrency: 'EUR' } }],
      corps: corps(m, METIERS, {}) + `
<section class="section wrap"><h2>À lire aussi</h2><div class="portes">${aussi.map(([h, t, d]) => `<a href="${h}"><strong>${esc(t)}</strong><span>${esc(d)}</span></a>`).join('')}</div></section>`,
    });
  }
  page({
    path: '/sites-pour/', title: 'Sites vitrines par métier', scripts: ['/assets/pages.js'], search: ['métier', 'activité', 'secteur'],
    desc: 'Sites vitrines pour artisans, commerçants, restaurateurs, professionnels de santé, salons de beauté et associations en Bretagne.',
    jsonld: [fil([['Accueil', '/'], ['Sites par métier', '/sites-pour/']]), faqLd(AUTRE.faq)],
    corps: corps(AUTRE, METIERS, { index: true }) + `
<section class="section wrap"><h2>Ou un métier de la liste</h2><div class="portes">${METIERS.map((m) => `<a href="/sites-pour/${m.slug}/"><strong>${esc(m.name)}</strong><span>${esc(m.short)}</span></a>`).join('')}</div></section>`,
  });
}
