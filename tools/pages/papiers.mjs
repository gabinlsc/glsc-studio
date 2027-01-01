// Les textes légaux. Leur contenu est dans tools/content/papiers/*.html et n'est jamais réécrit ici : seuls le sommaire, les onglets et les notes « En clair » s'y ajoutent.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, page } from '../gabarit.mjs';
import { cgvPrestations, cgvSerenite } from '../offres-html.mjs';

const PAPIERS = [
  { fichier: 'cgv', onglet: 'Conditions de vente', titre: 'Conditions générales de vente', search: ['cgv', 'conditions', 'vente', 'rétractation', 'garantie'], maj: '23 octobre 2026',
    desc: 'Conditions générales de vente de StudioGLSC, réservées aux professionnels : prestations, tarifs, paiement, délais, hébergement, garanties et règlement des litiges.',
    ogDesc: 'Prestations de création de site, tarifs, paiement, délais de livraison, hébergement, garanties et règlement des litiges, pour les clients professionnels.',
    // Résumés en marge, repérés par l'identifiant de l'article. Si l'article change, relire sa note.
    clair: {
      commande: 'Le devis est gratuit. Vous payez un acompte de 50 %, ou tout d’un coup, et on démarre.',
      livraison: 'Les 48 heures ouvrées partent quand j’ai vos textes, vos photos, votre accord écrit et l’acompte.',
      propriete: 'Une fois tout payé, le design, les textes et le code sont à vous. Le nom de domaine aussi.',
      hebergement: 'L’abonnement est facultatif et s’arrête quand vous voulez.',
    } },
  { fichier: 'cgu', onglet: 'Conditions d’utilisation', titre: 'Conditions générales d’utilisation', search: ['cgu', 'conditions', 'utilisation'], maj: '23 octobre 2026',
    desc: 'Conditions générales d’utilisation du site StudioGLSC : accès au site, propriété intellectuelle, engagements et limitation de responsabilité.', ogDesc: 'Accès au site, propriété intellectuelle, engagements des parties et limitation de responsabilité.' },
  { fichier: 'mentions-legales', onglet: 'Mentions légales', titre: 'Mentions légales', search: ['légal', 'rgpd', 'cookies', 'éditeur', 'hébergeur'], maj: '23 octobre 2026',
    desc: 'Mentions légales du site StudioGLSC : éditeur, hébergeur, propriété intellectuelle, données personnelles et coordonnées de contact.', ogDesc: 'Mentions légales du site StudioGLSC : éditeur, hébergeur, propriété intellectuelle, données personnelles et contact.' },
];

export function papiers() {
  for (const p of PAPIERS) {
    const source = readFileSync(join(ROOT, 'tools/content/papiers', p.fichier + '.html'), 'utf8');
    const chapeau = /<!-- chapeau : ([\s\S]*?) -->/.exec(source)[1];
    const texte = source.replace(/<!-- chapeau[\s\S]*?-->\n/, '').replace('<!--@cgv-prestations-->', () => cgvPrestations()).replace('<!--@cgv-serenite-->', () => cgvSerenite());
    const articles = texte.split(/(?=<h2 id=")/).filter((a) => a.trim()).map((html) => ({ html, id: /^<h2 id="([^"]+)"/.exec(html)?.[1], titre: /^<h2[^>]*>(.*?)<\/h2>/.exec(html)?.[1].replace(/^\d+\. /, '') }));
    const inconnus = Object.keys(p.clair || {}).filter((id) => !articles.some((a) => a.id === id));
    if (inconnus.length) throw new Error(`${p.fichier} : note « En clair » sans article (${inconnus})`);
    const note = (a) => (p.clair?.[a.id] ? `<p class="clair"><strong>En clair</strong>${p.clair[a.id]}</p>` : '');
    page({
      path: `/${p.fichier}.html`, title: `${p.titre} · StudioGLSC`, desc: p.desc, ogDesc: p.ogDesc, search: p.search, classe: 'simple', styles: ['/legal.css', '/assets/simple.css'], finDePage: { seul: true },
      corps: `<section class="haut"><div class="wrap ouverture"><nav class="puces onglets" aria-label="Documents légaux">${PAPIERS.map((x) => `<a href="/${x.fichier}.html"${x === p ? ' aria-current="page"' : ''}>${x.onglet}</a>`).join('')}</nav><h1>${p.titre}</h1><p class="chapeau">${chapeau}</p><p class="maj">${p.clair ? 'En marge, ce que ça veut dire. Seul le texte complet fait foi. ' : ''}Dernière mise à jour : ${p.maj}.</p></div></section>
<div class="wrap loi"><details class="plan-loi" open><summary>Les ${articles.length} articles</summary><ol>${articles.map((a) => `<li><a href="#${a.id}">${a.titre}</a></li>`).join('')}</ol></details>
<div class="legal-body">${articles.map((a) => `<section${note(a) ? ' class="annote"' : ''}><div>${a.html.trim()}</div>${note(a)}</section>`).join('\n')}</div></div>`,
    });
  }
}
