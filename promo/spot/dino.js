/* Spot « Le dinosaure » (20 s) : votre vieux site rame, plante et fait fuir les clients. Instants repris dans audio.py. */
(function () {
  'use strict';
  const secousse = (t, l) => l.reduce((s, a) => s + (t >= a ? Math.exp(-(t - a) * 9) : 0), 0);
  function oeuf(t) { // 0 à 3 : quelque chose vit dans ce téléphone
    const s = secousse(t, [0, .5, 1, 1.5]); rect(-60, -60, W + 120, H + 120, '#1D3B33'); rect(-60, 1650, W + 120, 400, encre); avec(() => { X.globalAlpha = .5; rond(540, 1120, 620, '#28594A'); });
    const sort2 = saute(p(t, 1.5, 1.8)), v = Math.sin(t * 80) * 16 * (t < 1.5 ? s : 0);
    avec(() => { X.translate(540 + v, 1230 - s * 26); X.rotate(v * .002); X.scale(.82, .82);
      cadre(() => { rect(0, 0, 700, 1400, '#D7DCE8'); rect(0, 0, 700, 200, '#9AA3BC'); mot('Accueil', 50, 150, 60, blanc, { f: 'Fraunces', a: 'left', l: 0 }); for (let i = 0; i < 6; i++) rect(50, 1010 + i * 56, 600 - 200 * hasard(i), 20, '#A9B1C6'); rect(50, 260, 600, 690, encre);
        if (t < 1.5) avec(() => { X.beginPath(); X.rect(50, 260, 600, 690); X.clip(); rect(50, 260, 600, 690, VERT); const cl = p(t, .55, .66) - p(t, .72, .84), rx = Math.sin(t * 5) * 60; rond(350, 600, 230, lampe); avec(() => { X.translate(350 + rx, 600); X.scale(.34, 1); rond(0, 0, 170, encre); }); rect(50, 260, 600, 130 + 400 * cl, VERT2); rect(50, 850 - 280 * cl, 600, 400, VERT2); }); });
      if (t >= 1.5) { const trou = 'M20 300L110 340L160 230L260 330L350 210L430 320L560 230L600 350L690 320L640 480L700 600L620 700L680 860L540 860L470 960L350 890L220 970L160 860L30 880L80 720L10 610L90 480Z'; trace(trou, '#0E211C'); X.clip(new Path2D(trou)); trait(`M${330 - 60 * (1 - sort2)} 720L250 1100`, VERT, 330, 'round'); trait('M400 760L370 1100', '#A9DDB9', 90, 'round'); }
    });
    if (t >= 1.5) { const g = .55 + .45 * Math.abs(Math.sin((t - 1.5) * 9)) * (1 - p(t, 2.4, 2.7)); avec(() => { place(450, 1235, 2.25 * sort2, -.12 + Math.sin(t * 24) * .02 * (1 - p(t, 2.3, 2.6))); teteRex({ gueule: t < 2.6 ? g : .1, rx: 8 }); });
      for (let i = 0; i < 22; i++) { const q = t - 1.5, a = TAU * hasard(i); avec(() => { place(540 + Math.cos(a) * 1300 * q, 1150 + Math.sin(a) * 1100 * q + 900 * q * q, 1, q * 12 + i); trace('M-22 14L4 -26L24 18Z', i % 2 ? pale : clair); }); } }
    if (t < 1.5) claque(Math.max(t, .45), ['Votre site'], 0, 9, 330, 200); else { claque(t, ['a un certain', 'âge ?'], 1.5, 3.2, 300, 164, lampe); }
  }
  const titre = (t, l, a, z, taille = 230, c = encre) => claque(t, l, a, z, l.length > 1 ? 310 : 400, taille, c);
  function rame(t) { // 3 à 5,5
    const u = t - 3; rect(0, 0, W, H, '#BFE3EE'); rond(850, 700, 110, lampe); for (const [x, y, s] of [[220, 640, 1], [560, 760, .7]]) avec(() => { place(x - u * 20, y, s); rond(-60, 0, 44, blanc); rond(0, -22, 60, blanc); rond(66, 0, 42, blanc); rect(-60, 0, 126, 44, blanc, 20); });
    avec(() => { const h = Math.sin(t * 5) * 14; place(500, 1325 + h, 1, Math.sin(t * 5 + 1) * .05); avec(() => { place(0, -110, 1.28); rex({ assis: 1, bras: t * 5, effort: .9, gueule: .12 + .12 * Math.sin(t * 20), ry: 9, rx: 12, queue: t * 6, tete: .06 }); });
      trait(`M250 -40L520 ${120 + Math.sin(t * 5) * 20}`, '#8A5A2E', 24, 'round'); avec(() => { place(530, 128 + Math.sin(t * 5) * 20, 1, .55); rect(-20, -26, 130, 52, '#8A5A2E', 24); });
      trace('M-440 -10H440C420 170 320 230 200 230H-220C-340 230 -420 150 -440 -10Z', rouge); rect(-460, -34, 920, 46, blanc, 23); rect(-330, 50, 520, 54, blanc, 27); rect(-322, 58, 60 + 14 * Math.sin(t * 8), 38, bleu, 19); mot('3 %', 285, 98, 66, blanc); });
    eau(1540, t, 24, .9); titre(t, ['Il rame.'], 3, 5.6);
  }
  function plante(t) { // 5,5 à 8
    rect(0, 0, W, H, '#C9D8FC'); rond(170, 740, 100, lampe); trace('M-20 1560Q540 1500 1100 1560V1960H-20Z', '#7A4B1E'); for (let i = 0; i < 5; i++) trace(`M${-60 + i * 260} 1920L${60 + i * 220} 1580H${100 + i * 220}L${40 + i * 260} 1920Z`, '#6A3F18');
    const pousse = saute(p(t, 6, 6.4)); avec(() => { place(880, 1600, pousse); trait('M0 0V-220', VERT2, 18, 'round'); trace('M0 -90C60 -150 110 -130 120 -90C80 -60 30 -60 0 -90Z', VERT); for (let i = 0; i < 6; i++) avec(() => { X.translate(0, -250); X.rotate(i * TAU / 6 + Math.sin(t * 3) * .1); rond(0, -48, 32, rouge); }); rond(0, -250, 32, lampe); });
    avec(() => { const k = saute(p(t, 6.5, 6.75)); place(760, 1690, k, -.06); trait('M0 -20V110', '#8A5A2E', 22); rect(-190, -170, 380, 170, blanc, 16); mot('Erreur 404', 0, -62, 70, rouge); });
    avec(() => { place(370, 1385, 1.28, Math.sin(t * TAU) * .015); rex({ paille: 1, rx: 12, ry: 12, tete: .16, bras: t * 2, effort: .22, queue: t * 4, main: () => { place(20, 14, 1, .35 + Math.sin(t * TAU) * .1); trace('M-30 -10H40V54H-30Z', bleu); trait('M40 30L92 -8', bleu, 14, 'round'); X.strokeStyle = bleu; X.lineWidth = 9; X.beginPath(); X.arc(5, -10, 26, PI, 0); X.stroke(); } }); });
    for (let i = 0; i < 9; i++) { const v = (t * 1.8 + i / 9) % 1; rond(706 + v * 120 + hasard(i) * 30, 1230 + v * v * 230, 9, '#5F86F5'); } titre(t, ['Il plante.'], 5.5, 8.1);
  }
  const FUYARDS = [{ haut: rouge, coupe: 'chignon', cheveux: '#5A3420' }, { haut: bleu, coupe: 'court', cheveux: '#C4572E', barbe: 1 }, { haut: or, coupe: 'boucle', cheveux: encre, peau: '#8D5A3B' }, { haut: '#C2416F', coupe: 'long', cheveux: '#E2B04A' }];
  function fuite(t) { // 8 à 11
    const u = t - 8, court = u > 1; rect(0, 0, W, H, '#FBD3E0'); rect(0, 1640, W, 280, encre); for (let i = -1; i < 6; i++) rect(i * 260 - (court ? (u - 1) * 0 : 0), 1770, 140, 16, '#3A435C', 8);
    FUYARDS.forEach((g, i) => { const d = 1 + i * .1, k = Math.max(0, u - d), x = 640 + i * 120 + k * k * 1500 + k * 300, c = u > d; if (x > 1300) return; avec(() => { place(x, 1700 + (i % 2) * 60 - (c ? Math.abs(Math.sin(t * 22 + i)) * 40 : u > .7 ? 26 * Math.sin(p(u, .7, 1) * PI) : 0), 3.5, c ? .16 : 0); if (!c) X.scale(-1, 1); perso({ ...g, bas: nuit, jambe: c ? Math.sin(t * 22 + i) * 1.6 : 0, g: u > .7 ? [-PI * .7, -PI * .5 + Math.sin(t * 30) * .2] : undefined, d: u > .7 ? [-PI * .3, -PI * .5 + Math.sin(t * 30 + 2) * .2] : undefined }); }); for (let q = 0; q < 3; q++) if (c && k < .5) { X.globalAlpha = .5 * (1 - k * 2); rond(640 + i * 120 - q * 40 + k * 80, 1690, 20 + k * 90, blanc); X.globalAlpha = 1; } });
    avec(() => { const triste = p(u, 2, 2.3); place(300, 1400, 1.2, 0); rex({ bras: t * 2, effort: .3, queue: t * 7 * (1 - triste), gueule: u > .3 && u < 1 ? .35 + .3 * Math.sin(t * 18) : 0, tete: .24 * triste, ry: 10 * triste, rx: 12, main: () => { place(10, -6, 1); trait('M0 20V-40', VERT2, 8); for (let i = 0; i < 5; i++) rond(Math.cos(i * TAU / 5) * 20, -56 + Math.sin(i * TAU / 5) * 20, 15, [rouge, blanc][i % 2]); rond(0, -56, 12, lampe); } }); });
    if (u < 1.3) parle(560, 745, 620, 200, 690, 960, saute(p(u, .25, .45)) * (1 - entre(p(u, 1.15, 1.3))), [['Bonjour !', 130]]);
    if (u > 2) parle(820, 850, 300, 190, 640, 1040, saute(p(u, 2.1, 2.3)), [['Oh.', 130]]); titre(t, ['Il fait fuir', 'les clients.'], 8, 11.1, 184);
  }
  function comete(t) { // 11 à 14
    const u = t - 11, k = entre(p(u, 0, 3)); rect(-60, -60, W + 120, H + 120, nuit); for (let i = 0; i < 50; i++) rond(hasard(i) * W, hasard(i * 3) * 1500, 2 + 4 * hasard(i * 7), blanc); X.globalAlpha = .55 * k; rect(-60, -60, W + 120, H + 120, or); X.globalAlpha = 1;
    trace('M-60 1500L200 1180L330 1300L470 1100L700 1420L1140 1300V1700H-60Z', '#1B2D66'); rect(-60, 1640, W + 120, 360, '#0B1220');
    const mx = mix(1010, 620, k), my = mix(560, 1130, k), ms = mix(.32, 2.3, k); avec(() => { place(mx, my, ms, .62); const f = Math.sin(t * 40) * 12; trace(`M-110 0C-100 -240 ${-30 + f} -340 ${40 + f} -520C60 -340 110 -240 110 0Z`, rouge); trace(`M-78 0C-70 -180 ${-14 - f} -230 ${10 - f} -360C40 -230 78 -180 78 0Z`, lampe); rond(0, 0, 112, bleu); avec(() => { place(-70, -70, 140 / 64, 0); X.translate(32, 32); X.rotate(-.62); X.translate(-32, -32); trace(LOGO, blanc); }); });
    const part = u > 1.5, x = part ? 330 - entre(p(u, 1.5, 3)) * 1100 : 330, pas = part ? Math.sin(t * 14) : 0;
    avec(() => { place(x, 1420 - Math.abs(pas) * 16, 1.05); if (part) X.scale(-1, 1); rex({ marche: pas * .8, queue: t * 4, tete: part ? .04 : -.24 * doux(p(u, .1, .4)), rx: 8, ry: part ? 0 : -9, gueule: u > 1 && u < 1.45 ? .25 + .15 * Math.sin(t * 24) : 0, effort: .15, bras: t, main: () => { if (u > .9) { place(10, 8, 1); trait('M-16 0V-14H16V0', '#8A5A2E', 8); rect(-54, 0, 108, 78, '#C98A4B', 12); rect(-34, 0, 10, 78, '#8A5A2E'); rect(24, 0, 10, 78, '#8A5A2E'); } } }); });
    if (u > .95) parle(560, 780, 760, 200, 640, 1000, saute(p(u, 1, 1.2)) * (1 - entre(p(u, 1.75, 1.9))), [['Bon. J’y vais.', 118]]); claque(t, ['Il est temps.'], 11, 14.2, 400, 172);
  }
  function neuf(t) { // 14 à 16
    rayons(t, bleu, '#3155DE', 1180); claque(t, ['Place au neuf.'], 14.05, 16.2, 380, 158); const k = saute(p(t, 14, 14.35)); for (let i = 0; i < 26; i++) { const q = t - 14, a = -PI * hasard(i); rond(540 + Math.cos(a) * 1200 * q, 1700 + Math.sin(a) * 1900 * q + 1700 * q * q, 10 + 24 * hasard(i * 3), i % 2 ? '#7A4B1E' : lampe); }
    avec(() => { place(540, 1200 + (1 - k) * 1300, .84, (1 - k) * .4 + Math.sin(t * 2) * .012); cadre(() => { const e = (i) => { const q = sort(p(t, 14.2 + i * .08, 14.45 + i * .08)); X.globalAlpha = q; X.translate(0, (1 - q) * 70); };
      rect(0, 0, 700, 1400, blanc); avec(() => { e(0); rect(0, 0, 700, 640, lampe); }); avec(() => { e(1); mot('Bonjour.', 48, 330, 150, encre, { a: 'left' }); mot('En pleine forme.', 48, 430, 66, encre, { a: 'left' }); }); avec(() => { e(2); rect(48, 490, 300, 104, bleu, 20); mot('Réserver', 198, 560, 56, blanc); });
      ['Rapide', 'Lisible', 'À jour'].forEach((l, i) => avec(() => { e(3 + i); const y = 790 + i * 180; rect(48, y - 90, 604, 150, pale, 28); mot(l, 180, y + 8, 66, encre, { a: 'left' }); trait(`M92 ${y - 16}l22 24l40 -50`, '#2FA866', 17, 'round'); })); }); });
  }
  lecteur((t) => {
    const s = secousse(t, [0, .5, 1, 1.5, 11.5, 12, 12.5, 13, 13.5, 14, 19, 19.5]) * (t > 11 && t < 14 ? .5 : 1); avec(() => { X.translate(Math.sin(t * 95) * 16 * s, Math.cos(t * 83) * 20 * s); const m = 1 + .03 * s; X.translate(540, 960); X.scale(m, m); X.translate(-540, -960);
      if (t < 3) oeuf(t); else if (t < 5.5) rame(t); else if (t < 8) plante(t); else if (t < 11) fuite(t); else if (t < 14) comete(t); else if (t < 16) neuf(t);
      else fin(t, 16, (u) => { const x = mix(-360, 560, p(u, .5, 3.4)), pas = u < 3.4 ? Math.sin(u * TAU) : 0; avec(() => { place(x, 1712 - 240 * .52 - Math.abs(pas) * 10, .52); rex({ marche: pas * .8, lunettes: 1, queue: u * 5, effort: .2, bras: u, main: () => { place(10, 8, 1); trait('M-16 0V-14H16V0', '#8A5A2E', 8); rect(-54, 0, 108, 78, '#C98A4B', 12); rect(-34, 0, 10, 78, '#8A5A2E'); rect(24, 0, 10, 78, '#8A5A2E'); } }); }); }); });
    eclat(t, [[1.5, .12], [3, .1], [5.5, .1], [8, .1], [11, .1], [14, .35], [16, .14]]);
  }, 20);
})();
