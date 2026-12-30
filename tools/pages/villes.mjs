// /creation-site-web/ : une page par ville (textes : tools/content/villes.mjs). La page d'entrée s'adresse à tous les autres endroits.
import { esc, questions } from '../html.mjs';
import { PUCE_MAISON, carteBretagne } from '../dessins.mjs';
import { faqLd, fil, orgRef, page } from '../gabarit.mjs';
import { T } from '../content/offres.mjs';

const COMMUNES = [
  ['Combien de temps faut-il pour avoir mon site ?', 'Pour les formules Express et Pack Lancement, la première version est présentée sous 48 h après réception des contenus et validation du périmètre. Les sites Vitrine et les boutiques sont chiffrés sur devis.'],
  ['Le site m’appartient-il ?', 'Oui. Au paiement intégral, vous devenez propriétaire de la conception graphique et du contenu créé pour vous, et les codes sources vous sont cédés. Aucun abonnement n’est imposé.'],
];
const corps = (v, VILLES, { titre, sous, ici }) => `<section class="haut"><div class="wrap ville"><div><h1>${esc(titre)}</h1><p class="dept">${esc(sous)}</p><p class="chapeau">${esc(v.intro)}</p>
<nav class="puces" aria-label="Choisir une ville">${VILLES.map((x) => `<a href="/creation-site-web/${x.slug}/"${x.slug === ici ? ' aria-current="page"' : ''}>${esc(x.name)}</a>`).join('')}</nav>
<p class="rangee"><a class="btn btn-blanc" href="/#contact">Demander un devis gratuit</a>${ici ? '<a class="btn btn-trait" href="/creation-site-web/">Je suis ailleurs</a>' : ''}</p></div><div class="plan">${carteBretagne(VILLES, ici)}</div></div></section>
<section class="section wrap duo"><div class="large"><h2>Ce qui marche ici.</h2><p class="chapeau">${esc(v.local)}</p></div><div><h3>Ceux qui en ont besoin</h3><ul class="lignes">${v.sectors.map((s) => `<li>${PUCE_MAISON}<span>${esc(s)}</span></li>`).join('')}</ul><p class="discret apres-bouton">Votre métier a peut-être sa page : <a href="/sites-pour/">les sites par métier</a>.</p></div></section>
<section class="pale"><div class="wrap duo"><div class="large"><h2>On me demande souvent</h2>${questions([v.faq, ...COMMUNES])}</div><div><p class="gros-prix">${T.express}</p><p>Le même prix à Brest, à Rennes ou dans un hameau. Une page, première version en 48 h après réception de vos contenus.</p><p class="autres-prix">Pack Lancement ${T.pack}, site de plusieurs pages dès ${T.vitrine}, boutique dès ${T.boutique}.</p><a class="btn btn-bleu" href="/#offres">Calculer mon prix</a></div></div></section>`;

export function villes(VILLES, AILLEURS) {
  const racine = ['Création de site web', '/creation-site-web/'], sansInsec = (s) => s.replace(/\u00a0/g, ' ');
  for (const v of VILLES) {
    const path = `/creation-site-web/${v.slug}/`, titre = `Création de site web à ${v.name}`;
    page({
      path, title: titre, search: [v.name, v.dept, 'ville', 'site', 'web'],
      desc: sansInsec(`StudioGLSC crée des sites vitrines et boutiques en ligne pour artisans, commerçants et indépendants à ${v.name}. Express ${T.express}, boutique dès ${T.boutique}.`),
      jsonld: [fil([['Accueil', '/'], racine, [v.name, path]]), faqLd([v.faq, ...COMMUNES]), { ...orgRef, areaServed: { '@type': 'City', name: v.name, containedInPlace: { '@type': 'AdministrativeArea', name: v.dept } } }],
      corps: corps(v, VILLES, { titre, sous: v.dept, ici: v.slug }), finDePage: { titre: `On ouvre la vôtre à ${esc(v.name)} ?` },
    });
  }
  page({
    path: racine[1], title: 'Création de site web en Bretagne', search: ['bretagne', 'ville', 'zone'],
    desc: 'Sites vitrines pour artisans, commerçants et indépendants à Rennes, Lorient, Vannes, Quimper, Brest, Saint-Brieuc et partout ailleurs en Bretagne.',
    jsonld: [fil([['Accueil', '/'], racine]), faqLd([AILLEURS.faq, ...COMMUNES])],
    corps: corps(AILLEURS, VILLES, { titre: 'Création de site web en Bretagne', sous: 'Partout, même loin des grandes villes' }),
  });
}
