// Les textes légaux. Leur contenu est dans tools/content/papiers/*.html et n'est jamais réécrit ici : seuls les prix ({{site}}…), le sommaire et les notes « En clair » s'y ajoutent.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, page } from '../gabarit.mjs';
import { T } from '../content/offres.mjs';

const PAPIERS = [
  { fichier: 'mentions-legales', onglet: 'Mentions légales', titre: 'Mentions légales', search: ['légal', 'rgpd', 'cookies', 'éditeur', 'hébergeur'], maj: '1er janvier 2027',
    desc: 'Mentions légales du site StudioGLSC : éditeur, hébergeur, propriété intellectuelle, données personnelles et coordonnées de contact.', ogDesc: 'Mentions légales du site StudioGLSC : éditeur, hébergeur, propriété intellectuelle, données personnelles et contact.' },
  { fichier: 'cgv', onglet: 'Conditions de vente', titre: 'Conditions générales de vente', search: ['cgv', 'conditions', 'vente', 'rétractation', 'garantie'], maj: '1er janvier 2027',
    desc: 'Conditions générales de vente de StudioGLSC, réservées aux professionnels : abonnement, prix, paiement, durée, hébergement, garanties et litiges.',
    ogDesc: 'Abonnement, prix, paiement, durée, hébergement, garanties et litiges, pour les clients professionnels.',
    // Résumés en marge, repérés par l'identifiant de l'article. Si l'article change, relire sa note.
    clair: {
      prestations: `Tout est compris, avec ${T.minutes} minutes de petites modifications par mois. Au-delà, ${T.heure} de l’heure, sur devis accepté.`,
      commande: 'Le devis est gratuit. Vous signez, vous payez le premier mois, et je commence.',
      livraison: 'Le délai est écrit sur le devis. Il part quand j’ai vos textes, vos photos et votre accord.',
      propriete: 'Après la première année, le site et le nom de domaine sont à vous.',
      hebergement: 'Un an minimum. Ensuite, vous arrêtez par e-mail, à la fin du mois payé.',
    } },
  { fichier: 'cgu', onglet: 'Conditions d’utilisation', titre: 'Conditions générales d’utilisation', search: ['cgu', 'conditions', 'utilisation'], maj: '23 octobre 2026',
    desc: 'Conditions générales d’utilisation du site StudioGLSC : accès au site, propriété intellectuelle, engagements et limitation de responsabilité.', ogDesc: 'Accès au site, propriété intellectuelle, engagements des parties et limitation de responsabilité.' },
];

export function papiers() {
  for (const p of PAPIERS) {
    const source = readFileSync(join(ROOT, 'tools/content/papiers', p.fichier + '.html'), 'utf8');
    const chapeau = /<!-- chapeau : ([\s\S]*?) -->/.exec(source)[1];
    const texte = source.replace(/<!-- chapeau[\s\S]*?-->\n/, '').replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!T[k]) throw new Error(`${p.fichier} : prix inconnu ${m}`); return T[k].replace(/\u00a0/g, '&nbsp;'); });
    const articles = texte.split(/(?=<h2 id=")/).filter((a) => a.trim()).map((html) => ({ html, id: /^<h2 id="([^"]+)"/.exec(html)?.[1], titre: /^<h2[^>]*>(.*?)<\/h2>/.exec(html)?.[1].replace(/^\d+\. /, '') }));
    const inconnus = Object.keys(p.clair || {}).filter((id) => !articles.some((a) => a.id === id));
    if (inconnus.length) throw new Error(`${p.fichier} : note « En clair » sans article (${inconnus})`);
    const note = (a) => (p.clair?.[a.id] ? `<p class="clair"><strong>En clair</strong>${p.clair[a.id]}</p>` : '');
    page({
      path: `/${p.fichier}.html`, title: `${p.titre} · StudioGLSC`, desc: p.desc, ogDesc: p.ogDesc, search: p.search, classe: 'simple', styles: ['/legal.css'],
      corps: `<div class="wrap centre"><nav class="papiers" aria-label="Documents légaux">${PAPIERS.map((x) => `<a href="/${x.fichier}.html"${x === p ? ' aria-current="page"' : ''}>${x.onglet}</a>`).join('')}</nav><h1>${p.titre}</h1><p class="maj discret">Mise à jour : ${p.maj}.</p>
<div class="feuille loi"><details><summary>Les ${articles.length} articles</summary><ol>${articles.map((a) => `<li><a href="#${a.id}">${a.titre}</a></li>`).join('')}</ol></details>
<section><p>${chapeau}</p>${p.clair ? '<p>Les encadrés « En clair » résument l’article. Seul le texte complet fait foi.</p>' : ''}</section>
${articles.map((a) => `<section>${note(a)}${a.html.trim()}</section>`).join('\n')}</div></div>`,
    });
  }
}
