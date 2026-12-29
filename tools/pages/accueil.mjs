// Page d'accueil : la rue. Styles : assets/rue.css. Comportement : assets/apercu.js (la boutique du visiteur) et assets/home.js.
import { esc, questions } from '../html.mjs';
import * as D from '../dessins.mjs';
import { CFG, ORIGIN, PHOTO, TEL, WHATSAPP, page, sameAs } from '../gabarit.mjs';
import { OPTIONS, SERENITE, T, eur } from '../content/offres.mjs';
import { makesOffer } from '../offres-html.mjs';

// La rue, dans l'ordre : la boutique du visiteur est insérée en première position.
const RUE = [
  ['restaurant', 'Maison Kerloc’h', 'Restaurant', '<span><span class="ocre">Maison</span> Kerloc’h</span>', 'Le client voit si c’est ouvert, lit la carte et réserve sa table.'],
  ['gite', 'Ty Mor', 'Gîte à Carnac', 'Ty Mor', 'Les dates libres, le prix du séjour, le chemin de la plage.'],
  ['coiffeur', 'Atelier Maëlle', 'Salon de coiffure', 'Atelier Maëlle', 'On choisit sa teinte, on voit le tarif, on prend rendez-vous.'],
  ['club', 'Quai 56', 'Salle de concerts', '<span>QUAI <span class="rouge">56</span></span>', 'Qui joue ce soir, et combien il reste de places.'],
  ['btp', 'Atelier Le Goff', 'Artisan du bâtiment', 'Atelier Le Goff', 'Les chantiers avant et après, une estimation, un devis.'],
  ['photographe', 'Ewen Le Gall', 'Photographe', 'Ewen Le Gall', 'Les photos en grand, et les tirages à commander.'],
];
const facade = (k, { attrs, balise = 'a', enseigne, vitrine, porte, nom, metier, plus = '' }) => `<li class="boutique"><${balise} class="facade f-${k}" ${attrs}>
      ${D.facadeSvg(k)}
      <span class="enseigne">${enseigne}</span>
      <span class="vitrine">${vitrine}</span>
      <span class="porte">${porte}</span>
      <span class="trottoir"><strong>${nom}</strong><span>${metier}</span></span>${plus}
    </${balise}></li>`;
const boutique = ([k, nom, metier, enseigne, texte]) => facade(k, {
  attrs: `href="/demos/${k}/" data-demo="${k}" data-nom="${esc(nom)}" data-texte="${esc(texte)}" aria-label="Entrer chez ${esc(nom)}, ${esc(metier.toLowerCase())}"`,
  enseigne, nom, metier: metier + ', entrer',
  vitrine: `<img src="/assets/img/demo-${k}.webp" width="960" height="600" loading="lazy" alt="">`,
  porte: `<img src="/assets/img/demo-${k}-mobile.webp" width="390" height="844" loading="lazy" alt="">`,
});

// Le dessin du métier : trois tracés remplacés par assets/apercu.js selon l'activité écrite par le visiteur.
const dessin = '<svg class="metier-dessin" viewBox="0 0 200 200" aria-hidden="true"><path data-trace="p1" d=""/><path data-trace="p3" d=""/><path data-trace="p2" d=""/></svg>';
const client = (c, o) => `<span class="client ${c}" aria-hidden="true">${D.personnage(o)}</span>`;
const mienne = facade('mienne', {
  balise: 'button', attrs: 'type="button" data-monsite aria-label="Voir mon site en grand"',
  enseigne: '<span data-enseigne>Votre nom ici</span>',
  vitrine: `<span class="mini"><span class="mini-barre"><span data-nom>Votre entreprise</span><span class="mini-lien">Appeler</span></span><span class="mini-fond"><span class="mini-titre" data-m="titre">Du pain chaud dès 7 h.</span><span class="mini-bouton" data-m="act">Commander pour demain</span>${dessin}</span></span><span class="rideau"></span>`,
  porte: '<span class="mini-porte"><span class="mini-titre" data-m="titre">Du pain chaud dès 7 h.</span><span class="mini-bouton">Appeler</span></span><span class="rideau plein"></span>',
  nom: '<span data-legende>Emplacement libre</span>', metier: '<span data-sous-legende>La vôtre ?</span>',
  plus: client('c1', D.NOAM) + client('c2', D.YANN) + client('c3', { ...D.LEA, manteau: D.C.profond }),
});
const passants = [
  ['p1', D.personnage({ ...D.NOAM, peau: undefined, plus: D.PAIN, marche: true })], ['p2 retour', D.personnage({ manteau: D.C.bleu, jambes: D.C.encre, peau: '#8D5A3B', plus: D.SAC, marche: true })],
  ['p3', D.personnage({ ...D.YANN, jambes: D.C.profond, cheveux: '#B2572B', marche: true })], ['p4', D.CHIEN],
].map(([c, s]) => `<li class="passant ${c}" aria-hidden="true">${s}</li>`).join('');

const IDEES = 'boulangerie|restaurant|salon de coiffure|plomberie|fleuriste|garage|ostéopathie|gîte|photographie|comptabilité|toilettage canin|taxi|cours particuliers|maraîchage|groupe de musique|ménage à domicile|librairie|club de sport'.split('|');
const chevron = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const jour = (d, titre, texte) => `<li>${d}<div><h3>${titre}</h3><p>${texte}</p></div></li>`;
const prixOption = (id) => eur(OPTIONS.find((o) => o.id === id).price);
const choix = (id, texte, prix) => `<label class="choix"><input type="checkbox" id="sim-${id}"><span>${texte}</span><span class="choix-prix" data-prix="${prix}">${prix}</span></label>`;

const site = (mobile) => `<div class="site ${mobile ? 'site-mobile' : 'site-bureau'}">
          <div class="site-barre"><strong data-nom>Votre entreprise</strong>${mobile ? '<span class="site-lien">Menu</span>' : '<span class="site-menu"><span data-m="menu">Nos pains</span><span>Nous trouver</span><span class="site-appel">Appeler</span></span>'}</div>
          <div class="site-fond">${mobile ? dessin : ''}<div><span class="site-titre" data-m="titre">Du pain chaud dès 7 h.</span>${mobile ? '' : '<span class="site-sous" data-m="sous"></span>'}<span class="site-bouton" data-m="act">Commander pour demain</span></div>${mobile ? '' : dessin}</div>
          <ul class="site-lignes" data-lignes></ul>
        </div>`;

const FAQ = [
  ['Qu’est-ce que je dois fournir ?', 'Vos textes, vos photos, vos coordonnées et vos horaires. On fait le point ensemble avant de commencer.'],
  ['Le site est vraiment à moi ?', 'Oui. Une fois payé, le design, le contenu et le code vous appartiennent. Aucun abonnement n’est imposé.'],
  ['Et une fois qu’il est en ligne ?', `Vous vous en occupez, ou je m’en charge : ${eur(SERENITE[0].month)} par mois pour l’hébergement et les mises à jour, ${eur(SERENITE[1].month)} avec une heure de modifications, ${eur(SERENITE[2].month)} avec trois heures et le suivi du référencement local. Sans engagement, et deux mois offerts si vous payez à l’année.`],
  ['C’est quoi, le Pack Lancement ?', `Votre page Express, votre fiche Google, les visuels pour vos réseaux et dix photos retouchées : ${T.pack} au lieu de ${T.packValue}. Cochez les trois options dans le calcul du prix, la remise se fait toute seule.`],
  ['Mon site actuel est vieux. Vous le refaites ?', `Oui, à partir de ${T.vitrine}. On garde ce qui marche, on refait le reste.`],
  ['Je connais quelqu’un que ça intéresse.', `Il a ${T.filleul} de remise sur son site, et vous ${T.parrain} de crédit sur votre prochaine facture.`],
];

const formulaire = `<div class="demande">
      <form id="contact-form" novalidate>
        <p class="resume"><strong>Votre demande :</strong> <span id="resume">à définir ensemble.</span> <a href="#offres" id="resume-lien">Calculer mon prix</a></p>
        <div class="champ"><label for="form-name">Votre nom</label><input id="form-name" name="name" autocomplete="name" required aria-describedby="err-name"><p class="erreur" id="err-name" data-error="name" role="alert"></p></div>
        <div class="champ"><label for="form-email">Votre e-mail</label><input id="form-email" name="email" type="email" autocomplete="email" required aria-describedby="err-email"><p class="erreur" id="err-email" data-error="email" role="alert"></p></div>
        <div class="champ demi"><label for="form-phone">Téléphone <small>(facultatif)</small></label><input id="form-phone" name="phone" type="tel" autocomplete="tel"></div>
        <div class="champ demi"><label for="form-timing">Pour quand ?</label><select id="form-timing" name="timing" required aria-describedby="err-timing"><option value="">Choisir</option><option>Dès que possible</option><option>Dans le mois</option><option>Je ne suis pas pressé</option></select><p class="erreur" id="err-timing" data-error="timing" role="alert"></p></div>
        <div class="champ"><label for="form-message">Votre projet, avec vos mots <small>(facultatif)</small></label><textarea id="form-message" name="message" rows="3" placeholder="Même si c’est flou"></textarea></div>
        <div class="piege" aria-hidden="true"><label>Ne pas remplir<input name="website" tabindex="-1" autocomplete="off"></label></div>
        <button class="btn btn-blanc" type="submit" id="step-send">Demander un devis gratuit</button>
        <p class="note">Vos informations servent uniquement à vous répondre, sont conservées 12 mois au plus et jamais cédées. <a href="/mentions-legales.html#donnees">En savoir plus</a></p>
        <p id="form-status" role="status" aria-live="polite"></p>
      </form>
      <div class="merci" id="form-done" hidden tabindex="-1">
        <h3 id="done-title">Merci !</h3>
        <p id="done-text"></p>
        <div id="done-fallback" hidden><p>Votre messagerie ne s’est pas ouverte ? Copiez le message et envoyez-le à <a href="mailto:pro@glsc.fr">pro@glsc.fr</a>.</p><textarea id="done-copy" readonly rows="8" aria-label="Message à envoyer"></textarea><button type="button" class="btn btn-bleu" id="done-copy-btn">Copier le message</button></div>
        <button type="button" class="btn btn-contour" id="done-restart">Envoyer une autre demande</button>
      </div>
    </div>`;

export function accueil(villes) {
  const desc = `Sites vitrines et boutiques pour artisans, commerçants et indépendants en Bretagne. Express ${T.express} en 48 h, Pack Lancement ${T.pack}, vitrine dès ${T.vitrine}, boutique dès ${T.boutique}.`.replace(/\u00a0/g, ' ');
  page({
    path: '/', title: 'StudioGLSC : création de sites web en Bretagne, dès 590 €'.replace('590 €', T.express.replace(/\u00a0/g, ' ')), desc, search: null,
    ogTitle: 'StudioGLSC, votre site a pignon sur rue', ogDesc: `Écrivez votre métier : votre boutique ouvre dans la rue. Site d’une page à ${T.express}, première version en 48 h.`.replace(/\u00a0/g, ' '),
    styles: ['/assets/rue.css'], scripts: ['/assets/offres.js', '/assets/apercu.js', '/assets/home.js'], classe: 'accueil',
    jsonld: [{
      '@type': 'ProfessionalService', name: 'StudioGLSC', url: ORIGIN + '/', description: 'Création de sites vitrines rapides et adaptés au mobile pour artisans, commerçants et indépendants en Bretagne.',
      email: 'pro@glsc.fr', telephone: CFG.phone, areaServed: ['Bretagne', ...villes.map((v) => v.name)], sameAs, founder: { '@type': 'Person', name: 'Gabin Lescoat', url: 'https://glsc.fr/' }, makesOffer: makesOffer(),
    }],
    corps: `
<section class="ciel" id="accueil">
  <div class="wrap accroche">
    <h1>Votre site en ligne pour ${T.express}.</h1>
    <form class="phrase" id="phrase"><label for="metier">Mon activité, c’est</label><input id="metier" type="text" list="idees" maxlength="40" autocomplete="off" value="boulangerie" placeholder="écrivez la vôtre"><datalist id="idees">${IDEES.map((t) => `<option value="${t}"></option>`).join('')}</datalist><label for="entreprise">et on m’appelle</label><input id="entreprise" type="text" maxlength="26" autocomplete="organization" placeholder="votre nom"><button class="btn btn-trait" type="submit">Voir mon site</button></form>
    <p class="aide" id="aide" aria-live="polite">Boulangère, tatoueur, fabricante de voiles : écrivez votre métier, même s’il est rare.</p>
  </div>
  <div class="scene" id="realisations">
    <div class="fond" aria-hidden="true"><div class="soleil"></div>${D.LUNE}<div class="etoiles"></div>${D.nuage('n1')}${D.nuage('n2')}${D.MOUETTES}<div class="silhouette">${D.LOINTAIN}</div></div>
    <ul class="rue" id="rue" tabindex="0" aria-label="La rue : votre boutique et six sites d’exemple">
    ${mienne}
    ${RUE.map(boutique).join('\n    ')}
    <li class="port">${D.PORT}<span class="trottoir"><strong>Fin de la rue</strong><span>Après, c’est la mer</span></span></li>${passants}
    </ul>
  </div>
</section>
<div class="bitume"><div class="wrap reglages">
  <div class="fleches"><button type="button" class="fleche" data-aller="-1" aria-label="Reculer dans la rue">${chevron('M15 5l-7 7 7 7')}</button><button type="button" class="fleche pleine" data-aller="1" aria-label="Avancer dans la rue">${chevron('M9 5l7 7-7 7')}</button></div>
  <p id="phrase-rue">Six commerces fictifs, six sites qui fonctionnent. Entrez, ou faites tomber la nuit.</p>
  <div class="horloge"><label for="heure">Il est <span id="heure-txt">15 h</span></label><input id="heure" type="range" min="7" max="24" step="0.5" value="15"></div>
</div></div>
<section class="wrap section" id="methode">
  <h2>Commandé lundi, visible mercredi.</h2>
  <ol class="jours">${jour(D.LUNDI, 'Lundi', 'Vous m’envoyez vos textes et vos photos.')}${jour(D.MARDI, 'Mardi', 'Je construis.')}${jour(D.MERCREDI, 'Mercredi', 'Vous voyez la première version. Vous corrigez, je mets en ligne.')}</ol>
  <p class="discret">Les 48 h, en jours ouvrés, démarrent quand j’ai tous vos contenus, votre accord et l’acompte. Pour les sites de plusieurs pages, le délai est fixé dans le devis.</p>
</section>
<section class="pale tarifs" id="offres"><div class="wrap">
  <form class="calcul" id="calcul"><h2>Plus c’est grand, plus c’est cher.</h2>
    <label class="taille" for="sim-taille" id="sim-taille-txt">Une page</label><input id="sim-taille" type="range" min="1" max="10" step="1" value="1">
    ${choix('vente', 'Vendre en ligne', 'dès ' + T.boutique)}${choix('google', 'Fiche Google', prixOption('google'))}${choix('reseaux', 'Visuels pour vos réseaux', prixOption('reseaux'))}${choix('photos', 'Retouche de vos photos', prixOption('photos'))}${choix('serenite', 'Je m’occupe de l’hébergement et des mises à jour', eur(SERENITE[0].month) + ' / mois')}
    <div aria-live="polite"><p class="total" id="sim-total">${T.express}</p><p class="detail" id="sim-detail">Prix ferme.</p></div>
    <p class="rangee"><a class="btn btn-bleu" href="#contact" id="sim-demander">Demander ce devis</a><span>Payé une fois, le site est à vous.</span></p>
    <p class="note">Réservation, espace membres, idée bizarre : si ce n’est pas dans la liste, <a href="#contact">racontez-la-moi</a>. Je vous dis franchement si je sais faire, et à quel prix. Prix TTC, TVA non applicable (art. 293 B du CGI).</p>
  </form>
  <div class="terrain" aria-hidden="true"><div class="maison" id="maison">
    <svg class="epingle" viewBox="0 0 60 90"><path d="M30 88C10 58 4 46 4 30a26 26 0 0 1 52 0c0 16-6 28-26 58Z" fill="#D9A441"/><circle cx="30" cy="30" r="11" fill="#FFFFFF"/></svg>
    <svg class="mat" viewBox="0 0 74 110"><path d="M6 110V4" stroke="#0B1220" stroke-width="6"/><path d="M9 6H70L58 26L70 46H9Z" fill="#2447D6"/><path d="M34 34s-10-6-10-12a5.5 5.5 0 0 1 10-3a5.5 5.5 0 0 1 10 3c0 6-10 12-10 12Z" fill="#FFFFFF"/></svg>
    <svg class="toiture" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 20L14 0H86L100 20Z" fill="#0B1220"/></svg>
    <div class="etages" id="etages"><div class="fen"><span>Accueil</span></div></div>
    <div class="rdc"><div class="devanture"><span class="auvent"></span><span class="panier"><svg viewBox="0 0 64 56"><path d="M4 8h10l8 28h26l8-20H18" fill="none" stroke="#2447D6" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="25" cy="47" r="5" fill="#2447D6"/><circle cx="45" cy="47" r="5" fill="#2447D6"/></svg></span></div><span class="porte-maison"></span><span class="gardien">${D.personnage(D.YANN)}</span></div>
  </div><div class="sol"></div></div>
</div></section>
<section class="wrap section comptoir" id="questions">
  <div class="studio">${D.TOIT_STUDIO}<div class="studio-mur"><p>StudioGLSC</p><div><div class="studio-vitrine"><img src="${PHOTO}" width="480" height="600" alt="Portrait de Gabin Lescoat" loading="lazy" data-fallback="G"></div><div class="studio-porte"><span>Ouvert</span></div></div></div><div class="studio-seuil"></div></div>
  <div><h2>Derrière le comptoir, il n’y a que moi.</h2><p class="chapeau">Gabin Lescoat, développeur en Bretagne. Je réponds au téléphone, je fais votre site et je le corrige.</p>${questions(FAQ)}</div>
</section>
<dialog class="visite" id="visite" aria-labelledby="visite-titre"><div class="wrap"><div class="visite-tete"><p><strong id="visite-titre"></strong> <span id="visite-texte"></span></p><p class="rangee"><a class="btn btn-trait" id="visite-lien" href="/demos/">Ouvrir en grand</a><button type="button" class="btn btn-blanc" data-ressortir>Ressortir</button></p></div><div class="visite-cadre" id="visite-cadre"></div></div></dialog>
<dialog class="visite" id="monsite" aria-labelledby="monsite-titre"><div class="wrap"><div class="visite-tete"><p><strong id="monsite-titre"><span data-nom>Votre entreprise</span>.</strong> Voilà à quoi il pourrait ressembler. Changez la couleur, le caractère.</p><button type="button" class="btn btn-blanc" data-ressortir>Ressortir</button></div>
    <div class="outils"><div role="group" aria-label="Couleur" id="couleurs"></div><div role="group" aria-label="Caractère" id="caracteres"></div></div>
    <div class="ecrans">${site(false)}${site(true)}</div>
    <p class="rangee"><a class="btn btn-blanc" href="#contact" data-ressortir>Je veux le mien</a><span>Textes et prix inventés pour l’exemple. Le vrai se dessine avec vous.</span></p></div></dialog>`,
    finDePage: { contenu: `<div class="final"><div><h2 id="appel">On ouvre la vôtre ?</h2><p class="numero"><a href="${TEL.href}">${TEL.texte}</a></p><ul class="joindre"><li><a href="mailto:pro@glsc.fr">pro@glsc.fr</a></li><li><a href="${WHATSAPP}" target="_blank" rel="noopener noreferrer">M’écrire sur WhatsApp</a></li><li><a href="${CFG.booking}" target="_blank" rel="noopener noreferrer">Réserver 20 minutes au téléphone</a></li></ul></div>${formulaire}</div>` },
  });
}
