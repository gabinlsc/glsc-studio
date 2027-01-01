// /blog/ : la liste des conseils et les articles (textes : tools/content/blog.mjs).
import { dateFr, esc, slugify } from '../html.mjs';
import { ORIGIN, fil, orgRef, page } from '../gabarit.mjs';

export function journal(ARTICLES, METIERS) {
  const accueil = [['Accueil', '/'], ['Conseils', '/blog/']];
  page({
    path: '/blog/', title: 'Conseils pour votre site internet', search: ['blog', 'journal', 'conseils', 'article'],
    desc: 'Prix, contenu, mentions légales, vitesse : des conseils simples pour les artisans, commerçants et associations qui veulent un site internet.',
    jsonld: [fil(accueil), { '@type': 'Blog', name: 'Conseils de StudioGLSC', url: ORIGIN + '/blog/' }],
    corps: `<div class="wrap centre"><h1>Conseils</h1><ul class="cartes">${ARTICLES.map((a) => `<li><a href="/blog/${a.slug}/">${esc(a.title)}</a></li>`).join('')}</ul></div>`,
  });
  for (const a of ARTICLES) {
    const path = `/blog/${a.slug}/`, maj = a.maj || a.date;
    const texte = a.sections.map((s) => `<h2 id="${slugify(s.h)}">${esc(s.h)}</h2>${(s.p || []).map((p) => `<p>${esc(p)}</p>`).join('')}${s.ul ? `<ul>${s.ul.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>` : ''}`).join('\n');
    const aussi = a.related.map((s) => { const x = ARTICLES.find((o) => o.slug === s), m = METIERS.find((o) => o.slug === s); if (!x && !m) throw new Error(`lien inconnu : ${s}`); return x ? [`/blog/${s}/`, x.title] : [`/sites-pour/${s}/`, m.h1]; });
    page({
      path, title: a.title, desc: a.desc, type: 'article', search: [a.tag, a.title, 'article', 'conseil'],
      jsonld: [fil([...accueil, [a.title, path]]), { '@type': 'Article', headline: a.title, description: a.desc, datePublished: a.date, dateModified: maj, inLanguage: 'fr-FR', author: { '@type': 'Person', name: 'Gabin Lescoat', url: 'https://glsc.fr/' }, publisher: orgRef, mainEntityOfPage: ORIGIN + path, image: ORIGIN + '/assets/img/og.png' }],
      corps: `<div class="wrap"><article class="feuille lecture"><h1>${esc(a.title)}</h1><p class="signature discret">Gabin Lescoat, le <time datetime="${maj}">${dateFr(maj)}</time></p><p>${esc(a.lead)}</p>
${texte}</article>
<nav class="lecture" aria-label="À lire aussi"><ul class="cartes">${aussi.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}<li><a href="/blog/">Tous les conseils</a></li></ul></nav></div>`,
    });
  }
}
