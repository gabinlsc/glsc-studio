(function () {
  'use strict';
  var D = window.Demo, $ = D.$, $$ = D.$$;
  var PH = [
    { id: 'aube', t: 'Aube au large', p: 'janvier, 8 h 40', f: ['mer', 'lumiere'], w: 1600, h: 1066 },
    { id: 'ecume', t: 'Écume', p: 'juin, 13 h 10', f: ['mer'], w: 1000, h: 1500 },
    { id: 'lande', t: 'Éclaircie', p: 'octobre, 9 h 05', f: ['terre', 'lumiere'], w: 1600, h: 960 },
    { id: 'crique', t: 'La crique', p: 'août, 11 h 20', f: ['mer', 'terre'], w: 1400, h: 933 },
    { id: 'maree-basse', t: 'Marée basse', p: 'septembre, 20 h 10', f: ['mer', 'lumiere'], w: 1600, h: 1036 },
    { id: 'moisson', t: 'Après la moisson', p: 'août, 21 h 05', f: ['terre', 'lumiere'], w: 1600, h: 900 },
    { id: 'brume', t: 'Brume', p: 'novembre, 8 h 15', f: ['terre'], w: 1000, h: 1400 },
    { id: 'calme', t: 'Mer calme', p: 'mai, 7 h 30', f: ['mer'], w: 1600, h: 1066 }
  ];
  var src = function (p) { return 'img/' + p.id + '.webp'; };
  var two = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- Diaporama ---------- */
  var slides = $('#slides'), idx = 0, timer, DUR = 7000, paused = false, started = 0;
  PH.forEach(function (p, i) {
    var d = document.createElement('div'); d.className = 'slide' + (i === 0 ? ' on' : ''); d.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
    var im = document.createElement('img'); im.src = src(p); im.alt = p.t + ', ' + p.p; im.width = p.w; im.height = p.h; if (i > 0) im.loading = 'lazy'; d.append(im); slides.append(d);
  });
  var bar = $('#bar'), anim;
  function go(n) {
    idx = (n + PH.length) % PH.length;
    $$('.slide', slides).forEach(function (s, i) { s.classList.toggle('on', i === idx); s.setAttribute('aria-hidden', String(i !== idx)); var im = $('img', s); im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; });
    $('#cur').textContent = two(idx + 1); $('#caption').textContent = PH[idx].t + ', ' + PH[idx].p;
    if (anim) anim.cancel();
    if (!D.calm) { anim = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: DUR, fill: 'forwards' }); anim.onfinish = function () { if (!paused) go(idx + 1); }; if (paused) anim.pause(); }
    else bar.style.transform = 'scaleX(' + ((idx + 1) / PH.length) + ')';
  }
  $('#prev').addEventListener('click', function () { go(idx - 1); });
  $('#next').addEventListener('click', function () { go(idx + 1); });
  var stage = $('.stage');
  function pause(v) { paused = v; if (anim) v ? anim.pause() : anim.play(); }
  stage.addEventListener('mouseenter', function () { pause(true); }); stage.addEventListener('mouseleave', function () { pause(false); });
  stage.addEventListener('focusin', function () { pause(true); }); stage.addEventListener('focusout', function () { pause(false); });
  document.addEventListener('visibilitychange', function () { pause(document.hidden); });
  go(0);

  /* ---------- Galerie + filtre ---------- */
  var grid = $('#grid');
  PH.forEach(function (p, i) {
    var li = document.createElement('li'); li.className = 'tile'; li.dataset.f = p.f.join(' ');
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Agrandir : ' + p.t + ', ' + p.p);
    var im = document.createElement('img'); im.src = src(p); im.alt = ''; im.width = p.w; im.height = p.h; im.loading = 'lazy';
    var c = document.createElement('span'); c.className = 'cap'; var bt = document.createElement('b'); bt.textContent = p.t; c.append(bt, document.createTextNode(p.p));
    b.append(im, c); li.append(b); grid.append(li);
    b.addEventListener('click', function () { openLb(PH.indexOf(p), b); });
  });
  $$('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filters button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('.tile', grid).forEach(function (t) { var ok = b.dataset.f === 'all' || t.dataset.f.split(' ').indexOf(b.dataset.f) > -1; t.hidden = !ok; if (ok) t.classList.add('in'); });
    });
  });

  /* ---------- Visionneuse (élément <dialog> : focus piégé et Échap natifs) ---------- */
  var lb = $('#lb'), cur = 0, opener;
  function showLb(n) { cur = (n + PH.length) % PH.length; var p = PH[cur]; var im = $('#lb-img'); im.src = src(p); im.alt = p.t; $('#lb-cap').textContent = p.t + ', ' + p.p + ' (' + (cur + 1) + ' sur ' + PH.length + ')'; }
  function openLb(n, from) { opener = from; showLb(n); if (lb.showModal) lb.showModal(); else lb.setAttribute('open', ''); $('#lb-x').focus(); }
  $('#lb-x').addEventListener('click', function () { lb.close(); });
  $('#lb-p').addEventListener('click', function () { showLb(cur - 1); }); $('#lb-nx').addEventListener('click', function () { showLb(cur + 1); });
  lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') showLb(cur - 1); if (e.key === 'ArrowRight') showLb(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('close', function () { if (opener) opener.focus(); });
  var x0 = null; lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) showLb(cur + (dx < 0 ? 1 : -1)); x0 = null; });

  /* ---------- Simulateur de tirages ---------- */
  var FORMATS = [['30 × 40 cm', 90], ['40 × 60 cm', 150], ['60 × 90 cm', 290]], FINS = [['Papier seul', 0], ['Cadre bois', 70], ['Dibond', 55]], f = 1, fin = 0;
  var sel = $('#t-img'), eur = function (n) { return n.toLocaleString('fr-FR') + ' €'; };
  PH.forEach(function (p, i) { var o = document.createElement('option'); o.value = i; o.textContent = p.t; sel.append(o); });
  function opts(box, arr, get, set) { arr.forEach(function (a, i) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(i === get())); b.textContent = a[0]; b.addEventListener('click', function () { set(i); $$('[role=radio]', box).forEach(function (x, k) { x.setAttribute('aria-checked', String(k === i)); }); sum(); }); box.append(b); }); }
  opts($('#t-fmt'), FORMATS, function () { return f; }, function (i) { f = i; });
  opts($('#t-fin'), FINS, function () { return fin; }, function (i) { fin = i; });
  function sum() {
    var p = PH[sel.value]; $('#t-pic').src = src(p); $('#t-pic').alt = p.t;
    $('#t-frame').className = 't-frame' + (fin === 1 ? ' cadre' : fin === 2 ? ' dibond' : '');
    $('#t-l1').textContent = p.t + ' · ' + FORMATS[f][0]; $('#t-p1').textContent = eur(FORMATS[f][1]);
    $('#t-l2').textContent = FINS[fin][0]; $('#t-p2').textContent = FINS[fin][1] ? eur(FINS[fin][1] * (f + 1) / 2 | 0 || FINS[fin][1]) : 'Inclus';
    var extra = FINS[fin][1] ? (FINS[fin][1] * (f + 1) / 2 | 0 || FINS[fin][1]) : 0;
    $('#t-tot').textContent = eur(FORMATS[f][1] + extra);
  }
  sel.addEventListener('change', sum); sum();
  $('#t-cta').addEventListener('click', function () { $('#c-msg').value = 'Bonjour, je souhaite le tirage « ' + PH[sel.value].t + ' » en ' + FORMATS[f][0] + ', finition : ' + FINS[fin][0].toLowerCase() + '.'; });

  /* ---------- Contact (démonstration) ---------- */
  $('#c-form').addEventListener('submit', function (e) {
    e.preventDefault(); var n = $('#c-name'), m = $('#c-mail'), ok = true; $('#c-e1').textContent = $('#c-e2').textContent = '';
    if (n.value.trim().length < 2) { $('#c-e1').textContent = 'Indiquez votre nom.'; ok = false; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value)) { $('#c-e2').textContent = 'Indiquez une adresse e-mail valide.'; ok = false; }
    if (!ok) return; $('#c-form').hidden = true; $('#c-done').hidden = false;
  });
})();
