// /a-propos/ : qui je suis. Les quatre objets du comptoir s'expliquent au clic (assets/pages.js).
import * as D from '../dessins.mjs';
import { ORIGIN, PHOTO, fil, orgRef, page } from '../gabarit.mjs';
import { T } from '../content/offres.mjs';

const OBJETS = [
  ['Le téléphone', 'Un seul interlocuteur', '<p>Je conçois et je réalise moi-même chaque site. Vous n’avez pas à expliquer votre projet à plusieurs personnes. On s’appelle, on s’écrit sur WhatsApp ou par e-mail, comme vous préférez.</p>'],
  ['Le devis', 'Un cadre clair avant de commencer', '<p>Le premier échange est gratuit. Le devis précise le contenu, le prix, les délais et le paiement. Il est valable 30 jours et ne vous engage à rien.</p>'],
  ['Les clés', 'Un site qui vous appartient', '<p>Une fois payé, le site et son code sont à vous. Les abonnements Sérénité sont des options, résiliables à tout moment.</p>'],
  ['La manette', 'Ce que je fais le soir', '<p>Des jeux multijoueur en temps réel, des outils pour mon serveur, et ce studio. Vous pouvez essayer <a href="https://games.glsc.fr" rel="noopener">ma salle de jeux</a>, lire <a href="https://github.com/gabinlsc" rel="noopener">mon code sur GitHub</a> ou voir <a href="https://glsc.fr" rel="noopener">mon portfolio</a>.</p>'],
];
const objet = ({ x, w, d }, i) => `<g class="objet" aria-label="${OBJETS[i][0]} : ${OBJETS[i][1]}"><rect x="${x - 14}" y="150" width="${w + 28}" height="160" fill="transparent"/><g class="prend">${d.replace('@@PRIX@@', D.etiquettePrix(T.express))}</g><path class="souligne" d="M${x} 332h${w}"/></g>`;

export function moi() {
  page({
    path: '/a-propos/', title: 'À propos de StudioGLSC et de Gabin Lescoat', scripts: ['/assets/pages.js'], search: ['qui', 'gabin', 'lescoat', 'contact', 'studio'],
    desc: 'StudioGLSC est le studio web indépendant de Gabin Lescoat : sites vitrines clairs et rapides pour artisans, commerçants et indépendants en Bretagne.',
    jsonld: [fil([['Accueil', '/'], ['Qui je suis', '/a-propos/']]), { '@type': 'AboutPage', name: 'À propos de StudioGLSC', url: ORIGIN + '/a-propos/', mainEntity: { '@type': 'Person', name: 'Gabin Lescoat', url: 'https://glsc.fr/', worksFor: orgRef } }],
    corps: `<section class="haut"><div class="wrap duo moi"><div class="texte"><h1>Vous parlez à la personne qui crée votre site.</h1><p class="chapeau">Je m’appelle Gabin Lescoat. Je suis développeur, en Bachelor Développement Informatique à Rennes, en alternance. StudioGLSC, c’est mon studio : des sites clairs et rapides pour les artisans, commerçants et indépendants de Bretagne.</p></div><div class="cadre"><img src="${PHOTO}" width="480" height="600" alt="Portrait de Gabin Lescoat" data-fallback="G"></div></div><div class="sol"></div></section>
<section class="sur-comptoir"><div class="wrap"><h2>Sur mon comptoir</h2><div class="etabli"><svg class="objets" viewBox="30 130 800 210" role="group" aria-label="Quatre objets sur un comptoir">${D.OBJETS.map(objet).join('')}</svg><div aria-live="polite">${OBJETS.map(([, titre, texte], i) => `<div class="explication${i ? '' : ' vue'}"><h3>${titre}</h3>${texte}</div>`).join('')}</div></div></div>
<div class="plan-de-travail"></div><div class="meuble"><div class="wrap duo"><p class="dit large">Beaucoup de petites entreprises ont besoin d’un site. Peu ont accès à quelqu’un qui prend le temps de les écouter.</p><p>Si votre projet demande autre chose que ce que je maîtrise, je vous le dis dès le premier échange. Et pour juger sur pièces : <a href="/demos/">les démos</a> sont fictives, mais c’est bien moi qui les ai faites.</p></div></div></section>`,
    finDePage: { titre: 'On s’appelle ?', encre: true },
  });
}
