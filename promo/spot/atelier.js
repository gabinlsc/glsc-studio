/* Atelier commun aux spots verticaux (1080 × 1920) : temps, crayon, personnages, eau, téléphone, carte de fin.
   Chaque spot (un fichier par spot, liste dans promo/README.md) dessine l'instant t avec ces outils, toujours à l'identique. 120 à la minute : un temps = 0,5 s. */
'use strict';
const cv = document.getElementById('c'), final = cv.getContext('2d');
const tampon = document.createElement('canvas'); tampon.width = 1080; tampon.height = 1920; const relais = document.createElement('canvas'); relais.width = 1080; relais.height = 1920; const X = tampon.getContext('2d');
const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
const bleu = '#2447D6', profond = '#1B37B0', clair = '#A9BAF3', pale = '#E9EEFE', encre = '#0B1220', blanc = '#FFFFFF', or = '#D9A441', lampe = '#FFD98A', nuit = '#121C4E', mur = '#1C2B70', rouge = '#E2503F', peau = '#E9B48C';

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

// ------------------------------------------------ petits outils
function goutte(x, y0, y1, t, a) { // une goutte gonfle, tombe, éclabousse : arrive en bas à l'instant a
  const g = p(t, a - .42, a - .2), c = p(t, a - .2, a);
  if (t > a - .42 && t < a) { const y = mix(y0, y1, c * c), s = .4 + .6 * g; avec(() => { place(x, y + 10, s * 1.3); X.scale(1 - c * .25, 1 + c * .5); trace('M0 -34C14 -8 20 2 20 12A20 20 0 0 1 -20 12C-20 2 -14 -8 0 -34Z', '#6F8BF2'); }); }
  const e = p(t, a, a + .32); if (t >= a && e < 1) for (let i = -2; i <= 2; i++) rond(x + i * 46 * e, y1 - Math.sin(e * PI) * (70 - Math.abs(i) * 16), 9 * (1 - e), '#6F8BF2');
}
const loupe = (x, y, s, c) => { X.strokeStyle = c; X.lineWidth = s * .18; X.beginPath(); X.arc(x, y, s * .36, 0, TAU); X.stroke(); trait(`M${x + s * .28} ${y + s * .28}L${x + s * .58} ${y + s * .58}`, c, s * .2, 'round'); };
const LOGO = 'M32.54 49C41.07 49 47.13 43.34 47.13 35.16V30.96H33.29V36.13H40.48C40.41 40.22 37.25 42.99 32.72 42.99C27.1 42.99 23.72 38.79 23.72 32.02C23.72 25.24 27.08 21.01 32.63 21.01C36.57 21.01 39.28 23.2 40.01 26.56H46.91C46.07 19.66 39.99 15 32.43 15C23.54 15 16.87 21.5 16.87 32.02C16.87 42.19 23.21 49 32.54 49Z';
// un rond qui s'ouvre sur la scène suivante
const iris = (t, a, z, dessous) => { const k = io(p(t, a, z)); if (k > 0) avec(() => { X.beginPath(); X.arc(540, 960, k * 1250, 0, TAU); X.clip(); dessous(); }); };

// ------------------------------------------------ personnages des autres spots (même repère que heros)
function perso(o = {}) { // { haut, bas, peau, cheveux, coupe, tablier, robe, moustache, coiffe, g, d, tete, jambe, assis }
  const s = o.peau || peau, h = o.haut || bleu, c = o.cheveux || encre, j = o.jambe || 0, m = {}, g = o.g || [PI * .62, PI * .5], d = o.d || [PI * .38, PI * .5];
  if (!o.assis) { trait(`M-6 -44L${-7 - j * 14} -4h9`, o.bas || nuit, 11, 'round'); trait(`M6 -44L${7 + j * 14} -4h9`, o.bas || nuit, 11, 'round'); }
  if (o.coupe === 'long') trace('M-16 -112C-18 -92 -20 -80 -16 -72H12L10 -112Z', c);
  m.g = bras(-11, -86, g[0], g[1], o.manche || h, s);
  trace('M-17 -40L-13 -86C-12 -98 12 -98 13 -86L17 -40Z', h); if (o.robe) trace('M-15 -56H15L27 -14H-27Z', h);
  if (o.tablier) { trace('M-17 -38L-13 -74H13L17 -38Z', o.tablier); trait('M-8 -74V-93M8 -74V-93', o.tablier, 3.5); }
  if (o.cravate) { trace('M-7 -94L0 -80L7 -94Z', blanc); trace('M-3 -88H3L4 -66L0 -60L-4 -66Z', o.cravate); }
  m.d = bras(11, -86, d[0], d[1], o.manche || h, s);
  avec(() => {
    X.translate(0, -96); X.rotate(o.tete || 0); rond(0, -14, 13.5, s); rond(12, -12, 3, s);
    if (o.coupe === 'boucle') for (const [x, y, r] of [[-12, -18, 6], [-10, -26, 7], [-2, -30, 8], [7, -28, 6], [-13, -11, 5]]) rond(x, y, r, c);
    else if (o.coupe !== 'chauve') { trace('M-14.5 -8C-19 -34 12 -37 14 -21C6 -24 -2 -23 -6 -18C-8 -14 -10 -10 -14.5 -8Z', c); if (o.coupe === 'chignon') rond(-11, -31, 7, c); }
    if (o.barbe) trace('M-9 -8C-4 -4 6 -8 13 -8C14 6 -6 8 -9 -8Z', c);
    if (o.moustache) trait('M4 -7Q9 -11 13 -7Q17 -9 19 -4', c, 5, 'round');
    if (o.lunettes) { rect(3, -20, 13, 8, encre, 3); rect(-12, -18, 16, 2.5, encre); }
    if (o.coiffe === 'toque') { rect(-13, -37, 26, 15, blanc, 2); rond(-9, -41, 9, blanc); rond(9, -41, 9, blanc); rond(0, -46, 10, blanc); rect(-13, -26, 26, 3, clair); }
    if (o.coiffe === 'voile') { trace('M-4 -31C-26 -28 -30 10 -34 50H-12C-14 20 -10 -4 -4 -31Z', blanc); for (const x of [-8, -1, 6]) rond(x, -29, 4, '#F2A7C3'); }
    if (o.coiffe === 'nuit') { trace('M-14 -17C-14 -38 14 -38 14 -17Z', bleu); trait('M-6 -31Q-22 -40 -27 -14', bleu, 10, 'round'); rond(-27, -12, 5.6, blanc); rect(-16, -20, 32, 6, blanc, 3); }
    if (o.coiffe === 'douche') { trace('M-17 -17C-20 -42 20 -42 17 -17Z', '#F2A7C3'); for (let i = -2; i < 3; i++) rond(i * 7.5, -17, 4.5, '#F2A7C3'); for (const [x, y] of [[-7, -26], [3, -31], [9, -23]]) rond(x, y, 2, blanc); }
    if (o.coiffe === 'melon') { trace('M-13 -20C-14 -42 14 -42 13 -20Z', nuit); rect(-20, -22, 40, 5, nuit, 2.5); }
  });
  return m;
}
const combine = (x, y, s = 1, r = 0) => avec(() => { place(x, y, s, r); rect(-4.5, -9, 9, 18, '#05080F', 2); rect(-3.4, -7.6, 6.8, 15, lampe, 1); }); // un petit téléphone dans la main

// une bulle de dialogue, qui gonfle depuis sa pointe (px, py) ; lignes : [texte, taille]
function parle(x, y, w, h, px, py, k, lignes, fond = blanc, c = encre) {
  if (k <= 0) return;
  avec(() => { X.translate(px, py); X.scale(k, k); X.translate(-px, -py); const bas = py > y, b = bas ? y + h / 2 : y - h / 2, bx = lim(px, x - w / 2 + 110, x + w / 2 - 110); const e = Math.min(1, 130 / Math.max(1, Math.abs(py - b))), qx = mix(bx, px, e), qy = mix(b, py, e); trace(`M${bx - 48} ${bas ? b - 6 : b + 6}L${qx} ${qy}L${bx + 48} ${bas ? b - 6 : b + 6}Z`, fond); rect(x - w / 2, y - h / 2, w, h, fond, 56);
    const tot = lignes.reduce((s, l) => s + l[1] * 1.04, 0); let yy = y - tot / 2; lignes.forEach(([txt, tl]) => { yy += tl * 1.04; mot(txt, x, yy - tl * .17, tl, c); }); });
}

// le chameau (deux bosses), tourné vers la gauche, pieds à y = 230 ; tete : [dx, dy], mache : 0 à 1
function chameau(o = {}) {
  const [dx, dy] = o.tete || [0, 0], C1 = '#D9A05B', C2 = '#B87A3A', hx = -236 + dx, hy = -196 + dy, m = o.marche || 0;
  [[-104, 1], [96, -1]].forEach(([x, s]) => trait(`M${x + 26} 40L${x + 26 - m * s * 34} 224`, C2, 32, 'round'));
  trait('M168 -20Q214 30 196 96', C2, 12, 'round'); rond(196, 104, 14, '#7A4B1E');
  trait(`M-120 10C-190 40 ${-215 + dx * .6} ${-20 + dy * .5} ${hx + 20} ${hy + 14}`, C1, 62, 'round');
  trace('M-170 0C-168 -70 -120 -64 -104 -92C-88 -166 -34 -166 -18 -86C-10 -66 14 -66 22 -86C38 -166 92 -160 108 -84C120 -58 178 -60 178 10C178 86 120 92 0 92C-120 92 -170 74 -170 0Z', C1);
  trace('M-97 -108C-82 -164 -40 -164 -26 -108C-44 -122 -52 -104 -62 -116C-72 -102 -84 -122 -97 -108Z', '#7A4B1E'); trace('M29 -106C44 -164 84 -160 100 -106C86 -120 76 -102 64 -114C54 -100 44 -120 29 -106Z', '#7A4B1E');
  [[-104, -1], [96, 1]].forEach(([x, s]) => { trait(`M${x - 8} 50L${x - 8 - m * s * 34} 222`, C1, 34, 'round'); rect(x - 34 - m * s * 34, 212, 50, 22, '#7A4B1E', 11); });
  avec(() => { place(hx, hy, 1.12, o.rot || 0); trace('M34 -42L58 -74L64 -36Z', C2); // oreille
    avec(() => { const q = o.mache || 0; X.translate(Math.sin(q * TAU) * 13, Math.abs(Math.sin(q * PI)) * 10 + (o.ouvre || 0) * 34); trace('M-88 6C-96 40 -40 44 0 34L10 0Z', C2); });
    trace('M-96 -18C-104 14 -80 18 -40 16C0 20 40 34 56 4C68 -32 40 -56 8 -54C-20 -52 -40 -36 -66 -36C-84 -36 -92 -32 -96 -18Z', C1);
    rond(-82, -14, 5, '#7A4B1E'); rond(4, -26, 13, blanc); rond(o.regard || -1, -23, 7, encre); trace('M-13 -28C-10 -46 18 -46 21 -28Z', C2); trait('M-12 -28L-20 -22M-6 -28L-12 -20', encre, 4, 'round'); // paupière hautaine et cils
    trace('M18 -52C24 -76 46 -72 44 -50Z', '#7A4B1E'); });
}

// le tyrannosaure, tourné vers la droite, pieds à y = 240 ; gueule 0 à 1, bras : agitation, marche -1 à 1
const VERT = '#3FA06F', VERT2 = '#2C7A53';
function teteRex(o = {}) { // repère : la nuque à 0
  const g = o.gueule || 0;
  avec(() => { X.rotate(g * .42); trace('M-20 6H176C204 8 200 48 168 50L10 58C-20 58 -40 30 -20 6Z', VERT2); if (g > .15) { trace('M30 6H170C160 -4 60 -8 30 6Z', rouge); for (let i = 0; i < 5; i++) trace(`M${72 + i * 22} 10l9 -18l9 18Z`, blanc); } });
  avec(() => { X.rotate(-g * .16); trace('M-74 60C-104 -40 -70 -128 24 -128C60 -128 74 -112 104 -108L186 -98C224 -92 226 -34 208 8H40C20 8 14 30 10 60Z', VERT); for (let i = 0; i < 6; i++) trace(`M${70 + i * 23} 6l9 20l9 -20Z`, blanc);
    trait('M44 -112Q66 -128 92 -106', VERT2, 12, 'round'); rond(192, -70, 7, VERT2); const cl = o.cligne || 0; rond(64, -72, 25, blanc); rond(64 + (o.rx ?? 8), -72 + (o.ry ?? 0), 12, encre); if (cl) { X.save(); X.beginPath(); X.arc(64, -72, 26, 0, TAU); X.clip(); rect(36, -100, 60, 56 * cl, VERT2); X.restore(); }
    if (o.lunettes) { rect(34, -96, 74, 46, encre, 16); rect(-60, -84, 110, 10, encre); }
    if (o.paille) { trace('M-28 -122C-24 -196 74 -190 76 -118Z', lampe); trait('M-84 -108Q26 -146 128 -96', lampe, 20, 'round'); trait('M-26 -130Q26 -146 76 -126', rouge, 14); }
  });
}
function rex(o = {}) {
  const m = o.marche || 0, a = o.bras || 0;
  const patte = (x, k, c, c2) => { trait(`M${x} 60Q${x + 50 + k * 30} 120 ${x + 4 + k * 60} 176L${x + 10 + k * 70} 222`, c, 58, 'round'); rect(x - 26 + k * 70, 202, 108, 40, c, 20); for (let i = 0; i < 3; i++) rond(x + 34 + i * 20 + k * 70, 234, 8, c2); };
  if (!o.assis) patte(26, -m, VERT2, blanc);
  trace(`M-400 ${20 + Math.sin((o.queue || 0)) * 34}C-270 70 -170 20 -110 -60C-70 -130 -40 -190 -34 -270L110 -262C140 -160 146 -20 110 60C70 130 -70 140 -150 96C-240 96 -330 74 -400 ${20 + Math.sin((o.queue || 0)) * 34}Z`, VERT);
  trace('M104 -240C140 -150 142 -20 108 60C80 104 20 120 10 80C70 20 74 -120 104 -240Z', '#A9DDB9');
  for (let i = 0; i < 6; i++) avec(() => { place([-62, -92, -134, -190, -250, -312][i], [-168, -100, -46, 4, 34, 44][i], 1 - i * .09, [-1.25, -1.05, -.8, -.6, -.4, -.25][i]); trace('M-24 4L0 -34L24 4Z', VERT2); });
  if (!o.assis) patte(-60, m, VERT, blanc);
  avec(() => { X.translate(36, -286); X.rotate(o.tete || 0); teteRex(o); });
  // les bras, ridicules
  for (const s of [1, 0]) avec(() => { place(104 + s * 22, -128 - s * 10, 1, Math.sin(a * TAU + s * 2) * (o.effort ?? .5)); trait('M0 0L34 14L50 -8', s ? VERT2 : VERT, 19, 'round'); trait('M50 -8l12 -10M50 -8l15 3', s ? VERT2 : VERT, 8, 'round'); if (!s && o.main) { X.translate(56, -10); o.main(); } });
}

// ------------------------------------------------ téléphone vide (écran 700 × 1400 centré) et carte de fin
const cadre = (ecran) => { X.translate(-350, -700); rect(-26, -26, 752, 1452, '#05080F', 96); rect(-14, -14, 728, 1428, '#2A3350', 86); avec(() => { X.beginPath(); X.roundRect(0, 0, 700, 1400, 74); X.clip(); rect(0, 0, 700, 1400, blanc); ecran(); rect(245, 22, 210, 44, '#05080F', 22); }); };
function fin(t, a, mascotte) { // 4 s : l'offre, l'adresse, et la mascotte du spot sur la ligne de sol
  const u = t - a; rect(0, 0, W, H, bleu);
  const l = (txt, y, taille, q) => { const k = saute(p(u, q, q + .28)); if (k > 0) avec(() => { X.beginPath(); X.rect(0, y - taille * .95, W, taille * 1.3); X.clip(); mot(txt, 540, y + (1 - k) * taille, taille, blanc); }); };
  l('Votre site', 440, 196, 0); l('en ligne pour', 610, 160, .12);
  const k = saute(p(u, .5, .8)); if (k > 0) avec(() => { place(540, 940, k * (1 + .02 * Math.sin((u - .8) * TAU * 2) * (u > .8 ? 1 : 0)), (1 - k) * -.2); mot(window.OFFRES.express + ' €', 0, 0, 340, lampe, { l: -.05 }); });
  const q = sort(p(u, 1, 1.35)); avec(() => { X.globalAlpha = q; X.translate(0, (1 - q) * 60); mot('Une page, payée une fois. Première version', 540, 1040, 40, pale, { f: 'Inter', g: 500, l: -.02 }); mot('en 48 h ouvrées après réception de vos contenus.', 540, 1094, 40, pale, { f: 'Inter', g: 500, l: -.02 }); });
  const r = saute(p(u, 1.5, 1.8)); if (r > 0) avec(() => { place(540, 1250, r); X.font = '700 92px ID'; X.letterSpacing = '-3.7px'; const L = X.measureText('studio.glsc.fr').width + 222; rect(-L / 2, -92, L, 184, blanc, 28); avec(() => { place(-L / 2 + 30, -62, 124 / 64); rect(0, 0, 64, 64, bleu, 16); trace(LOGO, blanc); }); mot('studio.glsc.fr', -L / 2 + 180, 30, 92, encre, { a: 'left' }); });
  rect(0, 1700, W, 220, profond); mascotte(u);
}
const eclat = (t, liste) => { const f = liste.reduce((s, [a, d]) => s + (t >= a ? 1 - p(t, a, a + d) : 0), 0); if (f > 0) { X.globalAlpha = f * .7; rect(-60, -60, W + 120, H + 120, blanc); X.globalAlpha = 1; } };
const rayons = (t, c1, c2, y = 1100) => { rect(0, 0, W, H, c1); avec(() => { place(540, y, 1, t * .25); for (let i = 0; i < 12; i++) avec(() => { X.rotate(i * TAU / 12); trace('M0 0L-190 -1700H190Z', c2); }); }); };

// ------------------------------------------------ raccourcis des spots courts
const large = (txt, tl) => { X.font = `700 ${tl}px ID`; X.letterSpacing = -.04 * tl + 'px'; return X.measureText(txt).width; };
// titre ajusté à la largeur de l'écran
const titre = (t, l, a, z, y = 330, taille = 190, c = blanc) => { const m = Math.max(...l.map((x) => large(x, 100))); claque(t, l, a, z, y, Math.min(taille, 96000 / m), c); };
// réplique : bulle à la bonne taille, de a à z ; (px, py) = la bouche, y = le milieu de la bulle
function dit(t, l, a, z, px, py, y, tl = 110, fond = blanc, c = encre, x = px) {
  if (t < a || t > z) return; const w = Math.max(280, Math.max(...l.map((q) => large(q, tl))) + 110); parle(lim(x, w / 2 + 36, W - w / 2 - 36), y, w, l.length * tl * 1.04 + 76, px, py, saute(p(t, a, a + .22)) * (1 - entre(p(t, z - .12, z))), l.map((q) => [q, tl]), fond, c);
}
const nuage = (x, y, s = 1, c = blanc) => avec(() => { place(x, y, s); rond(-60, 0, 44, c); rond(0, -22, 60, c); rond(66, 0, 42, c); rect(-60, 0, 126, 44, c, 20); });
const etoiles = (n, h = H) => { for (let i = 0; i < n; i++) rond(hasard(i) * W, hasard(i * 3) * h, 2 + 4 * hasard(i * 7), blanc); };
// une devanture : repère au milieu du bas, 640 de large, environ 1 000 de haut ; { nom, c, mur, police, jambes, ferme, dessin }
function echoppe(o = {}) {
  const c = o.c || '#C2416F', nuit2 = o.nuit;
  if (o.jambes !== undefined) for (const s of [-1, 1]) { const k = Math.sin(o.jambes + (s > 0 ? PI : 0)); trait(`M${s * 120} -20Q${s * 120 + k * 90} 90 ${s * 120 + k * 60} 190h54`, encre, 46, 'round'); }
  rect(-320, -960, 640, 960, o.mur || '#FBD3E0'); rect(-350, -1000, 700, 50, encre); rect(-280, -900, 560, 160, blanc); mot(o.nom || 'Boutique', 0, -788, Math.min(108, 48000 / (large(o.nom || 'Boutique', 100) || 1)), c, { f: o.police || 'Fraunces', g: 700, l: -.02 });
  rect(-270, -560, 330, 420, nuit2 ? '#26346F' : '#CFE0FF'); if (o.dessin) avec(() => { place(-105, -260, 1); o.dessin(); }); rect(100, -560, 170, 560, c); rect(124, -530, 122, 260, nuit2 ? '#26346F' : '#FFE9B8'); rond(246, -210, 9, or);
  for (let q = 0; q < 8; q++) { X.fillStyle = q % 2 ? c : blanc; X.beginPath(); X.rect(-320 + q * 80, -690, 80, 70); X.arc(-280 + q * 80, -620, 40, 0, PI); X.fill(); } rect(-320, -704, 640, 18, encre);
  if (o.ferme) avec(() => { place(185, -400, 1, o.ferme === 1 ? 0 : o.ferme); trait('M-50 -34L0 -84L50 -34', encre, 5); rect(-88, -40, 176, 84, encre, 12); mot('FERMÉ', 0, 18, 50, '#FF8A7A', { l: -.02 }); });
}
const pain = () => { trait('M-60 30L60 -30', '#C98A4B', 44, 'round'); for (let i = -1; i < 2; i++) trait(`M${i * 36 - 10} ${-i * 18 - 14}l20 28`, '#F2C88A', 7, 'round'); };
const croissant = () => { trace('M-90 40C-90 -60 90 -60 90 40C60 10 40 4 30 14C10 0 -10 0 -30 14C-40 4 -60 10 -90 40Z', '#D9943F'); trait('M-34 -26L-30 14M34 -26L30 14M-64 -4L-54 18M64 -4L54 18', '#A8651F', 7, 'round'); };
const cafe = () => { rect(-60, -50, 100, 100, blanc, 14); X.strokeStyle = blanc; X.lineWidth = 16; X.beginPath(); X.arc(46, 0, 26, -PI / 2, PI / 2); X.stroke(); rect(-60, -50, 100, 22, '#7A4B1E', 8); };
// un site propre dans un téléphone : t0 = arrivée ; f(e) dessine le contenu, e(i) fait entrer la ligne i
const montre = (t, a, f, y = 1220, s = .84) => { const k = saute(p(t, a, a + .38)); avec(() => { place(540, y + (1 - k) * 1300, s, Math.sin(t * 2) * .012); cadre(() => f((i) => { const q = sort(p(t, a + .3 + i * .1, a + .55 + i * .1)); X.globalAlpha = q; X.translate(0, (1 - q) * 70); })); }); };
const pouce = (t, a, x, y) => { const k = io(p(t, a - .4, a)), q = p(t, a, a + .5); avec(() => { place(mix(x + 700, x, k), mix(y + 900, y, k)); trait('M40 60L620 760', peau, 150, 'round'); rond(16, 26, 36, '#F4CDB0'); }); if (t > a && q < 1) { X.strokeStyle = blanc; X.lineWidth = 14 * (1 - q); X.beginPath(); X.arc(x, y, 60 + q * 380, 0, TAU); X.stroke(); } };

// flou de mouvement : la moyenne de n dessins répartis sur une demi-image
function lecteur(dessiner, duree) {
  window.render = (t, n = 1) => { for (let i = 0; i < n; i++) { let u = t + i / n / 60; if (Math.floor(u * 2) !== Math.floor(t * 2)) u = t; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.clearRect(0, 0, W, H); dessiner(u % duree); final.globalAlpha = 1 / (i + 1); final.drawImage(tampon, 0, 0); } final.globalAlpha = 1; };
  window.image = (t, n) => { window.render(t, n); return cv.toDataURL('image/jpeg', .96).slice(23); };
  window.TOTAL = duree;
  Promise.all(['700 50px ID', '500 50px Inter', '600 50px Inter', '700 50px Fraunces', '400 50px Serif', '400 50px Instrument'].map((f) => document.fonts.load(f, 'Aé€'))).then(() => { window.render(0); window.READY = true; });
}
