// Ce qui se génère depuis tools/content/offres.mjs : les offres en données structurées (accueil) et les tableaux des CGV.
import { GAMMES, PACK, OPTIONS, SERENITE, PARRAINAGE, RATE_H, eur, packValue } from './content/offres.mjs';
import { esc } from './html.mjs';

/** Offres au format schema.org, pour les données structurées de l'accueil. */
export const makesOffer = () => {
  const des = (min, unite) => ({ priceSpecification: { '@type': 'PriceSpecification', minPrice: String(min), priceCurrency: 'EUR', ...(unite ? { unitText: unite } : {}) } });
  const propre = (t) => t.replace(/\u00a0/g, ' ');
  return [
    { name: 'Express', price: String(GAMMES[0].price), priceCurrency: 'EUR', description: 'Site d’une page conçu sur mesure, première version sous 48 h après validation du contenu.' },
    { name: 'Pack Lancement', price: String(PACK.price), priceCurrency: 'EUR', description: 'Site Express, fiche Google Business Profile, kit réseaux sociaux et retouche de 10 photos.' },
    { name: 'Site vitrine multi-pages', ...des(GAMMES[1].price), description: propre(`Sur devis, à partir de ${eur(GAMMES[1].price)}.`) },
    { name: 'Boutique en ligne', ...des(GAMMES[2].price), description: propre(`Catalogue, panier et paiement en ligne. Sur devis, à partir de ${eur(GAMMES[2].price)}.`) },
    { name: 'Abonnement Sérénité', ...des(SERENITE[0].month, 'MON'), description: propre(`Option, en complément d’un site créé par StudioGLSC : hébergement sécurisé, SSL, sauvegardes, puis modifications et suivi. De ${eur(SERENITE[0].month)} à ${eur(SERENITE[2].month)} par mois.`) },
  ].map((o) => ({ '@type': 'Offer', ...o }));
};

// ---- CGV : articles 3 (prestations et prix) et 10 (abonnements) générés depuis les mêmes données
const nb = (s) => String(s).replace(/\u00a0/g, '&nbsp;');
const e = (n) => nb(eur(n));
export function cgvPrestations() {
  const g = GAMMES;
  const rows = [
    [`<strong>${g[0].name}</strong>`, 'Une page : présentation de l\'activité, coordonnées, formulaire de contact relié à la messagerie du client, boutons d\'appel et de messagerie instantanée, design sur mesure adapté au mobile et à l\'ordinateur, deux tours de retouches.', `${e(g[0].price)}<br><span class="art">forfait, TVA non applicable</span>`],
    [`<strong>${PACK.name}</strong>`, `Site ${g[0].name} (une page) et trois options&nbsp;: fiche Google Business Profile optimisée, kit réseaux sociaux (avatar, bannière, trois visuels) et retouche de 10 photos. Deux tours de retouches.`, `${e(PACK.price)}<br><span class="art">forfait, au lieu de ${e(packValue())} à l'unité</span>`],
    [`<strong>${g[1].name}</strong>`, 'Refonte d\'un site existant ou création d\'un site de plusieurs pages (jusqu\'à 10)&nbsp;: pages Services, Réalisations, Tarifs, optimisation du référencement local et de la vitesse de chargement, fiche Google Business Profile optimisée, retouche des photos fournies, trois tours de retouches.', `À partir de ${e(g[1].price)}<br><span class="art">sur devis</span>`],
    [`<strong>${g[2].name}</strong>`, 'Création d\'une boutique en ligne&nbsp;: catalogue de produits, panier, commande et paiement en ligne sécurisé, pages produits adaptées au mobile, saisie des 10 premiers produits, prise en main, trois tours de retouches. Le nombre de produits et les options sont précisés au devis.', `À partir de ${e(g[2].price)}<br><span class="art">sur devis</span>`],
  ];
  const optRows = OPTIONS.map((o) => `<tr><td><strong>${o.name}</strong></td><td>${o.desc}</td><td>${e(o.price)}</td></tr>`).join('\n              ');
  return `<table>
            <thead>
              <tr><th>Offre</th><th>Contenu</th><th>Prix</th></tr>
            </thead>
            <tbody>
              ${rows.map(([a, b, c]) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`).join('\n              ')}
            </tbody>
          </table>
          <h3>3.1. Options à la carte</h3>
          <p>Les options suivantes peuvent être ajoutées à un site créé par StudioGLSC, à l'unité et sur devis ou par simple e-mail&nbsp;:</p>
          <table>
            <thead>
              <tr><th>Option</th><th>Contenu</th><th>Prix</th></tr>
            </thead>
            <tbody>
              ${optRows}
            </tbody>
          </table>
          <h3>3.2. Abonnements Sérénité</h3>
          <p>Les abonnements Sérénité sont décrits à l'article 10. Trois formules sont proposées&nbsp;: ${SERENITE.map((s) => `${s.name} (${e(s.month)}/mois ou ${e(s.year)}/an)`).join(', ')}.</p>
          <h3>3.3. Parrainage</h3>
          <p>Un client de StudioGLSC qui recommande les services à un professionnel (le «&nbsp;filleul&nbsp;») fait bénéficier ce dernier d'une remise de ${e(PARRAINAGE.filleul)} sur le prix de création de son site. Une fois le site du filleul intégralement payé, le client à l'origine de la recommandation (le «&nbsp;parrain&nbsp;») reçoit un crédit de ${e(PARRAINAGE.parrain)}, déduit de sa prochaine facture. Conditions&nbsp;: le filleul doit nommer son parrain avant la validation du devis&nbsp;; la remise et le crédit ne sont ni cumulables avec une autre remise, ni remboursables en espèces&nbsp;; un même client peut bénéficier de ${PARRAINAGE.max} crédits de parrainage au maximum&nbsp;; le parrain et le filleul doivent être deux personnes distinctes, sans lien d'intérêt direct.</p>
          <div class="legal-note">
            <p><strong>Bon à savoir.</strong> Les abonnements sont des options au choix du client&nbsp;: la création d'un site n'impose aucun abonnement, et un abonnement ne peut pas être souscrit seul, mais uniquement en complément d'un site créé par StudioGLSC. Pour les offres «&nbsp;${g[1].name}&nbsp;» et «&nbsp;${g[2].name}&nbsp;», les montants indiqués sont des prix de départ&nbsp;: le prix définitif est fixé par le devis. Le délai de 48&nbsp;h, applicable aux formules ${g[0].name} et ${PACK.name}, est précisé à l'article 6 des présentes conditions.</p>
            <p><strong>Boutique en ligne.</strong> Pour l'offre «&nbsp;${g[2].name}&nbsp;», le client reste l'éditeur de sa boutique et le vendeur de ses produits&nbsp;: il lui appartient de rédiger ses propres conditions générales de vente et mentions légales, et de respecter ses obligations de vendeur à distance. StudioGLSC fournit l'outil et peut conseiller le client, sans se substituer à lui.</p>
          </div>`;
}
export function cgvSerenite() {
  const rows = SERENITE.map((s) => `<tr><td><strong>Sérénité ${s.name}</strong></td><td>${s.includes.join('<br>')}</td><td>${e(s.month)}/mois<br>ou ${e(s.year)}/an</td></tr>`).join('\n              ');
  return `<p>Les abonnements Sérénité sont des options facultatives, sans engagement de durée, qui se souscrivent en complément d'un site créé par StudioGLSC et non de façon isolée. Chaque formule comprend l'hébergement du site, le certificat SSL et les sauvegardes régulières&nbsp;; les formules Plus et Croissance y ajoutent des heures de modifications et un accompagnement, selon le tableau ci-dessous.</p>
          <table>
            <thead>
              <tr><th>Formule</th><th>Contenu</th><th>Prix</th></tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
          <ul>
            <li><strong>Durée</strong>&nbsp;: renouvellement mensuel, ou paiement annuel avec deux mois offerts (soit 10 mois facturés pour 12).</li>
            <li><strong>Heures de modifications</strong>&nbsp;: les heures incluses (1&nbsp;h pour Plus, 3&nbsp;h pour Croissance) sont valables pour le mois en cours et ne sont ni reportables ni remboursables. Toute heure supplémentaire, et toute modification avec la formule Essentiel, est facturée ${e(RATE_H)} de l'heure après accord du client.</li>
            <li><strong>Délai de réponse</strong>&nbsp;: sous 24&nbsp;heures ouvrées pour les formules Plus et Croissance&nbsp;; sans délai garanti pour la formule Essentiel.</li>
            <li><strong>Changement de formule</strong>&nbsp;: à tout moment, pour la période suivante, par e-mail.</li>
            <li><strong>Résiliation</strong>&nbsp;: à tout moment, par e-mail, sans frais et sans délai de préavis, au terme de la période déjà payée.</li>
            <li><strong>Remboursement</strong>&nbsp;: la période payée non consommée est remboursée au prorata sur demande écrite.</li>
            <li><strong>Perte de données</strong>&nbsp;: la responsabilité de StudioGLSC est limitée à la restauration de la dernière sauvegarde disponible à la date de l'incident. Il appartient au client de conserver ses propres copies de ses contenus.</li>
            <li><strong>Suspension</strong>&nbsp;: en cas de non-paiement, le site peut être suspendu après mise en demeure restée sans effet pendant 8 jours.</li>
          </ul>`;
}
