// Page d'accueil : aller droit au but. Peu de mots, gros texte, un prix, un numéro. Styles : assets/accueil.css. Formulaire de rappel : assets/home.js.
import { CFG, ORIGIN, PHOTO, TEL, page, sameAs } from '../gabarit.mjs';
import { ABO, eur } from '../content/offres.mjs';

const EXEMPLES = [['restaurant', 'Un restaurant'], ['coiffeur', 'Un coiffeur'], ['btp', 'Un artisan']];
const COMPRIS = ['Votre site, jusqu’à 5 pages', 'Votre adresse internet', 'La mise en ligne', 'Les petits changements', 'Mon aide au téléphone'];
const ETAPES = [['Vous m’appelez', 'On parle de votre activité.'], ['Je fais votre site', 'Vous me dites ce qui vous plaît.'], ['Il est en ligne', 'Je continue de m’en occuper.']];
const COCHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg>';
const COMBINE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8c1.5 2.9 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.600 21 3 13.400 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.200.2 2.400.6 3.600.1.300 0 .700-.300 1l-2.200 2.200Z"/></svg>';
const appeler = (c) => `<a class="btn grand ${c}" href="${TEL.href}">${COMBINE}<span>${TEL.texte}</span></a>`;

export function accueil(villes) {
  const mois = eur(ABO.site), sansInsec = (s) => s.replace(/\u00a0/g, ' ');
  page({
    path: '/', search: null, styles: ['/assets/accueil.css'], scripts: ['/assets/home.js'], classe: 'accueil',
    title: sansInsec(`Création de site internet en Bretagne, ${mois} par mois · StudioGLSC`),
    desc: sansInsec(`Je crée votre site internet et je m’en occupe : ${mois} par mois, tout compris, sans frais de création. Artisans, commerçants et indépendants en Bretagne.`),
    ogTitle: 'Votre site internet, je m’en occupe', ogDesc: sansInsec(`${mois} par mois, tout compris, sans frais de création.`),
    jsonld: [{
      '@type': 'ProfessionalService', name: 'StudioGLSC', url: ORIGIN + '/', description: 'Création et suivi de sites internet pour artisans, commerçants et indépendants en Bretagne.',
      email: 'pro@glsc.fr', telephone: CFG.phone, areaServed: ['Bretagne', ...villes.map((v) => v.name)], sameAs, founder: { '@type': 'Person', name: 'Gabin Lescoat', url: 'https://glsc.fr/' },
      makesOffer: [['Site internet', ABO.site], ['Boutique en ligne', ABO.boutique]].map(([name, prix]) => ({ '@type': 'Offer', name, priceSpecification: { '@type': 'UnitPriceSpecification', price: String(prix), priceCurrency: 'EUR', unitCode: 'MON' } })),
    }],
    corps: `
<section class="entree" id="accueil"><div class="wrap">
  <div><h1>Votre site internet, je m’en occupe.</h1>
    <p class="promesse">${mois} par mois, tout compris. <span>Un an minimum.</span></p>
    <p class="boutons">${appeler('btn-blanc')}<a class="btn grand btn-trait" href="#contact">Rappelez-moi</a></p></div>
  <div class="ecran" aria-hidden="true"><img src="/assets/img/demo-restaurant.webp" width="960" height="600" alt=""><img src="/assets/img/demo-restaurant-mobile.webp" width="390" height="844" alt=""></div>
</div></section>
<section class="wrap bande" id="exemples">
  <h2>Des exemples</h2>
  <ul class="exemples">${EXEMPLES.map(([k, nom]) => `<li><a href="/demos/${k}/"><img src="/assets/img/demo-${k}.webp" width="960" height="600" loading="lazy" alt=""><strong>${nom}</strong></a></li>`).join('')}</ul>
  <p class="petit">Ces commerces sont inventés. Les sites marchent vraiment.</p>
</section>
<section class="prix" id="offres"><div class="wrap">
  <div><h2>Le prix</h2>
    <p class="montant"><strong>${mois}</strong> par mois</p>
    <p class="regle">Un an minimum, soit ${eur(ABO.site * 12)}. Ensuite, vous arrêtez quand vous voulez et vous gardez votre site.</p></div>
  <ul class="compris">${COMPRIS.map((t) => `<li>${COCHE}${t}</li>`).join('')}</ul>
  <p class="vente"><strong>Vous vendez en ligne ?</strong> ${eur(ABO.boutique)} par mois, un an minimum, soit ${eur(ABO.boutique * 12)}.</p>
</div></section>
<section class="wrap bande" id="methode">
  <h2>Comment ça marche</h2>
  <ol class="etapes">${ETAPES.map(([t, p], i) => `<li><span aria-hidden="true">${i + 1}</span><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol>
</section>`,
    finDePage: { contenu: `<div class="parler">
    <div class="moi-photo"><img src="${PHOTO}" width="480" height="480" alt="Gabin Lescoat" loading="lazy" data-fallback="G"></div>
    <div><h2 id="appel">On en parle ?</h2><p>Je suis Gabin. C’est moi qui réponds, et c’est moi qui fais votre site.</p>
      <p class="numero"><a href="${TEL.href}">${TEL.texte}</a></p><p class="courriel"><a href="mailto:pro@glsc.fr">pro@glsc.fr</a></p></div>
    <form id="contact-form" novalidate>
      <h3>Je vous rappelle</h3>
      <div class="champ"><label for="form-name">Votre nom</label><input id="form-name" name="name" autocomplete="name" required aria-describedby="err-name"><p class="erreur" id="err-name" data-error="name" role="alert"></p></div>
      <div class="champ"><label for="form-phone">Votre téléphone</label><input id="form-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="err-phone"><p class="erreur" id="err-phone" data-error="phone" role="alert"></p></div>
      <div class="piege" aria-hidden="true"><label>Ne pas remplir<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <button class="btn grand btn-bleu" type="submit" id="step-send">Rappelez-moi</button>
      <p class="petit">Votre numéro sert seulement à vous rappeler. <a href="/mentions-legales.html#donnees">En savoir plus</a></p>
      <p id="form-status" role="status" aria-live="polite"></p>
    </form>
    <div class="merci" id="form-done" hidden tabindex="-1"><h3>C’est noté, merci !</h3><p>Je vous rappelle sous 48 h ouvrées.</p></div>
  </div>` },
  });
}
