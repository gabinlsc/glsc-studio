/* Spot vertical « Ça fuit. » (30 s, 1080 × 1920). Dessin animé sur canvas : render(t) dessine l'instant t, toujours à l'identique.
   Musique à 120 à la minute : un temps = 0,5 s. Les instants des scènes sont repris dans audio.py. */
(function () {
  'use strict';
  const cv = document.getElementById('c'), final = cv.getContext('2d');
  const tampon = document.createElement('canvas'); tampon.width = 1080; tampon.height = 1920; const relais = document.createElement('canvas'); relais.width = 1080; relais.height = 1920; const X = tampon.getContext('2d');
  const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
  const bleu = '#2447D6', profond = '#1B37B0', clair = '#A9BAF3', pale = '#E9EEFE', encre = '#0B1220', blanc = '#FFFFFF', or = '#D9A441', lampe = '#FFD98A', nuit = '#121C4E', mur = '#1C2B70', rouge = '#E2503F', peau = '#E9B48C';
  const TOTAL = 30;

  // ------------------------------------------------ temps
  const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const p = (t, a, b) => lim((t - a) / (b - a));
  const mix = (a, b, k) => a + (b - a) * k;
  const doux = (k) => k * k * (3 - 2 * k), sort = (k) => 1 - Math.pow(1 - k, 3), entre = (k) => k * k * k;
  const io = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const saute = (k) => { const c = 2.2; return k <= 0 ? 0 : 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const hasard = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ------------------------------------------------ crayon
  const avec = (f) => { X.save(); f(); X.restore(); };
  const rect = (x, y, w, h, c, r = 0) => { X.fillStyle = c; X.beginPath(); if (r) X.roundRect(x, y, w, h, r); else X.rect(x, y, w, h); X.fill(); };
  const rond = (x, y, r, c) => { X.fillStyle = c; X.beginPath(); X.arc(x, y, Math.max(0, r), 0, TAU); X.fill(); };
  const trace = (d, c) => { X.fillStyle = c; X.fill(new Path2D(d)); };
  const trait = (d, c, l, bout = 'butt') => { X.strokeStyle = c; X.lineWidth = l; X.lineCap = bout; X.lineJoin = 'round'; X.stroke(new Path2D(d)); };
  const place = (x, y, s = 1, r = 0) => { X.translate(x, y); X.rotate(r); X.scale(s, s); };
  function mot(t, x, y, taille, c = blanc, o = {}) {
    X.font = `${o.g || 700} ${taille}px ${o.f || 'ID'}`; X.letterSpacing = (o.l ?? -.04) * taille + 'px'; X.textAlign = o.a || 'center'; X.textBaseline = 'alphabetic'; X.fillStyle = c; X.fillText(t, x + (o.a === 'left' ? 0 : (o.l ?? -.04) * taille / 2), y);
  }
  // Un titre claque : il arrive trop grand et se pose, puis repart d'un coup.
  function claque(t, lignes, a, z, y, taille, c = blanc) {
    if (t < a || t > z) return;
    const k = p(t, a, a + .2), s = mix(1.7, 1, sort(k)) * (1 + .035 * Math.sin(p(t, a + .2, a + .5) * PI)), q = entre(p(t, z - .14, z));
    avec(() => { X.globalAlpha *= lim(k * 2.5) * (1 - q); place(540, y - q * 90, s); lignes.forEach((l, i) => mot(l, 0, i * taille * .98, taille, c)); });
  }

  // ------------------------------------------------ personnage (repère : pieds à 0, tête vers -118 ; 140 de haut)
  const bras = (x, y, a, b, manche, main = peau) => { const cx = x + Math.cos(a) * 21, cy = y + Math.sin(a) * 21, mx = cx + Math.cos(b) * 20, my = cy + Math.sin(b) * 20; trait(`M${x} ${y}L${cx} ${cy}L${mx} ${my}`, manche, 9, 'round'); rond(mx, my, 5.4, main); return [mx, my]; };
  function heros(o = {}) { // le client en pyjama : { g, d } angles des bras, jambe, bonnet, canard
    const j = o.jambe || 0, m = {};
    trait(`M-6 -44L${-7 - j * 10} -4h9`, clair, 11, 'round'); trait(`M6 -44L${7 + j * 10} -4h9`, clair, 11, 'round');
    const g = o.g || [PI * .62, PI * .5], d = o.d || [PI * .38, PI * .5];
    m.g = bras(-11, -86, g[0], g[1], pale);
    X.save(); X.beginPath(); X.moveTo(-17, -40); X.lineTo(-13, -86); X.bezierCurveTo(-12, -98, 12, -98, 13, -86); X.lineTo(17, -40); X.closePath(); X.fillStyle = pale; X.fill(); X.clip(); for (let i = -14; i < 18; i += 9) rect(i, -100, 3, 62, clair); X.restore();
    m.d = bras(11, -86, d[0], d[1], pale);
    avec(() => {
      X.translate(0, -96); X.rotate(o.tete || 0); rond(0, -14, 13.5, peau); rond(12, -12, 3, peau);
      const b = o.bonnet || 0; // le bout du bonnet pend et se balance
      trace(`M-14 -17C-14 -38 14 -38 14 -17Z`, bleu); trait(`M-6 -31Q${-22 - b * 4} ${-40 - b * 12} ${-27 - b * 5} ${-14 - b * 28}`, bleu, 10, 'round'); rond(-27 - b * 5, -12 - b * 28, 5.6, blanc); rect(-16, -20, 32, 6, blanc, 3);
      if (o.canard) avec(() => { place(0, -40, .34, Math.sin(o.canard * 6) * .08); canard(); });
    });
    return m;
  }
  function plombier(o = {}) {
    const g = o.g || [PI * .62, PI * .5], d = o.d || [PI * .38, PI * .5];
    trait('M-7 -44L-8 -4h9', bleu, 12, 'round'); trait('M7 -44L8 -4h9', bleu, 12, 'round');
    bras(-12, -86, g[0], g[1], or, '#8D5A3B'); trace('M-18 -40L-14 -86C-13 -98 13 -98 14 -86L18 -40Z', or); trace('M-18 -40L-15 -70H15L18 -40Z', bleu); trait('M-9 -70V-94M9 -70V-94', bleu, 5);
    const m = bras(12, -86, d[0], d[1], or, '#8D5A3B');
    avec(() => { place(m[0], m[1], 1, d[1] + PI / 2 + (o.cle || 0)); trait('M0 8V-24', clair, 6, 'round'); trait('M-6 -38C-10 -28 -4 -24 0 -24C4 -24 10 -28 6 -38', clair, 6, 'round'); });
    avec(() => { X.translate(0, -96); X.rotate(o.tete || 0); rond(0, -14, 13.5, '#8D5A3B'); trace('M-14 -16C-14 -34 14 -34 14 -16Z', encre); rect(4, -19, 20, 5, encre, 2.5); });
  }
  // canard de bain, repère centré, environ 150 de large
  function canard(tuba) {
    trace('M-70 -8C-60 6 -40 0 -26 -6C-10 -10 -8 -20 -12 -34C-18 -62 32 -76 40 -40C44 -22 36 -12 50 2C64 34 40 52 0 52C-44 52 -72 34 -70 -8Z', lampe); trace('M-34 14C-20 34 12 34 22 12C6 2 -20 2 -34 14Z', or); trace('M36 -46C54 -50 66 -42 70 -34C60 -26 48 -26 38 -30Z', rouge); rond(20, -44, 5.5, encre);
    if (tuba) { rect(2, -58, 40, 24, blanc, 11); rect(7, -53, 30, 14, clair, 7); rond(24, -46, 4.5, encre); trait('M-8 -28C-24 -34 -22 -60 -20 -92', rouge, 8, 'round'); }
  }
  const poisson = (q) => { trace('M-46 0C-20 -34 26 -30 46 0C26 30 -20 34 -46 0Z', or); trace(`M-40 0L-76 ${-26 + q * 10}L-68 0L-76 ${26 + q * 10}Z`, or); trait('M8 -20Q-2 0 8 20', '#B9832A', 5); rond(26, -6, 5, encre); };

  // ------------------------------------------------ eau
  function eau(y, t, houle = 26, a = .86) {
    const vague = (dy, am, l, v, c, al) => { X.globalAlpha = al; X.fillStyle = c; X.beginPath(); X.moveTo(0, H + 40); for (let x = 0; x <= W; x += 20) X.lineTo(x, y + dy + Math.sin(x / l + t * v) * am + Math.sin(x / (l * .43) - t * v * 1.4) * am * .35); X.lineTo(W, H + 40); X.closePath(); X.fill(); };
    if (y > H + 60) return;
    avec(() => { vague(-20, houle * .9, 150, -3.1, clair, .55 * a); vague(0, houle, 190, 2.6, bleu, a); vague(70, houle * .8, 230, -2, profond, .5 * a); });
  }
  const bulles = (t, n, graine, x0 = 0, x1 = W, v = 420) => { for (let i = 0; i < n; i++) { const h = hasard(i + graine), y = H + 60 - ((t * v * (.6 + h) + hasard(i * 3 + graine) * 2200) % 2200), r = 6 + 20 * hasard(i * 7 + graine); X.strokeStyle = pale; X.globalAlpha = .55; X.lineWidth = 4; X.beginPath(); X.arc(mix(x0, x1, hasard(i * 5 + graine)) + Math.sin(t * 4 + i) * 16, y, r, 0, TAU); X.stroke(); } X.globalAlpha = 1; };

  // ------------------------------------------------ la cuisine (1080 × 1920)
  const HX = 760, HY = 1520, HS = 4.3;
  function cuisine(t, o = {}) {
    rect(-200, -400, W + 400, H + 800, mur); for (let y = 1000; y < 1200; y += 66) for (let x = -40; x < 560; x += 92) rect(x + (y % 132 ? 0 : 46), y, 86, 60, '#24368A');
    // fenêtre et lune
    rect(650, 640, 270, 330, encre); rect(668, 658, 234, 294, nuit); avec(() => { place(800, 770, .95); trace('M12 -42a42 42 0 1 0 28 62A36 36 0 0 1 12 -42Z', blanc); }); rond(700, 700, 4, blanc); rond(868, 890, 3, blanc); rond(720, 900, 3, clair); rect(781, 658, 8, 294, encre); rect(636, 966, 298, 18, blanc);
    // suspension qui se balance après l'explosion
    avec(() => { place(330, -40, 1, (o.explose ? Math.sin((t - 2) * 7) * .16 * Math.exp(-(t - 2) * .5) : Math.sin(t * 1.4) * .012)); rect(-3, 0, 6, 640, encre); X.globalAlpha = .13; trace('M-60 690L-560 1700H560L60 690Z', lampe); X.globalAlpha = 1; trace('M-22 620H22L104 704H-104Z', or); rect(-46, 702, 92, 16, lampe, 8); });
    rect(-200, 1520, W + 400, 800, encre); // sol
    // plan de travail, évier
    rect(-40, 1180, 580, 340, clair); rect(-60, 1158, 620, 30, blanc); [20, 200, 380].forEach((x) => { rect(x, 1216, 146, 270, pale); rect(x + 112, 1250, 12, 54, bleu, 6); }); rect(286, 1158, 210, 16, profond);
    const vib = o.tremble ? Math.sin(t * 90) * 7 * o.tremble : 0;
    avec(() => { // robinet
      X.translate(vib, 0); rect(214, 1130, 76, 30, clair, 6);
      if (!o.explose) trait('M252 1140V1000C252 910 392 910 392 1000V1030', pale, 38, 'round'); else trait('M252 1140V1040', pale, 38);
      avec(() => { place(252, 1096, 1, o.explose ? 0 : vib * .02); rect(-62, -9, 60, 18, or, 9); });
      if (o.repare) { trait('M252 1140V1000C252 910 392 910 392 1000V1030', pale, 38, 'round'); avec(() => { place(300, 934, 1, -.5); rect(-26, -30, 52, 60, or, 8); trait('M-14 -30V30M4 -30V30', '#B9832A', 4); }); }
    });
  }
  function goutte(x, y0, y1, t, a) { // une goutte gonfle, tombe, éclabousse : arrive en bas à l'instant a
    const g = p(t, a - .42, a - .2), c = p(t, a - .2, a);
    if (t > a - .42 && t < a) { const y = mix(y0, y1, c * c), s = .4 + .6 * g; avec(() => { place(x, y + 10, s * 1.3); X.scale(1 - c * .25, 1 + c * .5); trace('M0 -34C14 -8 20 2 20 12A20 20 0 0 1 -20 12C-20 2 -14 -8 0 -34Z', '#6F8BF2'); }); }
    const e = p(t, a, a + .32); if (t >= a && e < 1) for (let i = -2; i <= 2; i++) rond(x + i * 46 * e, y1 - Math.sin(e * PI) * (70 - Math.abs(i) * 16), 9 * (1 - e), '#6F8BF2');
  }
  function geyser(t, a) {
    const k = sort(p(t, a, a + .18)), n = Math.sin(t * 40) * 8; if (t < a) return;
    avec(() => { X.globalAlpha = .95; trace(`M236 1060C${220 + n} 700 ${200 - n} 400 ${120 + n} ${mix(1050, -60, k)}H${420 - n}C${330 + n} 400 ${290 - n} 700 268 1060Z`, '#3F60E4'); trace(`M244 1060C${236 - n} 700 ${240 + n} 400 ${210} ${mix(1050, -60, k)}H${320 + n}C${280 - n} 400 ${264} 700 260 1060Z`, '#6382F0'); });
    for (let i = 0; i < 90; i++) { const v = (t * 1.25 + hasard(i)) % 1, d = t - a > v * .8 ? 1 : 0, an = mix(-2.5, -.55, hasard(i * 3)), vi = 900 + 900 * hasard(i * 5), s = v * 1.1; if (d) rond(252 + Math.cos(an) * vi * s, 1040 + Math.sin(an) * vi * s + 1500 * s * s, 8 + 16 * hasard(i * 9), i % 3 ? '#6F8BF2' : pale); }
  }

  // ------------------------------------------------ le téléphone (écran 700 × 1400)
  const loupe = (x, y, s, c) => { X.strokeStyle = c; X.lineWidth = s * .18; X.beginPath(); X.arc(x, y, s * .36, 0, TAU); X.stroke(); trait(`M${x + s * .28} ${y + s * .28}L${x + s * .58} ${y + s * .58}`, c, s * .2, 'round'); };
  function chantier(t) { // un site « en construction » depuis 2014
    rect(0, 0, 700, 1400, '#F4C542'); for (const y of [170, 1010]) avec(() => { X.beginPath(); X.rect(0, y, 700, 90); X.clip(); rect(0, y, 700, 90, encre); for (let i = -2; i < 12; i++) trace(`M${i * 90 + (t * 60) % 90} ${y}h45l-60 90h-45z`, '#F4C542'); });
    mot('Site en', 350, 400, 108, encre); mot('construction', 350, 500, 108, encre);
    avec(() => { place(350, 690, 1.25, Math.sin(t * 9) * .05); trace('M0 -100L110 84H-110Z', rouge); trace('M0 -62L78 66H-78Z', blanc); mot('!', 0, 52, 110, encre); });
    mot('Revenez bientôt', 350, 900, 54, encre, { f: 'Inter', g: 600 }); mot('Dernière mise à jour : mars 2014', 350, 1180, 38, encre, { f: 'Inter', g: 500, l: -.02 });
  }
  function ancetre(t) { // le site pensé pour un écran de 2004 : illisible sur un téléphone
    rect(0, 0, 700, 1400, '#C6F7C3'); const z = 1 + .7 * doux(p(t, 8.7, 9.2)) - .5 * doux(p(t, 9.45, 9.8));
    avec(() => { X.translate(350, 560); X.scale(z, z); X.translate(-350, -560);
      rect(0, 0, 700, 1400, '#C6F7C3'); for (let i = 0; i < 60; i++) rond((i % 6) * 120 + 60, Math.floor(i / 6) * 150 + 50, 10, '#8FE08A');
      rect(30, 70, 640, 110, '#E5179B'); ['B', 'I', 'E', 'N', 'V', 'E', 'N', 'U', 'E', '!', '!'].forEach((l, i) => mot(l, 100 + i * 50, 145 + Math.sin(t * 12 + i) * 14, 62, ['#FFFF00', '#00FFFF', '#FFFFFF'][i % 3], { f: 'Fraunces', g: 900 }));
      rect(30, 200, 150, 700, '#FFFF66'); ['Acceuil', 'Mes foto', 'Lien', 'Livre d’or', 'Meteo', 'Horoscope'].forEach((l, i) => { mot(l, 105, 240 + i * 44, 22, '#0000EE', { f: 'Fraunces', g: 500, l: 0 }); rect(60, 246 + i * 44, 90, 2, '#0000EE'); });
      for (let i = 0; i < 34; i++) rect(200, 212 + i * 20, 440 - 190 * hasard(i), 5, '#335'); mot('tel : voir en bas de la page (ou pas)', 420, 940, 17, '#335', { f: 'Fraunces', g: 500, l: 0 });
      rect(200, 1000, 300, 70, encre); mot('visiteurs : 000043', 350, 1046, 32, '#39FF14', { f: 'Inter', g: 600, l: .02 }); mot('Site optimisé pour Netscape', 350, 1140, 30, '#E5179B', { f: 'Fraunces', g: 700, l: 0 }); });
    const d = p(t, 8.5, 8.75), e = 60 + 70 * doux(p(t, 8.7, 9.2)); if (d) avec(() => { X.globalAlpha = .75 * d; rond(350 - e, 560 + e, 44, blanc); rond(350 + e, 560 - e, 44, blanc); X.globalAlpha = 1; X.strokeStyle = encre; X.lineWidth = 5; for (const s of [-1, 1]) { X.beginPath(); X.arc(350 + s * e, 560 - s * e, 44, 0, TAU); X.stroke(); } });
  }
  function lent(t) { // la page qui ne charge jamais
    rect(0, 0, 700, 1400, blanc); avec(() => { place(350, 430, 1, Math.floor(t * 8) * TAU / 8); for (let i = 0; i < 8; i++) avec(() => { X.rotate(i * TAU / 8); X.globalAlpha = .15 + i * .11; rect(-9, -92, 18, 48, bleu, 9); }); });
    const pc = t < 10.7 ? 3 : t < 11.3 ? 4 : 3; mot(pc + ' %', 350, 680, 150, encre); rect(90, 750, 520, 34, pale, 17); rect(90, 750, 34 + (pc - 3) * 8, 34, bleu, 17); mot('Veuillez patienter…', 350, 880, 46, '#566074', { f: 'Inter', g: 500 });
  }
  function bonSite(t) { // enfin un vrai site
    const e = (i) => { const k = sort(p(t, 14 + i * .1, 14.25 + i * .1)); X.globalAlpha = k; X.translate(0, (1 - k) * 60); };
    rect(0, 0, 700, 1400, bleu);
    avec(() => { e(0); rect(0, 60, 700, 130, blanc); mot('Plomberie Ploc', 44, 144, 50, encre, { a: 'left' }); rond(612, 125, 12, '#2FA866'); mot('Ouvert', 590, 141, 34, encre, { f: 'Inter', g: 600, a: 'right', l: -.02 }); });
    avec(() => { e(1); mot('Une fuite ?', 48, 370, 122, blanc, { a: 'left' }); mot('J’arrive.', 48, 490, 122, blanc, { a: 'left' }); });
    avec(() => { e(2); mot('Jour et nuit, 7 j/7.', 48, 580, 44, pale, { f: 'Inter', g: 500, a: 'left', l: -.02 }); });
    ['Fuites', 'Chauffe-eau', 'Débouchage'].forEach((l, i) => avec(() => { e(4 + i); rect(48, 985 + i * 112, 604, 3, '#6F8BF2'); mot(l, 48, 1060 + i * 112, 50, blanc, { f: 'Inter', g: 600, a: 'left', l: -.02 }); }));
    const a = p(t, 15.42, 15.5) - p(t, 15.55, 15.75), bat = 1 + .03 * Math.sin((t - 14.5) * TAU * 2) * (t > 14.5 && t < 15.4 ? 1 : 0);
    avec(() => { e(3); place(282, 800, 1.28 * bat * (1 - .08 * a)); rect(-182, -72, 364, 144, blanc, 20); avec(() => { place(-108, 0, 1); trait('M-24 -26C-34 14 -10 40 28 30', bleu, 20, 'round'); }); mot('Appeler', 40, 20, 60, bleu); });
  }
  function telephone(t) { // dessiné dans un repère 700 × 1400 centré
    X.translate(-350, -700); rect(-26, -26, 752, 1452, '#05080F', 96); rect(-14, -14, 728, 1428, '#2A3350', 86); avec(() => {
      X.beginPath(); X.roundRect(0, 0, 700, 1400, 74); X.clip(); rect(0, 0, 700, 1400, blanc);
      const pages = [[6, chantier], [8, ancetre], [10, lent]];
      if (t < 6.2) { // la recherche
        const n = Math.floor(p(t, 4.75, 5.5) * 8 + .001), v = 'plombier'.slice(0, n); mot('Chercher', 350, 420, 100, encre); rect(50, 520, 600, 130, pale, 65); loupe(120, 576, 56, bleu); mot(v, 180, 606, 64, encre, { a: 'left' }); if (Math.floor(t * 4) % 2 === 0) { X.font = '700 64px ID'; rect(186 + X.measureText(v).width, 548, 5, 72, bleu); }
        for (let i = 0; i < 5; i++) { const k = sort(p(t, 5.55 + i * .05, 5.75 + i * .05)); avec(() => { X.globalAlpha = k; rect(50, 720 + i * 150 + (1 - k) * 80, 420 - i * 30, 30, clair, 8); rect(50, 768 + i * 150 + (1 - k) * 80, 580, 18, pale, 8); }); }
      }
      pages.forEach(([a, f]) => { const k = io(p(t, a, a + .22)); if (t >= a && t < a + 2.3) avec(() => { X.translate(700 * (1 - k), 0); f(t); }); });
      if (t >= 12 && t < 14) { rect(0, 0, 700, 1400, t > 13 ? bleu : nuit); }
      if (t >= 13.4) bonSite(t);
      rect(245, 22, 210, 44, '#05080F', 22);
    });
  }

  // ------------------------------------------------ scènes
  const PX = 640, PY = 1105, PW = 60, ZF = 700 / PW; // le téléphone tenu par le héros, dans le repère de la cuisine
  function scene1(t) { // 0 à 6 : la fuite, puis la caméra plonge dans le téléphone, sans coupe
    const z = Math.exp(Math.log(ZF) * io(p(t, 3.85, 4.75))), kz = (z - 1) / (ZF - 1), choc = t > 2 ? Math.exp(-(t - 2) * 3) * 26 : 0;
    const av = 1 + .07 * doux(p(t, 0, 2));
    avec(() => {
      X.translate(Math.sin(t * 71) * choc, Math.cos(t * 83) * choc);
      const cx = mix(540, PX, kz ? 1 - (1 - kz) / z : 0), cy = mix(960, PY, kz ? 1 - (1 - kz) / z : 0), f = t < 2 ? av : mix(1.07, 1, sort(p(t, 2, 2.3)));
      X.translate(540, mix(960, 1170, kz)); X.scale(z * f, z * f); X.translate(-cx, -cy);
      cuisine(t, { explose: t >= 2, tremble: p(t, 1.3, 2) * (t < 2 ? 1 : 0) });
      if (t < 2) { goutte(392, 1040, 1160, t, .5); goutte(392, 1040, 1160, t, 1); goutte(392, 1040, 1160, t, 1.5); }
      const peur = saute(p(t, 2.02, 2.3)), tel = io(p(t, 3.1, 3.7)), tr = Math.sin(t * 34) * .12 * (peur - tel * .8);
      const baille = Math.sin(p(t, .2, 1.4) * PI);
      avec(() => {
        place(HX - tel * 10, HY - 60 * Math.sin(p(t, 2.02, 2.42) * PI), HS);
        heros({ tete: t < 2 ? -.06 - .1 * p(t, 1.3, 1.6) - baille * .1 : mix(-.12, -.18, tel), bonnet: lim(peur) * (1 - tel * .6) + Math.sin(t * 9) * .08 * peur, jambe: lim(peur) * .45,
          g: [mix(mix(PI * .62, -PI * .75 + tr, peur), PI * .9, tel), mix(mix(PI * .5, -PI * .62 - tr, peur), -PI * .78, tel)], d: [mix(PI * .38 - baille * 1, mix(-PI * .25 - tr, -PI * .3, tel), peur), mix(PI * .5 - baille * 2.4, mix(-PI * .4 + tr, -PI * .5, tel), peur)] });
      });
      if (t > 2) geyser(t, 2);
      if (tel > 0) avec(() => { place(PX, mix(1330, PY, saute(p(t, 3.1, 3.55))), PW / 700, Math.sin(t * 5) * .03 * (1 - kz)); X.globalAlpha = lim(tel * 3); telephone(t); });
      if (tel > 0) avec(() => { X.globalAlpha = lim(tel * 3); trait(`M${PX + 36} ${PY + 44}l-17 -10`, peau, 13, 'round'); }); // le pouce
    });
    if (t > 2.2) eau(mix(2000, 1540, sort(p(t, 2.2, 4))) + 440 * io(p(t, 4, 4.7)), t);
    claque(t, ['23 h 47.'], -1, 1.96, 430, 236); claque(t, ['Ça fuit.'], 2.02, 3.75, 430, 250);
  }
  const niveau = (t) => t < 6 ? mix(1980, 1730, doux(p(t, 4.7, 6))) : t < 8 ? mix(1730, 1560, doux(p(t, 6, 8))) : t < 10 ? mix(1560, 1430, doux(p(t, 8, 10))) : mix(1430, -120, Math.pow(p(t, 10, 12), 3.2));
  function scene2(t) { // 4,75 à 12 : trois sites, trois échecs, l'eau monte
    rect(0, 0, W, H, mur); const s = Math.max(0, ...[6, 8, 10].map((a) => (t >= a + .3 ? Math.exp(-(t - a - .3) * 9) : 0))), n = niveau(t);
    [[120, 700, 1.1, 0], [930, 1000, 1.5, 2], [190, 1300, 1.3, 4]].forEach(([x, y, k, d], i) => avec(() => { X.globalAlpha = .5; const v = (t * .5 + d / 5) % 1; goutte(x, y - 500, n, t, Math.ceil((t + d * .1) * 1.2) / 1.2 + i * .05); }));
    avec(() => { place(540 + Math.sin(t * 60) * s * 16, 1170 + Math.sin(t * 2.2) * 9, 1, Math.sin(t * 1.7) * .012 + s * Math.sin(t * 50) * .012); telephone(t); });
    avec(() => { place(540, 1170 + Math.sin(t * 2.2) * 9); trait('M470 560C400 520 350 420 300 330', peau, 118, 'round'); trait('M298 326l-8 -18', '#F6D3B8', 62, 'round'); trait('M520 640L470 560', pale, 150, 'round'); });
    avec(() => { const x = mix(-160, 1240, p(t, 8.2, 11.6)); if (n > 200) { place(x, n - 58 + Math.sin(t * 5) * 12, 1.25, Math.sin(t * 4) * .12); canard(); } });
    eau(n, t);
    claque(t, ['En travaux', 'depuis 2014.'], 6.3, 7.95, 232, 150); claque(t, ['Illisible.'], 8.3, 9.95, 320, 210); claque(t, ['Trop lent.'], 10.3, 11.9, 320, 210);
  }
  function scene3(t) { // 12 à 16 : sous l'eau, tout se calme ; un bon site s'allume
    const z = Math.exp(Math.log(700 / 120) * io(p(t, 13.3, 14.05))), kz = (z - 1) / (700 / 120 - 1), tx = 655, ty = 760;
    rect(0, 0, W, H, bleu); for (let i = 0; i < 4; i++) avec(() => { X.globalAlpha = .07; const x = 120 + i * 270 + Math.sin(t * .8 + i) * 50; trace(`M${x} -20h130l${-240 + i * 60} 2000h-260z`, blanc); });
    avec(() => { X.globalAlpha = .6; trace(`M0 1620Q270 ${1560 + Math.sin(t) * 20} 540 1640T1080 1600V1920H0Z`, profond); });
    bulles(t, 16, 3, 40, 1040, 300);
    avec(() => {
      const k = kz ? 1 - (1 - kz) / z : 0; X.translate(540, mix(960, 1010, kz)); X.scale(z, z); X.translate(-mix(540, tx, k), -mix(960, ty, k));
      const f = Math.sin(t * 2) * 14;
      const nage = p(t, 12.1, 13.8); avec(() => { place(mix(1220, -160, nage), 1330 + Math.sin(t * 5) * 20, 1.5); X.scale(-1, 1); poisson(Math.sin(t * 18)); });
      avec(() => { place(mix(-160, 420, p(t, 12.2, 15)), 540 + Math.sin(t * 3) * 16, 1.15, -.1); canard(true); });
      avec(() => { X.globalAlpha = .16 * p(t, 12.9, 13.2); for (let r = 1; r < 4; r++) rond(tx, ty + f, 90 * r + Math.sin(t * 7) * 10, blanc); });
      avec(() => { place(530, 1470 + f, 5.2, -.08 + Math.sin(t * 1.6) * .05); heros({ bonnet: 1.1 + Math.sin(t * 3) * .2, jambe: .35 + Math.sin(t * 5) * .25, tete: .1, g: [PI * .85 + Math.sin(t * 3) * .2, PI * .7 + Math.sin(t * 3 + 1) * .3], d: [-PI * .32, -PI * .44] }); });
      avec(() => { place(tx, ty + f * (1 - kz), 120 / 700, .1 * (1 - kz)); telephone(t); });
    });
    if (t < 13.3) bulles(t + .5, 5, 60, 380, 620, 700);
    claque(t, ['Glou.'], 12.35, 13.3, 360, 210);
    if (t > 14.9) { // le pouce arrive et appuie
      const k = sort(p(t, 14.95, 15.42)), a = p(t, 15.42, 15.5) - p(t, 15.55, 15.75), x = mix(1150, 560, k), y = mix(2050, 1190, k) - 12 * a; // bouton à l'écran : 472, 1110
      if (t > 15.5) for (let i = 0; i < 3; i++) { const o = p(t, 15.5 + i * .12, 16.1 + i * .12); if (o > 0) avec(() => { X.globalAlpha = (1 - o) * .9; X.strokeStyle = blanc; X.lineWidth = 16; X.beginPath(); X.arc(472, 1110, 60 + o * 1100, 0, TAU); X.stroke(); }); }
      trait(`M${x + 60} ${y + 70}L${x + 760} ${y + 960}`, peau, 190, 'round'); trait(`M${x + 34} ${y + 36}l26 34`, '#F6D3B8', 104, 'round');
    }
  }
  function siphon(t) { // 16 à 17,7 : le tourbillon vu du dessus
    const k = p(t, 16, 17.7), tour = 6 * k + 16 * k * k, cx = 540, cy = 960;
    rect(0, 0, W, H, bleu);
    avec(() => { X.translate(cx, cy); X.rotate(tour); for (let b = 0; b < 5; b++) { X.fillStyle = [clair, profond, '#5C79EC', profond, pale][b]; X.beginPath(); for (let i = 0; i <= 60; i++) { const r = 1250 * i / 60, a = b * TAU / 5 + 5.2 * Math.pow(1 - i / 60, 1.6); X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } for (let i = 60; i >= 0; i--) { const r = 1250 * i / 60, a = b * TAU / 5 + .5 + 5.2 * Math.pow(1 - i / 60, 1.6); X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.fill(); } });
    rond(cx, cy, 60 + 90 * k, encre);
    const objets = [[0, 420, 3, () => heros({ g: [-PI * .8, -PI * .6 + Math.sin(t * 30) * .3], d: [-PI * .2, -PI * .4 - Math.sin(t * 30) * .3], bonnet: 1, jambe: .5 })], [2.1, 470, 1.3, () => canard(true)], [4.2, 380, 1.2, () => poisson(Math.sin(t * 30))], [5.3, 520, .22, () => telephone(15)]];
    objets.forEach(([a, r, s, f]) => { const q = lim(k * 1.18), rr = r * Math.pow(1 - q, .8), an = a + tour * .72; if (q < .99) avec(() => { place(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * 1.15, s * (1 - q * .85), an * 1.3); if (f === objets[0][3]) X.translate(0, 70); f(); }); });
  }
  function cuisineSeche(t) { // 17,4 à 20 : réparé
    cuisine(t, { repare: true });
    [[620, 1640, 190], [250, 1700, 130], [900, 1770, 150]].forEach(([x, y, r]) => { X.fillStyle = '#6F8BF2'; X.beginPath(); X.ellipse(x, y, r, r * .16, 0, 0, TAU); X.fill(); });
    const j = saute(p(t, 18, 18.3)), tape = Math.abs(Math.sin((t - 18) * TAU)) * (t > 18 ? 1 : 0);
    avec(() => { place(560, 1560 - tape * 34, 4.5); plombier({ d: [mix(PI * .3, -PI * .35, j), mix(PI * .4, -PI * .5, j)], g: [PI * .7, PI * .95], cle: TAU * 2 * io(p(t, 18, 18.6)) }); });
    avec(() => { place(860, 1560 - Math.abs(Math.sin((t - 18.25) * TAU)) * (t > 18.25 ? 24 : 0), 4.3); heros({ canard: t, bonnet: -.35, g: t > 18 ? [-PI * .7, -PI * .55] : undefined, d: t > 18 ? [-PI * .3, -PI * .45] : undefined }); });
    for (let i = 0; i < 6; i++) { const v = (t * 1.6 + hasard(i)) % 1; rond(800 + i * 26, 1230 + v * 320, 8 * (1 - v * .4), '#6F8BF2'); }
  }
  // la rue de nuit, repère de l'écran ; la fenêtre de la cuisine : FX, FY, 108 × 192
  const FX = 486, FY = 1010;
  function fenetre(x, y, w, h, allumee) { rect(x, y, w, h, allumee ? lampe : profond); rect(x + w / 2 - 4, y, 8, h, allumee ? '#7A5A10' : '#8E98BE'); rect(x, y + h * .42, w, 8, allumee ? '#7A5A10' : '#8E98BE'); rect(x - 8, y + h, w + 16, 10, encre); }
  function rueNuit(t) {
    const m1 = '#8E98BE', m2 = '#737EAB', toit = '#060B18';
    rect(-6000, -9000, 13000, 20000, nuit); for (let i = 0; i < 70; i++) if (Math.hypot(hasard(i) * 1500 - 1050, hasard(i * 3) * 900 - 610) > 130) rond(hasard(i) * 1500 - 200, hasard(i * 3) * 900, 2 + 3 * hasard(i * 7), i % 3 ? blanc : clair);
    avec(() => { place(850, 610, 1.5); trace('M12 -42a42 42 0 1 0 28 62A36 36 0 0 1 12 -42Z', blanc); });
    rect(-6000, 1560, 13000, 9000, toit); trace('M-300 1560V1200L-160 1100L0 1200V1120H120V1560ZM940 1560V1160L1040 1080L1160 1160V1240H1400V1560Z', '#0C1438');
    const on = (a) => t > a;
    // voisines
    trace('M-140 1080L70 850L280 1080V1080H-140Z', toit); rect(-120, 1070, 380, 490, m2); fenetre(-60, 1130, 90, 120, on(20.6)); fenetre(110, 1130, 90, 120, on(21)); fenetre(110, 1330, 90, 120, on(21.6));
    trace('M800 1000L830 860H1240L1270 1000Z', toit); rect(820, 990, 440, 570, m2); fenetre(870, 1060, 90, 120, on(20.8)); fenetre(1010, 1060, 90, 120, on(21.3)); fenetre(870, 1290, 90, 130, on(21.9));
    // la maison du milieu
    rect(330, 640, 70, 160, m1); rect(322, 634, 86, 16, toit); trace('M250 900L330 740H750L830 900Z', toit); rect(280, 890, 520, 670, m1);
    fenetre(330, 970, 92, 130, on(21.5)); fenetre(660, 970, 92, 130, on(20.5)); fenetre(330, 1250, 92, 130, on(22)); rect(650, 1290, 112, 270, toit); rond(742, 1430, 7, or); fenetre(494, 1280, 92, 120, on(22.2));
    rect(FX - 12, FY - 12, 132, 216, encre); avec(() => { X.beginPath(); X.rect(FX, FY, 108, 192); X.clip(); X.translate(FX, FY); X.scale(.1, .1); cuisineSeche(t); });
  }
  const DEMANDES = [['coiffeur', 165, 1010, 20.6], ['garage', 800, 900, 21], ['fleuriste', 300, 1190, 21.4], ['crêperie', 770, 1210, 21.8], ['ostéo', 540, 800, 22.2]];
  function scene5(t) { // 19,5 à 23 : la caméra recule, la rue entière cherche
    const z = Math.exp(Math.log(10) * (1 - io(p(t, 19.4, 20.5)))), k = z > 1 ? (z - 1) / 9 : 0, c = k ? 1 - (1 - k) / z : 0;
    avec(() => { const lent2 = 1 + .04 * p(t, 20.5, 23); X.translate(540, 960); X.scale(z * lent2, z * lent2); X.translate(-mix(540, FX + 54, c), -mix(960, FY + 96, c)); rueNuit(t);
      if (t > 20.5) DEMANDES.forEach(([m, x, y, a], i) => { const s = saute(p(t, a, a + .3)) * (1 - entre(p(t, 22.85, 23))); if (s > 0) avec(() => { place(x, y + Math.sin(t * 3 + i) * 7, s); X.font = '700 46px ID'; X.letterSpacing = '-1.8px'; const w = X.measureText(m).width + 124; rect(-w / 2, -44, w, 88, blanc, 44); trace(`M-14 38h34l-24 30z`, blanc); loupe(-w / 2 + 48, -4, 40, bleu); mot(m, -w / 2 + 88, 16, 46, encre, { a: 'left' }); }); }); });
    claque(t, ['Vos clients', 'vous cherchent.'], 20.5, 22, 300, 134); claque(t, ['Ils trouvent', 'quoi ?'], 22.02, 23.1, 300, 158);
  }
  const BOUTIQUES = [['Boulangerie', 'boulangerie', '700 118px Fraunces', '#2447D6', pale], ['Tatouage', 'tatoueur', '700 140px ID', encre, '#F2C7D8'], ['Fleuriste', 'fleuriste', '400 150px Serif', '#1F6B4F', '#CDE9DB'], ['Garage', 'garage', '700 165px ID', '#B23A2E', '#F8D3CB'], ['Ostéo', 'ostéo', '400 190px Instrument', '#0F5C63', '#C9E6E8'], ['Voilerie', 'voiles', '700 145px Fraunces', '#17384A', lampe]];
  const TATOO = { p1: 'M100 168C24 116 26 48 66 44C86 42 98 58 100 70C102 58 114 42 134 44C174 48 176 116 100 168Z', p2: 'M30 120Q100 86 170 120V146Q100 112 30 146Z' }, VOILE = { p1: 'M94 20V136H26ZM106 40L166 136H106Z', p2: '', p3: 'M22 154H178L156 180H44Z' };
  function scene6(t) { // 23 à 26 : une boutique par temps
    const i = Math.min(5, Math.floor((t - 23) / .5)), u = (t - 23) - i * .5, [nom, cle, police, c, fond] = BOUTIQUES[i], m = i === 1 ? TATOO : i === 5 ? VOILE : window.Apercu(cle).m, s = mix(1.16, 1, sort(p(u, 0, .16))), sombre = i === 1 ? '#E2507F' : c;
    rect(0, 0, W, H, fond); avec(() => { X.globalAlpha = .5; X.translate(540, 1010); X.rotate(t * .25); for (let a = 0; a < 12; a++) { X.rotate(TAU / 12); trace('M0 0L-140 -1500H140Z', blanc); } });
    rect(0, 1640, W, 300, encre);
    avec(() => { X.translate(540, 1640); X.scale(s * (1 + .03 * Math.sin(p(u, 0, .3) * PI)), s); X.translate(-540, -1640);
      if (i % 3 === 0) trace('M110 780L540 520L970 780Z', encre); else if (i % 3 === 1) trace('M130 780L210 590H870L950 780Z', encre); else { rect(150, 610, 780, 180, encre); rect(120, 590, 840, 36, encre); }
      rect(140, 770, 800, 870, c); rect(180, 810, 720, 190, blanc); X.font = police; X.letterSpacing = '-4px'; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillStyle = sombre; X.fillText(nom, 538, 952);
      rect(180, 1150, 440, 420, blanc); rect(660, 1150, 240, 490, blanc); rect(690, 1180, 180, 260, fond); rond(866, 1500, 12, or);
      avec(() => { const b = saute(p(u, .04, .28)); place(400, 1385, 1.75 * b, (1 - b) * -.5); X.translate(-100, -100); if (m.p1) trace(m.p1, sombre); if (m.p2 && i !== 4) (i === 1 ? trace(m.p2, blanc) : trait(m.p2, blanc, 9, 'round')); else if (m.p2) trait(m.p2, blanc, 9, 'round'); if (m.p3) (i === 5 ? trace(m.p3, or) : trait(m.p3, sombre, 9, 'round')); });
      for (let q = 0; q < 8; q++) { X.fillStyle = q % 2 ? c : blanc; X.beginPath(); X.moveTo(120 + q * 105, 1040); X.lineTo(225 + q * 105, 1040); X.lineTo(225 + q * 105, 1110); X.arc(172.5 + q * 105, 1110, 52.5, 0, PI); X.closePath(); X.fill(); } rect(120, 1024, 840, 20, encre); });
    avec(() => { const h = Math.abs(Math.sin(u * TAU)) * 60; place(i % 2 ? 900 : 180, 1700 - h, 3.7); if (i % 2) X.scale(-1, 1); (i === 3 ? plombier : heros)({ g: [-PI * .7, -PI * .5], d: [-PI * .3, -PI * .5], bonnet: .5, cle: 0 }); });
    avec(() => { const k = p(t, 23, 23.2), s2 = mix(1.5, 1, sort(k)); X.globalAlpha = lim(k * 3); place(540, 300, s2); mot('N’importe', 0, 0, 158, encre); mot('quel métier.', 0, 152, 158, encre); });
  }
  const LOGO = 'M32.54 49C41.07 49 47.13 43.34 47.13 35.16V30.96H33.29V36.13H40.48C40.41 40.22 37.25 42.99 32.72 42.99C27.1 42.99 23.72 38.79 23.72 32.02C23.72 25.24 27.08 21.01 32.63 21.01C36.57 21.01 39.28 23.2 40.01 26.56H46.91C46.07 19.66 39.99 15 32.43 15C23.54 15 16.87 21.5 16.87 32.02C16.87 42.19 23.21 49 32.54 49Z';
  function scene7(t) { // 26 à 30 : l'offre ; la goutte finale relance la boucle
    rect(0, 0, W, H, bleu);
    const l = (txt, y, taille, a, c = blanc) => { const k = saute(p(t, a, a + .28)); if (k > 0) avec(() => { X.beginPath(); X.rect(0, y - taille * .95, W, taille * 1.3); X.clip(); mot(txt, 540, y + (1 - k) * taille, taille, c); }); };
    l('Votre site', 440, 196, 26); l('en ligne pour', 610, 160, 26.12); const PRIX = window.OFFRES.express + ' €';
    const k = saute(p(t, 26.5, 26.8)); if (k > 0) avec(() => { place(540, 940, k * (1 + .02 * Math.sin((t - 26.8) * TAU * 2) * (t > 26.8 ? 1 : 0)), (1 - k) * -.2); mot(PRIX, 0, 0, 340, lampe, { l: -.05 }); });
    const q = sort(p(t, 27, 27.35)); avec(() => { X.globalAlpha = q; X.translate(0, (1 - q) * 60); mot('Une page, payée une fois. Première version', 540, 1040, 40, pale, { f: 'Inter', g: 500, l: -.02 }); mot('en 48 h ouvrées après réception de vos contenus.', 540, 1094, 40, pale, { f: 'Inter', g: 500, l: -.02 }); });
    const r = saute(p(t, 27.5, 27.8)); if (r > 0) avec(() => { place(540, 1290, r); X.font = '700 92px ID'; X.letterSpacing = '-3.7px'; const w = X.measureText('studio.glsc.fr').width, L = w + 132 + 90; rect(-L / 2, -92, L, 184, blanc, 28); avec(() => { place(-L / 2 + 30, -62, 124 / 64); rect(0, 0, 64, 64, bleu, 16); trace(LOGO, blanc); }); mot('studio.glsc.fr', -L / 2 + 180, 30, 92, encre, { a: 'left' }); });
    const n = 1590, x = mix(-170, 760, sort(p(t, 26.4, 29))), ploc = t > 29 ? Math.sin((t - 29) * 22) * Math.exp(-(t - 29) * 5) : 0, ploc2 = t > 29.5 ? Math.sin((t - 29.5) * 22) * Math.exp(-(t - 29.5) * 5) : 0;
    avec(() => { place(x, n - 26 + Math.sin(t * 4) * 10 + (ploc + ploc2) * 26, 1.75, Math.sin(t * 3) * .08); canard(); });
    avec(() => { X.fillStyle = profond; X.beginPath(); X.moveTo(0, H); for (let a = 0; a <= W; a += 20) X.lineTo(a, n + Math.sin(a / 160 + t * 2.4) * 22 + Math.sin(a / 70 - t * 3) * 7); X.lineTo(W, H); X.fill(); });
    if (t > 28.4) { goutte(790, 1380, n - 150, t, 29); goutte(790, 1380, n - 150, t, 29.5); }
  }
  // un rideau d'eau qui balaie l'écran ; un rond qui s'ouvre
  const iris = (t, a, z, dessous) => { const k = io(p(t, a, z)); if (k > 0) avec(() => { X.beginPath(); X.arc(540, 960, k * 1250, 0, TAU); X.clip(); dessous(); }); };

  function dessiner(t) {
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.clearRect(0, 0, W, H);
    if (t < 4.6) scene1(t);
    else if (t < 4.95) { scene1(t); relais.getContext('2d').drawImage(tampon, 0, 0); scene2(t); X.globalAlpha = 1 - doux(p(t, 4.6, 4.95)); X.drawImage(relais, 0, 0); X.globalAlpha = 1; } // fondu : le téléphone ne bouge pas, le décor change
    else if (t < 12) scene2(t); else if (t < 16) { scene3(t); if (t < 12.35) { X.globalAlpha = 1 - doux(p(t, 12, 12.35)); rect(0, 0, W, H, bleu); X.globalAlpha = 1; } }
    else if (t < 17.8) { siphon(t); iris(t, 17.3, 17.8, () => cuisineSeche(t)); } else if (t < 19.4) cuisineSeche(t);
    else if (t < 23) scene5(t); else if (t < 26) scene6(t); else scene7(t);
    if (t >= 17.7 && t < 20) { claque(t, ['0 h 12.'], 17.72, 18.45, 430, 236); claque(t, ['Réglé.'], 18.5, 19.55, 430, 250); }
    const flash = [[2, .12], [16, .16], [23, .1], [26, .14]].reduce((s, [a, d]) => s + (t >= a ? 1 - p(t, a, a + d) : 0), 0); if (flash > 0) { X.globalAlpha = flash * .75; rect(0, 0, W, H, blanc); X.globalAlpha = 1; }
  }
  // flou de mouvement : la moyenne de n dessins répartis sur une demi-image
  window.render = (t, n = 1) => { for (let i = 0; i < n; i++) { let u = t + i / n / 60; if (Math.floor(u * 2) !== Math.floor(t * 2)) u = t; dessiner(u % TOTAL); final.globalAlpha = 1 / (i + 1); final.drawImage(tampon, 0, 0); } final.globalAlpha = 1; };
  window.image = (t, n) => { window.render(t, n); return cv.toDataURL('image/jpeg', .96).slice(23); };
  window.TOTAL = TOTAL;
  Promise.all(['700 50px ID', '500 50px Inter', '600 50px Inter', '700 50px Fraunces', '400 50px Serif', '400 50px Instrument'].map((f) => document.fonts.load(f, 'Aé€'))).then(() => { window.render(0); window.READY = true; });
})();
