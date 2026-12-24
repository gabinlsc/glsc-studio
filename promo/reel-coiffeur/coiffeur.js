// Reel n° 2 (1080 × 1920) : « Elle veut changer de tête ». Même principe que ../reel/reel.js : render(t) place tout, rien n'est animé en CSS.
// Les instants sont repris par audio.py (tempo 100 : un temps = 0,6 s ; coupe à 9,6 s).
const $ = (s) => document.querySelector(s);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const E = { io: (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), out: (x) => 1 - (1 - x) ** 4, back: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, lin: (x) => x };
const P = (t, a, d, e = E.out) => e(cl((t - a) / d)), L = (a, b, p) => a + (b - a) * p;
const aff = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };
const TOTAL = 27, COUPE = 9.6;

// ---- mèches de cheveux dessinées (fond et photos du compte) ; elles prennent la teinte choisie sur le site
const TEINTES = [[0, [74, 88, 124], .5], [COUPE, [255, 255, 255], .26], [12, [214, 106, 62], .95], [12.6, [226, 184, 112], .95], [13.2, [255, 255, 255], .26]];
function meches(ctx, w, h, n, t, col, alpha, ep) {
  for (let i = 0; i < n; i++) { const x = (i + .5) * w / n, a = w * (.05 + (i % 5) * .018), s = Math.sin(t * 1.1 + i * .35) * w * .018;
    ctx.beginPath(); ctx.moveTo(x, -20); ctx.bezierCurveTo(x + a + s, h * .25, x - a + s, h * .55, x + a * .6 - s, h * .75); ctx.lineTo(x + a * .5 - s * 2, h + 20); ctx.lineWidth = ep * (1 + (i % 4) * .7); ctx.strokeStyle = `rgba(${col.map(Math.round)},${alpha * (.35 + (i % 6) * .11)})`; ctx.stroke(); }
}
const fond = $('#meches').getContext('2d');
function dessineFond(t) { let c = TEINTES[0][1], o = TEINTES[0][2]; for (const [a, k, al] of TEINTES) if (t >= a) { const p = a === COUPE ? 1 : P(t, a, .35, E.io); c = c.map((x, i) => L(x, k[i], p)); o = L(o, al, p); } fond.clearRect(0, 0, 1080, 1920); meches(fond, 1080, 1920, 54, t, c, o, 4); }
{ const g = $('#tuiles').getContext('2d'); ['#4a3226', '#c39a5b', '#8f8d8a', '#a4502d', '#1f2229', '#9a6535', '#b4aa98', '#6d2c2e', '#c39a5b'].forEach((c, i) => { g.save(); g.translate((i % 3) * 392, Math.floor(i / 3) * 392); g.beginPath(); g.rect(0, 0, 386, 386); g.clip(); g.fillStyle = c; g.fillRect(0, 0, 386, 386); g.translate(193, 193); g.rotate(i * .7); g.translate(-300, -300); meches(g, 600, 600, 26, i, [255, 240, 220], .75, 2.5); g.restore(); }); }

// ---- caméra : [instant, durée, point visé x, y, zoom, rotation, hauteur visée]
const CAM = [[0, .01, 195, 190, 2.35, -2, 1130], [.02, 2.8, 195, 190, 2.5, -1, 1150], [3, .35, 195, 220, 2.1, 1, 1140], [6, .3, 195, 200, 2.25, -1, 1090], [8.1, .25, 195, 240, 2.1, 1.5, 1110],
  [COUPE, .01, 195, 420, 1.85, 0, 1330], [COUPE + .05, 1.4, 195, 420, 2, 0, 1390], [11.1, .35, 195, 420, 2, 1, 1240], [13.2, .35, 195, 430, 2, -1, 1220], [14.7, .3, 195, 590, 2.15, 1, 1180], [15.9, .3, 195, 420, 2, -1, 1180], [16.8, .25, 195, 560, 2, 0, 1130], [17.3, .3, 195, 480, 2.15, 1, 1150], [18, .25, 195, 370, 2.3, 0, 1150]];
function camera(t) {
  let c = CAM[0].slice(2); for (const [a, d, ...v] of CAM) if (t >= a) { const p = P(t, a, d, E.io); c = c.map((x, i) => L(x, v[i], p)); }
  const [x, y, s, r, ty] = c, k = 1 + .012 * Math.sin(t * 1.7);
  $('#ph').style.transform = `translate(540px, ${ty}px) rotate(${r + Math.sin(t * .9) * .5}deg) scale(${s * k}) translate(${-(x + 12)}px, ${-(y + 12)}px)`;
}

// ---- doigt (les coordonnées du site viennent de capture.mjs, plus 50 px de barre d'état)
const TAP = [[2.85, 195, 185], [5.7, 195, 252], [12, 56, 272], [12.6, 241, 180], [13.8, 195, 582], [16.3, 276, 298], [16.6, 302, 429], [17, 88, 705], [17.85, 195, 577]];
function doigt(t) {
  const i = TAP.findIndex(([a]) => t < a + .16), d = $('#doigt'), s = TAP[i]; if (!s || t < s[0] - .4) { aff(d, false); return; }
  const av = TAP[i - 1], suite = av && s[0] - av[0] < .7, dep = suite ? av.slice(1) : [340, s[2] + 160], p = P(t, suite ? av[0] + .14 : s[0] - .4, .28, E.io);
  aff(d, true); d.style.left = `${L(dep[0], s[1], p)}px`; d.style.top = `${L(dep[1], s[2], p)}px`; d.style.transform = `scale(${t > s[0] - .06 ? .7 : 1})`;
}

// ---- légendes : [début, fin, lignes « style:texte », écart entre les lignes]
const CAP = [[-1, 1.35, ['p:Mardi 5 janvier.', 'b:9 h 04.']], [1.45, 3.05, ['p:Elle veut', 'b:changer de tête', 'p:pour la rentrée.']], [3.2, 5.95, ['p:Pas de prix.', 'p:Pas d’horaires.', 'b:Réservation en DM.'], .65], [6.9, 8, ['p:2 h plus tard…']], [8.15, 9.55, ['p:Elle appelle', 'b:le salon d’à côté.']],
  [9.85, 11.35, ['p:Le même salon,', 'n:avec un site.']], [11.5, 13.15, ['n:Les teintes.']], [13.3, 14.65, ['n:Les prix.']], [14.8, 15.85, ['n:Les horaires.']], [16, 17.9, ['n:Et elle réserve.']], [18.1, 19.15, ['n:C’est fait.']]];
$('#cap').append(...CAP.map(([, , ls]) => { const c = document.createElement('div'); c.className = 'c'; c.append(...ls.map((l) => { const p = document.createElement('p'); p.className = l[0]; p.textContent = l.slice(2); return p; })); return c; }));
function legendes(t) {
  CAP.forEach(([a, b, , e = .1], i) => { const c = $('#cap').children[i], on = t >= a && t < b; aff(c, on); if (!on) return;
    [...c.children].forEach((p, j) => { const d = a + j * e, q = P(t, d, .22, E.back), o = P(t, b - .12, .12, E.lin); p.style.transform = `scale(${L(.6, 1, q) * (1 - o * .15)}) rotate(${(j % 2 ? 1 : -1) * 1.2}deg)`; p.style.opacity = 1 - o; p.style.visibility = t < d ? 'hidden' : 'inherit'; }); });
}

// ---- écrans du vrai site : [instant, image, passage] (défile = la page monte, net = même page, un état change)
const VUES = [[COUPE, 'accueil', 'net'], [11.1, 'teinte1', 'defile'], [12.03, 'teinte2', 'net'], [12.63, 'teinte3', 'net'], [13.2, 'prix1', 'defile'], [13.85, 'prix2', 'net'], [14.7, 'horaires', 'defile'], [15.9, 'rdv1', 'defile'], [16.33, 'rdv1b', 'net'], [16.63, 'rdv2', 'net'], [17.03, 'rdv3', 'net'], [17.3, 'rdv4', 'defile'], [17.95, 'rdv5', 'net']];
$('#site').append(...VUES.map(([, n]) => { const i = new Image(); i.src = `img/${n}.jpg`; return i; }));

function ecran(el, p) { aff(el, p > 0); el.style.transform = `translateX(${390 * (1 - p)}px)`; }
function histoire(t) {
  const ap = t >= COUPE; aff($('#rech'), !ap); aff($('#site'), ap); $('#bgb').style.opacity = ap ? 1 : 0;
  const q = 'coiffeur vannes', n = Math.floor(cl((t + .35) / 1.6) * q.length); $('#q').textContent = q.slice(0, n); aff($('#cur'), !ap && n < q.length);
  const r = P(t, 1.5, .3, E.back); $('#trouve').style.opacity = cl((t - 1.5) / .12); $('#trouve').style.transform = `scale(${L(.85, 1, r)})`;
  ecran($('#profil'), ap ? 0 : P(t, 2.95, .3)); ecran($('#dm'), ap ? 0 : P(t, 5.8, .3)); ecran($('#appel'), ap ? 0 : P(t, 8.1, .25));
  const b = P(t, 6.2, .28, E.back); $('#bul').style.transform = `scale(${L(.4, 1, b)})`; $('#bul').style.opacity = cl((t - 6.2) / .08); $('#vu').style.opacity = P(t, 7.45, .15); 
  const m = ap ? (t < 17.95 ? 4 : 5) : 4 + Math.round(126 * P(t, 6.75, .7, E.io)); $('#hr').textContent = `${String(9 + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  $('.st').style.color = !ap && t > 8.2 ? '#fff' : '#0b1220'; $('#cam').style.filter = `grayscale(${ap ? 0 : P(t, 7.4, .5, E.lin)})`;
  const k = VUES.findLastIndex(([a]) => t >= a); [...$('#site').children].forEach((im, i) => { const p = k >= 0 && VUES[k][2] === 'defile' ? P(t, VUES[k][0], .38, E.io) : 1; aff(im, i === k || (i === k - 1 && p < 1)); im.style.transform = `translateY(${i === k ? 794 * (1 - p) : -794 * p}px)`; });
}

// ---- le coup de ciseaux : l'écran « sans site » est coupé en deux moitiés qui tombent
const Y1 = 1010, Y2 = 850; let moities = [];
function coupe(t) {
  const c = $('#ciseaux'), on = t >= 8.85 && t < COUPE + .12, p = P(t, 8.95, .68, E.io); aff(c, on);
  if (on) { const x = L(-420, 1400, p), o = 6 + 20 * Math.abs(Math.cos((t - 9) / .3 * Math.PI)); c.style.transform = `translate(${x}px, ${L(Y1, Y2, x / 1080)}px) rotate(-8.4deg)`; $('#l1').setAttribute('transform', `rotate(${o})`); $('#l2').setAttribute('transform', `rotate(${-o})`); }
  const q = cl((t - COUPE) / .75); moities.forEach((m, i) => { aff(m, t >= COUPE && q < 1); m.style.display = t >= COUPE && q < 1 ? 'block' : 'none'; const f = q * q; m.style.transform = i ? `translate(${-60 * q}px, ${2000 * f + 30 * q}px) rotate(${-9 * q}deg)` : `translate(${90 * q}px, ${-1500 * f - 30 * q}px) rotate(${7 * q}deg)`; });
}

function render(t) {
  histoire(t); dessineFond(t); camera(t); doigt(t); legendes(t); if (moities.length) coupe(t);
  const cam = t < 19.5; aff($('#monde'), cam); $('#monde').style.display = cam ? 'block' : 'none'; aff($('#concept'), t >= 10 && t < 19.2);
  const f = P(t, 19.2, .3); aff($('#fin'), t >= 19.2); $('#fin').style.clipPath = `circle(${f * 1200}px at 540px 960px)`;
  [['#o1', 19.25, 21], ['#o2', 21, 22.8], ['#o3', 22.8, 99]].forEach(([s, a, z]) => { const el = $(s); aff(el, t >= a && t < z); [...el.children].forEach((x, i) => { const d = a + i * .13, q = P(t, d, .32, E.back), o = z < 99 ? P(t, z - .12, .12, E.lin) : 0; x.style.transform = `translateY(${100 * (1 - q) - 60 * o}px)`; x.style.opacity = cl((t - d) / .08) * (1 - o); }); });
  if (t > 23.8) $('#o3 b').style.transform = `scale(${1 + .03 * Math.sin((t - 23.8) / .6 * Math.PI)})`; else $('#o3 b').style.transform = '';
  $('#note').style.opacity = P(t, 19.7, .2);
}
fetch('../../assets/favicon.svg').then((r) => r.text()).then(async (s) => {
  $('#lg').setAttribute('d', /<path[^>]* d="([^"]+)"/.exec(s)[1]); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode()));
  render(COUPE - .01); aff($('#doigt'), false);
  moities = [`0 0, 1080px 0, 1080px ${Y2}px, 0 ${Y1}px`, `0 ${Y1}px, 1080px ${Y2}px, 1080px 1920px, 0 1920px`].map((z) => { const m = $('#monde').cloneNode(true), src = $('#monde').querySelectorAll('canvas'); m.id = ''; m.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d').drawImage(src[i], 0, 0)); m.style.clipPath = `polygon(${z})`; $('#ciseaux').before(m); return m; });
  render(0); window.TOTAL = TOTAL; window.READY = true;
});
window.render = render;
