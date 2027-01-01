// /creation-site-web/ : la liste des villes, puis une page par ville (textes : tools/content/villes.mjs).
import { esc, questions } from '../html.mjs';
import { T } from '../content/offres.mjs';
import { appeler, faqLd, fil, lignePrix, orgRef, page } from '../gabarit.mjs';

const COMMUNES = [
  ['Faut-il se voir ?', 'Non. Tout se fait par téléphone, par WhatsApp ou par e-mail.'],
  ['Le site est-il à moi ?', 'Oui, après la première année. Vous gardez le site et le nom de domaine, même si vous arrêtez.'],
];
export function villes(VILLES) {
  const racine = [['Accueil', '/'], ['Sites par ville', '/creation-site-web/']];
  for (const v of VILLES) {
    const path = `/creation-site-web/${v.slug}/`, faq = [v.faq, ...COMMUNES];
    page({
      path, title: `Création de sites internet à ${v.name}`, search: [v.name, v.dept, 'ville', 'site', 'internet', 'web'],
      desc: `Création de sites internet à ${v.name} (${v.dept}) pour artisans, commerçants et associations. ${T.site} par mois, un an minimum.`.replace(/\u00a0/g, ' '),
      jsonld: [fil([...racine, [v.name, path]]), faqLd(faq), { ...orgRef, areaServed: { '@type': 'City', name: v.name, containedInPlace: { '@type': 'AdministrativeArea', name: v.dept } } }],
      corps: `<div class="wrap centre"><h1>Création de sites internet à ${esc(v.name)}</h1><p class="sous">Artisans, commerçants, associations.</p>${lignePrix}
<div class="duo"><section class="feuille"><h2>À ${esc(v.name)}</h2>${v.local.map((p) => `<p>${esc(p)}</p>`).join('')}</section><section class="feuille"><h2>Questions</h2>${questions(faq)}</section></div>
<ul class="cartes"><li><a href="/demos/">Voir les démos</a></li><li><a href="/sites-pour/">Par métier</a></li><li><a href="/creation-site-web/">Autres villes</a></li></ul></div>`,
    });
  }
  page({
    path: '/creation-site-web/', title: 'Création de sites internet en Bretagne', search: ['bretagne', 'ville', 'zone'], jsonld: [fil(racine), faqLd(COMMUNES)],
    desc: 'Création de sites internet à Rennes, Lorient, Vannes, Quimper, Brest, Saint-Brieuc et partout en Bretagne, pour artisans, commerçants et associations.',
    corps: `<div class="wrap centre"><h1>Votre ville</h1><ul class="cartes">${VILLES.map((v) => `<li><a href="/creation-site-web/${v.slug}/">${esc(v.name)}</a></li>`).join('')}</ul>
<p class="sous appel">Vous êtes ailleurs en Bretagne ? Même prix.</p><p class="appel">${appeler}</p></div>`,
  });
}
