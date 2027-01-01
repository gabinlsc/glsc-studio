// Les pages à onglets : Accueil, Prix, Démos, Contact (Légal : papiers.mjs). Une idée par page, des mots simples. Formulaire : assets/contact.js.
import { esc } from '../html.mjs';
import { CFG, ORIGIN, PHOTO, TEL, WHATSAPP, appeler, fil, lignePrix, page, sameAs } from '../gabarit.mjs';
import { ABO, T } from '../content/offres.mjs';

const sansInsec = (s) => s.replace(/\u00a0/g, ' ');
const ariane = (nom, path) => fil([['Accueil', '/'], [nom, path]]);
const NOMS = { restaurant: 'Restaurant', coiffeur: 'Coiffeur', btp: 'Artisan', gite: 'Gîte', photographe: 'Photographe', club: 'Salle de concert' };
const TELEPHONES = ['btp', 'gite', 'restaurant', 'coiffeur', 'club', 'photographe']; // de gauche à droite ; l'écran (trois hauteurs de page) défile au survol

export function accueil(villes) {
  page({
    path: '/', classe: 'accueil', search: null,
    title: sansInsec('StudioGLSC, création de sites internet pour artisans et commerçants'),
    desc: sansInsec(`Création de sites internet pour artisans, commerçants et associations en Bretagne. ${T.site} par mois, un an minimum. Gabin Lescoat, ${TEL.texte}.`),
    ogTitle: 'Création de sites internet', ogDesc: sansInsec(`${T.site} par mois, un an minimum. Artisans, commerçants et associations en Bretagne.`),
    jsonld: [{
      '@type': 'ProfessionalService', name: 'StudioGLSC', url: ORIGIN + '/', description: 'Création de sites internet pour artisans, commerçants et associations en Bretagne.',
      email: 'pro@glsc.fr', telephone: CFG.phone, areaServed: ['Bretagne', ...villes.map((v) => v.name)], sameAs, founder: { '@type': 'Person', name: 'Gabin Lescoat', url: 'https://glsc.fr/' },
      makesOffer: [['Site internet', ABO.site], ['Boutique en ligne', ABO.boutique]].map(([name, prix]) => ({ '@type': 'Offer', name, priceSpecification: { '@type': 'UnitPriceSpecification', price: String(prix), priceCurrency: 'EUR', unitCode: 'MON' } })),
    }],
    corps: `<section class="vitrine centre"><h1>Création de sites internet</h1><p class="sous">Artisans, commerçants, associations. En Bretagne.</p>
${lignePrix}</section>
<ul class="telephones">${TELEPHONES.map((d) => `<li><a href="/demos/${d}/"><span class="ecran"><img src="/assets/img/demo-${d}-mobile.webp" width="390" height="2532" alt=""></span>${NOMS[d]}</a></li>`).join('')}</ul>
<p class="exemples">Ce sont des exemples. Cliquez pour les visiter.</p>`,
  });
}

export function prix() {
  page({
    path: '/prix/', title: 'Prix d’un site internet', search: ['prix', 'tarif', 'abonnement', 'mois', 'boutique', 'hébergement', 'devis'], jsonld: [ariane('Prix', '/prix/')],
    desc: sansInsec(`Site internet : ${T.site} par mois. Boutique en ligne : ${T.boutique} par mois. Hébergement, nom de domaine et petites modifications compris. Un an minimum.`),
    corps: `<div class="wrap centre"><h1>Prix</h1>
<div class="duo"><section class="feuille offre"><h2>Site internet</h2><p class="montant">${T.site}</p><p>par mois</p><p class="discret">${T.pages} pages maximum</p></section><section class="feuille offre"><h2>Boutique en ligne</h2><p class="montant">${T.boutique}</p><p>par mois</p><p class="discret">${T.produits} produits, paiement en ligne</p></section></div>
<div class="feuille duo"><section><h2>Compris</h2><ul class="coches"><li>Création du site</li><li>Nom de domaine</li><li>Hébergement</li><li>Création de la fiche Google</li><li>${T.minutes} minutes de modifications par mois</li></ul></section>
<section><h2>Un an minimum</h2><p>${T.anSite} pour un site, ${T.anBoutique} pour une boutique.</p><p>Après un an, le site et le nom de domaine sont à vous.</p><p>Ensuite, vous arrêtez par e-mail, à la fin du mois payé.</p></section></div>
<p class="appel">${appeler}</p></div>`,
  });
}

export function demos(liste) {
  const ordre = Object.keys(NOMS).map((k) => liste.find((d) => d.slug === k));
  if (ordre.some((d) => !d) || ordre.length !== liste.length) throw new Error('démo sans nom court (NOMS)');
  page({
    path: '/demos/', title: 'Démos de sites internet', jsonld: [ariane('Démos', '/demos/')],
    search: ['démo', 'exemples', 'réalisations', 'restaurant', 'coiffeur', 'photographe', 'gîte', 'club', 'artisan'],
    desc: 'Six exemples de sites internet à visiter : restaurant, coiffeur, artisan, gîte, photographe et salle de concert.',
    corps: `<div class="wrap centre"><h1>Démos</h1><p class="sous">Les commerces sont inventés. Cliquez pour visiter.</p>
<ul class="demos">${ordre.map((d, i) => `<li><a href="/demos/${d.slug}/"><img src="/assets/img/demo-${d.slug}.webp" width="960" height="600"${i > 2 ? ' loading="lazy"' : ''} alt=""><span>${esc(NOMS[d.slug])}</span></a></li>`).join('')}</ul></div>`,
  });
}

export function contact() {
  page({
    path: '/contact/', title: 'Contact', scripts: ['/assets/contact.js'], search: ['contact', 'téléphone', 'email', 'rappel', 'whatsapp', 'devis'], jsonld: [ariane('Contact', '/contact/')],
    desc: sansInsec(`Gabin Lescoat, StudioGLSC : ${TEL.texte}, pro@glsc.fr. Laissez votre numéro pour être rappelé.`),
    corps: `<div class="wrap centre"><h1>Contact</h1><div class="duo">
<section class="feuille"><h2>Appeler</h2><p class="numero"><a href="${TEL.href}">${TEL.texte}</a></p><p class="moyens"><a href="mailto:pro@glsc.fr">pro@glsc.fr</a><br><a href="${WHATSAPP}" target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
<div class="gabin"><img src="${PHOTO}" width="124" height="124" alt="" data-fallback="G"><p><strong>Gabin Lescoat</strong><br>Développeur à Rennes</p></div></section>
<section class="feuille"><form id="contact-form" novalidate><h2>Être rappelé</h2>
<div class="champ"><label for="form-name">Nom</label><input id="form-name" name="name" autocomplete="name" required aria-describedby="err-name"><p class="erreur" id="err-name" data-error="name" role="alert"></p></div>
<div class="champ"><label for="form-phone">Téléphone</label><input id="form-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="err-phone"><p class="erreur" id="err-phone" data-error="phone" role="alert"></p></div>
<div class="piege" aria-hidden="true"><label>Ne pas remplir<input name="website" tabindex="-1" autocomplete="off"></label></div>
<button class="btn btn-bleu grand" type="submit" id="step-send">Envoyer</button><p id="form-status" role="status" aria-live="polite"></p>
<p class="discret">Votre numéro sert uniquement à vous rappeler. <a href="/mentions-legales.html#donnees">Données personnelles</a></p></form>
<div id="form-done" hidden tabindex="-1"><h2>Bien reçu</h2><p>Je vous rappelle sous 48 h ouvrées.</p></div></section></div></div>`,
  });
}
