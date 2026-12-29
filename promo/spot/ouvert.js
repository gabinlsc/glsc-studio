/* Spot « Vous êtes ouvert ? » (20 s) : le même coup de fil, partout. Instants repris dans audio.py. */
(function () {
  'use strict';
  const ROUX = '#C4572E', LUI = { cheveux: ROUX, coupe: 'court', moustache: 1 }, AU_TEL = [-.1, -PI * .74];
  // le coup de fil : ça sonne à 0, on décroche à .4, la question, puis la réponse à r
  function appel(u, x, y, s, r, rep, o = {}) {
    if (u < .45) avec(() => { X.translate(x, y); for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { X.strokeStyle = o.trait || encre; X.globalAlpha = Math.floor(u * 16 + i) % 2 ? 1 : .25; X.lineWidth = 12; X.lineCap = 'round'; X.beginPath(); const c = q > 0 ? 0 : PI; X.arc(0, 0, 80 * s + i * 40, c - .6, c + .6); X.stroke(); } });
    parle(540, 400, 980, 380, x, y - 60, saute(p(u, .5, .72)), [['Vous êtes', 176], ['ouvert ?', 176]]);
    if (rep) { const k = saute(p(u, r, r + .2)); if (k > 0) avec(() => { place(o.rx ?? 270, o.ry ?? 860, k, -.06); X.font = `700 ${o.rt || 150}px ID`; X.letterSpacing = '-6px'; const w = X.measureText(rep).width + 110; rect(-w / 2, -118, w, 200, o.fond || encre, 48); mot(rep, 0, 34, o.rt || 150, o.c || blanc); }); }
  }
  const main = (m, u) => combine(m.d[0] - 1, m.d[1] - 2, 1.05, -.25 + (u < .45 ? Math.sin(u * 90) * .25 : 0));

  function magasin(u) {
    rect(0, 0, W, H, '#CFEBD8'); rect(0, 1130, W, 20, '#A7D3B6'); for (const y of [900, 1090]) { rect(660, y, 420, 22, '#2C7A53'); for (let i = 0; i < 4; i++) rect(690 + i * 96, y - 90 - (i % 2) * 26, 62, 90 + (i % 2) * 26, [rouge, lampe, bleu, '#F2A7C3'][i], 10); }
    avec(() => { place(270, 840, 1, Math.sin(u * 5) * .02); trait('M-140 -200L0 -330L140 -200', encre, 8); rect(-240, -210, 480, 230, encre, 28); X.strokeStyle = lampe; X.lineWidth = 10; X.beginPath(); X.roundRect(-218, -188, 436, 186, 18); X.stroke(); mot('OUVERT', 0, -60, 100, lampe, { l: -.03 }); });
    avec(() => { place(640, 1880, 7); const m = perso({ ...LUI, haut: blanc, tablier: '#2C7A53', d: AU_TEL, tete: .03 }); main(m, u); });
    rect(0, 1560, W, 400, '#8A5A2E'); rect(0, 1530, W, 46, '#6E4522'); appel(u, 745, 1130, 1, 1.2, 'Oui.', { ry: 1130 });
  }
  function bain(u, t) {
    rect(0, 0, W, H, '#BFD0FA'); for (let y = 0; y < 1900; y += 135) for (let x = 0; x < W; x += 135) rect(x + 5, y + 5, 125, 125, '#D6E1FD', 8); trait('M960 1500V700Q960 620 880 620H800', '#8E9CC9', 26, 'round'); rect(700, 610, 150, 34, '#8E9CC9', 16);
    for (let i = 0; i < 30; i++) { const v = (t * 1.6 + hasard(i)) % 1; rect(712 + hasard(i * 3) * 126, 660 + v * 760, 7, 46, blanc, 4); }
    avec(() => { place(560, 1960, 7); const m = perso({ ...LUI, haut: peau, assis: 1, coiffe: 'douche', d: AU_TEL, tete: Math.sin(u * 5) * .03 }); main(m, u); });
    for (let i = 0; i < 22; i++) rond(120 + i * 41, 1440 + Math.sin(i * 2.1 + t * 2) * 22, 74 + 20 * hasard(i), blanc); trace('M30 1460H1050C1050 1720 960 1830 800 1830H280C120 1830 30 1720 30 1460Z', blanc); rect(10, 1440, 1060, 54, pale, 27); trait('M250 1830l-30 70M830 1830l30 70', or, 34, 'round');
    avec(() => { place(190, 1385, 1.3, Math.sin(t * 5) * .08); canard(); }); appel(u, 665, 1210, 1, 1.2, 'Oui…', { ry: 1090 });
  }
  function lit(u, t) {
    rect(0, 0, W, H, nuit); for (let i = 0; i < 24; i++) rond(hasard(i) * W, hasard(i * 3) * 900, 3 + 3 * hasard(i * 7), blanc); rect(90, 1100, 900, 700, '#6E4522', 60); rect(250, 1180, 640, 330, pale, 90);
    avec(() => { place(560, 1970, 7); const m = perso({ ...LUI, haut: clair, bas: clair, coiffe: 'nuit', d: AU_TEL, tete: .1 + Math.sin(u * 4) * .03 }); main(m, u); });
    trace('M40 1500Q560 1420 1040 1500V1920H40Z', bleu); trace('M40 1500Q560 1420 1040 1500V1580Q560 1500 40 1580Z', pale); for (let i = 0; i < 9; i++) rond(130 + (i % 5) * 210 + (i > 4 ? 100 : 0), i > 4 ? 1800 : 1680, 20, '#5F7BEA');
    avec(() => { place(210, 1000, 1); rect(-160, -72, 320, 144, encre, 26); mot('3 h 12', 0, 34, 100, rouge, { l: -.02 }); }); appel(u, 665, 1220, 1, 1.2, 'Ouiii.', { ry: 1270, rx: 230, rt: 128, fond: blanc, c: encre, trait: lampe });
  }
  function ciel(u, t) {
    rect(0, 0, W, H, '#8FB4F7'); for (let i = 0; i < 8; i++) avec(() => { place(hasard(i + 4) * W, 2100 - ((t * 900 + hasard(i * 5) * 2400) % 2400), .8 + hasard(i)); rond(-60, 0, 44, blanc); rond(0, -22, 60, blanc); rond(66, 0, 42, blanc); rect(-60, 0, 126, 44, blanc, 20); });
    avec(() => { X.translate(540, 500); X.rotate(Math.sin(t * 3) * .09); X.translate(-540, -500); trait('M130 900L515 1330M400 930L525 1330M680 930L560 1330M950 900L570 1330', blanc, 6); trace('M90 910C90 540 990 540 990 910Q880 850 770 910Q655 850 540 910Q425 850 310 910Q200 850 90 910Z', rouge); trace('M310 910C320 700 440 634 540 634C640 634 760 700 770 910Q655 850 540 910Q425 850 310 910Z', blanc);
      avec(() => { place(540, 1740, 4.6); const m = perso({ ...LUI, haut: or, bas: nuit, lunettes: 1, jambe: Math.sin(t * 10) * .6, d: AU_TEL, g: [-PI * .8 + Math.sin(t * 13) * .3, -PI * .6] }); main(m, u); trait('M-13 -88L10 -46M13 -88L-10 -46', encre, 4); }); });
    appel(u, 640, 1230, .8, 1.15, 'OUI !', { rx: 860, ry: 1560, rt: 170 });
  }
  function mariage(u, t) { // 3 s
    rect(0, 0, W, H, '#FDE7EE'); X.strokeStyle = '#7FBF95'; X.lineWidth = 46; X.beginPath(); X.moveTo(110, 1720); X.lineTo(110, 1160); X.arc(540, 1160, 430, PI, 0); X.lineTo(970, 1720); X.stroke(); for (let i = 0; i < 26; i++) { const a = PI + i / 25 * PI; rond(540 + Math.cos(a) * 430 + (hasard(i) - .5) * 40, 1160 + Math.sin(a) * 430 + (hasard(i * 3) - .5) * 40, 20 + 14 * hasard(i * 5), ['#F2A7C3', blanc, rouge][i % 3]); } rect(0, 1710, W, 210, '#E7B8C8');
    const oui = u > 2, saut = oui ? Math.abs(Math.sin((u - 2) * TAU)) * 70 : 0, pr = u > 1 && u < 2;
    avec(() => { place(540, 1650, 4); perso({ haut: nuit, bas: nuit, coupe: 'chignon', cheveux: '#8E9CC9', peau: '#8D5A3B', cravate: rouge, g: [PI * .4, -.1], d: [PI * .6, PI + .1], tete: pr ? .14 : 0 }); rect(-16, -66, 32, 22, lampe, 2); });
    avec(() => { place(270, 1790 - saut, 5); perso({ haut: blanc, robe: 1, bas: peau, coupe: 'long', cheveux: '#5A3420', coiffe: 'voile', g: oui ? [-PI * .7, -PI * .55] : undefined, d: oui ? [-PI * .3, -PI * .45] : [.3, -.3], tete: pr ? -.1 : 0 }); });
    avec(() => { place(810, 1790 - saut, 5); X.scale(-1, 1); const m = perso({ ...LUI, haut: bleu, bas: nuit, cravate: lampe, d: u > .95 ? [-.1, -PI * .74] : undefined, g: oui ? [-PI * .7, -PI * .55] : undefined }); if (u > .95) main(m, u - 1); });
    if (u < .98) parle(540, 400, 980, 380, 540, 1090, saute(p(u, 0, .2)) * (1 - p(u, .88, .98)), [['Voulez-vous', 156], ['l’épouser ?', 156]], nuit, blanc);
    if (u >= 1) appel(u - 1, 740, 1180, .8, 9, '', {}); if (oui) { const k = saute(p(u, 2, 2.2)); avec(() => { place(540, 850, .92 * k * (1 + .04 * Math.sin(u * TAU * 2)), -.05); rect(-350, -190, 700, 330, rouge, 70); mot('OUI !', 0, 72, 270, blanc); }); for (let i = 0; i < 70; i++) { const v = u - 2 + hasard(i) * .3; avec(() => { place(hasard(i * 3) * W, -60 + v * 1300 * (.6 + hasard(i * 5)), 1, v * 9 + i); rect(-14, -7, 28, 14, [bleu, lampe, rouge, blanc, '#7FBF95'][i % 5], 3); }); } }
  }
  function lune(u, t) { // 1,5 s, silence
    rect(0, 0, W, H, '#05080F'); for (let i = 0; i < 60; i++) rond(hasard(i) * W, hasard(i * 3) * 1500, 2 + 4 * hasard(i * 7), blanc); rond(190, 980, 130, '#3F72E8'); avec(() => { X.beginPath(); X.arc(190, 980, 130, 0, TAU); X.clip(); trace('M90 900C150 860 210 900 190 960C170 1010 110 1000 90 960Z', '#4FAE7C'); rond(270, 1050, 50, '#4FAE7C'); rond(230, 880, 24, blanc); });
    trace('M-40 1640Q540 1480 1120 1640V1960H-40Z', '#C9CEDC'); for (const [x, y, r] of [[200, 1720, 60], [840, 1700, 44], [520, 1830, 80]]) avec(() => { X.translate(x, y); X.scale(1, .35); rond(0, 0, r, '#A6ADC2'); });
    avec(() => { place(600, 1690 - Math.sin(p(u, 0, 1.5) * PI) * 90, 5.2, Math.sin(u * 2) * .06); trace('M-22 -94H-10V-46H-22Z', '#8E9CC9'); const m = perso({ ...LUI, haut: blanc, bas: blanc, manche: blanc, d: [-.3, -PI * .62], g: [PI * .75, PI * .6] }); rect(-8, -74, 20, 14, bleu, 3); X.strokeStyle = blanc; X.lineWidth = 4; X.beginPath(); X.arc(1, -110, 23, 0, TAU); X.stroke(); X.globalAlpha = .25; rond(1, -110, 23, clair); X.globalAlpha = 1; combine(m.d[0], m.d[1] - 6, 1.05); });
    parle(540, 400, 980, 380, 700, 1010, saute(p(u, .2, .5)), [['Vous êtes', 176], ['ouvert ?', 176]]); const k = sort(p(u, .95, 1.1)); avec(() => { X.globalAlpha = k; mot('… oui.', 270, 1290, 130, blanc); });
  }
  function plage(t) { // 12,5 à 16 : le site répond
    const u = t - 12.5; rect(0, 0, W, H, '#FFE3A8'); rond(170, 760, 120, lampe); rect(0, 1180, W, 300, '#4F78F0'); for (let i = 0; i < 6; i++) rect((i * 230 + t * 40) % 1300 - 150, 1230 + (i % 3) * 66, 130, 10, '#9DB6FA', 5); trace('M-20 1400Q540 1350 1100 1400V1960H-20Z', '#F4CF8A');
    claque(t, ['Votre site répond', 'à votre place.'], 12.55, 16.3, 310, 132, encre);
    const k = saute(p(t, 12.7, 13.05)); avec(() => { place(745, 1090 + (1 - k) * 1300, .66, .05 + Math.sin(t * 2) * .01); cadre(() => {
      const e = (i) => { const q = sort(p(t, 13 + i * .08, 13.2 + i * .08)); X.globalAlpha = q; X.translate(0, (1 - q) * 60); };
      rect(0, 0, 700, 1400, blanc); avec(() => { e(0); rect(0, 0, 700, 420, '#2C7A53'); mot('Nos horaires', 48, 220, 92, blanc, { a: 'left' }); const b = saute(p(t, 14, 14.25)); avec(() => { place(48, 320, .001 + b); rect(0, -52, 430, 104, blanc, 52); rond(56, 0, 16, '#2FA866'); mot('Ouvert', 92, 22, 62, encre, { a: 'left' }); }); });
      [['Lundi', 'Fermé'], ['Mardi', '9 h à 19 h'], ['Mercredi', '9 h à 19 h'], ['Jeudi', '9 h à 19 h'], ['Vendredi', '9 h à 19 h'], ['Samedi', '10 h à 18 h'], ['Dimanche', 'Plage']].forEach(([j, h], i) => avec(() => { e(1 + i); const y = 530 + i * 122; if (i) rect(48, y - 82, 604, 3, '#D9DEEA'); mot(j, 48, y, 52, encre, { f: 'Inter', g: 600, a: 'left', l: -.03 }); mot(h, 652, y, 52, i === 6 ? rouge : '#566074', { f: 'Inter', g: 600, a: 'right', l: -.03 }); })); }); });
    // parasol, transat
    trait('M110 1700L230 1000', blanc, 18, 'round'); avec(() => { place(232, 1000, 1, .17); trace('M-260 60C-240 -140 240 -140 260 60Z', rouge); trace('M-90 60C-80 -130 80 -130 90 60Z', blanc); });
    avec(() => { place(250, 1640, 1); trait('M-150 -150L240 90M-60 90L60 -30M-190 90L-90 -110', '#8A5A2E', 22, 'round'); trait('M-170 -170L60 -20L300 -20', bleu, 40, 'round'); avec(() => { place(90, -52, 3.6, -.95); X.translate(0, 42); perso({ ...LUI, haut: rouge, lunettes: 1, assis: 1, g: [-PI * .75, -PI * .1], d: [-PI * .1, -PI * .9], tete: Math.sin(t * TAU) * .05 }); }); trait('M90 -40L330 -44', peau, 38, 'round'); trait('M330 -44v-40', peau, 30, 'round'); });
    avec(() => { place(900, 1690, 1.15, Math.sin(t * 4) * .05); canard(true); });
  }
  lecteur((t) => {
    if (t < 2) magasin(t); else if (t < 4) bain(t - 2, t); else if (t < 6) lit(t - 4, t); else if (t < 8) ciel(t - 6, t); else if (t < 11) mariage(t - 8, t); else if (t < 12.5) lune(t - 11, t); else if (t < 16) plage(t);
    else fin(t, 16, (u) => { const v = u > 3 ? Math.sin(u * 90) * 14 : 0, k = saute(p(u, 1.9, 2.2)); avec(() => { place(540 + v, 1620 + (1 - k) * 500, .27, u > 3 ? Math.sin(u * 70) * .06 : 0); cadre(() => { rect(0, 0, 700, 1400, u > 3 ? '#2FA866' : nuit); }); }); parle(330, 1470, 560, 190, 480, 1590, saute(p(u, 3.25, 3.45)), [['Vous êtes…', 96]]); });
    eclat(t, [[2, .08], [4, .08], [6, .08], [8, .08], [10, .12], [12.5, .14], [16, .14]]);
  }, 20);
})();
