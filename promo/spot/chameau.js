/* Spot « Le bouche-à-oreille » (20 s) : gâteaux, château, chapeaux… chameaux. Instants repris dans audio.py. */
(function () {
  'use strict';
  const GENS = [
    { haut: rouge, bas: nuit, coupe: 'chignon', cheveux: '#5A3420' }, { haut: '#2C7A53', bas: encre, coupe: 'court', cheveux: '#C4572E', barbe: 1 },
    { haut: '#F2A7C3', bas: nuit, coupe: 'boucle', cheveux: encre, peau: '#8D5A3B' }, { haut: or, bas: bleu, coupe: 'chauve', cheveux: '#D9DEEA', moustache: 1 }, { haut: bleu, bas: nuit, coupe: 'long', cheveux: '#E2B04A' }];
  const FONDS = ['#DDE5FD', '#FFE3A8', '#CFEBD8', '#FBD3E0', '#DDE5FD', '#FFE3A8', '#CFEBD8'], PAS = 540, COUPES = [0, 2, 4, 5.5, 7];
  const DITS = [['Elle fait de super', 'gâteaux.'], ['Elle vit dans un', 'château.'], ['Elle vend des', 'chapeaux.'], ['Elle dresse des', 'chameaux !']];

  const gateau = (n = 1) => { rect(-120, 60, 240, 18, clair, 9); rect(-92, -20, 184, 82, '#F2A7C3', 14); trace('M-92 6V-24Q-92 -36 -80 -36H80Q92 -36 92 -24V6Q76 30 61 6Q46 30 31 6Q15 30 0 6Q-15 30 -31 6Q-46 30 -61 6Q-76 30 -92 6Z', blanc); for (const x of [-52, 0, 52]) { rect(x - 5, -78, 10, 42, bleu, 4); trace(`M${x} ${-112 - 6 * n}C${x + 16} -92 ${x + 10} -80 ${x} -80C${x - 10} -80 ${x - 16} -92 ${x} ${-112 - 6 * n}Z`, or); } };
  const chateau = () => { const g = '#9AA6CF'; rect(-130, -50, 260, 130, g); for (const x of [-130, 78]) { rect(x - 8, -96, 68, 176, '#B7C1E2'); trace(`M${x - 20} -96L${x + 26} -170L${x + 72} -96Z`, bleu); rect(x + 16, -60, 20, 34, nuit, 10); } for (let i = -2; i < 3; i++) rect(i * 34 - 11, -72, 22, 24, g); trace('M-34 80V24C-34 -18 34 -18 34 24V80Z', nuit); trait('M0 -72V-150', encre, 6); trace('M0 -150L52 -134L0 -116Z', rouge); };
  const chapeau = () => { trace('M-78 40L-64 -110Q0 -130 64 -110L78 40Z', nuit); rect(-76, -6, 152, 34, rouge); trait('M-134 46Q0 84 134 46', nuit, 26, 'round'); };
  const DESSINS = [() => gateau(), chateau, chapeau, () => { X.scale(.62, .62); X.translate(20, -70); chameau(); }];

  function rumeur(t) {
    const n = COUPES.findIndex((c, i) => t < COUPES[i + 1]), a = COUPES[n], z = COUPES[n + 1], glisse = n ? io(p(t, a - .02, a + .34)) : 1, cam = (n - 1 + glisse) * PAS;
    const v = 1 + n * .35, bouge = Math.sin(t * TAU * 2 * v);
    avec(() => { X.translate(270 - cam, 0); for (let i = -2; i < 7; i++) { rect(i * PAS - 270, 0, PAS + 1, H, FONDS[i + 2 > 6 ? 0 : i + 2]); rect(i * PAS - 270, 1770, PAS + 1, 150, encre); }
      GENS.forEach((g, i) => { if (Math.abs(i - n) > 2) return; const parleur = i === n, ecoute = i === n + 1; avec(() => { place(i * PAS + (parleur ? 40 : ecoute ? -20 : 0), 1790 - (parleur ? Math.abs(bouge) * 12 : 0), 5.6, parleur ? .05 : ecoute ? -.02 : 0); if (!parleur) X.scale(i > n ? -1 : 1, 1); perso({ ...g, tete: parleur ? .1 + bouge * .05 : ecoute ? .1 + .05 * Math.sin(t * 9) : 0, d: parleur ? [-.25, -PI * .52 + bouge * .08] : undefined, g: ecoute && n === 3 ? [-PI * .75, -PI * .55] : undefined }); }); }); });
    // la bulle
    const k = saute(p(t, a + (n ? .22 : 0) - (n ? 0 : .4), a + (n ? .5 : 0))), part = 1 - entre(p(t, z - .1, z)); const [d1, d2] = DITS[n];
    const T = [220, 220, 200, 186][n];
    if (k > 0) avec(() => { const e = k * part, sec = n === 3 ? Math.sin(t * 70) * 5 : 0; X.translate(330 + sec, 1010); X.scale(e, e); X.translate(-330, -1010); trace('M250 860L330 1010L380 860Z', blanc); rect(40, 230, 1000, 660, blanc, 64); mot(d1, 540, 346, 100, encre); mot(d2, 540, 532, T, n === 3 ? rouge : bleu, { l: -.05 }); avec(() => { place(540, [752, 772, 765, 752][n], [1.05, .9, 1, .86][n] * saute(p(t, a + .4, a + .65) || (n ? 0 : 1)), Math.sin(t * TAU) * .05); DESSINS[n](); }); });
  }

  function boutique(t) { // 7 à 12,5 : la réalité
    const c = '#F2A7C3'; rect(0, 0, W, H, '#FFE9B8'); avec(() => { place(860, 250, 1); rond(0, 0, 110, lampe); }); for (const [x, y, s] of [[180, 330, 1], [640, 180, .7]]) avec(() => { place(x + (t - 7) * 14, y, s); rond(-60, 0, 44, blanc); rond(0, -22, 60, blanc); rond(66, 0, 42, blanc); rect(-60, 0, 126, 44, blanc, 20); });
    rect(40, 560, 640, 1130, '#FBD3E0'); rect(10, 530, 700, 50, encre); rect(80, 640, 560, 160, blanc); mot('Pâtisserie', 360, 748, 104, '#C2416F', { f: 'Fraunces', g: 700, l: -.02 }); rect(90, 980, 330, 420, '#BFD0FA'); rect(460, 980, 170, 710, '#C2416F'); rect(484, 1010, 122, 260, '#FFE9B8');
    for (let q = 0; q < 8; q++) { const w = 640 / 8; X.fillStyle = q % 2 ? '#C2416F' : blanc; X.beginPath(); X.rect(40 + q * w, 850, w, 70); X.arc(40 + q * w + w / 2, 920, w / 2, 0, PI); X.fill(); } rect(40, 836, 640, 18, encre);
    rect(0, 1690, W, 230, encre);
    const arr = sort(p(t, 7.6, 8.4)), av = t > 9.75 ? io(p(t, 9.75, 10)) * (1 - doux(p(t, 10.05, 10.5))) : 0, mange = t >= 10, S2 = 1.3, cx = mix(1700, 905, arr), pas = t < 8.4 ? Math.sin(t * 16) : 0;
    // la pâtissière et son gâteau
    const choc = t > 10 ? saute(p(t, 10.05, 10.3)) : 0; avec(() => { place(215, 1700, 4.7); const m = perso({ haut: blanc, tablier: '#C2416F', manche: blanc, bas: nuit, coupe: 'court', cheveux: '#5A3420', coiffe: 'toque', tete: arr * -.06 - choc * .12, g: [PI * .62, PI * .5], d: [.05, -.12] }); avec(() => { place(m.d[0] + 8, m.d[1] - 4, 1); rect(-24, -3, 48, 4, clair, 2); if (!mange) { place(0, -16, .2); gateau(Math.sin(t * 20)); } else for (let i = 0; i < 5; i++) rond(-14 + i * 7, -5, 1.6, '#F2A7C3'); }); });
    // le client arrive à dos de chameau
    avec(() => { place(cx, 1700 - 236 * S2 - Math.abs(pas) * 14, S2); avec(() => { place(-1, -40, 2.5); perso({ haut: bleu, coupe: 'court', cheveux: encre, assis: 1, coiffe: 'melon', tete: t > 8.5 && t < 10 ? Math.sin(t * 14) * .06 : 0, d: t > 8.5 && t < 10 ? [-.4, -1.1] : [PI * .42, PI * .4], g: [PI * .6, PI * .45] }); });
      X.scale(1, 1); chameau({ marche: pas, tete: [-28 * av, 74 * av], ouvre: av && !mange ? av : 0, rot: -.08 * av, mache: mange ? (t - 10) * 2 : 0 }); });
    if (mange && t < 10.6) for (let i = 0; i < 14; i++) { const q = t - 10, an = -PI * hasard(i); rond(530 + Math.cos(an) * 520 * q * (.5 + hasard(i * 3)), 1240 + Math.sin(an) * 700 * q + 1700 * q * q, 13 * hasard(i * 7) + 6, i % 2 ? blanc : '#F2A7C3'); }
    const b = saute(p(t, 8.5, 8.75)) * (1 - entre(p(t, 9.8, 9.95))); parle(560, 470, 960, 400, 880, 960, b, [['C’est ici,', 132], ['les chameaux ?', 132]]);
    if (t > 11) { rect(0, 0, W, 800 * sort(p(t, 11, 11.25)), bleu); if (t < 12.6) { claque(t, ['Le bouche-', 'à-oreille,', 'c’est bien.'], 11.05, 12.7, 330, 176); } }
  }

  function clair2(t) { // 12,5 à 16 : le site
    rayons(t, bleu, '#3155DE', 1150); claque(t, ['Un site,', 'c’est plus clair.'], 12.55, 16.3, 300, 140);
    const k = saute(p(t, 12.6, 13)); avec(() => { place(540, 1220 + (1 - k) * 1300, .84, Math.sin(t * 2) * .012); cadre(() => {
      const e = (i) => { const q = sort(p(t, 13 + i * .12, 13.3 + i * .12)); X.globalAlpha = q; X.translate(0, (1 - q) * 70); };
      rect(0, 0, 700, 1400, '#FBD3E0'); avec(() => { e(0); rect(0, 0, 700, 200, blanc); mot('Pâtisserie', 44, 150, 62, '#C2416F', { f: 'Fraunces', a: 'left', l: -.02 }); rond(618, 131, 12, '#2FA866'); mot('Ouvert', 596, 148, 36, encre, { f: 'Inter', g: 600, a: 'right', l: -.02 }); });
      avec(() => { e(1); mot('Des gâteaux.', 48, 370, 106, encre, { a: 'left' }); }); avec(() => { e(3); mot('Que des', 48, 480, 106, encre, { a: 'left' }); mot('gâteaux.', 48, 590, 106, encre, { a: 'left' }); });
      avec(() => { e(4); place(265, 870, 1.5); gateau(Math.sin(t * 20)); }); avec(() => { e(5); rect(48, 1060, 604, 136, '#C2416F', 24); mot('Commander', 350, 1148, 66, blanc); }); });
      const s = saute(p(t, 14.5, 14.75)); if (s > 0) avec(() => { place(520, 810, 1.02 * s, -.14 + Math.sin(t * 6) * .02); rond(0, 0, 178, lampe); avec(() => { place(6, 12, .5); chameau(); }); trait('M-122 -122L122 122', rouge, 24, 'round'); X.strokeStyle = rouge; X.lineWidth = 24; X.beginPath(); X.arc(0, 0, 172, 0, TAU); X.stroke(); }); });
  }

  lecteur((t) => {
    if (t < 7) rumeur(t); else if (t < 12.5) boutique(t); else if (t < 16) clair2(t);
    else fin(t, 16, (u) => { const x = mix(1500, 700, sort(p(u, .4, 1.6))); avec(() => { place(x, 1712 - 236 * .66, .66); chameau({ marche: u < 1.5 ? Math.sin(u * 14) * p(u, 1.5, 1.2) : 0, mache: u * 2, tete: u > 3 ? [-10, 10] : [0, 0] }); }); parle(250, 1480, 330, 140, 420, 1510, saute(p(u, 3, 3.22)), [['Psst…', 96]]); });
    eclat(t, [[7, .1], [10, .12], [12.5, .12], [16, .14]]);
  }, 20);
})();
