(function () {
  'use strict';
  var D = window.Demo, $ = D.$, $$ = D.$$;
  var eur = function (n) { return (Math.round(n / 50) * 50).toLocaleString('fr-FR') + ' €'; };

  /* ---------- Avant, après ---------- */
  var stage = $('#ba'), range = $('#ba-range');
  function setPos(v) { stage.style.setProperty('--pos', v + '%'); range.setAttribute('aria-valuetext', Math.round(v) + ' % après'); }
  range.addEventListener('input', function () { setPos(range.value); }); setPos(50);
  /* Petite démonstration au premier passage */
  if (!D.calm && 'IntersectionObserver' in window) {
    var once = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; once.disconnect(); var t0 = performance.now(); (function f(t) { var p = Math.min(1, (t - t0) / 1600); var v = 50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p); if (!touched) { range.value = v; setPos(v); } if (p < 1 && !touched) requestAnimationFrame(f); })(t0); }, { threshold: .6 });
    var touched = false; ['pointerdown', 'keydown'].forEach(function (e) { range.addEventListener(e, function () { touched = true; }); }); once.observe(stage);
  }

  /* ---------- Estimateur ---------- */
  var TYPES = [
    ['Isolation des combles', 35, 0, 'm²', 'Isolation soufflée ou en rouleaux, pare-vapeur inclus.', ['Diagnostic préalable', 'Matériaux et pose', 'Évacuation des gravats']],
    ['Fenêtres et portes', 480, 150, 'unité', 'Dépose, pose en rénovation, finitions intérieures.', ['Fourniture et pose', 'Joints et finitions', 'Reprise des enduits']],
    ['Salle de bain', 800, 1800, 'm²', 'Dépose, plomberie, étanchéité, carrelage, équipements.', ['Démolition et évacuation', 'Plomberie, électricité', 'Carrelage et équipements']],
    ['Extension', 2200, 6000, 'm²', 'Étude, fondations, gros œuvre, charpente, finitions.', ['Étude et permis', 'Gros œuvre et toiture', 'Isolation et finitions']]
  ], FIN = [['Essentielle', 1], ['Confort', 1.28], ['Premium', 1.65]], ti = 0, fi = 1, S = $('#e-s');
  function opts(box, arr, get, set) { arr.forEach(function (a, i) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(i === get())); b.textContent = a[0]; b.addEventListener('click', function () { set(i); $$('[role=radio]', box).forEach(function (x, k) { x.setAttribute('aria-checked', String(k === i)); }); calc(); }); box.append(b); }); }
  opts($('#e-type'), TYPES, function () { return ti; }, function (i) { ti = i; if (i === 1) { S.min = 1; S.max = 15; S.step = 1; S.value = 6; } else { S.min = 5; S.max = i === 0 ? 150 : i === 2 ? 20 : 80; S.step = i === 2 ? 1 : 5; S.value = i === 0 ? 50 : i === 2 ? 6 : 25; } });
  opts($('#e-fin'), FIN, function () { return fi; }, function (i) { fi = i; });
  function calc() {
    var t = TYPES[ti], n = +S.value, unit = ti === 1 ? ' fenêtre' + (n > 1 ? 's' : '') : ' m²'; $('#e-so').textContent = n + unit;
    var base = (t[2] + t[1] * n) * FIN[fi][1], lo = base * .9, hi = base * 1.18;
    $('#e-v').textContent = eur(lo) + ' – ' + eur(hi); $('#e-d').textContent = t[4];
    var pts = $('#e-pts'); pts.textContent = ''; t[5].forEach(function (p, k) { var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'); a.textContent = p; b.textContent = ['≈ 25 %', '≈ 55 %', '≈ 20 %'][k]; b.className = 'tnum'; li.append(a, b); pts.append(li); });
  }
  S.addEventListener('input', calc); calc();
  $('#e-go').addEventListener('click', function () { $('#d-msg').value = 'Projet : ' + TYPES[ti][0].toLowerCase() + ', ' + $('#e-so').textContent + ', finition ' + FIN[fi][0].toLowerCase() + '. Estimation affichée : ' + $('#e-v').textContent + '.'; });

  /* ---------- Devis (démonstration) ---------- */
  $('#dv-form').addEventListener('submit', function (e) {
    e.preventDefault(); var n = $('#d-name'), c = $('#d-contact'), ok = true; $('#d-e1').textContent = $('#d-e2').textContent = '';
    if (n.value.trim().length < 2) { $('#d-e1').textContent = 'Indiquez votre nom.'; ok = false; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.value.trim()) && c.value.replace(/\D/g, '').length < 10) { $('#d-e2').textContent = 'Indiquez un e-mail valide ou un numéro à 10 chiffres.'; ok = false; }
    if (ok) { $('#d-done').hidden = false; }
  });
})();
