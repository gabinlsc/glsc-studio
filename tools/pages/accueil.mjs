// Les pages à onglets : Accueil, Prix, Démos, Contact (Légal : papiers.mjs). Une idée par page, des mots simples. Styles : assets/simple.css. Formulaire : assets/contact.js.
import { esc } from '../html.mjs';
import { CFG, ORIGIN, PHOTO, TEL, WHATSAPP, fil, page, sameAs } from '../gabarit.mjs';
import { ABO, eur } from '../content/offres.mjs';

const sansInsec = (s) => s.replace(/\u00a0/g, ' ');
const SITE = eur(ABO.site), BOUTIQUE = eur(ABO.boutique), an = (n) => eur(n * ABO.mois);
const appeler = `<a class="btn btn-bleu grand" href="${TEL.href}">Appeler le ${TEL.texte}</a>`;
const commun = { classe: 'simple', styles: ['/assets/simple.css'], finDePage: { seul: true } };
const ariane = (nom, path) => fil([['Accueil', '/'], [nom, path]]);

export function accueil(villes) {
  page({
    ...commun, path: '/', search: null,
    title: sansInsec(`Création de sites internet en Bretagne, ${SITE} par mois · StudioGLSC`),
    desc: sansInsec(`Création de sites internet pour artisans, commerçants et associations en Bretagne. ${SITE} par mois, un an minimum. Gabin Lescoat, ${TEL.texte}.`),
    ogTitle: 'Création de sites internet', ogDesc: sansInsec(`${SITE} par mois. Artisans, commerçants et associations en Bretagne.`),
    jsonld: [{
      '@type': 'ProfessionalService', name: 'StudioGLSC', url: ORIGIN + '/', description: 'Création de sites internet pour artisans, commerçants et associations en Bretagne.',
      email: 'pro@glsc.fr', telephone: CFG.phone, areaServed: ['Bretagne', ...villes.map((v) => v.name)], sameAs, founder: { '@type': 'Person', name: 'Gabin Lescoat', url: 'https://glsc.fr/' },
      makesOffer: [['Site internet', ABO.site], ['Boutique en ligne', ABO.boutique]].map(([name, prix]) => ({ '@type': 'Offer', name, priceSpecification: { '@type': 'UnitPriceSpecification', price: String(prix), priceCurrency: 'EUR', unitCode: 'MON' } })),
    }],
    corps: `<div class="wrap entree"><div>
  <h1>Création de sites internet</h1>
  <p class="pour">Artisans, commerçants, associations. En Bretagne.</p>
  <p class="montant"><strong>${SITE}</strong> par mois</p>
  <p class="duree">Un an minimum. <a href="/prix/">Voir les prix</a></p>
  <p>${appeler}</p>
</div><a class="apercu" href="/demos/"><img src="/assets/img/demo-restaurant.webp" width="960" height="600" alt="Site d’un restaurant"><span>Voir les démos</span></a></div>`,
  });
}

export function prix() {
  page({
    ...commun, path: '/prix/', title: 'Prix d’un site internet', search: ['prix', 'tarif', 'abonnement', 'mois', 'boutique', 'hébergement', 'devis'], jsonld: [ariane('Prix', '/prix/')],
    desc: sansInsec(`Site internet : ${SITE} par mois. Boutique en ligne : ${BOUTIQUE} par mois. Hébergement, nom de domaine et petites modifications compris. Un an minimum.`),
    corps: `<div class="wrap"><h1>Prix</h1>
<dl class="tarif"><div><dt>Site internet <small>5 pages maximum</small></dt><dd>${SITE} <small>par mois</small></dd></div><div><dt>Boutique en ligne</dt><dd>${BOUTIQUE} <small>par mois</small></dd></div></dl>
<div class="deux"><div><h2>Compris</h2><ul><li>Création du site</li><li>Nom de domaine</li><li>Hébergement</li><li>Petites modifications</li></ul></div>
<div><h2>Durée</h2><p>Un an minimum : ${an(ABO.site)} pour un site, ${an(ABO.boutique)} pour une boutique.</p><p>Ensuite, vous arrêtez quand vous voulez. Le site reste à vous.</p></div></div>
<p>${appeler}</p></div>`,
  });
}

const NOMS = { restaurant: 'Restaurant', coiffeur: 'Coiffeur', btp: 'Artisan', gite: 'Gîte', photographe: 'Photographe', club: 'Salle de concert' };
export function demos(liste) {
  const ordre = Object.keys(NOMS).map((k) => liste.find((d) => d.slug === k));
  if (ordre.some((d) => !d) || ordre.length !== liste.length) throw new Error('démo sans nom court (NOMS)');
  page({
    ...commun, path: '/demos/', title: 'Démos de sites internet', jsonld: [ariane('Démos', '/demos/')],
    search: ['démo', 'exemples', 'réalisations', 'restaurant', 'coiffeur', 'photographe', 'gîte', 'club', 'artisan'],
    desc: 'Six exemples de sites internet à visiter : restaurant, coiffeur, artisan, gîte, photographe et salle de concert.',
    corps: `<div class="wrap"><h1>Démos</h1><p class="pour">Les commerces sont inventés. Cliquez pour visiter.</p>
<ul class="vitrine">${ordre.map((d, i) => `<li><a href="/demos/${d.slug}/"><img src="/assets/img/demo-${d.slug}.webp" width="960" height="600"${i > 2 ? ' loading="lazy"' : ''} alt=""><span>${esc(NOMS[d.slug])}</span></a></li>`).join('')}</ul></div>`,
  });
}

export function contact() {
  page({
    ...commun, path: '/contact/', title: 'Contact', scripts: ['/assets/contact.js'], search: ['contact', 'téléphone', 'email', 'rappel', 'whatsapp', 'devis'], jsonld: [ariane('Contact', '/contact/')],
    desc: sansInsec(`Gabin Lescoat, StudioGLSC : ${TEL.texte}, pro@glsc.fr. Laissez votre numéro pour être rappelé.`),
    corps: `<div class="wrap"><h1>Contact</h1><div class="deux">
<div class="carton"><p class="numero"><a href="${TEL.href}">${TEL.texte}</a></p><p><a href="mailto:pro@glsc.fr">pro@glsc.fr</a></p><p><a href="${WHATSAPP}" target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
<div class="qui"><img src="${PHOTO}" width="130" height="130" alt="" data-fallback="G"><p><strong>Gabin Lescoat</strong><br>Développeur à Rennes</p></div></div>
<div><form id="contact-form" novalidate><h2>Être rappelé</h2>
<div class="champ"><label for="form-name">Nom</label><input id="form-name" name="name" autocomplete="name" required aria-describedby="err-name"><p class="erreur" id="err-name" data-error="name" role="alert"></p></div>
<div class="champ"><label for="form-phone">Téléphone</label><input id="form-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="err-phone"><p class="erreur" id="err-phone" data-error="phone" role="alert"></p></div>
<div class="piege" aria-hidden="true"><label>Ne pas remplir<input name="website" tabindex="-1" autocomplete="off"></label></div>
<button class="btn btn-bleu grand" type="submit" id="step-send">Envoyer</button><p id="form-status" role="status" aria-live="polite"></p>
<p class="petit">Votre numéro sert uniquement à vous rappeler. <a href="/mentions-legales.html#donnees">Données personnelles</a></p></form>
<div id="form-done" hidden tabindex="-1"><h2>Bien reçu</h2><p>Je vous rappelle sous 48 h ouvrées.</p></div></div></div></div>`,
  });
}
