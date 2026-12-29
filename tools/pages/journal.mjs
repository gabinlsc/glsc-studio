// /blog/ : le kiosque et les articles (textes : tools/content/blog.mjs).
import { dateFr, esc, slugify } from '../html.mjs';
import * as D from '../dessins.mjs';
import { ORIGIN, fil, orgRef, page } from '../gabarit.mjs';
import { T } from '../content/offres.mjs';

const mots = (s) => s.split(/\s+/).filter(Boolean).length;
const duree = (a) => Math.max(1, Math.round(mots([a.lead, ...a.sections.flatMap((s) => [s.h, ...(s.p || []), ...(s.ul || [])])].join(' ')) / 200));
const papier = (a, i, une) => `<a class="papier c${i % 6}${une ? ' une' : ''}" href="/blog/${a.slug}/"><span class="bandeau"><strong>${esc(a.tag)}</strong><span>${duree(a)} min</span></span><span class="manchette">${esc(a.title)}</span>${une ? `<span class="accroche-une">${esc(a.lead)}</span>` : ''}</a>`;
const maison = (dessin, prix, nom) => `<div>${dessin}<p><strong>${prix}</strong>${nom}</p></div>`;
const MAISONS = `<div class="maisons">${maison(D.MAISON_EXPRESS, T.express, 'Express')}${maison(D.MAISON_VITRINE, 'dès ' + T.vitrine, 'Vitrine')}${maison(D.MAISON_BOUTIQUE, 'dès ' + T.boutique, 'Boutique')}</div>`;

export function journal(ARTICLES, METIERS) {
  const [une, ...suite] = ARTICLES, accueil = [['Accueil', '/'], ['Journal', '/blog/']];
  page({
    path: '/blog/', title: 'Le journal : conseils pour votre site web', search: ['blog', 'journal', 'conseils', 'article'],
    desc: 'Budget, contenu, mentions légales, vitesse : des conseils simples pour les artisans, commerçants et indépendants qui veulent un site efficace.',
    jsonld: [fil(accueil), { '@type': 'Blog', name: 'Le journal de StudioGLSC', url: ORIGIN + '/blog/' }],
    corps: `<section class="haut"><div class="wrap ouverture duo bas"><h1 class="large">Le journal de la rue.</h1><p class="chapeau">De quoi choisir votre site sans vous faire avoir. Pas de chiffre inventé, pas de promesse.</p></div>
<div class="wrap">${D.STORE}<div class="kiosque"><div class="presentoir">${papier(une, 0, true)}${suite.slice(0, 4).map((a, i) => papier(a, i + 1)).join('')}</div></div></div><div class="sol"></div></section>
<section class="section wrap duo centre">${suite.length > 4 ? `<div class="papiers">${suite.slice(4).map((a, i) => papier(a, i + 5)).join('')}</div>` : ''}<div class="large"><h2>Une question qui n’est pas dans le journal ?</h2><p class="chapeau">Posez-la-moi. Si elle revient souvent, elle deviendra un article.</p><a class="btn btn-bleu" href="mailto:pro@glsc.fr">Poser ma question</a></div></section>`,
  });
  for (const a of ARTICLES) {
    const path = `/blog/${a.slug}/`;
    // `fiche` : numéro de la section à cocher, affichée en marge. Les autres articles y ont leur sommaire.
    const fiche = a.fiche === undefined ? null : a.sections[a.fiche];
    const marge = fiche
      ? `<div class="fiche"><h2 id="${slugify(fiche.h)}">${esc(fiche.h)}</h2>${(fiche.p || []).map((p) => `<p>${esc(p)}</p>`).join('')}<p>Cochez au fur et à mesure.</p>${fiche.ul.map((u) => `<label><input type="checkbox"><span>${esc(u)}</span></label>`).join('')}</div>`
      : `<nav class="sommaire" aria-labelledby="sommaire"><h2 id="sommaire">Dans cet article</h2><ol>${a.sections.map((s) => `<li><a href="#${slugify(s.h)}">${esc(s.h.replace(/^\d+\. /, ''))}</a></li>`).join('')}</ol></nav>`;
    const texte = a.sections.filter((s) => s !== fiche).map((s) => `<h2 id="${slugify(s.h)}">${esc(s.h)}</h2>${(s.p || []).map((p, i) => `<p>${esc(p)}</p>${s.maisons && !i ? MAISONS : ''}`).join('')}${s.ul ? `<ul>${s.ul.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>` : ''}`).join('\n');
    const aussi = a.related.map((s) => { const x = ARTICLES.find((o) => o.slug === s), m = METIERS.find((o) => o.slug === s); return x ? papier(x, ARTICLES.indexOf(x)) : `<a class="papier c0" href="/sites-pour/${m.slug}/"><span class="bandeau"><strong>Métiers</strong></span><span class="manchette">Un site pour ${esc(m.name[0].toLowerCase() + m.name.slice(1))}</span></a>`; }).join('');
    page({
      path, title: a.title, desc: a.desc, type: 'article', search: [a.tag, a.title, 'article', 'conseil'],
      jsonld: [fil([...accueil, [a.title, path]]), { '@type': 'Article', headline: a.title, description: a.desc, datePublished: a.date, dateModified: a.date, inLanguage: 'fr-FR', author: { '@type': 'Person', name: 'Gabin Lescoat', url: 'https://glsc.fr/' }, publisher: orgRef, mainEntityOfPage: ORIGIN + path, image: ORIGIN + '/assets/img/og.png' }],
      corps: `<section class="haut"><div class="wrap titre-article"><p><a href="/blog/">Le journal</a></p><h1>${esc(a.title)}</h1><p class="chapeau">${esc(a.lead)}</p><p class="signature">Gabin Lescoat, le <time datetime="${a.date}">${dateFr(a.date)}</time>. ${duree(a)} minutes de lecture.</p></div></section>
<article class="wrap article"><div class="lecture">${texte}</div><aside class="marge">${marge}</aside></article>
<section class="pale"><div class="wrap"><h2>À lire ensuite</h2><div class="papiers">${aussi}</div></div></section>`,
    });
  }
}
