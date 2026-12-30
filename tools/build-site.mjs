// Génère tout le site : une page = un module de tools/pages/, dans le gabarit commun (tools/gabarit.mjs), avec les textes de tools/content/.
//   node tools/build-site.mjs
// Aucune page HTML ne se modifie à la main, sauf les démos (demos/<démo>/) et les deux redirections club-demo.html et btp-demo.html.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { AUTRE_METIER, METIERS as METIERS_BRUT } from './content/metiers.mjs';
import { AILLEURS, VILLES as VILLES_BRUT } from './content/villes.mjs';
import { ARTICLES as ARTICLES_BRUT } from './content/blog.mjs';
import { DEMOS } from './content/demos.mjs';
import * as OF from './content/offres.mjs';
import { CFG, ORIGIN, ROOT, registre, reglerPied } from './gabarit.mjs';
import { accueil } from './pages/accueil.mjs';
import { demos } from './pages/demos.mjs';
import { journal } from './pages/journal.mjs';
import { marque } from './pages/marque.mjs';
import { metiers } from './pages/metiers.mjs';
import { moi } from './pages/moi.mjs';
import { papiers } from './pages/papiers.mjs';
import { perdu } from './pages/perdu.mjs';
import { suivi } from './pages/suivi.mjs';
import { villes } from './pages/villes.mjs';

// Les textes citent les prix par jetons ({{express}}, {{pack}}…), remplis ici depuis tools/content/offres.mjs.
const JETONS = { ...OF.T, rate: OF.eur(OF.RATE_H), sMax: OF.eur(OF.SERENITE[2].month) };
const remplir = (v) => {
  if (typeof v === 'string') return v.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (typeof JETONS[k] !== 'string') throw new Error(`prix inconnu dans un texte : ${m}`); return JETONS[k]; });
  if (Array.isArray(v)) return v.map(remplir);
  return v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, remplir(x)])) : v;
};
const METIERS = remplir(METIERS_BRUT), VILLES = remplir(VILLES_BRUT), ARTICLES = remplir(ARTICLES_BRUT);

for (const d of ['a-propos', 'sites-pour', 'creation-site-web', 'blog', 'marque', 'suivi']) rmSync(join(ROOT, d), { recursive: true, force: true });

reglerPied([
  ['Le studio', [['/demos/', 'Les démos'], ['/#offres', 'Les tarifs'], ['/blog/', 'Le journal'], ['/a-propos/', 'Qui je suis'], ['/marque/', 'Kit de marque']]],
  ['Votre métier', [...METIERS.map((m) => [`/sites-pour/${m.slug}/`, m.name]), ['/sites-pour/', 'Un autre métier']]],
  ['Votre ville', [...VILLES.map((v) => [`/creation-site-web/${v.slug}/`, v.name]), ['/creation-site-web/', 'Ailleurs en Bretagne']]],
  ['Les papiers', [['/cgv.html', 'Conditions de vente'], ['/cgu.html', 'Conditions d’utilisation'], ['/mentions-legales.html', 'Mentions légales']]],
]);

accueil(VILLES);
demos(DEMOS);
metiers(METIERS, remplir(AUTRE_METIER), ARTICLES, OF.GAMMES[0].price);
villes(VILLES, AILLEURS);
journal(ARTICLES, METIERS);
moi();
papiers();
suivi();
perdu();
marque();

// ---------------------------------------------------------------- prix pour le simulateur, plan du site, index de recherche
writeFileSync(join(ROOT, 'assets/offres.js'), `/* Généré par tools/build-site.mjs depuis tools/content/offres.mjs : ne pas modifier à la main. */\nwindow.OFFRES = ${JSON.stringify(OF.clientData())};\n`);

const LEGAL = /^\/[\w-]+\.html$/;
const priorite = (p) => (p === '/' ? '1.0' : LEGAL.test(p) ? '0.3' : /^\/(blog|sites-pour|creation-site-web|demos)\/$/.test(p) ? '0.7' : p.startsWith('/blog/') ? '0.6' : '0.8');
const adresses = ['/', ...registre.map((r) => r.path)];
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adresses.map((p) => `  <url>\n    <loc>${ORIGIN}${p}</loc>\n    <lastmod>${CFG.date}</lastmod>\n    <changefreq>${LEGAL.test(p) ? 'yearly' : 'monthly'}</changefreq>\n    <priority>${priorite(p)}</priority>\n  </url>`).join('\n')}\n</urlset>\n`);

const cherchables = [
  { path: '/', title: 'Accueil', desc: 'La rue des démos, les prix, le contact', keywords: 'accueil tarifs devis contact offres' },
  { path: '/#offres', title: 'Tarifs et forfaits', desc: `Express ${OF.T.express}, Pack Lancement ${OF.T.pack}, vitrine dès ${OF.T.vitrine}, boutique dès ${OF.T.boutique}, abonnements dès ${OF.T.sMin} par mois`.replace(/\u00a0/g, ' '), keywords: 'prix tarif forfait hébergement pack lancement parrainage options' },
  { path: '/#contact', title: 'Demander un devis', desc: 'Le premier échange est gratuit', keywords: 'contact devis téléphone email' },
  ...registre,
];
writeFileSync(join(ROOT, 'assets/search-index.json'), JSON.stringify(cherchables.map((r) => ({ u: r.path, t: r.title.replace(' · StudioGLSC', ''), d: r.desc, k: r.keywords }))));
console.log(`${registre.length + 1} pages indexées · index de recherche : ${cherchables.length} entrées`);

// ---------------------------------------------------------------- empreintes des feuilles de style et scripts
// Chaque lien local vers un .css ou .js reçoit ?v=<empreinte du fichier> : une mise à jour est vue tout de suite, même si le navigateur a gardé l'ancienne version en cache.
{
  const SKIP = new Set(['node_modules', '.git', 'tools', 'tests', 'docs', 'branding', 'deploy', '.github']);
  const pagesAll = [];
  (function walk(d) { for (const f of readdirSync(d, { withFileTypes: true })) { if (SKIP.has(f.name)) continue; const p = join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) pagesAll.push(p); } })(ROOT);
  const hashes = new Map();
  const hashOf = (file) => { if (!hashes.has(file)) hashes.set(file, existsSync(file) ? createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8) : null); return hashes.get(file); };
  for (const page of pagesAll) {
    const src = readFileSync(page, 'utf8');
    const out = src.replace(/(<(?:link|script)\b[^>]*?\s(?:href|src)=")([^"?#]+\.(?:css|js))(?:\?v=[0-9a-f]+)?(")/g, (m, a, u, c) => {
      if (/^(https?:)?\/\//.test(u)) return m;
      const file = u.startsWith('/') ? join(ROOT, u) : resolve(dirname(page), u);
      const h = hashOf(file); return h ? `${a}${u}?v=${h}${c}` : m;
    });
    if (out !== src) writeFileSync(page, out);
  }
}
