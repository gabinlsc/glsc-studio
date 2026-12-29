// Reel n° 4 (1080 × 1920) : « Ils cherchent un week-end en Bretagne ». render(t) place tout, rien n'est animé en CSS.
// Nuit, phare éteint ; à 9,3 s il s'allume, son faisceau balaie l'écran et à 10,2 s le jour se lève. Instants repris par audio.py (tempo 100).
const $ = (s) => document.querySelector(s);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const E = { io: (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), out: (x) => 1 - (1 - x) ** 4, in: (x) => x ** 3, back: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, lin: (x) => x };
const P = (t, a, d, e = E.out) => e(cl((t - a) / d)), L = (a, b, p) => a + (b - a) * p;
const aff = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };
const TOTAL = 27.6, COUPE = 10.2, HOR = 1330, LAMPE = [540, 640];

// ---- décor : ciel, étoiles ou soleil, mer, phare
const dec = $('#decor').getContext('2d'), hasard = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function mer(c, t, haut, bas, eclat, x0) {
  const g = c.createLinearGradient(0, HOR, 0, 1920); g.addColorStop(0, haut); g.addColorStop(1, bas); c.fillStyle = g; c.fillRect(0, HOR, 1080, 600);
  for (let i = 0; i < 90; i++) { const v = hasard(i + 50), y = HOR + 8 + v * v * 570, w = (20 + 130 * hasard(i + 9)) * (.4 + v), x = x0 + (hasard(i) - .5) * (260 + v * 1100) + Math.sin(t * 1.3 + i) * 14; c.globalAlpha = (.25 + .75 * Math.abs(Math.sin(t * 1.6 + i * 2.1))) * .7; c.fillStyle = eclat; c.beginPath(); c.roundRect(x - w / 2, y, w, 3 + v * 5, 4); c.fill(); } c.globalAlpha = 1;
}
function phare(c, t) {
  const [x, y] = LAMPE, on = t > 9.3 && !(t > 9.38 && t < 9.45), a = P(t, 9.5, .7, E.in);
  if (on) { // le faisceau tourne puis s'ouvre vers nous
    const o = L(1, 26, a); for (const s of [-1, 1]) { const dir = (s < 0 ? Math.PI : 0) + L(-.5, .35, P(t, 9.45, .75, E.io)) * s, ou = .1 * o; const g = c.createRadialGradient(x, y, 0, x, y, 1500); g.addColorStop(0, 'rgba(255,240,190,.95)'); g.addColorStop(1, 'rgba(255,240,190,.08)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 2200, dir - ou, dir + ou); c.closePath(); c.fill(); }
    const h = c.createRadialGradient(x, y, 0, x, y, 260 + 1500 * a); h.addColorStop(0, '#fffbe9'); h.addColorStop(.25, 'rgba(255,236,175,.75)'); h.addColorStop(1, 'rgba(255,236,175,0)'); c.fillStyle = h; c.fillRect(0, 0, 1080, 1920); }
  c.fillStyle = '#05080f'; c.beginPath(); c.moveTo(240, HOR + 60); c.quadraticCurveTo(330, HOR - 70, 470, HOR - 62); c.lineTo(620, HOR - 74); c.quadraticCurveTo(760, HOR - 50, 850, HOR + 60); c.closePath(); c.fill();
  c.fillStyle = '#dfe5f3'; c.beginPath(); c.moveTo(x - 50, y + 62); c.lineTo(x + 50, y + 62); c.lineTo(x + 84, HOR - 62); c.lineTo(x - 84, HOR - 62); c.closePath(); c.fill();
  c.save(); c.clip(); c.fillStyle = '#2447d6'; for (const k of [0, 1, 2]) c.fillRect(x - 100, y + 150 + k * 190, 200, 92); c.fillStyle = 'rgba(5,8,15,.42)'; c.fillRect(x + 8, y, 100, 800); c.restore();
  c.fillStyle = '#05080f'; c.fillRect(x - 74, y + 46, 148, 18); c.fillStyle = on ? '#fff6d0' : '#26304a'; c.fillRect(x - 36, y - 36, 72, 82); c.fillStyle = '#05080f'; for (const k of [-38, -3, 32]) c.fillRect(x + k, y - 36, 6, 82); c.beginPath(); c.moveTo(x - 54, y - 34); c.quadraticCurveTo(x, y - 100, x + 54, y - 34); c.closePath(); c.fill(); c.fillRect(x - 3, y - 104, 6, 36);
}
function decor(t) {
  const c = dec;
  if (t < COUPE) {
    const g = c.createLinearGradient(0, 0, 0, HOR); g.addColorStop(0, '#070b16'); g.addColorStop(1, '#223163'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 130; i++) { c.globalAlpha = .25 + .75 * Math.abs(Math.sin(t * (.8 + hasard(i) * 1.8) + i)); c.fillStyle = '#fff'; c.beginPath(); c.arc(hasard(i + 1) * 1080, hasard(i + 2) * 1240, 1 + hasard(i + 3) * 2.6, 0, 7); c.fill(); } c.globalAlpha = 1;
    mer(c, t, '#16214a', '#070b16', t > 9.3 ? '#ffe9ad' : '#5b72c4', 540); phare(c, t);
  } else {
    const s = P(t, COUPE, 1.5), sy = L(HOR + 260, 560, s), g = c.createLinearGradient(0, 0, 0, HOR); g.addColorStop(0, '#2447d6'); g.addColorStop(1, '#a9bbff'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    const r = 440 + 8 * Math.sin(t * Math.PI / .6); for (const [k, a] of [[1.5, .13], [1.24, .2], [1, 1]]) { c.globalAlpha = a; c.fillStyle = '#ffe3a3'; c.beginPath(); c.arc(540, sy, r * k, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineCap = 'round'; for (const [x, y, z, v] of [[90, 330, 1, 26], [960, 250, .8, 20], [890, 420, .55, 15]]) { const f = Math.sin(t * 6 + x) * 12 * z, X = x + (t - 14) * v * .5; c.beginPath(); c.moveTo(X - 42 * z, y - 10 * z - f); c.quadraticCurveTo(X - 18 * z, y - 26 * z, X, y); c.quadraticCurveTo(X + 18 * z, y - 26 * z, X + 42 * z, y - 10 * z - f); c.stroke(); }
    mer(c, t, '#3458e4', '#1b37b0', '#ffe9b8', 540);
  }
}

// ---- caméra : [instant, durée, point visé x, y, zoom, rotation, hauteur visée]
const CAM = [[0, .01, 195, 200, 2.35, -2, 1060], [.02, 2.8, 195, 200, 2.45, -1, 1070], [3, .35, 195, 280, 2.1, 1, 1240], [6, .3, 195, 200, 2.25, -1, 1080], [8, .25, 195, 220, 2.15, 1.5, 1060], [8.9, .5, 195, 220, 2.1, 7, 2650],
  [COUPE, .01, 195, 420, 1.9, -5, 2700], [COUPE + .05, .9, 195, 420, 2.02, 0, 1410], [11.7, .35, 195, 330, 2.15, 1, 1110], [12.7, .3, 195, 330, 2.15, -1, 1110], [13.7, .3, 195, 370, 2.1, 1, 1190], [14.7, .3, 195, 370, 2.1, -1, 1190], [16.4, .3, 195, 370, 2.15, 1, 1190], [17.55, .3, 195, 270, 2.3, 0, 1060]];
function camera(t) {
  let c = CAM[0].slice(2); for (const [a, d, ...v] of CAM) if (t >= a) { const p = P(t, a, d, a === 8.9 ? (x) => x ** 2 : E.io); c = c.map((x, i) => L(x, v[i], p)); }
  const [x, y, s, r, ty] = c, k = 1 + .012 * Math.sin(t * 1.7);
  $('#ph').style.transform = `translate(540px, ${ty}px) rotate(${r + Math.sin(t * .9) * .5}deg) scale(${s * k}) translate(${-(x + 12)}px, ${-(y + 12)}px)`;
}

// ---- doigt (les points du site viennent de capture.mjs)
let TAP = [];
function doigt(t) {
  const i = TAP.findIndex(([a]) => t < a + .16), d = $('#doigt'), s = TAP[i]; if (!s || t < s[0] - .4) { aff(d, false); return; }
  const av = TAP[i - 1], suite = av && s[0] - av[0] < .7, dep = suite ? av.slice(1) : [340, s[2] + 120], p = P(t, suite ? av[0] + .14 : s[0] - .4, .28, E.io);
  aff(d, true); d.style.left = `${L(dep[0], s[1], p)}px`; d.style.top = `${L(dep[1], s[2], p)}px`; d.style.transform = `scale(${t > s[0] - .06 ? .7 : 1})`;
}

// ---- légendes : [début, fin, lignes « style:texte », écart]
const CAP = [[-1, 1.5, ['p:Vendredi. 21 h 36.']], [1.55, 2.95, ['p:Ils cherchent', 'b:un week-end', 'p:en Bretagne.'], .08], [3.15, 5.9, ['p:Pas de tarif direct.', 'p:Pas de dispos.', 'b:Commission en plus.'], .6], [6.9, 7.95, ['p:3 h plus tard…']], [8.05, 9.05, ['p:Ils réservent', 'b:ailleurs.']],
  [10.6, 11.65, ['p:Le même gîte,', 'n:avec un site.']], [11.8, 12.6, ['n:Les photos.']], [12.8, 13.6, ['n:Le confort.']], [13.8, 14.6, ['n:Les tarifs.']], [14.8, 16.35, ['n:Les dispos.']], [16.5, 17.5, ['n:Le prix total.']], [17.75, 19.7, ['n:Demandé en direct.']]];
$('#cap').append(...CAP.map(([, , ls]) => { const c = document.createElement('div'); c.className = 'c'; c.append(...ls.map((l) => { const p = document.createElement('p'); p.className = l[0]; p.textContent = l.slice(2); return p; })); return c; }));
function legendes(t) {
  CAP.forEach(([a, b, , e = .1], i) => { const c = $('#cap').children[i], on = t >= a && t < b; aff(c, on); if (!on) return;
    [...c.children].forEach((p, j) => { const d = a + j * e, q = P(t, d, .22, E.back), o = P(t, b - .12, .12, E.lin); p.style.transform = `scale(${L(.6, 1, q) * (1 - o * .15)}) rotate(${(j % 2 ? 1 : -1) * 1.2}deg)`; p.style.opacity = 1 - o; p.style.visibility = t < d ? 'hidden' : 'inherit'; }); });
}

// ---- écrans du vrai site de démonstration
const VUES = [[COUPE, 'accueil', 'net'], [11.7, 'photos', 'defile'], [12.7, 'equip', 'defile'], [13.7, 'tarifs', 'defile'], [14.7, 'cal1', 'defile'], [15.33, 'cal2', 'net'], [15.78, 'cal3', 'net'], [16.4, 'sejour', 'defile'], [17.5, 'fait', 'net']];
$('#site').append(...VUES.map(([, n]) => { const i = new Image(); i.src = `img/${n}.jpg`; return i; }));

function ecran(el, p) { aff(el, p > 0); el.style.transform = `translateX(${390 * (1 - p)}px)`; }
function histoire(t) {
  const ap = t >= COUPE; aff($('#rech'), !ap); aff($('#site'), ap);
  const q = 'gîte morbihan week-end', n = Math.floor(cl((t + .5) / 1.8) * q.length); $('#q').textContent = q.slice(0, n); aff($('#cur'), !ap && n < q.length);
  [...$('#liste').children].forEach((li, i) => { const a = 1.4 + i * .1; li.style.opacity = cl((t - a) / .12); li.style.transform = `scale(${L(.85, 1, P(t, a, .3, E.back))})`; });
  ecran($('#fiche'), ap ? 0 : P(t, 2.95, .3)); ecran($('#dm'), ap ? 0 : P(t, 5.8, .3)); ecran($('#ailleurs'), ap ? 0 : P(t, 8, .25));
  $('#bul').style.transform = `scale(${L(.4, 1, P(t, 6.2, .28, E.back))})`; $('#bul').style.opacity = cl((t - 6.2) / .08); $('#vu').style.opacity = P(t, 7.45, .15);
  const m = ap ? (t < 17.5 ? 1296 : 1297) : 1296 + Math.round(182 * P(t, 6.75, .7, E.io)); $('#hr').textContent = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  $('.st').style.color = '#0b1220'; $('#cam').style.filter = `grayscale(${ap ? 0 : P(t, 7.4, .5, E.lin)})`;
  const k = VUES.findLastIndex(([a]) => t >= a); [...$('#site').children].forEach((im, i) => { const p = k >= 0 && VUES[k][2] === 'defile' ? P(t, VUES[k][0], .38, E.io) : 1; aff(im, i === k || (i === k - 1 && p < 1)); im.style.transform = `translateY(${i === k ? 794 * (1 - p) : -794 * p}px)`; });
}

function render(t) {
  histoire(t); if (t < 20.2) decor(t); camera(t); doigt(t); legendes(t);
  const ec = t < COUPE ? P(t, COUPE - .2, .2, E.lin) : 1 - P(t, COUPE + .04, .5, E.lin); aff($('#eclat'), ec > 0); $('#eclat').style.opacity = ec;
  aff($('#cam'), t < 20.1 && !(t > 9.45 && t < COUPE)); aff($('#concept'), t >= 10.8 && t < 19.8);
  const f = P(t, 19.8, .3); aff($('#fin'), t >= 19.8); $('#fin').style.clipPath = `circle(${f * 1200}px at 540px 960px)`;
  [['#o1', 19.85, 21.6], ['#o2', 21.6, 23.4], ['#o3', 23.4, 99]].forEach(([s, a, b]) => { const el = $(s); aff(el, t >= a && t < b); [...el.children].forEach((x, i) => { const d = a + i * .13, q = P(t, d, .32, E.back), o = b < 99 ? P(t, b - .12, .12, E.lin) : 0; x.style.transform = `translateY(${100 * (1 - q) - 60 * o}px)`; x.style.opacity = cl((t - d) / .08) * (1 - o); }); });
  $('#o3 b').style.transform = t > 24.4 ? `scale(${1 + .03 * Math.sin((t - 24.4) / .6 * Math.PI)})` : ''; $('#note').style.opacity = P(t, 20.3, .2);
}
Promise.all([fetch('../../assets/favicon.svg').then((r) => r.text()), fetch('img/points.json').then((r) => r.json())]).then(async ([s, pts]) => {
  TAP = [[2.85, 195, 185], [5.7, 195, 474], [15.3, ...pts.arrivee], [15.75, ...pts.depart], [17.4, ...pts.demander]];
  $('#lg').setAttribute('d', /<path[^>]* d="([^"]+)"/.exec(s)[1]); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); render(0); window.TOTAL = TOTAL; window.READY = true;
});
window.render = render;
