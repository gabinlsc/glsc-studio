// /sites-pour/ : la liste des métiers, puis une page par métier (textes : tools/content/metiers.mjs).
import { esc, questions } from '../html.mjs';
import { ABO } from '../content/offres.mjs';
import { appeler, faqLd, fil, lignePrix, orgRef, page } from '../gabarit.mjs';

export function metiers(METIERS, ARTICLES) {
  const racine = [['Accueil', '/'], ['Sites par métier', '/sites-pour/']];
  for (const m of METIERS) {
    const path = `/sites-pour/${m.slug}/`, lire = m.related.map((s) => { const a = ARTICLES.find((x) => x.slug === s); if (!a) throw new Error(`article inconnu : ${s}`); return a; });
    page({
      path, title: m.title, desc: m.desc.replace(/\u00a0/g, ' '), search: [m.name, m.short, 'site', 'internet', 'web'],
      jsonld: [fil([...racine, [m.name, path]]), faqLd(m.faq), { '@type': 'Service', name: m.title, serviceType: 'Création de site internet', provider: orgRef, areaServed: 'Bretagne', offers: { '@type': 'Offer', priceSpecification: { '@type': 'UnitPriceSpecification', price: String(ABO.site), priceCurrency: 'EUR', unitCode: 'MON' } } }],
      corps: `<div class="wrap centre"><h1>${esc(m.h1)}</h1><p class="sous">${esc(m.short)}.</p>${lignePrix}
<section class="feuille"><h2>Sur votre site</h2><ul class="points">${m.points.map(([t, p]) => `<li><strong>${esc(t)}</strong>${esc(p)}</li>`).join('')}</ul></section>
<section class="feuille"><h2>Questions</h2>${questions(m.faq)}</section>
<ul class="cartes"><li><a href="/demos/">Voir les démos</a></li>${lire.map((a) => `<li><a href="/blog/${a.slug}/">${esc(a.title)}</a></li>`).join('')}</ul></div>`,
    });
  }
  page({
    path: '/sites-pour/', title: 'Sites internet par métier', search: ['métier', 'activité', 'secteur'], jsonld: [fil(racine)],
    desc: 'Sites internet pour artisans, commerçants, restaurants, professionnels de santé, salons de coiffure et associations en Bretagne.',
    corps: `<div class="wrap centre"><h1>Votre métier</h1><ul class="cartes">${METIERS.map((m) => `<li><a href="/sites-pour/${m.slug}/">${esc(m.name)}</a></li>`).join('')}</ul>
<p class="sous appel">Un autre métier ? Je fais aussi.</p><p class="appel">${appeler}</p></div>`,
  });
}
