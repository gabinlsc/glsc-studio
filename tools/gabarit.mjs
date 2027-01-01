// Gabarit commun : tête de page, barre de navigation, pied de page, blocs réutilisés. Chaque page est un appel à `page({…})`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { T } from './content/offres.mjs';
import { esc, typographie } from './html.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const CFG = JSON.parse(readFileSync(join(ROOT, 'tools/site.config.json'), 'utf8'));
export const ORIGIN = CFG.origin;
export const TEL = { href: 'tel:' + CFG.phone, texte: CFG.phone.replace(/^\+33/, '0').replace(/(\d\d)(?=\d)/g, '$1\u00a0') };
export const WHATSAPP = `https://wa.me/${CFG.phone.replace(/\D/g, '')}?text=${encodeURIComponent('Bonjour Gabin, je vous contacte au sujet de la création de mon site.')}`;
export const sameAs = [...CFG.sameAs, ...(CFG.googleBusinessProfile ? [CFG.googleBusinessProfile] : [])];
export const orgRef = { '@type': 'ProfessionalService', name: 'StudioGLSC', url: ORIGIN + '/', email: 'pro@glsc.fr', areaServed: 'Bretagne', ...(sameAs.length ? { sameAs } : {}) };

// Photo : dans le dépôt en webp, ou déposée sur le serveur en jpg (activate.sh). Si elle manque, studio.js affiche le monogramme.
export const PHOTO = existsSync(join(ROOT, 'assets/img/gabin.webp')) ? '/assets/img/gabin.webp' : '/assets/img/gabin.jpg';

const G = readFileSync(join(ROOT, 'assets/favicon.svg'), 'utf8').split('<path d="')[1].split('"')[0].replace(/\d+\.\d+/g, (x) => String(+(+x).toFixed(2)));
const LOGO = `<a class="logo" href="/" aria-label="StudioGLSC, accueil"><svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#2447D6"/><path d="${G}" fill="#FFFFFF"/></svg><span>Studio<b>GLSC</b></span></a>`;

const ONGLETS = [['/', 'Accueil'], ['/prix/', 'Prix'], ['/demos/', 'Démos'], ['/contact/', 'Contact'], ['/mentions-legales.html', 'Légal']];
const PAPIERS = ['/cgv.html', '/cgu.html'];
const barre = (path) => `<header class="barre" id="header">${LOGO}
    <nav class="onglets" aria-label="Principal">${ONGLETS.map(([href, t]) => `<a href="${href}"${href === path || (t === 'Légal' && PAPIERS.includes(path)) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <a class="tel" href="${TEL.href}">${TEL.texte}</a></header>`;

const PIED = [['/sites-pour/', 'Par métier'], ['/creation-site-web/', 'Par ville'], ['/blog/', 'Conseils'], ['/a-propos/', 'Qui je suis']];
const pied = `<footer class="pied"><div class="wrap"><ul class="liens">${PIED.map(([href, t]) => `<li><a href="${href}">${t}</a></li>`).join('')}</ul>
    <p>StudioGLSC, Gabin Lescoat, entrepreneur individuel. SIREN 132 216 086. TVA non applicable, art. 293 B du CGI.</p></div></footer>`;

// Blocs communs : le bouton d'appel, et la ligne « prix + bouton ».
export const appeler = `<a class="btn btn-bleu grand" href="${TEL.href}">Appeler le ${TEL.texte}</a>`;
export const lignePrix = `<div class="ligne"><p class="prix"><b>${T.site}</b> par mois<span>Un an minimum</span></p>${appeler}</div>`;

export const fil = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([label, href], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: ORIGIN + href })) });
export const faqLd = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

export const registre = []; // pages indexables : plan du site et recherche de la page 404
/** Écrit une page. `path` finit par « / » (dossier) ou par « .html ». `search: null` : absente de la recherche et du plan du site. */
export function page({ path, title, desc, ogTitle, ogDesc, type = 'website', jsonld = [], robots = 'index,follow', search = [], styles = [], scripts = [], avantTete = '', corps, classe = '' }) {
  const url = ORIGIN + path, indexable = robots.startsWith('index');
  if (indexable && search) registre.push({ path, title, desc, keywords: search.join(' ') });
  const ld = jsonld.map((j) => `  <script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', ...j }, null, 2)}\n  </script>\n`).join('');
  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#dfe8ff">
  <title>${esc(title.includes('StudioGLSC') || title.length + 13 > 70 ? title : title + ' · StudioGLSC')}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="robots" content="${robots}">
${avantTete}${indexable ? `  <link rel="canonical" href="${url}">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="${type}">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="StudioGLSC">
  <meta property="og:title" content="${esc(ogTitle || title)}">
  <meta property="og:description" content="${esc(ogDesc || desc)}">
  <meta property="og:image" content="${ORIGIN}/assets/img/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
` : ''}  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="preload" href="/assets/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/inter-display-700.woff2" as="font" type="font/woff2" crossorigin>
${['/assets/studio.css', ...styles].map((h) => `  <link rel="stylesheet" href="${h}">`).join('\n')}
  <script src="/assets/theme-init.js"></script>
${ld}</head>
<body${classe ? ` class="${classe}"` : ''}>
  <a class="passer" href="#contenu">Aller au contenu</a>
  ${barre(path)}
  <main id="contenu">
${corps}
  </main>
  ${pied}
${['/assets/studio.js', ...scripts].map((h) => `  <script src="${h}" defer></script>`).join('\n')}
</body>
</html>
`;
  const fichier = join(ROOT, path.endsWith('/') ? join(path, 'index.html') : path);
  mkdirSync(dirname(fichier), { recursive: true });
  writeFileSync(fichier, typographie(html));
}
