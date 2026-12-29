// Tous les dessins du site : façades, personnages, phare, maisons, objets. SVG sans style en ligne (la CSP l'interdit) :
// les couleurs sont des attributs, les animations et les états passent par des classes (assets/studio.css et assets/rue.css).
export const C = { bleu: '#2447D6', profond: '#1B37B0', clair: '#A9BAF3', pale: '#E9EEFE', encre: '#0B1220', blanc: '#FFFFFF', or: '#D9A441', lampe: '#FFD98A' };
const { bleu, profond, clair, pale, encre, blanc, or, lampe } = C;
const n = (v) => +v.toFixed(2);

export const svg = (vb, corps, attrs = '') => `<svg viewBox="${vb}" aria-hidden="true"${attrs && ' ' + attrs}>${corps}</svg>`;
const rect = (x, y, w, h, f, plus = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}"${plus && ' ' + plus}/>`;
const trace = (d, f, plus = '') => `<path d="${d}" fill="${f}"${plus && ' ' + plus}/>`;
const trait = (d, c, l, plus = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}"${plus && ' ' + plus}/>`;

// ---------------------------------------------------------------- personnages
export const PAIN = trait('M50 66L62 24', or, 7, 'stroke-linecap="round"') + trait('M38 52L52 66', encre, 8, 'stroke-linecap="round"');
export const SAC = trait('M44 52L52 78', encre, 7, 'stroke-linecap="round"') + trace('M43 80h20v24H43z', blanc, `stroke="${encre}" stroke-width="3"`);
export const corps = ({ manteau, jambes, peau = '#E9B48C', cheveux = encre, plus = '', marche = false }) => {
  const jambe = (c) => `<g${marche ? ` class="${c}"` : ''}>${trait('M35 84V132h9', jambes, 11, 'stroke-linejoin="round" stroke-linecap="round"')}</g>`;
  return jambe('jambe') + jambe('jambe b') + trace('M20 92L24 46C25 36 45 36 46 46L50 92Z', manteau) + `<circle cx="36" cy="22" r="13" fill="${peau}"/>` + trace('M22 24C20 6 48 2 50 17C42 15 34 14 30 20L28 30Z', cheveux) + plus;
};
export const personnage = (o) => svg('0 0 70 140', corps(o), 'class="perso"');
// Les habitués de la rue : ils reviennent sur plusieurs pages.
export const LEA = { manteau: clair, jambes: encre, cheveux: '#B2572B' };
export const NOAM = { manteau: blanc, jambes: profond, peau: '#8D5A3B', plus: SAC };
export const YANN = { manteau: or, jambes: encre };
export const CHIEN = svg('0 0 90 60', `<g class="jambe v">${trait('M24 34V56M62 34V56', encre, 7, 'stroke-linecap="round"')}</g><g class="jambe v b">${trait('M24 34V56M62 34V56', encre, 7, 'stroke-linecap="round"')}</g>${trace('M12 20Q4 10 8 4M16 18H62L70 6L82 14L84 24L70 28L66 40H18Z', or, `stroke="${or}" stroke-width="4" stroke-linejoin="round"`)}<circle cx="74" cy="15" r="2.5" fill="${encre}"/>`, 'class="perso"');

// ---------------------------------------------------------------- façades de la rue (largeur 440)
const W = 440;
const mur = (H, f, haut) => rect(0, haut, W, H - haut, f);
const socle = (H, f = clair) => rect(0, H - 12, W, 12, f);
const cheminee = (x, y, h, f = clair) => rect(x, y, 40, h, f) + rect(x - 5, y, 50, 9, encre);
const fumee = (x, y) => [0, 1, 2].map((i) => `<circle class="fumee f${i}" cx="${x + i * 5}" cy="${y}" r="${9 + i * 3}" fill="${clair}"/>`).join('');
// Une façade renvoie son dessin de jour et ses fenêtres allumées (affichées la nuit).
function facade(H, dessiner) {
  const allumees = [];
  const fen = (x, y, w = 46, h = 62) => {
    if (allumees.length % 3 !== 1) allumees.push(rect(x, y, w, h, lampe) + trait(`M${n(x + w / 2)} ${y}v${h}M${x} ${n(y + h * .42)}h${w}`, '#7A5A10', 4)); else allumees.push('');
    return rect(x, y, w, h, profond) + trait(`M${n(x + w / 2)} ${y}v${h}M${x} ${n(y + h * .42)}h${w}`, blanc, 4) + rect(x - 6, y + h, w + 12, 6, encre);
  };
  const jour = dessiner(fen, H);
  return { H, jour, nuit: allumees.join('') };
}
const fanions = `<g class="fanions" transform="translate(66 -46) scale(.7 1)">${trait('M30 250Q130 300 220 232Q310 300 410 250', encre, 3)}${[[48, 258, 5, bleu], [84, 269, 2, or], [122, 271, -3, blanc], [160, 262, -9, bleu], [256, 254, 9, or], [294, 267, 4, bleu], [332, 271, -1, blanc], [368, 264, -5, or]].map(([x, y, d, c]) => trace(`M${x} ${y}l20 ${d}l-${d >= 0 ? 12 : 6} 22z`, c)).join('')}</g>`;
export const FACADES = {
  mienne: facade(560, (f, H) => trace('M0 262L220 20L440 262Z', pale) + trait('M-8 262L220 12L448 262', encre, 18) + mur(H, pale, 258) + `<circle cx="220" cy="150" r="34" fill="${bleu}"/>` + trait('M220 116v68M186 150h68', blanc, 4) + socle(H) + fanions),
  restaurant: facade(590, (f, H) => fumee(64, 0) + cheminee(44, 8, 120) + cheminee(356, 8, 120) + trace('M0 150L46 44H394L440 150Z', encre) + trace('M176 150V84L220 50L264 84V150Z', blanc) + f(200, 88, 40, 50) + mur(H, blanc, 150) + f(48, 186) + f(197, 186) + f(346, 186) + socle(H)),
  gite: facade(470, (f, H) => cheminee(20, 0, 110, blanc) + cheminee(380, 0, 110, blanc) + trace('M0 168L34 40H406L440 168Z', encre) + [70, 302].map((x) => trace(`M${x} 168V104L${x + 34} 76L${x + 68} 104V168Z`, blanc) + f(x + 17, 106, 34, 44)).join('') + mur(H, blanc, 160) + socle(H)),
  coiffeur: facade(640, (f, H) => trace('M0 118L30 26H410L440 118Z', encre) + cheminee(346, 0, 40) + rect(74, 44, 70, 68, clair) + rect(254, 44, 70, 68, clair) + f(92, 54, 34, 42) + f(272, 54, 34, 42) + mur(H, clair, 110) + [136, 236].map((y) => [48, 197, 346].map((x) => f(x, y, 46, 70)).join('')).join('') + socle(H, profond)),
  club: facade(500, (f, H) => trace('M0 120V60L110 12V60L220 12V60L330 12V60L440 12V120Z', encre) + mur(H, encre, 118) + trait('M40 150h360', blanc, 6) + socle(H, bleu)),
  btp: facade(580, (f, H) => trait('M0 170L220 36L440 170Z', blanc, 12) + trait('M110 103V170M220 36V170M330 103V170', blanc, 10) + mur(H, pale, 164) + f(48, 192) + f(346, 192) + rect(197, 192, 46, 62, encre) + trait('M14 20V278M426 20V278M14 180H426M14 278H426M14 180L120 278M426 180L320 278', or, 6) + socle(H)),
  photographe: facade(610, (f, H) => trace('M0 130L440 40V130Z', encre) + trace('M150 108L390 58V108Z', clair) + mur(H, blanc, 126) + rect(48, 160, 344, 112, profond) + trait('M134 160v112M220 160v112M306 160v112M48 216h344', blanc, 5) + socle(H)),
};
export const facadeSvg = (k) => {
  const { H, jour, nuit } = FACADES[k];
  return svg(`0 0 ${W} ${H}`, jour, 'class="murs"') + (nuit ? svg(`0 0 ${W} ${H}`, nuit, 'class="murs allume"') : '');
};

// ---------------------------------------------------------------- le port, le phare, le ciel
export const PORT = svg('0 0 760 640', `<g class="allume">${trace('M556 226L-60 120V330Z', lampe, 'class="phare" opacity=".5"')}</g><g class="assombri">${rect(0, 470, 760, 170, clair)}${trait('M60 505h90M210 540h120M90 580h140M300 500h70M360 590h90M640 520h60', blanc, 6, 'stroke-linecap="round"')}${trace('M0 440H70V640H0Z', blanc)}${rect(0, 440, 78, 14, encre)}${trace('M430 640C450 560 490 540 530 520C590 500 640 520 680 560L720 640Z', encre)}${trace('M524 530L534 260H578L588 530Z', blanc)}${trace('M531 340H581L583 400H529ZM527 460H585L587 515H525Z', bleu)}${trace('M522 246h68v16h-68zM534 210h44v36h-44zM530 210L556 184L582 210Z', encre)}</g>${rect(542, 216, 28, 24, lampe)}<g class="bateau">${trace('M170 500H290L268 532H192Z', encre)}${trace('M226 380V492H164Z', blanc)}${trace('M236 402V492H282Z', bleu)}</g>`, 'class="murs"');
export const LOINTAIN = svg('0 0 2400 300', trace('M0 300V190L60 140L120 190V160H200V120L250 90L300 120V200H380L440 150L500 200V170H560V110H572L600 10L628 110H640V170H760L820 120L880 170V210H960V150H1060V180L1120 130L1180 180V140H1260L1310 100L1360 140V200H1460L1520 150L1580 200V160H1680V120H1740V170L1800 130L1860 170V200H1960L2020 140L2080 200V170H2200L2260 120L2320 170V300Z', encre), 'preserveAspectRatio="xMinYMax slice"');
export const nuage = (c) => svg('0 -14 160 74', trace('M20 58a19 19 0 0 1 4-37a30 30 0 0 1 56-6a24 24 0 0 1 40 8a18 18 0 0 1 18 35z', blanc, 'opacity=".28"'), `class="nuage ${c}"`);
export const MOUETTES = svg('0 0 120 40', trait('M4 18Q16 4 28 18Q40 4 52 18M76 32Q84 22 92 32Q100 22 108 32', blanc, 4, 'stroke-linecap="round"'), 'class="mouettes"');
export const LUNE = svg('0 0 100 100', trace('M62 8a42 42 0 1 0 28 62A36 36 0 0 1 62 8Z', blanc), 'class="lune"');
export const BOUT_DE_RUE = svg('0 0 1280 560', trace('M1046 176L-500 -60V420Z', lampe, 'class="phare" opacity=".32"') + rect(0, 430, 1280, 130, profond) + trait('M80 470h110M300 510h150M560 462h90M700 520h120M40 540h80M880 480h60', clair, 6, 'stroke-linecap="round"') + trace('M900 560C930 480 980 460 1020 440C1080 420 1130 440 1170 480L1230 560Z', encre) + trace('M1012 446L1024 206H1068L1080 446Z', blanc) + trace('M1020 280H1072L1074 334H1017ZM1015 384H1077L1079 432H1013Z', bleu) + trace('M1010 192h72v16h-72zM1022 156h48v36h-48zM1018 156L1046 128L1074 156Z', encre) + rect(1031, 162, 30, 24, lampe) + `<g class="bateau">${trace('M420 470H560L534 506H446Z', encre)}${trace('M486 330V460H414Z', blanc)}${trace('M498 356V460H552Z', or)}</g>`, 'class="mer" preserveAspectRatio="xMaxYMax slice"');

// ---------------------------------------------------------------- lundi, mardi, mercredi
const mot = (x, y, t, c, s = 19, plus = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="mot" font-size="${s}" fill="${c}"${plus}>${t}</text>`;
export const LUNDI = svg('0 0 360 260', trait('M40 260V170M40 176h120v44H40', encre, 8, 'class="t-encre"') + rect(40, 172, 126, 46, bleu) + mot(103, 202, 'Bientôt ici', blanc) + rect(206, 196, 108, 64, or) + trait('M206 196h108M260 196v22', encre, 5) + mot(260, 244, 'textes', encre, 17) + rect(222, 134, 84, 62, clair) + trait('M222 134h84M264 134v18', encre, 5) + mot(264, 180, 'photos', encre, 17));
export const MARDI = svg('0 0 360 260', rect(60, 150, 200, 110, bleu) + trace('M60 150V110H130V150ZM200 150V128H260V150Z', bleu) + trace('M84 178h96v54H84zM206 178h36v82h-36z', blanc) + trait('M44 260V60M276 260V60M44 104H276M44 170H60M44 60L160 104M276 60L160 104', or, 8) + trait('M320 260V20H150', encre, 8, 'class="t-encre"') + `<g class="grue">${trait('M176 20V66', encre, 4, 'class="t-encre"')}${trace('M150 66h52v30h-52z', clair, `stroke="${encre}" stroke-width="4"`)}</g>`);
export const MERCREDI = svg('0 0 360 260', trace('M40 118L160 30L280 118Z', encre, 'class="r-encre"') + rect(52, 112, 216, 148, bleu) + rect(66, 124, 188, 28, blanc) + mot(160, 145, 'Ouvert', bleu) + trace('M72 168h112v66H72zM202 168h46v92h-46z', blanc) + trace('M84 180h50v8H84zM84 196h80v5H84zM84 208h34v12H84zM212 180h26v8h-26zM212 196h26v5h-26z', bleu) + trait('M30 70l14 10M160 0v16M290 70l-14 10M60 30l10 14M260 30l-10 14', or, 7, 'stroke-linecap="round"') + `<g transform="translate(290 158) scale(.73)">${corps(YANN)}</g>`);

// ---------------------------------------------------------------- petites maisons des tarifs
const carreaux = (xs, ys, w, h) => ys.map((y) => xs.map((x) => rect(x, y, w, h, blanc)).join('')).join('');
export const MAISON_EXPRESS = svg('0 0 200 180', trace('M20 90L80 40L140 90V180H20Z', bleu) + carreaux([58], [108], 44, 44));
export const MAISON_VITRINE = svg('0 0 200 180', trace('M10 60L30 20H170L190 60V180H10Z', bleu) + carreaux([24, 58, 92, 126, 160], [76, 128], 22, 34));
export const MAISON_BOUTIQUE = svg('0 0 200 180', rect(6, 50, 188, 130, bleu) + Array.from({ length: 8 }, (_, i) => trace(`M${6 + i * 23.5} 66h23.5v18a11.7 9 0 0 1-23.5 0z`, i % 2 ? encre : blanc, `stroke="${encre}"`)).join('') + carreaux([20], [112], 104, 48) + carreaux([140], [112], 38, 68));
export const PUCE_MAISON = svg('0 0 30 30', trace('M3 29V13L15 3L27 13V29Z', bleu) + rect(11, 17, 8, 12, blanc));
export const CROIX = svg('0 0 26 26', trait('M4 4L22 22M22 4L4 22', or, 4, 'stroke-linecap="round"'));
export const STORE = svg('0 0 1200 72', rect(0, 0, 1200, 10, encre) + Array.from({ length: 20 }, (_, i) => trace(`M${i * 60} 0h60v44a30 26 0 0 1-60 0z`, i % 2 ? bleu : blanc)).join(''), 'class="store" preserveAspectRatio="none"');
export const AVANT_TOIT = svg('0 0 1180 110', trace('M0 110L70 0H1110L1180 110Z', encre), 'class="avant-toit" preserveAspectRatio="none"');
export const TOIT_STUDIO = svg('0 0 430 110', trace('M0 110L40 24H390L430 110Z', encre, 'class="r-encre"') + rect(310, 0, 44, 60, clair) + rect(304, 0, 56, 10, encre, 'class="r-encre"'));

// ---------------------------------------------------------------- objets du comptoir (page « Qui je suis »)
export const OBJETS = [
  { x: 70, w: 120, d: trace('M84 306H176L166 256H94Z', bleu) + `<circle cx="130" cy="282" r="15" fill="${blanc}"/>` + trace('M66 240q64-52 128 0v20h-34v-16h-60v16H66Z', encre, 'class="r-encre"') },
  { x: 270, w: 110, d: trace('M276 306V168H352L376 192V306Z', blanc, `stroke="${encre}" stroke-width="6"`) + trait('M294 206h52M294 228h62M294 250h62', clair, 7) + '@@PRIX@@' },
  { x: 460, w: 120, d: `<circle cx="494" cy="262" r="32" fill="none" stroke="${or}" stroke-width="14"/>` + trait('M522 276L580 304M556 292l-10 16M574 300l-9 14', or, 13, 'stroke-linecap="round"') + trait('M478 232L452 202', encre, 5, 'class="t-encre"') },
  { x: 650, w: 140, d: trace('M680 226H760C792 226 800 306 776 306C760 306 754 286 742 286H698C686 286 680 306 664 306C640 306 648 226 680 226Z', encre, 'class="r-encre"') + trait('M680 244v24M668 256h24', blanc, 7) + `<circle cx="752" cy="248" r="7" fill="${or}"/><circle cx="766" cy="264" r="7" fill="${blanc}"/>` },
];
export const etiquettePrix = (prix) => `<text x="326" y="290" text-anchor="middle" class="mot-titre" font-size="28" fill="${bleu}">${prix}</text>`;

// ---------------------------------------------------------------- chantier (page de suivi) : plans, murs, toit
export const CHANTIER = `<svg id="chantier" class="chantier" role="img" aria-label="Votre chantier" viewBox="0 0 700 440"><g class="ch-plan">${trait('M110 420V210L300 90L490 210V420M110 210H490M160 260H330V380H160ZM380 420V270H450V420', blanc, 5, 'stroke-dasharray="12 10"')}</g><g class="ch-murs">${rect(110, 205, 380, 215, blanc)}${rect(160, 270, 180, 110, clair)}${rect(385, 280, 70, 140, clair)}</g><g class="ch-toit">${trace('M80 215L300 70L520 215Z', encre)}${rect(130, 222, 340, 38, bleu, `stroke="${encre}" stroke-width="4"`)}<text id="ch-enseigne" x="300" y="249" text-anchor="middle" class="mot-titre" font-size="25" fill="${blanc}">Votre site</text>${rect(160, 270, 180, 110, bleu, `stroke="${encre}" stroke-width="7"`)}${trace('M178 296h90v14h-90zM178 322h130v8H178zM178 342h54v20h-54z', blanc)}${rect(385, 280, 70, 140, bleu, `stroke="${encre}" stroke-width="7"`)}</g><g class="ch-echafaud">${trait('M70 420V90M530 420V90M70 170H530M70 280H530M70 90L300 170M530 90L300 170', or, 10)}</g>${trait('M0 424H700', encre, 12)}<g transform="translate(570 306) scale(.82)">${corps(YANN)}</g></svg>`;
export const CARTON = svg('0 0 92 70', trace('M6 24H86V70H6Z', or) + trait('M6 24H86M46 24V44', encre, 5) + trait('M46 0V16M38 9l8 8l8-8', bleu, 5, 'stroke-linecap="round" stroke-linejoin="round"'));

// ---------------------------------------------------------------- carte de Bretagne
const COTE = [[-1.51, 48.63], [-1.85, 48.71], [-2.02, 48.65], [-2.32, 48.68], [-2.47, 48.64], [-2.68, 48.53], [-2.80, 48.62], [-3.03, 48.80], [-3.10, 48.86], [-3.45, 48.83], [-3.58, 48.77], [-3.60, 48.68], [-3.87, 48.66], [-3.98, 48.73], [-4.33, 48.67], [-4.60, 48.61], [-4.77, 48.50], [-4.77, 48.33], [-4.55, 48.35], [-4.40, 48.39], [-4.27, 48.33], [-4.33, 48.28], [-4.60, 48.30], [-4.62, 48.24], [-4.55, 48.17], [-4.48, 48.22], [-4.29, 48.17], [-4.33, 48.10], [-4.73, 48.04], [-4.52, 48.00], [-4.37, 47.80], [-4.17, 47.83], [-4.11, 47.88], [-3.92, 47.87], [-3.85, 47.80], [-3.54, 47.76], [-3.38, 47.70], [-3.21, 47.65], [-3.14, 47.57], [-3.12, 47.47], [-3.07, 47.52], [-3.06, 47.57], [-2.93, 47.55], [-2.89, 47.61], [-2.77, 47.63], [-2.84, 47.56], [-2.89, 47.54], [-2.75, 47.49], [-2.49, 47.49], [-2.08, 47.65], [-1.75, 47.72], [-1.25, 47.78], [-1.05, 47.95], [-1.07, 48.15], [-1.05, 48.50], [-1.30, 48.53]];
const ILES = [[-3.19, 47.34, 24, 10, 28], [-3.47, 47.63, 13, 6, 10], [-5.09, 48.46, 11, 7, 0], [-2.95, 47.38, 9, 4, 40]];
// Position (longitude, latitude) des villes : à compléter si une ville est ajoutée dans tools/content/villes.mjs.
const POS = { rennes: [-1.68, 48.11], lorient: [-3.37, 47.78], vannes: [-2.76, 47.68], quimper: [-4.10, 47.99], brest: [-4.45, 48.42], 'saint-brieuc': [-2.76, 48.49] };
const place = ([lon, lat]) => [Math.round((lon + 4.85) * .668 * 330), Math.round((48.92 - lat) * 330)];
export function carteBretagne(villes, ici) {
  const cote = 'M' + COTE.map((p) => place(p).join(' ')).join('L') + 'Z';
  const iles = ILES.map(([a, b, rx, ry, r]) => { const [x, y] = place([a, b]); return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${blanc}" transform="rotate(${r} ${x} ${y})"/>`; }).join('');
  const maisons = villes.map((v) => {
    if (!POS[v.slug]) throw new Error(`Carte : position de « ${v.name} » à ajouter dans tools/dessins.mjs`);
    const [x, y] = place(POS[v.slug]), moi = v.slug === ici, dessous = v.slug === 'saint-brieuc';
    return `<a href="/creation-site-web/${v.slug}/"${moi ? ' aria-current="page"' : ''} aria-label="${v.name}"><circle cx="${x}" cy="${y}" r="44" fill="transparent"/><g transform="translate(${x} ${y}) scale(${moi ? 1.35 : .9})"><path class="toit" d="M-22 0V-20L0 -38L22 -20V0Z" fill="${moi ? bleu : encre}"/><rect x="-6" y="-16" width="12" height="16" fill="${blanc}"/></g><text x="${x}" y="${dessous ? y + (moi ? 30 : 27) : y - 58}" text-anchor="middle" class="mot" font-size="22" fill="${encre}">${v.name}</text></a>`;
  }).join('');
  return `<svg class="carte" viewBox="-60 0 920 560" role="group" aria-label="Carte de Bretagne">${trait('M40 440q14-12 28 0t28 0M600 470q14-12 28 0t28 0M20 60q14-12 28 0t28 0M420 40q14-12 28 0t28 0', '#7F95EA', 5, 'stroke-linecap="round"')}${trace(cote, blanc, `stroke="${blanc}" stroke-width="10" stroke-linejoin="round"`)}${iles}${maisons}<g class="bateau">${trace('M160 440H240L226 462H176Z', encre)}${trace('M198 366V432H158Z', blanc)}${trace('M206 380V432H236Z', or)}</g></svg>`;
}
