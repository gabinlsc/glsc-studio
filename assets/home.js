/* Accueil : le formulaire « Je vous rappelle ». Sans JavaScript, le numéro et l'e-mail restent là. */
(function () {
  'use strict';
  var C = window.StudioCfg, $ = C.$;
  var form = $('#contact-form'), envoi = $('#step-send'), etat = $('#form-status'), merci = $('#form-done');
  function valeur(k) { return form.elements[k].value.trim(); }
  function erreur(k, message) {
    $('[data-error="' + k + '"]', form).textContent = message;
    if (message) form.elements[k].setAttribute('aria-invalid', 'true'); else form.elements[k].removeAttribute('aria-invalid');
    return message ? form.elements[k] : null;
  }
  function verifier() {
    var chiffres = valeur('phone').replace(/\D/g, '').length;
    var premier = [erreur('name', valeur('name').length > 1 ? '' : 'Écrivez votre nom.'),
      erreur('phone', chiffres >= 10 && chiffres <= 15 ? '' : 'Écrivez votre numéro en entier, 10 chiffres.')].filter(Boolean)[0];
    if (premier) premier.focus();
    return !premier;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!verifier() || form.elements.website.value) return; // champ piège rempli : un robot
    envoi.disabled = true; etat.textContent = 'Envoi en cours…';
    var d = { name: valeur('name'), phone: valeur('phone'), email: '', activity: 'Autre activité', service: 'Autre demande', timing: 'Dès que possible', message: 'Demande de rappel depuis la page d’accueil.', website: '' };
    fetch(C.CONTACT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); etat.textContent = ''; form.hidden = true; merci.hidden = false; merci.focus(); })
      .catch(function () { envoi.disabled = false; etat.textContent = 'L’envoi n’a pas marché. Appelez-moi, c’est plus simple.'; });
  });
})();
