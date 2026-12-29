// Reel n° 3 (1080 × 1920) : « Fuite sous l'évier ». render(t) place tout, rien n'est animé en CSS.
// L'eau monte tant que personne ne répond ; à 9,6 s on ferme la vanne et elle se vide. Instants repris par audio.py (tempo 100).
const $ = (s) => document.querySelector(s);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const E = { io: (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), out: (x) => 1 - (1 - x) ** 4, in: (x) => x ** 2, back: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, lin: (x) => x };
const P = (t, a, d, e = E.out) => e(cl((t - a) / d)), L = (a, b, p) => a + (b - a) * p;
const aff = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };
const TOTAL = 27, COUPE = 9.6;

// ---- tuyaux du fond ; avant, un joint goutte dans l'eau, après, tout est sec
const TUY = [[[150, -40], [150, 520], [-40, 520]], [[940, -40], [940, 150], [1120, 150]], [[1120, 700], [985, 700], [985, 1960]], [[-40, 980], [95, 980], [95, 1960]]];
const ftu = $('#tuyaux').getContext('2d'), feau = $('#eau').getContext('2d'), GOUTTES = [.25, 1.45, 2.65, 3.7, 4.6, 5.4, 6.1, 6.7, 7.2, 7.65, 8.05, 8.4, 8.7];
function tuyaux(ap) {
  const c = ftu; c.clearRect(0, 0, 1080, 1920); c.lineJoin = 'round';
  for (const [ep, col, dx] of ap ? [[74, '#1b37b0', 0], [50, '#2f54e0', 0], [9, 'rgba(255,255,255,.35)', -12]] : [[74, '#1b2542', 0], [50, '#2b3a63', 0], [9, 'rgba(255,255,255,.14)', -12]]) { c.lineWidth = ep; c.strokeStyle = col; for (const [[a, b], [d, e], [f, g]] of TUY) { c.beginPath(); c.moveTo(a + dx, b + dx); c.arcTo(d + dx, e + dx, f + dx, g + dx, 90); c.lineTo(f + dx, g + dx); c.stroke(); } }
  c.fillStyle = ap ? '#1b37b0' : '#3a4b7a'; for (const [x, y] of [[150, 300], [985, 1000], [95, 1300]]) { c.beginPath(); c.roundRect(x - 50, y - 26, 100, 52, 10); c.fill(); }
}
const niveau = (t) => (t < COUPE ? L(L(1740, 980, P(t, .3, 8.6, E.in)), -120, P(t, 8.85, .7, E.io)) : L(-120, 2080, P(t, COUPE + .1, .95, E.io)));
function eau(t) {
  const c = feau, y = niveau(t); c.clearRect(0, 0, 1080, 1920); const agit = t > 8.8 && t < 11 ? 34 : 13;
  if (t < 9) for (const g of GOUTTES) { const d = t - g, py = 330 + 1900 * d * d; if (d > 0 && py < y) { c.fillStyle = '#7f97f5'; c.beginPath(); c.moveTo(150, py - 34); c.quadraticCurveTo(172, py, 150, py + 14); c.quadraticCurveTo(128, py, 150, py - 34); c.fill(); } const ch = g + Math.sqrt((y - 330) / 1900), r = t - ch; if (r > 0 && r < .5) { c.strokeStyle = `rgba(190,205,255,${1 - r * 2})`; c.lineWidth = 5; c.beginPath(); c.ellipse(150, y, 180 * r + 12, 34 * r + 3, 0, 0, 7); c.stroke(); } }
  if (y > 1960) return;
  const surf = (k, ph, a) => { c.beginPath(); c.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 20) c.lineTo(x, y + k + Math.sin(x * .0075 + t * 3.1 + ph) * a + Math.sin(x * .017 - t * 4.3 + ph) * a * .4); c.lineTo(1080, 1920); c.closePath(); };
  const op = L(.74, 1, P(t, 8.95, .5)); surf(-22, 1.7, agit); c.fillStyle = `rgba(74,105,234,${op * .6})`; c.fill();
  const g = c.createLinearGradient(0, y, 0, Math.max(y + 900, 1920)); g.addColorStop(0, `rgba(58,90,226,${op})`); g.addColorStop(1, `rgba(20,42,140,${Math.min(1, op + .12)})`); surf(0, 0, agit); c.fillStyle = g; c.fill();
  for (let i = 0; i < 34; i++) { const v = 130 + (i * 53) % 190, x = (i * 197) % 1080 + Math.sin(t * 2 + i) * 14, by = 1960 - ((t * v + i * 311) % 1960), r = 5 + (i * 7) % 15; if (by > y + 40) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.beginPath(); c.arc(x, by, r, 0, 7); c.stroke(); } }
}

// ---- caméra : [instant, durée, point visé x, y, zoom, rotation, hauteur visée]
const CAM = [[0, .01, 195, 190, 2.4, -2, 1020], [.02, 2.8, 195, 190, 2.5, -1, 1030], [3, .35, 195, 250, 2.15, 1, 1190], [5.85, .3, 195, 240, 2.2, -1, 1070], [8, .25, 195, 200, 2.3, 1.5, 1060],
  [COUPE, .01, 195, 420, 1.9, 0, 1330], [COUPE + .05, 1.4, 195, 420, 2.02, 0, 1410], [11.1, .35, 195, 330, 2.15, 1, 1080], [12.9, .35, 195, 400, 2.1, -1, 1240], [14.7, .3, 195, 330, 2.15, 1, 1100], [15.9, .3, 195, 360, 2.1, -1, 1150], [16.8, .35, 195, 700, 2.3, 0, 1300], [17.45, .25, 195, 240, 2.2, 1, 1000]];
function camera(t) {
  let c = CAM[0].slice(2); for (const [a, d, ...v] of CAM) if (t >= a) { const p = P(t, a, d, E.io); c = c.map((x, i) => L(x, v[i], p)); }
  const [x, y, s, r, ty] = c, k = 1 + .012 * Math.sin(t * 1.7), fl = t < COUPE ? P(t, 5, 4, E.lin) : 0;
  $('#ph').style.transform = `translate(540px, ${ty + Math.sin(t * 2.2) * 14 * fl}px) rotate(${r + Math.sin(t * .9) * .5 + Math.sin(t * 1.6) * 2 * fl}deg) scale(${s * k}) translate(${-(x + 12)}px, ${-(y + 12)}px)`;
}

// ---- doigt (les points du site viennent de capture.mjs)
let TAP = [];
function doigt(t) {
  const i = TAP.findIndex(([a]) => t < a + .16), d = $('#doigt'), s = TAP[i]; if (!s || t < s[0] - .4) { aff(d, false); return; }
  const p = P(t, s[0] - .4, .28, E.io); aff(d, true); d.style.left = `${L(330, s[1], p)}px`; d.style.top = `${L(s[2] - 130, s[2], p)}px`; d.style.transform = `scale(${t > s[0] - .06 ? .7 : 1})`;
}

// ---- légendes : [début, fin, lignes « style:texte », écart]
const CAP = [[-1, 2.95, ['p:Dimanche. 8 h 17.', 'b:Fuite sous l’évier.']], [3.15, 5.8, ['p:Pas de zone.', 'p:Pas de tarifs.', 'b:Un numéro fixe.'], .6], [6.05, 7.15, ['p:Ça sonne…']], [7.25, 8, ['b:Messagerie.']], [8.1, 9.1, ['p:Il appelle', 'b:le suivant.']],
  [10.05, 11.35, ['p:Le même artisan,', 'n:avec un site.']], [11.45, 12.85, ['n:Les tarifs.']], [13.05, 14.65, ['n:La zone.']], [14.8, 15.85, ['n:Les avis.']], [16, 16.8, ['n:Le devis.']], [16.9, 17.5, ['n:Un bouton.']], [18.05, 19.15, ['n:Ça décroche.']]];
$('#cap').append(...CAP.map(([, , ls]) => { const c = document.createElement('div'); c.className = 'c'; c.append(...ls.map((l) => { const p = document.createElement('p'); p.className = l[0]; p.textContent = l.slice(2); return p; })); return c; }));
function legendes(t) {
  CAP.forEach(([a, b, , e = .1], i) => { const c = $('#cap').children[i], on = t >= a && t < b; aff(c, on); if (!on) return;
    [...c.children].forEach((p, j) => { const d = a + j * e, q = P(t, d, .22, E.back), o = P(t, b - .12, .12, E.lin); p.style.transform = `scale(${L(.6, 1, q) * (1 - o * .15)}) rotate(${(j % 2 ? 1 : -1) * 1.2}deg)`; p.style.opacity = 1 - o; p.style.visibility = t < d ? 'hidden' : 'inherit'; }); });
}

// ---- écrans du site « concept »
const VUES = [[COUPE, 'accueil', 'net'], [11.1, 'tarifs', 'defile'], [12.9, 'zone1', 'defile'], [13.78, 'zone2', 'net'], [14.7, 'avis', 'defile'], [15.8, 'devis1', 'defile'], [16.3, 'devis2', 'net']];
$('#site').append(...VUES.map(([, n]) => { const i = new Image(); i.src = `img/${n}.jpg`; return i; }));
for (const o of ['#o', '#oo']) if ($(o).classList.contains('onde')) $(o).append(...Array.from({ length: 15 }, () => document.createElement('i')));
const onde = (el, t, f) => [...el.children].forEach((b, i) => { b.style.height = `${8 + f * 62 * Math.abs(Math.sin(t * 9 + i * 1.3) * Math.sin(t * 5.3 + i * .7))}px`; });

function ecran(el, p) { aff(el, p > 0); el.style.transform = `translateX(${390 * (1 - p)}px)`; }
function histoire(t) {
  const ap = t >= COUPE; tuyaux(ap); aff($('#rech'), !ap); aff($('#site'), ap); $('#bgb').style.opacity = ap ? 1 : 0;
  const q = 'plombier lorient dimanche', n = Math.floor(cl((t + .5) / 1.8) * q.length); $('#q').textContent = q.slice(0, n); aff($('#cur'), !ap && n < q.length);
  [...$('#liste').children].forEach((li, i) => { const a = 1.4 + i * .1; li.style.opacity = cl((t - a) / .12); li.style.transform = `scale(${L(.85, 1, P(t, a, .3, E.back))})`; });
  ecran($('#fiche'), ap ? 0 : P(t, 2.95, .3) * (1 - P(t, 7.95, .01))); ecran($('#appel1'), ap ? 0 : P(t, 5.75, .3) * (1 - P(t, 7.95, .3)));
  $('#e1').textContent = t < 7.2 ? 'Ça sonne…' : 'Le bureau est fermé.'; onde($('#o'), t, t < 7.2 ? 0 : 1);
  ecran($('#appelOk'), ap ? P(t, 17.4, .25) : 0); $('#e2').textContent = t < 18 ? 'Ça sonne…' : `En ligne · 00:0${Math.floor(cl(t - 18, 0, 9))}`; onde($('#oo'), t, t < 18 ? 0 : 1);
  $('#hr').textContent = ap ? (t < 17.4 ? '08:17' : '08:18') : t < 5.8 ? '08:17' : t < 7.9 ? '08:18' : '08:19'; $('.st').style.color = ap || (t > 5.9 && t < 8.1) ? '#fff' : '#0b1220'; $('#cam').style.filter = `grayscale(${ap ? 0 : P(t, 7.2, .4, E.lin)})`;
  const k = VUES.findLastIndex(([a]) => t >= a); [...$('#site').children].forEach((im, i) => { const p = k >= 0 && VUES[k][2] === 'defile' ? P(t, VUES[k][0], .38, E.io) : 1; aff(im, i === k || (i === k - 1 && p < 1)); im.style.transform = `translateY(${i === k ? 794 * (1 - p) : -794 * p}px)`; });
}

function render(t) {
  histoire(t); camera(t); doigt(t); legendes(t); eau(t);
  const v = $('#vanne'), on = t >= 9 && t < 10.15, z = P(t, 9, .22, E.back) * (1 - P(t, 9.9, .22, E.in)); aff(v, on); v.style.transform = `scale(${z})`; $('#roue').setAttribute('transform', `rotate(${120 * (P(t, 9.15, .2, E.io) + P(t, 9.4, .2, E.io)) + 60 * P(t, 9.6, .12)})`);
  const cam = t < 19.5; aff($('#monde'), cam); $('#monde').style.display = cam ? 'block' : 'none'; aff($('#concept'), t >= 10.3 && t < 19.2);
  const f = P(t, 19.2, .3); aff($('#fin'), t >= 19.2); $('#fin').style.clipPath = `circle(${f * 1200}px at 540px 960px)`;
  [['#o1', 19.25, 21], ['#o2', 21, 22.8], ['#o3', 22.8, 99]].forEach(([s, a, b]) => { const el = $(s); aff(el, t >= a && t < b); [...el.children].forEach((x, i) => { const d = a + i * .13, q = P(t, d, .32, E.back), o = b < 99 ? P(t, b - .12, .12, E.lin) : 0; x.style.transform = `translateY(${100 * (1 - q) - 60 * o}px)`; x.style.opacity = cl((t - d) / .08) * (1 - o); }); });
  $('#o3 b').style.transform = t > 23.8 ? `scale(${1 + .03 * Math.sin((t - 23.8) / .6 * Math.PI)})` : ''; $('#note').style.opacity = P(t, 19.7, .2);
}
Promise.all([fetch('../../assets/favicon.svg').then((r) => r.text()), fetch('img/points.json').then((r) => r.json())]).then(async ([s, pts]) => {
  TAP = [[2.85, 195, 185], [5.65, 195, 380], [8.65, 195, 275], [13.75, ...pts.ville], [17.3, ...pts.appeler]];
  $('#lg').setAttribute('d', /<path[^>]* d="([^"]+)"/.exec(s)[1]); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); render(0); window.TOTAL = TOTAL; window.READY = true;
});
window.render = render;
