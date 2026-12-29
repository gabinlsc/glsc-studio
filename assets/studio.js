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
  var root = document.documentElement;
  window.StudioCfg = { REPLY_DELAY: REPLY_DELAY, CONTACT_ENDPOINT: CONTACT_ENDPOINT, $: $, $$: $$, reduceMotion: matchMedia('(prefers-reduced-motion: reduce)').matches };

  /* ---------- Photo absente : le monogramme prend sa place ---------- */
  $$('img[data-fallback]').forEach(function (img) {
    var remplacer = function () { var d = document.createElement('div'), g = $('.logo svg'); d.className = 'portrait'; d.setAttribute('aria-hidden', 'true'); if (g) d.append(g.cloneNode(true)); img.replaceWith(d); };
    if (img.complete && !img.naturalWidth && img.loading !== 'lazy') remplacer(); else img.addEventListener('error', remplacer, { once: true });
  });

  /* ---------- Éteindre la lumière ---------- */
  var interrupteur = $('#theme-toggle');
  function nommer() { if (interrupteur) interrupteur.textContent = root.dataset.theme === 'dark' ? 'Rallumer la lumière' : 'Éteindre la lumière'; }
  if (interrupteur) {
    interrupteur.hidden = false; nommer();
    interrupteur.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('studioglsc-theme', root.dataset.theme); } catch (e) { /* stockage indisponible */ }
      nommer(); document.dispatchEvent(new CustomEvent('studio:theme'));
    });
  }

  /* ---------- Menu mobile ---------- */
  var bouton = $('#menu-toggle'), menu = $('#mobile-menu');
  function ouvrir(oui, focus) { menu.hidden = !oui; bouton.setAttribute('aria-expanded', String(oui)); bouton.textContent = oui ? 'Fermer' : 'Menu'; if (focus) bouton.focus(); }
  bouton.addEventListener('click', function () { ouvrir(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { ouvrir(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) ouvrir(false, true); });
})();
