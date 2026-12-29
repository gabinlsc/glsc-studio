// /suivi/ : page privée du client. Le jeton est dans le fragment de l'adresse ; tout le contenu arrive par assets/suivi.js.
import { CARTON, CHANTIER } from '../dessins.mjs';
import { page } from '../gabarit.mjs';

const RDV = [['debut-de-projet', 'Début de projet', '60 minutes. Cadrer le projet, le contenu et le planning.'], ['ajustement-de-projet', 'Ajustement', '45 minutes. Revoir la première version et ajuster.'], ['fin-de-projet', 'Fin de projet', '60 minutes. Valider, mettre en ligne et prendre en main.']];

export function suivi() {
  page({
    path: '/suivi/', title: 'Suivi de projet', robots: 'noindex,nofollow', classe: 'suivi', styles: ['/assets/suivi.css'], scripts: ['/assets/suivi.js'], finDePage: { seul: true },
    desc: 'Page privée de suivi de projet StudioGLSC : avancement, messages et dépôt de fichiers.',
    avantTete: '  <meta name="referrer" content="no-referrer">\n',
    corps: `<div class="haut etat" id="state-loading"><p class="wrap" role="status">Chargement de votre chantier…</p></div>
<section class="haut etat" id="state-error" hidden><div class="wrap"><h1>Ce lien ne fonctionne pas.</h1><p class="chapeau" id="error-text"></p><p class="chapeau">Besoin d’aide ? Écrivez-moi à <a href="mailto:pro@glsc.fr">pro@glsc.fr</a>.</p></div></section>
<div id="project" hidden>
<section class="haut"><div class="wrap duo bas moi"><div class="texte"><p class="qui"><strong id="p-title"></strong><span id="p-client"></span></p><h1 id="p-phase">Votre chantier</h1><p class="chapeau" id="p-texte"></p><ol class="p-steps" id="p-steps" aria-label="Avancement"></ol><p id="p-done" class="p-done" hidden>Le projet est terminé. Merci pour votre confiance !</p></div><div class="large">${CHANTIER}</div></div><div class="sol"></div></section>
<div class="section wrap duo"><section class="large" aria-labelledby="h-msg"><h2 id="h-msg">On en parle ici</h2><div class="thread" id="thread" aria-live="polite"></div>
<form id="msg-form" class="champ"><label for="msg-text">Votre message</label><textarea id="msg-text" rows="3" maxlength="2000" required></textarea><button class="btn btn-bleu" type="submit" id="msg-send">Envoyer</button><p class="etat-envoi" id="msg-status" role="status"></p></form></section>
<section aria-labelledby="h-files"><h2 id="h-files">Déposer vos fichiers</h2><input id="file-input" class="sr-only" type="file" multiple aria-describedby="formats" accept=".jpg,.jpeg,.png,.webp,.pdf,.docx,.xlsx,.odt,.ods,.txt,.md,.csv"><label class="drop" for="file-input">${CARTON}<strong>Choisir des fichiers</strong><span>ou les déposer ici</span></label><p class="discret" id="formats">Textes, logo, photos. JPG, PNG, WebP, PDF, Word, Excel, LibreOffice et fichiers texte, 8 Mo par fichier.</p><p class="etat-envoi" id="up-status" role="status"></p><ul class="fichiers" id="files"></ul></section></div>
<section class="pale" aria-labelledby="h-rdv"><div class="wrap"><h2 id="h-rdv">Se parler de vive voix</h2><p class="chapeau">Par téléphone ou en visio, au créneau qui vous va.</p><ul class="rendez-vous">${RDV.map(([slug, t, d]) => `<li><strong>${t}</strong><span>${d}</span><a class="btn btn-contour rdv" href="https://cal.com/studioglsc/${slug}" target="_blank" rel="noopener noreferrer" aria-label="Choisir un créneau : ${t.toLowerCase()}">Choisir un créneau</a></li>`).join('')}</ul></div></section>
</div>
<p class="wrap discret prive">Cette page est privée : ne partagez pas son adresse. Vos messages et fichiers ne sont lus que par Gabin Lescoat et conservés le temps du projet (voir les <a href="/mentions-legales.html#donnees">mentions légales</a>).</p>`,
  });
}
