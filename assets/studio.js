/* StudioGLSC : comportement commun à toutes les pages (aucune dépendance). */
(function () {
  'use strict';
  // --- Réglages (le téléphone et le lien Cal.com sont dans tools/site.config.json) ---
  // Délai de réponse annoncé après l'envoi du formulaire, par exemple 'sous 24 h ouvrées'. Vide : aucune promesse de délai.
  var REPLY_DELAY = 'sous 48 h ouvrées';
  // Adresse du service qui reçoit les demandes (POST JSON). Vide : le formulaire prépare un e-mail dans la messagerie du visiteur.
  var CONTACT_ENDPOINT = '/api/contact';
  // -------------------------------------------------------------------------------------
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  window.StudioCfg = { REPLY_DELAY: REPLY_DELAY, CONTACT_ENDPOINT: CONTACT_ENDPOINT, $: $, $$: $$, reduceMotion: matchMedia('(prefers-reduced-motion: reduce)').matches };

  /* ---------- Photo absente : le monogramme prend sa place ---------- */
  $$('img[data-fallback]').forEach(function (img) {
    var remplacer = function () { var d = document.createElement('div'), g = $('.logo svg'); d.className = 'portrait'; d.setAttribute('aria-hidden', 'true'); if (g) d.append(g.cloneNode(true)); img.replaceWith(d); };
    if (img.complete && !img.naturalWidth && img.loading !== 'lazy') remplacer(); else img.addEventListener('error', remplacer, { once: true });
  });
})();
