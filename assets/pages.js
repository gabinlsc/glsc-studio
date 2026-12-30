/* StudioGLSC : petits comportements des pages intérieures. Sans JavaScript, tout le contenu reste lisible et chaque lien fonctionne. */
(function () {
  'use strict';
  var $ = window.StudioCfg.$, $$ = window.StudioCfg.$$;

  /* ---------- Démos : une enseigne ouvre la boutique correspondante ---------- */
  var enseignes = $$('.enseignes a');
  function montrer(id) {
    if (!enseignes.some(function (a) { return a.hash === '#' + id; })) return;
    enseignes.forEach(function (a) { if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    $$('.demo').forEach(function (d) { d.classList.toggle('vue', d.id === id); });
  }
  enseignes.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); montrer(a.hash.slice(1)); history.replaceState(null, '', a.hash); }); });
  if (enseignes.length && location.hash) montrer(location.hash.slice(1));

  /* ---------- Métiers : la ligne ouverte s'allume sur le téléphone ---------- */
  var lignes = $$('.vitrines details');
  lignes.forEach(function (d, i) {
    d.addEventListener('toggle', function () {
      if (d.open) lignes.forEach(function (x) { if (x !== d) x.open = false; });
      $$('.telephone .zone').forEach(function (z, k) { z.classList.toggle('vue', !!lignes[k] && lignes[k].open); });
    });
    if (i === 0) d.open = true;
  });
  /* ---------- « Un autre métier » : le titre reprend les mots du visiteur ---------- */
  var champ = $('#autre-metier'), titre = $('#titre-metier');
  if (champ) {
    var ecrire = function () { titre.textContent = 'Site web pour ' + (champ.value.trim() || 'votre métier à vous'); };
    champ.addEventListener('input', ecrire); if (champ.value) ecrire();
  }

  /* ---------- Qui je suis : les objets du comptoir ---------- */
  var objets = $$('.objet');
  function poser(i) {
    objets.forEach(function (o, k) { o.setAttribute('aria-pressed', String(k === i)); });
    $$('.explication').forEach(function (x, k) { x.classList.toggle('vue', k === i); });
  }
  objets.forEach(function (o, i) {
    o.setAttribute('role', 'button'); o.setAttribute('tabindex', '0');
    o.addEventListener('click', function () { poser(i); });
    o.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poser(i); } });
  });
  if (objets.length) poser(0);
})();
