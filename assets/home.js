/* StudioGLSC : comportement de la page d'accueil. Se charge après studio.js, offres.js (prix) et apercu.js (métiers). */
(function () {
  'use strict';
  var C = window.StudioCfg, $ = C.$, $$ = C.$$, calme = C.reduceMotion, O = window.OFFRES;
  var INSEC = '\u00a0';
  function eur(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, INSEC) + INSEC + '€'; }
  function typo(t) { return t.replace(/ (?=[?!:;»€])/g, INSEC).replace(/« /g, '«' + INSEC).replace(/(\d) h\b/g, '$1' + INSEC + 'h'); }
  function ecrire(sel, t) { $$(sel).forEach(function (e) { e.textContent = t; }); }

  /* ---------- La boutique du visiteur ---------- */
  var racine = document.documentElement, champMetier = $('#metier'), champNom = $('#entreprise'), mienne = $('.f-mienne');
  var EXEMPLE = 'Boulangerie Martin';
  var COULEURS = [['Bleu', '#2447D6'], ['Rouge', '#B23A2E'], ['Vert', '#1F6B4F'], ['Prune', '#8A3B78'], ['Canard', '#0F5C63'], ['Ardoise', '#33405C']];
  var CARACTERES = [['Franc', 'franc'], ['Chaleureux', 'chaleureux'], ['Élégant', 'elegant']];
  // `auto` : le nom d'exemple s'écrit tout seul ; `touche` : le visiteur a écrit quelque chose.
  var b = { nom: '', auto: true, touche: false, couleur: '', caractere: -1 }, minuteur, vu;

  function boutique() {
    vu = window.Apercu(champMetier.value);
    var m = vu.m, nom = b.nom.trim(), enseigne = nom || 'Votre nom ici', ouvert = !!nom || b.touche;
    var couleur = b.couleur || m.c, caractere = b.caractere < 0 ? m.p : b.caractere;
    [mienne, $('#monsite')].forEach(function (e) { e.style.setProperty('--teinte', couleur); e.dataset.caractere = CARACTERES[caractere][1]; });
    mienne.classList.toggle('ouverte', ouvert);
    mienne.style.setProperty('--lettres', Math.min(9.6, 150 / enseigne.length).toFixed(2) + 'cqw');
    ecrire('[data-enseigne]', enseigne); ecrire('span[data-nom], strong[data-nom]', nom || 'Votre entreprise');
    ecrire('[data-legende]', nom || 'Emplacement libre'); ecrire('[data-sous-legende]', ouvert ? 'Votre site, entrer' : typo('La vôtre ?'));
    ['titre', 'sous', 'act', 'menu'].forEach(function (k) { ecrire('[data-m="' + k + '"]', typo(m[k])); });
    ['p1', 'p2', 'p3'].forEach(function (k) { $$('[data-trace="' + k + '"]').forEach(function (p) { p.setAttribute('d', m[k] || ''); }); });
    $$('[data-lignes]').forEach(function (ul) {
      ul.textContent = '';
      for (var i = 0; i < m.l.length; i += 2) { var li = document.createElement('li'), a = document.createElement('span'), p = document.createElement('strong'); a.textContent = m.l[i]; p.textContent = typo(m.l[i + 1]); li.append(a, p); ul.append(li); }
    });
    $$('#couleurs button').forEach(function (x, i) { x.setAttribute('aria-pressed', String(COULEURS[i][1] === couleur)); });
    $$('#caracteres button').forEach(function (x, i) { x.setAttribute('aria-pressed', String(i === caractere)); });
    $('#appel').textContent = typo(nom && !b.auto ? 'On ouvre ' + nom + ' ?' : 'On ouvre la vôtre ?');
    $('#aide').textContent = typo(!b.touche ? 'Boulangère, tatoueur, fabricante de voiles : écrivez votre métier, même s’il est rare.'
      : !vu.nom ? 'N’importe quel métier. Votre boutique est la première de la rue.'
        : vu.connu ? 'Votre boutique a ouvert, juste en dessous.'
          : '« ' + vu.nom + ' » : ce n’était pas prévu dans l’aperçu. Votre vrai site, lui, sera dessiné autour de votre métier.');
    if (choisi || b.touche) resumer();
  }
  function stopExemple() { clearTimeout(minuteur); if (b.auto) { b.auto = false; b.nom = ''; champNom.value = ''; } }
  champNom.addEventListener('focus', function () { stopExemple(); boutique(); });
  champNom.addEventListener('input', function () { stopExemple(); b.nom = champNom.value; boutique(); });
  champMetier.addEventListener('focus', function () { if (b.touche) return; stopExemple(); b.touche = true; champMetier.value = ''; boutique(); });
  champMetier.addEventListener('input', function () { stopExemple(); b.touche = true; b.couleur = ''; b.caractere = -1; boutique(); });
  function bouton(boite, nom, classe, go) { var x = document.createElement('button'); x.type = 'button'; x.className = classe; x.addEventListener('click', function () { go(); boutique(); }); boite.append(x); return x; }
  COULEURS.forEach(function (c) { var x = bouton($('#couleurs'), c[0], 'pot', function () { b.couleur = c[1]; }); x.setAttribute('aria-label', c[0]); x.style.backgroundColor = c[1]; });
  CARACTERES.forEach(function (c, i) { bouton($('#caracteres'), c[0], 'btn caractere ' + c[1], function () { b.caractere = i; }).textContent = c[0]; });
  // Après une visite précédente, le navigateur peut avoir gardé ce que le visiteur avait écrit : on le respecte.
  if (champNom.value || champMetier.value !== 'boulangerie') { b.auto = false; b.touche = true; b.nom = champNom.value; }
  else if (calme) { b.nom = EXEMPLE; champNom.value = EXEMPLE; }
  else {
    var i = 0, lettre = function () { i += 1; b.nom = champNom.value = EXEMPLE.slice(0, i); boutique(); if (i < EXEMPLE.length) minuteur = setTimeout(lettre, 75); };
    minuteur = setTimeout(lettre, 1400);
  }

  /* ---------- Entrer dans une boutique ---------- */
  var visite = $('#visite'), cadre = $('#visite-cadre'), monsite = $('#monsite');
  function ouvrir(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); racine.classList.add('en-visite'); }
  [visite, monsite].forEach(function (d) {
    d.addEventListener('close', function () { racine.classList.remove('en-visite'); if (d === visite) cadre.textContent = ''; });
    $$('[data-ressortir]', d).forEach(function (x) { x.addEventListener('click', function () { d.close(); }); });
  });
  $$('[data-demo]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !visite.showModal) return; // nouvel onglet demandé, ou navigateur ancien : lien normal
      e.preventDefault();
      $('#visite-titre').textContent = a.dataset.nom + '.'; $('#visite-texte').textContent = a.dataset.texte; $('#visite-lien').href = a.getAttribute('href');
      var f = document.createElement('iframe'); f.src = a.getAttribute('href'); f.title = 'Site de démonstration : ' + a.dataset.nom;
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms');
      cadre.textContent = ''; cadre.append(f); ouvrir(visite);
    });
  });
  $('[data-monsite]').addEventListener('click', function () { ouvrir(monsite); });
  $('#phrase').addEventListener('submit', function (e) { e.preventDefault(); ouvrir(monsite); });

  /* ---------- Marcher dans la rue ---------- */
  var rue = $('#rue'), loin = $('.silhouette');
  rue.addEventListener('scroll', function () { loin.style.transform = 'translateX(' + (-rue.scrollLeft * .3) + 'px)'; }, { passive: true });
  $$('[data-aller]').forEach(function (x) { x.addEventListener('click', function () { rue.scrollBy({ left: x.dataset.aller * Math.min(820, innerWidth * .86), behavior: calme ? 'auto' : 'smooth' }); }); });

  /* ---------- Le jour et la nuit ---------- */
  var heure = $('#heure'), accueil = document.body;
  function melange(a, z, t) { return 'rgb(' + a.map(function (x, k) { return Math.round(x + (z[k] - x) * t); }).join(',') + ')'; }
  function ciel() {
    var h = +heure.value, n = h < 8 ? (8 - h) / 2 : h <= 17 ? 0 : h < 21 ? (h - 17) / 4 : 1, t = (h - 6.5) / 14;
    accueil.style.setProperty('--nuit', n.toFixed(3));
    accueil.style.setProperty('--ciel', n < .5 ? melange([36, 71, 214], [27, 45, 140], n * 2) : melange([27, 45, 140], [18, 28, 78], n * 2 - 1));
    accueil.style.setProperty('--soleil-x', (4 + t * 92).toFixed(1) + '%'); accueil.style.setProperty('--soleil-y', (10 + 62 * Math.pow((t - .5) * 2, 2)).toFixed(1) + '%');
    accueil.classList.toggle('nuit', n > .7); accueil.classList.toggle('jour', n <= .7);
    var txt = h >= 24 ? 'minuit' : Math.floor(h) + INSEC + 'h' + (h % 1 ? INSEC + '30' : '');
    $('#heure-txt').textContent = txt; heure.setAttribute('aria-valuetext', txt);
    $('#phrase-rue').textContent = n > .6 ? 'Les boutiques dorment. Leurs sites, eux, répondent encore.' : 'Six commerces fictifs, six sites qui fonctionnent. Entrez, ou faites tomber la nuit.';
  }
  function selonTheme() { heure.value = racine.dataset.theme === 'dark' ? 22 : 15; ciel(); }
  heure.addEventListener('input', ciel);
  document.addEventListener('studio:theme', selonTheme);

  /* ---------- Le prix (tarifs : window.OFFRES, généré depuis tools/content/offres.mjs) ---------- */
  var taille = $('#sim-taille'), memo = { pages: 1, produits: 1 }, prix = {}, choisi = false;
  var PAGES = ['Accueil', 'Services', 'Photos', 'Tarifs', 'Contact', 'Équipe', 'Avis', 'Actus', 'Questions', 'Galerie'];
  function coche(id) { return $('#sim-' + id).checked; }
  function calculer() {
    var vente = coche('vente'), n = +taille.value, plusieurs = !vente && n > 1;
    if (vente) memo.produits = n; else memo.pages = n;
    // Les formules Vitrine comprennent déjà la fiche Google et la retouche des photos.
    ['google', 'photos'].forEach(function (id) {
      var c = $('#sim-' + id), p = c.parentNode.lastElementChild; if (plusieurs && !c.disabled) c.dataset.avant = c.checked ? '1' : '';
      if (plusieurs) c.checked = true; else if (c.disabled) c.checked = c.dataset.avant === '1';
      c.disabled = plusieurs; p.textContent = plusieurs ? 'compris' : p.dataset.prix;
    });
    var g = coche('google'), r = coche('reseaux'), ph = coche('photos'), s = coche('serenite'), o = O.options;
    var tranche = vente ? O.boutique[n - 1] : plusieurs ? O.vitrine[n < 4 ? 0 : n < 7 ? 1 : 2] : [O.express, O.express];
    var pack = !vente && n === 1 && g && r && ph;
    var plus = pack ? O.pack - O.express : (g && !plusieurs ? o.google.price : 0) + (r ? o.reseaux.price : 0) + (ph && !plusieurs ? o.photos.price : 0);
    var bas = tranche[0] + plus, haut = tranche[1] ? tranche[1] + plus : 0, ferme = bas === haut, mois = O.serenite.essentiel.month;
    var texte = vente ? ['Jusqu’à 10 produits', 'De 11 à 50 produits', 'Plus de 50 produits'][n - 1] : n === 1 ? 'Une page' : n + ' pages', total = (ferme ? '' : 'dès ') + eur(bas);
    $('#sim-taille-txt').textContent = texte; taille.setAttribute('aria-valuetext', texte);
    $('#sim-total').textContent = total;
    $('#sim-detail').textContent = (pack ? 'C’est le Pack Lancement : ' + eur(O.express + o.google.price + o.reseaux.price + o.photos.price - O.pack) + ' de moins. ' : '').replace(' :', INSEC + ':')
      + (ferme ? 'Prix ferme.' : haut ? 'Entre ' + eur(bas) + ' et ' + eur(haut) + ' selon le contenu, fixé dans le devis.' : 'Le montant exact dépend de votre catalogue, il est fixé dans le devis.') + (s ? ' Puis ' + eur(mois) + ' par mois, sans engagement.' : '');
    prix = {
      service: vente ? 'Boutique en ligne' : plusieurs ? 'Vitrine' : pack ? 'Pack Lancement' : 'Express',
      texte: [texte.toLowerCase() + (vente ? ' en vente en ligne' : '')].concat(g ? 'fiche Google' : [], r ? 'visuels réseaux' : [], ph ? 'photos retouchées' : [], total, s ? 'puis ' + eur(mois) + ' par mois' : []).join(', ')
    };
    // La maison grandit avec le site : une fenêtre par page, une devanture pour vendre.
    var maison = $('#maison'), etages = $('#etages'), nf = vente ? [4, 7, 10][n - 1] : n, cols = Math.min(nf, 5), noms = vente ? ['Accueil', 'Panier', 'Contact'] : PAGES;
    maison.dataset.cols = cols; maison.classList.toggle('vend', vente); maison.classList.toggle('sur-google', g); maison.classList.toggle('sur-reseaux', r); maison.classList.toggle('en-photo', ph); maison.classList.toggle('gardee', s);
    while (etages.children.length > nf) etages.lastChild.remove();
    while (etages.children.length < nf) { var f = document.createElement('div'); f.className = 'fen'; f.append(document.createElement('span')); etages.append(f); }
    $$('.fen span', etages).forEach(function (e, k) { e.textContent = noms[k] || 'Produits'; });
  }
  $('#calcul').addEventListener('input', function (e) {
    choisi = true;
    if (e.target.id === 'sim-vente') { taille.max = e.target.checked ? 3 : 10; taille.value = e.target.checked ? memo.produits : memo.pages; }
    calculer(); resumer();
  });
  $('#calcul').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#sim-demander').addEventListener('click', function () { choisi = true; resumer(); });
  function resumer() {
    var metier = b.touche && vu.nom ? vu.nom.toLowerCase() : '';
    $('#resume').textContent = [metier, choisi ? prix.texte : 'site à définir ensemble'].filter(Boolean).join(', ') + '.';
    $('#resume-lien').textContent = choisi ? 'Changer' : 'Calculer mon prix';
  }

  /* ---------- La demande de devis ---------- */
  var form = $('#contact-form'), envoi = $('#step-send'), etat = $('#form-status'), merci = $('#form-done');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function valeur(k) { return form.elements[k].value.trim(); }
  function erreur(k, message) { $('[data-error="' + k + '"]', form).textContent = message; if (message) form.elements[k].setAttribute('aria-invalid', 'true'); else form.elements[k].removeAttribute('aria-invalid'); return message ? form.elements[k] : null; }
  function verifier() {
    var e = valeur('email');
    var premier = [erreur('name', valeur('name') ? '' : 'Indiquez votre nom.'),
      erreur('email', !e ? 'Indiquez votre adresse e-mail.' : EMAIL_RE.test(e) ? '' : 'Cette adresse e-mail ne semble pas valide (exemple : nom@domaine.fr).'),
      erreur('timing', valeur('timing') ? '' : 'Choisissez un délai.')].filter(Boolean)[0];
    if (premier) premier.focus();
    return !premier;
  }
  // Le service de demandes n'accepte que des valeurs connues pour l'activité et le besoin : les mots exacts du visiteur partent dans le message.
  function demande() {
    var lignes = [];
    if (b.touche && vu.nom) lignes.push('Mon activité : ' + vu.nom);
    if (b.nom.trim() && !b.auto) lignes.push('Mon entreprise : ' + b.nom.trim());
    if (choisi) lignes.push('Mon estimation : ' + prix.texte + '.');
    if (valeur('message')) lignes.push((lignes.length ? '\n' : '') + valeur('message'));
    return { activity: b.touche ? vu.activity : 'Autre activité', service: choisi ? prix.service : 'Autre demande', timing: valeur('timing'), name: valeur('name'), email: valeur('email'), phone: valeur('phone'), message: lignes.join('\n'), website: '' };
  }
  function courriel(d) {
    return ['Bonjour Gabin,', '', d.message, '', 'Activité : ' + d.activity, 'Besoin : ' + d.service, 'Délai souhaité : ' + d.timing, '', 'Nom : ' + d.name, 'E-mail : ' + d.email].concat(d.phone ? 'Téléphone : ' + d.phone : []).join('\n');
  }
  function remercier(d, parMail) {
    var objet = 'Demande de contact StudioGLSC, ' + d.service, texte = courriel(d);
    $('#done-title').textContent = 'Merci ' + d.name.split(/\s+/)[0] + INSEC + '!';
    $('#done-text').textContent = parMail ? 'Votre messagerie va s’ouvrir avec le message préparé : il ne reste qu’à l’envoyer pour finaliser votre demande.' : 'Votre demande est bien arrivée. ' + (C.REPLY_DELAY ? 'Je vous réponds ' + C.REPLY_DELAY + '.' : 'Je vous réponds directement.');
    $('#done-fallback').hidden = !parMail;
    if (parMail) $('#done-copy').value = 'À : pro@glsc.fr\nObjet : ' + objet + '\n\n' + texte;
    form.hidden = true; merci.hidden = false; merci.focus({ preventScroll: true }); merci.scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' });
    if (parMail) location.href = 'mailto:pro@glsc.fr?subject=' + encodeURIComponent(objet) + '&body=' + encodeURIComponent(texte);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!verifier() || form.elements.website.value) return; // champ piège rempli : un robot
    var d = demande();
    if (!C.CONTACT_ENDPOINT) { remercier(d, true); return; }
    envoi.disabled = true; etat.textContent = 'Envoi en cours…';
    fetch(C.CONTACT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return false; })
      .catch(function () { return true; }) // service indisponible : on retombe sur l'e-mail
      .then(function (parMail) { envoi.disabled = false; etat.textContent = ''; remercier(d, parMail); });
  });
  $('#done-restart').addEventListener('click', function () { form.reset(); ['name', 'email', 'timing'].forEach(function (k) { erreur(k, ''); }); merci.hidden = true; form.hidden = false; form.elements.name.focus(); });
  $('#done-copy-btn').addEventListener('click', function () {
    var boite = $('#done-copy'), x = this, fait = function () { x.textContent = 'Message copié'; };
    boite.select();
    (navigator.clipboard ? navigator.clipboard.writeText(boite.value) : Promise.reject()).then(fait, function () { document.execCommand('copy'); fait(); });
  });

  if (coche('vente')) taille.max = 3; // case gardée cochée par le navigateur après un retour en arrière
  calculer(); boutique(); selonTheme();
})();
