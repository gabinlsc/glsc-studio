/* StudioGLSC : centre de marque. Couleurs, copie, aperçu des logos sur fond, essai typographique. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Couleurs des pastilles : appliquées via le CSSOM (la CSP interdit les styles en ligne) */
  $$('.bk-sw-fill').forEach(function (e) { e.style.backgroundColor = e.dataset.bg; e.style.color = e.dataset.fg; });

  /* Copier une couleur ou un texte */
  var toast = document.createElement('div'), minuteur; toast.className = 'toast'; toast.setAttribute('role', 'status'); document.body.append(toast);
  function dire(t) { toast.textContent = t; toast.classList.add('vu'); clearTimeout(minuteur); minuteur = setTimeout(function () { toast.classList.remove('vu'); }, 2200); }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.dataset.copy, court = v.length < 20 ? ' : ' + v : '';
      if (!navigator.clipboard) { dire('Copie impossible ici. Le code : ' + v); return; }
      navigator.clipboard.writeText(v).then(function () { dire((b.dataset.copied || 'Copié') + court); }, function () { dire('Copie refusée par le navigateur. Le code : ' + v); });
    });
  });

  /* Aperçu des logos sur fond clair / sombre / bleu / transparent */
  var stages = $$('.bk-stage'), btns = $$('[data-bgset]');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      stages.forEach(function (s) { s.className = 'bk-stage ' + (b.dataset.bgset === 'auto' ? s.dataset.bg : b.dataset.bgset); });
    });
  });

  /* Essai typographique : le texte d'origine revient si le champ est vidé */
  var demo = $('#type-demo');
  if (demo) { var base = demo.textContent; demo.addEventListener('blur', function () { if (!demo.textContent.trim()) demo.textContent = base; }); demo.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); demo.blur(); } }); }

  /* Inclinaison du monogramme du héros */
  var art = $('.bk-hero-art'), mark = $('.bk-hero-mark');
  if (art && mark && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    art.addEventListener('pointermove', function (e) { var r = art.getBoundingClientRect(); mark.style.setProperty('--bkr', (((e.clientX - r.left) / r.width - .5) * 22).toFixed(1) + 'deg'); });
    art.addEventListener('pointerleave', function () { mark.style.setProperty('--bkr', '0deg'); });
  }
})();
