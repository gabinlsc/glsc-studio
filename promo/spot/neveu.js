/* Spot « Mon neveu va me faire le site » (18 s) : c'est presque fini, depuis 2019. Instants repris dans audio.py. */
(function () {
  'use strict';
  const AGES = [ // début, année, réplique, neveu, patron
    [0, '2019', ['Mon neveu va', 'me faire le site.'], 1, { coupe: 'court', cheveux: '#5A3420' }, { cheveux: '#C4572E', moustache: 1 }],
    [2.5, '2021', ['C’est presque fini.'], 0, { coupe: 'court', cheveux: '#5A3420', lunettes: 1 }, { cheveux: '#C4572E', moustache: 1 }],
    [4.5, '2026', ['Presque fini.'], 0, { coupe: 'court', cheveux: '#5A3420', lunettes: 1, barbe: 1 }, { cheveux: '#D9A98F', moustache: 1 }],
    [6.5, '2048', ['Presque…'], 0, { coupe: 'chauve', cheveux: '#D9DEEA', lunettes: 1, barbe: 2 }, { coupe: 'chauve', cheveux: '#F2F4FA', moustache: 1 }],
    [8.5, '2319', ['… presque.'], 0, null, null]];
  const crane = (x, y) => avec(() => { X.translate(x, y); rond(0, -14, 13.5, '#F2F4FA'); rect(-7, -6, 16, 9, '#F2F4FA', 3); rond(3, -15, 4, nuit); rond(11, -15, 3.4, nuit); for (let i = 0; i < 3; i++) rect(-3 + i * 4, -2, 1.4, 5, nuit); });
  function squelette(g, d) { trait('M0 -44L-6 -4h9M0 -44L7 -4h9', '#F2F4FA', 5, 'round'); trait('M0 -44V-96', '#F2F4FA', 5, 'round'); for (let i = 0; i < 4; i++) trait(`M-${12 - i} ${-86 + i * 9}Q0 ${-80 + i * 9} ${12 - i} ${-86 + i * 9}`, '#F2F4FA', 3.6, 'round'); for (const [s, a] of [[-1, g], [1, d]]) { const cx = s * 11 + Math.cos(a[0]) * 21, cy = -86 + Math.sin(a[0]) * 21; trait(`M${s * 11} -86L${cx} ${cy}L${cx + Math.cos(a[1]) * 20} ${cy + Math.sin(a[1]) * 20}`, '#F2F4FA', 4.4, 'round'); } crane(0, -96); }
  const toile = (x, y, s) => avec(() => { place(x, y, s); X.globalAlpha = .6; for (const a of [0, .4, .8, 1.2, 1.57]) trait(`M0 0L${Math.cos(a) * 260} ${Math.sin(a) * 260}`, blanc, 4); for (const r of [80, 150, 220]) trait(`M${r} 0Q${r * .72} ${r * .26} ${r * .7} ${r * .7}Q${r * .26} ${r * .72} 0 ${r}`, blanc, 4); });
  function bureau(t) {
    const n = AGES.reduce((s, q, i) => (t >= q[0] ? i : s), 0), [a, an, dits, patronParle, nev, pat] = AGES[n], z = n < 4 ? AGES[n + 1][0] : 10.5, u = t - a;
    rect(0, 0, W, H, ['#CFEBD8', '#FFE3A8', '#FBD3E0', '#C9D8FC', '#39406B'][n]); rect(0, 1700, W, 220, ['#8A5A2E', '#8A5A2E', '#7A4F29', '#6B4524', '#1C2145'][n]);
    // fenêtre : dehors, le temps passe
    rect(640, 780, 360, 330, blanc, 14); rect(662, 802, 316, 286, ['#9CCBF7', '#9CCBF7', '#F7B98C', '#B49BE8', '#0B1220'][n]); avec(() => { X.beginPath(); X.rect(662, 802, 316, 286); X.clip(); if (n < 2) nuage(780 + u * 20, 930, .7); if (n === 2) rond(820, 1010, 80, lampe); if (n >= 3) avec(() => { place(600 + ((u * 260) % 520), 930, 1); rect(-80, -14, 160, 40, n === 3 ? rouge : '#6FE0C2', 20); trace('M-40 -14C-30 -56 30 -56 40 -14Z', blanc); rect(-120, 2, 40, 8, lampe, 4); }); }); rect(812, 802, 14, 286, blanc);
    // la plante grandit
    const h = [60, 150, 330, 560, 0][n]; if (h) { trait(`M960 1700C${960 - h * .1} ${1700 - h * .5} 990 ${1700 - h * .7} 950 ${1640 - h}`, '#2C7A53', 16, 'round'); for (let i = 0; i < h / 60; i++) avec(() => { place(962, 1640 - i * 58, 1, i % 2 ? .5 : PI - .5); trace('M0 0C30 -40 80 -36 100 0C70 26 30 24 0 0Z', '#3FA06F'); }); } rect(900, 1620, 120, 90, rouge, 12);
    // le bureau, l'écran, le site jamais fini
    avec(() => { place(200, 1740, 5.2); const tape = Math.sin(t * (n > 3 ? 2 : 24)) * .12; if (nev) { perso({ haut: rouge, bas: nuit, ...nev, barbe: nev.barbe ? 1 : 0, g: [PI * .3, tape], d: [PI * .2, -tape], tete: .06 }); if (nev.barbe === 2) avec(() => { X.translate(0, -96); trace('M-8 -6C0 0 8 -6 13 -6C16 30 6 46 0 50C-6 30 -10 10 -8 -6Z', '#D9DEEA'); }); } else squelette([PI * .3, 0], [PI * .2, 0]); });
    rect(330, 1360, 400, 24, encre, 8); rect(360, 1384, 24, 330, encre); rect(676, 1384, 24, 330, encre); rect(500, 1310, 60, 54, '#6B7694'); rect(400, 1060, 270, 256, '#2A3350', 18); rect(416, 1076, 238, 210, n > 3 ? '#1C2145' : blanc); if (n < 4) { rect(416, 1076, 238, 44, n % 2 ? bleu : rouge); mot('Mon site', 535, 1110, 34, blanc); rect(436, 1150, 90, 90, pale); trait('M436 1150l90 90m0 -90l-90 90', clair, 5); rect(545, 1156, 90, 12, pale); rect(545, 1182, 70, 12, pale); rect(436, 1256, 198, 14, pale, 7); rect(436, 1256, 178 + n * 4, 14, bleu, 7); } else mot('99 %', 535, 1200, 80, '#FF8A7A');
    avec(() => { place(860, 1740, 5.2); X.scale(-1, 1); if (pat) perso({ haut: '#2C7A53', bas: nuit, coupe: 'court', ...pat, d: n === 0 ? [-.2, -.7] : [PI * .42, PI * .4], g: n ? [PI * .75, PI * .2] : undefined, tete: n ? .08 * Math.sin(t * 3) : 0 }); else squelette([PI * .75, PI * .2], [PI * .42, PI * .4]); if (n === 3) trait('M22 -52V-2', '#8A5A2E', 5, 'round'); });
    if (n >= 3) { toile(0, 0, 1.3); avec(() => { X.translate(W, 0); X.scale(-1, 1); toile(0, 0, 1); }); toile(330, 1384, .5); } if (n === 4) for (let i = 0; i < 24; i++) rond((hasard(i) * W + t * 18) % W, 700 + ((hasard(i * 3) * 900 + t * 12) % 900), 4, '#8E9CC9');
    const s = saute(p(u, 0, .25)); avec(() => { place(540, 260, n ? s : 1, -.02); rect(-230, -120, 460, 180, encre, 26); mot(an, 0, 28, 170, n > 3 ? '#FF8A7A' : lampe, { l: -.03 }); });
    if (n) dit(t, dits, a + .4, z, 270, 1080, 660, 116); else dit(t + .5, dits, 0, z + .5, 800, 1040, 580, 116, blanc, encre, 540);
  }
  lecteur((t) => {
    if (t < 10.5) bureau(t); else if (t < 14) { rayons(t, bleu, '#3155DE', 1150); titre(t, ['Sinon, il y a moi.'], 10.55, 14.2, 360, 170); const k = saute(p(t, 10.9, 11.8)); avec(() => { place(540, 1060, k * (1 + .015 * Math.sin(t * TAU * 2)), -.03); rond(0, 0, 400, lampe); mot(window.OFFRES.site + ' €', 0, 60, 330, encre, { l: -.06 }); mot('par mois', 0, 180, 110, encre); }); const q = sort(p(t, 12.25, 12.6)); avec(() => { X.globalAlpha = q; mot('Un an minimum. Nom de domaine', 540, 1590, 64, blanc, { f: 'Inter', g: 600, l: -.03 }); mot('et hébergement compris.', 540, 1670, 64, blanc, { f: 'Inter', g: 600, l: -.03 }); }); }
    else fin(t, 14, (u) => { avec(() => { place(800, 1712 + (1 - saute(p(u, 1.8, 2.1))) * 500, 2.25); X.scale(-1, 1); perso({ haut: rouge, bas: nuit, coupe: 'court', cheveux: '#5A3420', d: u > 3 ? [-PI * .3, -PI * .5 + Math.sin(u * 16) * .3] : undefined }); }); dit(u, ['Presque fini !'], 3, 5, 720, 1440, 1440, 84, blanc, encre, 380); });
    eclat(t, [[2.5, .1], [4.5, .1], [6.5, .1], [8.5, .1], [10.5, .14], [14, .14]]);
  }, 18);
})();
