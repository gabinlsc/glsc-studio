/* Spot « Le chat » (17 s) : il pousse les boutons de votre site hors de la table. Instants repris dans audio.py. */
(function () {
  'use strict';
  const N = '#1B2140', N2 = '#2C355E';
  function chat(o = {}) { // assis, de face, pattes à y = 0, environ 420 de haut ; patte 0 à 1 vers la droite
    const q = o.queue || 0; trait(`M-90 -30C-190 -20 ${-230 + Math.sin(q) * 40} -120 ${-190 + Math.sin(q) * 50} ${-190 + Math.cos(q) * 20}`, N, 34, 'round'); trace('M-120 0C-140 -150 -90 -250 0 -250C90 -250 140 -150 120 0Z', N); trace('M-50 0C-60 -110 -40 -190 0 -200C40 -190 60 -110 50 0Z', N2); for (const s of [-1, 1]) if (!(o.patte && s > 0)) { rect(s * 48 - 32, -40, 64, 44, N, 22); }
    avec(() => { X.translate(0, -290); X.rotate(o.tete || 0); trace('M-104 -30L-96 -146L-34 -92Z', N); trace('M104 -30L96 -146L34 -92Z', N); trace('M-88 -62L-84 -118L-52 -88Z', '#F2A7C3'); trace('M88 -62L84 -118L52 -88Z', '#F2A7C3'); trace('M-116 0C-116 -80 -60 -104 0 -104C60 -104 116 -80 116 0C116 62 60 92 0 92C-60 92 -116 62 -116 0Z', N);
      const cl = o.cligne ?? 0; for (const s of [-1, 1]) avec(() => { X.translate(s * 48, -10); if (cl >= 1) trait('M-24 0Q0 14 24 0', lampe, 7, 'round'); else { X.scale(1, 1 - cl); rond(0, 0, 31, lampe); avec(() => { X.translate((o.rx || 0) * 13, (o.ry || 0) * 8); X.scale(.42, 1); rond(0, 0, 25, encre); }); } }); trace('M-11 28H11L0 42Z', '#F2A7C3'); trait('M0 42Q-14 60 -28 50M0 42Q14 60 28 50', '#8E9CC9', 5, 'round'); for (const s of [-1, 1]) trait(`M${s * 58} 34L${s * 140} 22M${s * 58} 46L${s * 140} 52`, '#8E9CC9', 4, 'round'); });
    if (o.patte) { const k = o.patte; trait(`M60 -110Q${100 + k * 60} ${-130} ${120 + k * 150} -56`, N, 54, 'round'); rond(122 + k * 150, -54, 32, N2); }
  }
  // [nom, largeur, couleur, texte, x départ, début de poussée, chute]
  const BLOCS = [['Horaires', 380, lampe, encre, 2, 3], ['Prix', 260, rouge, blanc, 4, 5], ['Appeler', 360, '#2FA866', blanc, 6, 8]];
  const bloc = (n, w, c, tc) => { rect(-w / 2 + 10, -146, w, 156, 'rgba(11,18,32,.18)', 26); rect(-w / 2, -150, w, 150, c, 26); mot(n, 0, -50, 84, tc); };
  function table(t) {
    rect(0, 0, W, H, '#FBD3E0'); rect(700, 620, 300, 330, blanc, 14); rect(722, 642, 256, 286, '#9CCBF7'); nuage(840 + Math.sin(t * .4) * 30, 800, .6); rect(0, 1720, W, 200, '#C98FA6'); rect(-20, 1370, 880, 46, '#8A5A2E', 12); rect(60, 1416, 40, 320, '#6E4522'); rect(740, 1416, 40, 320, '#6E4522');
    const n = t < 3.5 ? 0 : t < 5.5 ? 1 : 2, [nom, w, c, tc, a, z] = BLOCS[n], repos = 380 + 125 + w / 2; let k;
    if (n < 2) k = entre(p(t, a, z)); else k = t < 7 ? .5 * doux(p(t, 6, 6.6)) : t < 7.8 ? .5 : mix(.5, 1, entre(p(t, 7.8, 8))); // il s'arrête, il vous regarde…
    const px = repos + k * (880 - repos + w * .1), tombe = Math.max(0, t - z), regard = n < 2 ? (t > a - .3 && t < z - .15 ? 0 : -.0) : 0;
    BLOCS.slice(0, n).forEach(([nm, bw, bc, btc], i) => avec(() => { place([930, 700][i], [1740, 1800][i], .72, [.5, -.35][i]); bloc(nm, bw, bc, btc); }));
    const arrive = n ? saute(p(t, [0, 3.55, 5.55][n], [0, 3.8, 5.8][n])) : 1; avec(() => { place(px + tombe * 160, 1370 + tombe * tombe * 2200 - (1 - arrive) * 500, .9, tombe * 2.6); bloc(nom, w, c, tc); });
    const main = t < z ? (k > 0 || t > a - .25 ? .12 + k * ((880 - repos + w * .1) / 150) * .86 : 0) : Math.max(0, .9 - tombe * 3), fixe = n === 2 && t > 6.7 && t < 7.8; avec(() => { place(300, 1372, 1); chat({ patte: Math.min(main, 1.9) || 0, queue: t * 3, rx: fixe || t < 1.6 || (n < 2 && t > z) ? 0 : 1, ry: fixe ? 0 : .6, cligne: fixe && t > 7.2 && t < 7.34 ? 1 : 0, tete: fixe ? -.06 : .05 }); });
    titre(t + .3, ['Votre site perd', 'ses boutons ?'], 0, 2.6, 300, 170, encre); dit(t, ['Non.'], 2.6, 3.6, 1010, 650, 420, 170, encre, blanc, 540); dit(t, ['Non, non.'], 4.4, 5.6, 1010, 650, 420, 170, encre, blanc, 540); dit(t, ['Bien. Gentil…'], 6.8, 7.75, 1010, 650, 420, 150, encre, blanc, 540); dit(t, ['NON !'], 8, 9.05, 1010, 650, 420, 250, rouge, blanc, 540);
  }
  function clavier(t) { // 9 à 11
    rect(0, 0, W, H, '#C9D8FC'); rect(0, 1500, W, 420, '#8A5A2E'); rect(130, 640, 820, 600, '#2A3350', 34); rect(160, 670, 760, 540, blanc, 12); rect(160, 670, 760, 90, bleu, 12); mot('Bienvenue', 200, 736, 60, blanc, { a: 'left' }); const n = Math.floor((t - 9) * 26), s = 'jjjjjjjjkkkkkkkkkkkhhhhhhhhfffffppppppppppppp'; for (let i = 0; i < 3; i++) mot(s.slice(i * 14, Math.min(n, (i + 1) * 14)), 200, 880 + i * 110, 88, encre, { a: 'left', l: -.02 }); rect(490, 1240, 100, 120, '#6B7694'); rect(110, 1400, 860, 150, '#D9DEEA', 24); for (let y = 0; y < 3; y++) for (let x = 0; x < 13; x++) rect(136 + x * 63, 1418 + y * 40, 52, 30, blanc, 7); avec(() => { place(600, 1530 + Math.sin(t * 12) * 4, .92); chat({ queue: t * 3, cligne: 1 }); }); titre(t, ['Il a aussi', 'écrit les textes.'], 9.05, 11.1, 300, 160, encre);
  }
  lecteur((t) => {
    if (t < 9) table(t); else if (t < 11) clavier(t);
    else if (t < 13.5) { rayons(t, bleu, '#3155DE', 1150); montre(t, 11, (e) => { rect(0, 0, 700, 1400, blanc); avec(() => { e(0); rect(0, 0, 700, 420, '#FBD3E0'); mot('Bienvenue.', 48, 270, 120, encre, { a: 'left' }); }); ['Horaires', 'Prix', 'Appeler'].forEach((l, i) => avec(() => { e(1 + i); rect(48, 500 + i * 210, 604, 170, [lampe, rouge, '#2FA866'][i], 30); mot(l, 350, 616 + i * 210, 96, i ? blanc : encre); })); }, 1290, .8); if (t > 11.4) avec(() => { place(540, 742, .62 * saute(p(t, 11.5, 11.8))); chat({ queue: t * 3, cligne: 1 }); }); titre(t, ['Tout est à sa place.'], 11.05, 13.7, 330, 170); }
    else fin(t, 13.5, (u) => { const k = p(u, 2.6, 3.1), f = Math.max(0, u - 3.1), s = saute(p(u, 1.8, 2.1)); avec(() => { place(300, 1712, .72 * s); chat({ queue: u * 4, rx: u > 2.4 ? 1 : 0, ry: .5, patte: u > 2.4 ? .12 + k * .9 - Math.min(f * 3, .9) : 0 }); }); avec(() => { place(520 + k * 170 + f * 340, 1712 + f * f * 900, .8 * s, f * 3); rect(-62, -124, 124, 124, blanc, 30); avec(() => { place(-50, -112, 100 / 64); rect(0, 0, 64, 64, bleu, 16); trace(LOGO, blanc); }); }); });
    eclat(t, [[9, .1], [11, .14], [13.5, .14]]);
  }, 17.5);
})();
