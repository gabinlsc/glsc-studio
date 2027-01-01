// /suivi/ : page privée du client. Le jeton est dans le fragment de l'adresse ; tout le contenu arrive par assets/suivi.js.
import { page } from '../gabarit.mjs';

const RDV = [['debut-de-projet', 'Début de projet', '60 minutes. Cadrer le projet, le contenu et le planning.'], ['ajustement-de-projet', 'Ajustement', '45 minutes. Revoir la première version et ajuster.'], ['fin-de-projet', 'Fin de projet', '60 minutes. Valider, mettre en ligne et prendre en main.']];

export function suivi() {
  page({
    path: '/suivi/', title: 'Suivi de projet', robots: 'noindex,nofollow', classe: 'suivi', styles: ['/assets/suivi.css'], scripts: ['/assets/suivi.js'],
    desc: 'Page privée de suivi de projet StudioGLSC : avancement, messages et dépôt de fichiers.',
    avantTete: '  <meta name="referrer" content="no-referrer">\n',
    corps: `<div class="wrap"><div class="centre" id="state-loading"><p class="sous" role="status">Chargement…</p></div>
<section class="centre" id="state-error" hidden><h1>Ce lien ne fonctionne pas</h1><p class="sous" id="error-text"></p><p class="sous">Besoin d’aide ? <a href="mailto:pro@glsc.fr">pro@glsc.fr</a></p></section>
<div id="project" hidden><div class="centre"><p class="qui"><strong id="p-title"></strong> <span id="p-client"></span></p><h1 id="p-phase">Votre site</h1><p class="sous" id="p-texte"></p><ol class="p-steps" id="p-steps" aria-label="Avancement"></ol><p id="p-done" class="p-done" hidden>Le projet est terminé. Merci !</p></div>
<div class="duo"><section class="feuille" aria-labelledby="h-msg"><h2 id="h-msg">Messages</h2><div class="thread" id="thread" aria-live="polite"></div>
<form id="msg-form" class="champ"><label for="msg-text">Votre message</label><textarea id="msg-text" rows="3" maxlength="2000" required></textarea><button class="btn btn-bleu" type="submit" id="msg-send">Envoyer</button><p class="etat-envoi" id="msg-status" role="status"></p></form></section>
<section class="feuille" aria-labelledby="h-files"><h2 id="h-files">Vos fichiers</h2><input id="file-input" class="sr-only" type="file" multiple aria-describedby="formats" accept=".jpg,.jpeg,.png,.webp,.pdf,.docx,.xlsx,.odt,.ods,.txt,.md,.csv"><label class="drop" for="file-input"><strong>Choisir des fichiers</strong><span>ou les déposer ici</span></label><p class="discret" id="formats">Textes, logo, photos, documents. 8 Mo maximum par fichier.</p><p class="etat-envoi" id="up-status" role="status"></p><ul class="fichiers" id="files"></ul></section></div>
<section class="feuille" aria-labelledby="h-rdv"><h2 id="h-rdv">Rendez-vous</h2><ul class="rendez-vous">${RDV.map(([slug, t, d]) => `<li><strong>${t}</strong><span>${d}</span><a class="btn btn-contour rdv" href="https://cal.com/studioglsc/${slug}" target="_blank" rel="noopener noreferrer" aria-label="Choisir un créneau : ${t.toLowerCase()}">Choisir un créneau</a></li>`).join('')}</ul></section>
<p class="discret prive">Cette page est privée : ne partagez pas son adresse. <a href="/mentions-legales.html#donnees">Données personnelles</a></p></div></div>`,
  });
}
