// Reel vertical (1080 × 1920) : « Ce resto vient de perdre 4 clients ». Tout dépend du temps : render(t) place chaque élément, rien n'est animé en CSS.
// Les instants marqués ici sont repris par audio.py (tempo 100 : un temps = 0,6 s).
const $ = (s) => document.querySelector(s);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const E = { io: (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), out: (x) => 1 - (1 - x) ** 4, back: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, lin: (x) => x };
const P = (t, a, d, e = E.out) => e(cl((t - a) / d)), L = (a, b, p) => a + (b - a) * p;
const aff = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };
const TOTAL = 29.5;

// ---- conversation : [instant, auteur, texte] ; la seconde version démarre après le rembobinage
const M1 = [[-1, 'Léa', 'on mange où ce soir ?? 😩'], [1.3, 'Tom', 'le resto du port là, il a l’air dingue'], [2.9, '', 'attends je regarde'], [9.7, '', 'aucune idée si c’est ouvert 🤷'], [10.2, 'Tom', 'laisse. kebab ?'], [10.6, 'Léa', 'kebab 🥙'], [10.85, 'Inès', 'kebab 🥙🥙']];
const M2 = [[-1, 'Léa', 'on mange où ce soir ?? 😩'], [-1, 'Tom', 'le resto du port là, il a l’air dingue'], [-1, '', 'attends je regarde'], [19.65, '', 'c’est réservé. 20 h 30, table pour 4 😎'], [20.2, 'Tom', 'QUOI déjà ??'], [20.6, 'Léa', '🔥🔥🔥']];
let courant = null, noeuds = [];
function conversation(liste, t) {
  if (courant !== liste) { courant = liste; $('#msgs').replaceChildren(...liste.map(([, qui, txt]) => { const m = document.createElement('div'); m.className = 'm' + (qui ? '' : ' moi'); const b = document.createElement('div'); if (qui) { const s = document.createElement('small'); s.textContent = qui; b.append(s); } b.append(txt); m.append(b); return m; })); noeuds = [...$('#msgs').children]; noeuds.forEach((n) => { n.style.display = 'block'; }); liste.h = noeuds.map((n) => n.offsetHeight); }
  let bas = 0;
  liste.forEach(([a], i) => { const vu = t >= a, p = P(t, a, .28, E.back); noeuds[i].style.display = vu ? 'block' : 'none'; if (vu) { bas += liste.h[i] * (1 - P(t, a, .22)); noeuds[i].firstChild.style.transform = `scale(${L(.4, 1, p)})`; } });
  $('#msgs').style.transform = `translateY(${bas}px)`;
}

// ---- photo du menu, volontairement illisible : la vraie carte réduite à quelques pixels, de travers
const flou = $('#flou').getContext('2d'), mini = document.createElement('canvas');
function photoFloue(t) {
  const n = Math.round(L(74, 30, P(t, 8.1, .9, E.io))); mini.width = n; mini.height = Math.round(n * 844 / 390); const c = mini.getContext('2d'); const z = L(1, 1.9, P(t, 8.1, .9, E.io));
  c.fillStyle = '#6b5a48'; c.fillRect(0, 0, n, mini.height); c.translate(n / 2, mini.height * .5); c.rotate(-.13); c.scale(n / 390 * z, n / 390 * z); c.drawImage($('#sPage'), 0, 1330 * 3, 1170, 700 * 3, -165, -310, 330, 620); c.fillStyle = 'rgba(255,240,200,.35)'; c.beginPath(); c.arc(70, -120, 90, 0, 7); c.fill();
  flou.imageSmoothingEnabled = false; flou.drawImage(mini, 0, 0, 390, 844);
}

// ---- caméra : [instant, durée, point visé x, y (écran 390 × 844), zoom, rotation, hauteur visée sur la scène]
const CAM = [[0, .01, 170, 690, 2.55, -3, 1150], [.05, 2.4, 170, 700, 2.75, -1.5, 1150], [2.5, .45, 195, 620, 2.25, 1, 1180], [4.7, .35, 195, 250, 2.3, 0, 1080], [6.3, .4, 195, 420, 2.1, -1, 1290], [7.35, .3, 195, 430, 2, 1.5, 1330], [9.3, .3, 195, 640, 2.35, -1, 1180], [11.85, .25, 195, 422, 1.75, 0, 1130],
  [13.4, .35, 195, 420, 2.05, 0, 1370], [14.75, .3, 195, 400, 2.1, 0, 1240], [15.9, .35, 195, 430, 2.2, 1.2, 1350], [16.95, .3, 195, 355, 2.3, -1.2, 1190], [17.72, .3, 195, 510, 2.3, .8, 1180], [18.8, .25, 195, 370, 2.4, 0, 1180], [19.35, .35, 195, 640, 2.35, 1, 1180], [21, .4, 195, 330, 2.2, -1, 1250]];
function camera(t) {
  let c = CAM[0].slice(2); for (const [a, d, ...v] of CAM) if (t >= a) { const p = P(t, a, d, E.io); c = c.map((x, i) => L(x, v[i], p)); }
  const [x, y, s, r, ty] = c, k = 1 + .012 * Math.sin(t * 1.7), sec = t > 11 && t < 11.6 ? Math.sin(t * 90) * 18 * (1 - (t - 11) / .6) : 0;
  $('#ph').style.transform = `translate(540px, ${ty}px) rotate(${r + Math.sin(t * .9) * .5}deg) translate(${sec}px, 0) scale(${s * k}) translate(${-(x + 12)}px, ${-(y + 12)}px)`;
}

// ---- doigt : [instant du toucher, x, y]
const TAP = [[7.25, 195, 496], [14.6, 195, 527], [17.2, 163, 439], [17.4, 163, 439], [17.65, 268, 540], [18.0, 115, 571], [18.25, 284, 651], [18.7, 246, 624]];
function doigt(t) {
  const i = TAP.findIndex(([a]) => t < a + .16), d = $('#doigt'); const s = TAP[i]; if (!s || t < s[0] - .4) { aff(d, false); return; }
  const av = TAP[i - 1], dep = av && s[0] - av[0] < .6 ? av.slice(1) : [330, 700], p = P(t, av && s[0] - av[0] < .6 ? av[0] + .12 : s[0] - .4, .3, E.io);
  aff(d, true); d.style.left = `${L(dep[0], s[1], p)}px`; d.style.top = `${L(dep[1], s[2], p)}px`; d.style.transform = `scale(${t > s[0] - .06 ? .7 : 1})`;
}

// ---- légendes : [début, fin, lignes « style:texte »]
const CAP = [[-1, 2.35, ['n:Ce resto vient', 'n:de perdre', 'b:4 clients.']], [2.6, 4.6, ['p:19 h 42.', 'p:Ils ont faim.']], [4.95, 6.2, ['p:Ils vous', 'p:cherchent.']], [6.4, 7.3, ['p:Aucun site.']], [7.6, 9.15, ['p:Le menu ?', 'b:« 1 photo »']], [9.5, 10.6, ['p:Tant pis.']],
  [13.5, 14.9, ['p:Même resto.', 'n:Avec un site.']], [15, 15.85, ['n:Ouvert.']], [16, 16.9, ['n:La carte.']], [17, 18.65, ['n:Une table pour 4.']], [18.78, 19.4, ['n:Réservé.']], [19.7, 20.9, ['n:En 1 minute.']], [21.35, 22.4, ['p:Et le resto', 'n:le sait déjà.']],
  [22.4, 23, ['b:Coiffeur']], [23, 23.6, ['b:Artisan']], [23.6, 24.2, ['b:Gîte']]];
$('#cap').append(...CAP.map(([, , ls]) => { const c = document.createElement('div'); c.className = 'c'; c.append(...ls.map((l) => { const p = document.createElement('p'); p.className = l[0]; p.textContent = l.slice(2); return p; })); return c; }));
function legendes(t) {
  CAP.forEach(([a, b], i) => { const c = $('#cap').children[i], on = t >= a && t < b; aff(c, on); if (!on) return;
    [...c.children].forEach((p, j) => { const q = P(t, a + j * .1, .22, E.back), o = P(t, b - .12, .12, E.lin); p.style.transform = `scale(${L(.6, 1, q) * (1 - o * .15)}) rotate(${(j % 2 ? 1 : -1) * 1.2}deg)`; p.style.opacity = t < a + j * .1 ? 0 : 1 - o; p.style.visibility = t < a + j * .1 ? 'hidden' : 'inherit'; }); });
}

// ---- l'histoire elle-même (rejouée à l'envers pendant le rembobinage)
function histoire(t) {
  const bien = t >= 13.4;
  conversation(bien ? M2 : M1, t);
  const s = bien ? 13.4 : 4.6, fin = bien ? 19.4 : 9.3, pr = P(t, s, .3) * (1 - P(t, fin, .3)); const chat = $('#chat'), rech = $('#rech');
  chat.style.transform = `translateX(${-130 * pr}px)`; aff(rech, pr > 0); rech.style.transform = `translateX(${390 * (1 - pr)}px)`;
  const q = 'resto du port lorient', n = bien ? q.length : Math.floor(cl((t - 5) / 1.05) * q.length); $('#q').textContent = q.slice(0, n) || ''; aff($('#cur'), pr > 0 && !bien && n < q.length);
  const pres = bien ? 1 : P(t, 6.25, .3); $('#res').style.opacity = pres; $('#res').style.transform = `translateY(${40 * (1 - pres)}px)`; $('#infoKo').style.display = bien ? 'none' : 'block'; $('#infoOk').style.display = bien ? 'block' : 'none';
  $('#vig').style.background = bien ? 'url(img/site.jpg) 50% 7.6% / 109% auto' : '#c4c9d4'; $('#lSite').style.background = '';
  const ph = bien ? 0 : P(t, 7.32, .22) * (1 - P(t, 9.25, .15)); aff($('#photo'), ph > 0); $('#photo').style.transform = `scale(${L(.3, 1, ph)})`; $('#photo').style.opacity = cl(ph * 2); if (ph > 0) photoFloue(t);
  // le vrai site de démo
  const si = bien ? P(t, 14.68, .32) * (1 - P(t, 19.3, .25)) : 0; aff($('#site'), si > 0); $('#site').style.transform = `translateY(${844 * (1 - si)}px)`;
  $('#sPage').style.transform = `translateY(${-(1210 * P(t, 15.7, .75, E.io) + 60 * P(t, 16.4, .6, E.lin))}px)`;
  [16.95, 17.42, 17.7, 18.05, 18.3, 18.75].forEach((a, i) => { const el = $(`#r${i + 1}`), on = si > 0 && t >= a; aff(el, on); el.style.transform = i ? '' : `translateY(${844 * (1 - P(t, a, .25))}px)`; });
  // le téléphone du restaurateur
  const pro = bien ? P(t, 21, .3) : 0; aff($('#pro'), pro > 0); $('#pro').style.opacity = pro; const no = P(t, 21.5, .35, E.back); aff($('#notif'), pro > 0 && t > 21.5); $('#notif').style.transform = `translateY(${-120 * (1 - no)}px) scale(${L(.8, 1, no)})`;
  $('#hr').textContent = bien ? (t < 19 ? '19:42' : '19:43') : t < 7.3 ? '19:42' : t < 9.6 ? '19:44' : '19:46'; $('.st').style.color = pro > .5 || ph > .5 ? '#fff' : '#0b1220';
  // le monde perd ses couleurs quand il n'y a pas de site
  $('#cam').style.filter = `grayscale(${bien ? 0 : P(t, 6.4, .5, E.lin)})`;
}

function render(t) {
  const rem = t >= 11.9 && t < 13.4, th = rem ? L(11.6, 2.4, P(t, 11.9, 1.5, E.io)) : t;
  histoire(th); camera(t); doigt(rem ? 0 : t); legendes(t);
  $('#bgb').style.opacity = P(t, 13.3, .4); aff($('#cam'), t < 24.2);
  const tp = P(t, 11, .25, E.back); aff($('#tampon'), t >= 11 && t < 11.9); $('#tampon').style.transform = `scale(${L(2.4, 1, tp)}) rotate(-6deg)`; $('#tampon').style.opacity = cl((t - 11) / .06);
  aff($('#vhs'), rem); if (rem) { const m = Math.round(L(46, 42, P(t, 11.9, 1.4, E.io))); $('#vh').textContent = `19:${m}`; $('#vhs .sc').style.transform = `translateY(${(t * 900) % 9}px)`; $('#ph').style.transform += ` skewX(${Math.sin(t * 60) * 1.6}deg)`; }
  // trois autres vraies démos, au rythme de la musique
  const imgs = [...$('#defile').children], k = Math.floor((t - 22.4) / .6); aff($('#defile'), t >= 22.4 && t < 24.3); imgs.forEach((im, i) => { const a = 22.4 + i * .6, p = P(t, a, .2); aff(im, t >= 22.4 && t < 24.3 && (i === k || i === k - 1 || (k > 2 && i === 2))); im.style.transform = `translateY(${1920 * (1 - p) - 160 * cl((t - a) / .8)}px)`; });
  // fin
  aff($('#fin'), t >= 24.2); const f = P(t, 24.2, .3); $('#fin').style.clipPath = `circle(${f * 1200}px at 540px 960px)`;
  aff($('#f1'), t >= 24.2 && t < 26); [...$('#f1').children].forEach((p, i) => { const q = P(t, 24.3 + i * .22, .3, E.back); p.style.transform = `translateY(${120 * (1 - q)}px)`; p.style.opacity = cl((t - 24.3 - i * .22) / .1); });
  aff($('#f2'), t >= 26); [['#logo', 26], ['.t1', 26.12], ['.t2', 26.26], ['.t3', 26.5], ['.dm', 27], ['.at', 27.15], ['.as', 27.3]].forEach(([s, a]) => { const q = P(t, a, .35, E.back), el = $(`#f2 ${s}`); el.style.transform = `translateY(${70 * (1 - q)}px) scale(${s === '.dm' && t > 27.5 ? 1 + .025 * Math.sin((t - 27.5) * 6.28) : L(.85, 1, q)})`; el.style.opacity = cl((t - a) / .1); });
  // la boucle : le message du début revient
  const bo = P(t, 29, .3, E.back); aff($('#boucle'), t >= 29); $('#f2').style.transform = `translateY(${190 * P(t, 29, .3)}px)`; $('#boucle').style.transform = `translateY(${-460 * (1 - bo)}px)`;
}
fetch('../../assets/favicon.svg').then((r) => r.text()).then(async (s) => { $('#lg').setAttribute('d', /<path[^>]* d="([^"]+)"/.exec(s)[1]); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); render(0); window.TOTAL = TOTAL; window.READY = true; });
window.render = render;
