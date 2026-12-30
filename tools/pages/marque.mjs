// /marque/ : le centre de marque (non référencé). Kit et logos : tools/build-brand.mjs. Styles : assets/brand.css, script : assets/brand.js.
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { esc } from '../html.mjs';
import * as D from '../dessins.mjs';
import { ROOT, page } from '../gabarit.mjs';
import { T } from '../content/offres.mjs';

const FILMS = [['complet-h', 'Film complet, horizontal', '47 s, 1280 × 720'], ['complet-v', 'Film complet, vertical', '47 s, 720 × 1280'], ['court-h', 'Version courte, horizontale', '17 s, 1280 × 720'], ['court-v', 'Version courte, verticale', '17 s, 720 × 1280']];
const fileSize = (u) => (statSync(join(ROOT, u)).size / 1048576).toFixed(1).replace('.', ',') + ' Mo';
const GPATH = readFileSync(join(ROOT, 'assets/favicon.svg'), 'utf8').split('<path d="')[1].split('"')[0];
const ZIP_SIZE = Math.round(statSync(join(ROOT, 'assets/brand/studioglsc-kit-de-marque.zip')).size / 1024) + ' Ko';

export function marque() {
  const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');
  const badge = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA texte large' : 'à éviter');
  const COLORS = [
    ['Bleu StudioGLSC', '#2447D6', 'Couleur principale', 'Boutons, liens, monogramme, accents.', '#FFFFFF', 'main'],
    ['Bleu profond', '#1B37B0', 'Survol et états actifs', 'Quand un élément bleu est survolé ou pressé.', '#FFFFFF', ''],
    ['Bleu pâle', '#E9EEFE', 'Fond doux', 'Sections calmes, murs clairs.', '#0B1220', ''],
    ['Encre', '#0B1220', 'Texte et fonds sombres', 'Titres, texte courant, scène de contact.', '#FFFFFF', ''],
    ['Gris texte', '#566074', 'Texte secondaire', 'Légendes, descriptions, informations discrètes.', '#FFFFFF', ''],
    ['Filet', '#CFD5E1', 'Séparateurs', 'Lignes entre deux informations.', '#0B1220', ''],
    ['Bleu clair', '#A9BAF3', 'Dessins', 'Rideaux, fenêtres, murs au second plan.', '#0B1220', ''],
    ['Blanc', '#FFFFFF', 'Fond de page', 'Papier, vitrines, portes, champs de formulaire.', '#0B1220', ''],
    ['Or', '#D9A441', 'Accent', 'Rare : le jaune des cirés, le choix en cours, le clavier.', '#0B1220', ''],
    ['Nuit', '#0A0F1C', 'Fond du thème sombre', 'Arrière-plan du site en thème sombre ; le bleu reste le même.', '#FFFFFF', 'dark'],
  ];
  const swatch = ([name, hex, role, use, on, kind]) => `<li class="bk-sw"><button type="button" class="bk-sw-chip" data-copy="${hex}" data-copied="Couleur copiée" aria-label="Copier ${esc(name)} ${hex}"><span class="bk-sw-fill" data-bg="${hex}" data-fg="${on}"><b>${esc(name)}</b><span>Copier ${hex}</span></span></button><dl class="bk-sw-meta"><div><dt>HEX</dt><dd>${hex}</dd></div><div><dt>RVB</dt><dd>${rgb(hex)}</dd></div><div><dt>Rôle</dt><dd>${esc(role)}</dd></div></dl><p class="discret">${esc(use)}</p><p class="bk-ct">Texte ${on === '#FFFFFF' ? 'blanc' : 'sombre'} dessus : <b>${ratio(hex, on).toFixed(1)}:1</b>, ${badge(ratio(hex, on))}</p></li>`;
  const logoCards = [
    ['studioglsc-logo.svg', 'studioglsc-logo-2400.png', 'Logo horizontal', 'Fond clair', 'light'],
    ['studioglsc-logo-fond-sombre.svg', 'studioglsc-logo-fond-sombre-2400.png', 'Logo, fond sombre', 'Fond sombre', 'dark'],
    ['studioglsc-monogramme.svg', 'studioglsc-monogramme-1024.png', 'Monogramme', 'Réseaux, favicon, applications', 'light'],
    ['studioglsc-monogramme-blanc.svg', null, 'Monogramme blanc', 'Fond bleu ou photo sombre', 'blue'],
    ['studioglsc-lettre-bleu.svg', null, 'Lettre G seule', 'Très petits formats, tampon', 'light'],
    ['studioglsc-logo-noir.svg', null, 'Logo noir', 'Impression en une couleur', 'light'],
  ];
  const logoCard = ([svg, png, name, use, bg]) => `<li class="bk-logo"><div class="bk-stage ${bg}" data-bg="${bg}"><img src="/assets/brand/${svg}" alt="${esc(name)}" loading="lazy"></div><div class="bk-logo-meta"><div><h3>${esc(name)}</h3><p class="discret">${esc(use)}</p></div><div class="bk-dl"><a href="/assets/brand/${svg}" download>SVG</a>${png ? `<a href="/assets/brand/${png}" download>PNG</a>` : ''}</div></div></li>`;
  const dos = [
    ['Garder les proportions', 'Le monogramme est un carré : on le redimensionne sans le déformer.', 'ok', ''],
    ['Laisser respirer', 'Une marge égale à la moitié de la hauteur du monogramme, au minimum.', 'ok', ''],
    ['Respecter les couleurs', 'Bleu et blanc, ou les variantes noir et blanc fournies.', 'ok', ''],
  ];
  const donts = [
    ['Étirer ou écraser', 'stretch'], ['Faire pivoter', 'rotate'], ['Changer les couleurs', 'recolor'], ['Ajouter une ombre ou un halo', 'shadow'], ['Mettre sur un fond chargé', 'busy'], ['Redessiner le G', 'redraw'],
  ];
  const tones = [
    ['Clair', 'On dit ce qu’on fait, avec des mots simples.', 'Nous mettons en œuvre une solution digitale omnicanale.', 'Je crée votre site et il fonctionne sur téléphone.'],
    ['Direct', 'Une phrase, une idée. Le prix et le délai d’abord.', 'Nos tarifs sont disponibles sur demande après étude.', `Express : ${T.express}, première version en 48 h.`],
    ['Humain', 'On parle à une personne, pas à un « utilisateur ».', 'Les utilisateurs peuvent contacter notre équipe.', 'Vous m’écrivez, je vous réponds moi-même.'],
    ['Honnête', 'On n’invente ni références, ni garanties.', 'Plus de 500 clients satisfaits.', 'Studio indépendant, quelques projets, un suivi de près.'],
  ];
  const corps = `
    <section class="bk-haut"><div class="wrap bk-hero-grid">
      <div>
        <h1>La boîte à outils du studio.</h1>
        <p class="chapeau">Logos, couleurs, typographie et règles d’usage de StudioGLSC. Tout ce qu’il faut pour représenter le studio avec cohérence : sur un site, une carte de visite, un réseau social ou un document partenaire.</p>
        <div class="rangee"><a class="btn btn-bleu" href="/assets/brand/studioglsc-kit-de-marque.zip" download>Télécharger le kit complet</a><a class="btn btn-contour" href="#logo">Voir les logos</a></div>
        <p class="discret">Kit .zip : SVG, PNG, palette CSS et règles essentielles, ${ZIP_SIZE}</p>
      </div>
      <div class="bk-hero-art" aria-hidden="true">
        <div class="bk-orbit o1"></div><div class="bk-orbit o2"></div>
        <svg class="bk-hero-mark" viewBox="0 0 64 64"><rect class="bk-sq" width="64" height="64" rx="16" fill="#2447D6"/><path class="bk-g-draw" pathLength="1" d="${GPATH}" /></svg>
        <span class="bk-tag t1">#2447D6</span><span class="bk-tag t2">Inter Display 700</span><span class="bk-tag t3">rayon 25 %</span>
      </div>
    </div></section>

    <section class="section" id="logo"><div class="wrap">
      <div class="section-head"><h2>Un monogramme, un logotype, six usages.</h2><p>Le G blanc sur carré bleu est la signature du studio. Choisissez la version qui convient au fond sur lequel elle sera posée.</p></div>
      <div class="bk-bg-switch" role="group" aria-label="Aperçu sur fond"><span>Aperçu sur fond :</span><button type="button" aria-pressed="false" data-bgset="light">Clair</button><button type="button" aria-pressed="false" data-bgset="dark">Sombre</button><button type="button" aria-pressed="false" data-bgset="blue">Bleu</button><button type="button" aria-pressed="false" data-bgset="check">Transparent</button><button type="button" aria-pressed="true" data-bgset="auto">Par défaut</button></div>
      <ul class="bk-logo-grid">${logoCards.map(logoCard).join('')}</ul>
    </div></section>

    <section class="pale" id="zone"><div class="wrap">
      <div class="section-head"><h2>Zone de protection et taille minimale.</h2><p>Un logo se lit mieux quand il a de la place. Ces repères évitent qu’il soit collé à un texte, une image ou un bord.</p></div>
      <div class="bk-anatomy">
        <figure class="bk-fig"><svg viewBox="0 0 520 300" role="img" aria-label="Zone de protection autour du logo : une demi-hauteur du monogramme de chaque côté"><rect class="bk-clear" x="30" y="30" width="460" height="240" rx="6"/><g transform="translate(110 118)"><rect width="64" height="64" rx="16" fill="#2447D6"/><path d="${GPATH}" fill="#fff"/></g><g class="bk-dim"><path d="M30 150h80M410 150h80"/><path d="M270 30v88M270 182v88"/></g><text x="70" y="140" text-anchor="middle">½ h</text><text x="450" y="140" text-anchor="middle">½ h</text><text x="290" y="82">½ h</text><text x="290" y="238">½ h</text></svg><figcaption>Laissez autour du logo un espace libre égal à <b>la moitié de la hauteur du monogramme</b>.</figcaption></figure>
        <figure class="bk-fig"><div class="bk-sizes"><div><img src="/assets/brand/studioglsc-monogramme.svg" alt="" width="24" height="24"><span>24 px</span></div><div><img src="/assets/brand/studioglsc-monogramme.svg" alt="" width="48" height="48"><span>48 px</span></div><div><img src="/assets/brand/studioglsc-monogramme.svg" alt="" width="96" height="96"><span>96 px</span></div><div class="wide"><img src="/assets/brand/studioglsc-logo.svg" alt="" width="120" height="28"><span>120 px</span></div></div><figcaption>Tailles minimales : <b>24 px</b> pour le monogramme, <b>120 px</b> de large pour le logo horizontal, <b>8 mm</b> à l’impression.</figcaption></figure>
      </div>
    </div></section>

    <section class="section" id="erreurs"><div class="wrap">
      <div class="section-head"><h2>Ce qu’il faut faire, et éviter.</h2><p>Un logo déformé ou recoloré perd sa force. Voici les principales erreurs.</p></div>
      <ul class="bk-dos">${dos.map(([t, d]) => `<li class="bk-do"><span class="bk-ico ok" aria-hidden="true"><svg class="coche" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></span><h3>${esc(t)}</h3><p class="discret">${esc(d)}</p></li>`).join('')}</ul>
      <ul class="bk-donts">${donts.map(([t, k], i) => `<li class="bk-dont"><div class="bk-bad ${k}"><img src="/assets/brand/studioglsc-monogramme.svg" alt="" width="72" height="72" loading="lazy"></div><p><span class="bk-ico no" aria-hidden="true">×</span> ${esc(t)}</p></li>`).join('')}</ul>
    </div></section>

    <section class="pale" id="couleurs"><div class="wrap">
      <div class="section-head"><h2>Du bleu, du blanc, de l’encre.</h2><p>Une palette sobre, pensée pour la lisibilité. Cliquez sur une couleur pour copier son code. Les rapports de contraste suivent les règles d’accessibilité WCAG.</p></div>
      <div class="bk-ratio" aria-hidden="true"><span class="r1">Bleu 60 %</span><span class="r2">Blanc et fonds 30 %</span><span class="r3">Encre 10 %</span></div>
      <ul class="bk-sw-grid">${COLORS.map(swatch).join('')}</ul>
    </div></section>

    <section class="section" id="typo"><div class="wrap">
      <div class="section-head"><h2>Inter, en deux rôles.</h2><p>Inter Display 700 pour les titres, Inter 400, 500 et 600 pour les textes. Polices libres (licence SIL OFL), hébergées sur le site.</p></div>
      <div class="bk-type">
        <div class="bk-specimen"><p class="bk-spec-label">Titres, Inter Display 700</p><p class="bk-spec-big" id="type-demo" contenteditable="true" spellcheck="false" role="textbox" aria-label="Modifier le texte d’essai" aria-multiline="false">Un site web à votre image.</p><p class="bk-hint">Cliquez sur le texte pour essayer le vôtre.</p><div class="bk-glyphs" aria-hidden="true">Aa Bb Cc Dd Ee Ff Gg 0123456789 € % &amp; ?</div></div>
        <div class="bk-scale">
          <div><span class="bk-l">Titre 1</span><p class="s1">Un prix clair.</p></div>
          <div><span class="bk-l">Titre 2</span><p class="s2">Votre site vous appartient.</p></div>
          <div><span class="bk-l">Titre 3</span><p class="s3">Première version en 48 h</p></div>
          <div><span class="bk-l">Texte, Inter 400</span><p class="s4">Clair, rapide et pensé pour que vos clients trouvent l’essentiel.</p></div>
          <div><span class="bk-l">Bouton, Inter 600</span><p class="s5">Échange gratuit</p></div>
        </div>
      </div>
    </div></section>

    <section class="pale" id="interface"><div class="wrap">
      <div class="section-head"><h2>La rue.</h2><p>Le site est une rue commerçante de Bretagne. Aplats de couleur, traits d’encre, pas d’ombre ni de dégradé.</p></div>
      <div class="bk-rue" aria-hidden="true"><span class="bk-m1">${D.MAISON_EXPRESS}</span><span class="bk-m2">${D.MAISON_VITRINE}</span><span class="bk-m3">${D.MAISON_BOUTIQUE}</span>${[D.LEA, D.YANN, D.NOAM].map((p) => `<span class="bk-p">${D.personnage(p)}</span>`).join('')}</div>
      <ul class="bk-dos bk-regles"><li class="bk-do"><h3>Les maisons</h3><p class="discret">Bleues, blanches ou encre. Un toit, une porte, des fenêtres. Elles grandissent avec l’offre.</p></li><li class="bk-do"><h3>Les gens</h3><p class="discret">Une silhouette simple, un manteau de couleur, pas de visage détaillé. Ils entrent, ils sortent, ils passent.</p></li><li class="bk-do"><h3>Les boutons</h3><p class="rangee"><a class="btn btn-bleu" href="#interface">Principal</a><a class="btn btn-contour" href="#interface">Secondaire</a></p></li></ul>
    </div></section>

    <section class="section" id="ton"><div class="wrap">
      <div class="section-head"><h2>On parle comme on travaille.</h2><p>Le ton de StudioGLSC est celui d’un indépendant : simple, précis et sincère. Quatre principes, avec un exemple pour chacun.</p></div>
      <ul class="bk-tone">${tones.map(([t, d, no, yes], i) => `<li class="bk-tone-card"><h3>${esc(t)}</h3><p class="discret">${esc(d)}</p><p class="bk-no"><span aria-hidden="true">×</span>${esc(no)}</p><p class="bk-yes"><span aria-hidden="true">✓</span>${esc(yes)}</p></li>`).join('')}</ul>
    </div></section>

    <section class="pale" id="reseaux"><div class="wrap">
      <div class="section-head"><h2>Prêt à publier, à la bonne taille.</h2><p>Avatar carré, bannière et image de partage : chacun est livré aux dimensions des plateformes courantes.</p></div>
      <ul class="bk-social">
        <li><div class="bk-soc-img av"><img src="/assets/brand/studioglsc-avatar-1080.png" alt="Avatar StudioGLSC" width="180" height="180" loading="lazy"></div><h3>Avatar</h3><p class="discret">1080 × 1080 px. Le G reste dans la zone sûre quand la plateforme le recadre en rond.</p><div class="bk-dl"><a href="/assets/brand/studioglsc-avatar-1080.png" download>PNG</a></div></li>
        <li><div class="bk-soc-img wide"><img src="/assets/brand/studioglsc-banniere-1500x500.png" alt="Bannière StudioGLSC" width="300" height="100" loading="lazy"></div><h3>Bannière</h3><p class="discret">1500 × 500 px. LinkedIn, X, YouTube : recadrez selon la plateforme.</p><div class="bk-dl"><a href="/assets/brand/studioglsc-banniere-1500x500.png" download>PNG</a></div></li>
        <li><div class="bk-soc-img wide"><img src="/assets/img/og.png" alt="Image de partage StudioGLSC" width="300" height="158" loading="lazy"></div><h3>Image de partage</h3><p class="discret">1200 × 630 px. Affichée quand un lien du site est partagé.</p><div class="bk-dl"><a href="/assets/img/og.png" download>PNG</a></div></li>
      </ul>
      <div class="bk-boiler">
        <div><h3>Présentation courte</h3><p id="boiler">StudioGLSC est le studio web indépendant de Gabin Lescoat, en Bretagne. Il crée des sites vitrines clairs et rapides pour les artisans, commerçants et indépendants : première version en 48 h, paiement ponctuel, et vous restez propriétaire de votre site.</p></div>
        <button type="button" class="btn btn-contour" data-copy="StudioGLSC est le studio web indépendant de Gabin Lescoat, en Bretagne. Il crée des sites vitrines clairs et rapides pour les artisans, commerçants et indépendants : première version en 48 h, paiement ponctuel, et vous restez propriétaire de votre site." data-copied="Texte copié">Copier le texte</button>
      </div>
    </div></section>

    <section class="section" id="films"><div class="wrap">
      <div class="section-head"><h2>Le film de présentation, à partager.</h2><p>Quatre versions du même film : complète ou courte, horizontale pour le site et YouTube, verticale pour LinkedIn, Instagram et TikTok. Libres de droits pour présenter StudioGLSC.</p></div>
      <ul class="bk-social">${FILMS.map(([slug, name, spec], i) => `<li><div class="bk-soc-img ${slug.endsWith('-v') ? 'av' : 'wide'}"><img src="/assets/video/studioglsc-${slug}.webp" alt="Image d’aperçu du film : ${name}" width="${slug.endsWith('-v') ? 180 : 300}" height="${slug.endsWith('-v') ? 320 : 169}" loading="lazy"></div><h3>${name}</h3><p class="discret">${spec}, ${fileSize('/assets/video/studioglsc-' + slug + '.mp4')}</p><div class="bk-dl"><a href="/assets/video/studioglsc-${slug}.mp4" download>MP4</a></div></li>`).join('')}</ul>
    </div></section>

    <section class="section" id="kit"><div class="wrap"><div class="bk-kit">
      <div><h2>Tout dans un seul fichier.</h2><p class="chapeau">Logos en SVG et PNG, palette CSS, avatar, bannière, image de partage et rappel des règles. ${ZIP_SIZE}.</p><ul class="bk-contents"><li>10 logos vectoriels (SVG)</li><li>8 images (PNG)</li><li>Variables CSS de la palette</li><li>Mémo des règles d’usage</li></ul></div>
      <div class="bk-kit-cta"><a class="btn btn-blanc" href="/assets/brand/studioglsc-kit-de-marque.zip" download>Télécharger le kit</a><p class="discret">Une question sur l’utilisation de la marque ? <a href="mailto:pro@glsc.fr?subject=Utilisation%20de%20la%20marque%20StudioGLSC">pro@glsc.fr</a></p></div>
    </div></div></section>` ;
  page({
    path: '/marque/', title: 'Centre de marque : logo, couleurs, typographie', robots: 'noindex,follow', styles: ['/assets/brand.css'], scripts: ['/assets/brand.js'], corps, finDePage: { seul: true },
    desc: 'Le kit de marque StudioGLSC : logos en SVG et PNG, palette de couleurs, typographie, règles d’usage et ton éditorial. Téléchargez le kit complet.',
  });
}
