// Parcours de bout en bout dans Chromium : onglets, prix, démos, formulaire de rappel, pages intérieures, 404 (recherche).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ABO, T } from '../tools/content/offres.mjs';
import { PAGES, ROOT, launch, ok, serve } from './helpers.mjs';

const { base, close } = await serve({ csp: true });
const b = await launch();
const plat = (s) => s.replace(/\s+/g, ' ').trim(); // les espaces insécables deviennent des espaces simples
const SITE = plat(T.site), BOUTIQUE = plat(T.boutique);
const suivreErreurs = (pg, ignore) => { const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && !ignore.test(m.text()) && errs.push(m.text())); return errs; };

// ---------------- les onglets
let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
let pg = await ctx.newPage(); const errs = suivreErreurs(pg, /net::|404|503/); // 404 : la photo n'est que sur le serveur ; 503 : la panne simulée du formulaire
const texte = async (sel) => plat(await pg.textContent(sel));
await pg.goto(base + '/', { waitUntil: 'networkidle' });
assert.match(await texte('main'), new RegExp(`${SITE} par mois ?Un an minimum`)); assert.equal(await pg.getAttribute('main .btn', 'href'), 'tel:+33767204424'); ok(`accueil : ${SITE} par mois, un an minimum, et un bouton pour appeler`);
assert.ok((await texte('main')).split(' ').length < 60, 'accueil trop bavard'); ok('accueil : moins de soixante mots');
const avant = async (a, c) => { const [x, y] = [await pg.locator(a).first().boundingBox(), await pg.locator(c).first().boundingBox()]; return x.y < y.y; };
assert.equal(await avant('.prix', '.telephones a'), true); ok('accueil : le prix vient avant les démos');
// les téléphones : entiers (rien ne les coupe, ni en haut ni en bas), et c'est l'écran qui défile au survol, pas le cadre
const ecrans = () => pg.$$eval('.ecran', (l) => l.map((e) => { const r = e.getBoundingClientRect(), i = e.firstElementChild.getBoundingClientRect(); let coupe = false; for (let n = e.parentElement; n !== document.body; n = n.parentElement) { const c = n.getBoundingClientRect(); if (getComputedStyle(n).overflowY !== 'visible' && (c.top > r.top || c.bottom < r.bottom)) coupe = true; } return { haut: Math.round(r.top + scrollY), ratio: r.height / r.width, image: i.top - r.top, coupe }; }));
const repos = await ecrans(); assert.equal(repos.length, 6); for (const e of repos) { assert.equal(e.coupe, false); assert.ok(e.ratio > 1.95, 'téléphone écrasé'); }
await pg.hover('.telephones li:nth-child(3) a'); await pg.waitForTimeout(1500); const survol = await ecrans(); assert.equal(survol[2].haut, repos[2].haut); assert.ok(survol[2].image < repos[2].image - 20, 'l’écran ne défile pas'); await pg.mouse.move(2, 2); ok('accueil : six téléphones entiers, l’écran défile au survol sans bouger le cadre');
await pg.setViewportSize({ width: 390, height: 844 }); assert.ok((await pg.locator('.telephones li').first().boundingBox()).x >= 16); await pg.setViewportSize({ width: 1440, height: 900 }); ok('accueil : sur téléphone, le premier écran ne colle pas au bord');
for (const [nom, chemin] of [['Prix', '/prix/'], ['Démos', '/demos/'], ['Contact', '/contact/'], ['Légal', '/mentions-legales.html'], ['Accueil', '/']]) {
  await pg.click(`.onglets a:text-is("${nom}")`); await pg.waitForURL(base + chemin);
  assert.equal(await pg.textContent('.onglets [aria-current="page"]'), nom); assert.equal(await pg.locator('h1').count(), 1);
}
await pg.goto(base + '/cgv.html'); assert.equal(await pg.textContent('.onglets [aria-current="page"]'), 'Légal'); ok('les cinq onglets mènent à leur page, et l’onglet ouvert est marqué');

// ---------------- le prix : le même partout, aucune trace des anciennes formules
await pg.goto(base + '/prix/'); const prix = await texte('main');
for (const t of [SITE, BOUTIQUE, plat(T.anSite), plat(T.anBoutique), 'Hébergement', 'Nom de domaine', 'Création de la fiche Google', `${ABO.minutes} minutes de modifications par mois`, `${ABO.produits} produits`, 'le site et le nom de domaine sont à vous']) assert.ok(prix.includes(t), t);
assert.equal(ABO.site * ABO.mois, +plat(T.anSite).replace(/\D/g, '')); ok('prix : les deux abonnements, leur total sur un an et ce qui est compris');
await pg.goto(base + '/cgv.html'); const cgv = await texte('main');
for (const t of [`${SITE} par mois`, `${BOUTIQUE} par mois`, plat(T.anSite), plat(T.anBoutique), `${ABO.minutes} minutes`, `${ABO.produits} produits`, `${plat(T.heure)} de l'heure`, 'virement permanent', 'douze mois', '14 jours']) assert.ok(cgv.includes(t), 'CGV : ' + t); ok('conditions de vente : mêmes prix, même durée que la page Prix');
for (const p of PAGES.filter((x) => !/^\/(demos\/.|introuvable)/.test(x))) { const html = plat(readFileSync(join(ROOT, p.endsWith('/') ? p + 'index.html' : p), 'utf8')); assert.doesNotMatch(html, /\b(590|790|990|1 490) €|Sérénité|Pack Lancement|Express\b|\{\{/, p); } ok('aucun ancien prix ni ancienne formule');
// le prix mensuel n'est jamais montré seul : la durée minimale l'accompagne dans la page, et dans chaque titre ou description qui le cite
for (const p of PAGES.filter((x) => !/^\/(demos\/.|introuvable)/.test(x))) {
  const html = plat(readFileSync(join(ROOT, p.endsWith('/') ? p + 'index.html' : p), 'utf8')), main = html.slice(html.indexOf('<main'));
  if (/\d €( <[^>]+>| |<[^>]+>)*par mois/.test(main)) assert.match(main, /un an minimum|douze mois/i, p + ' : prix sans la durée');
  for (const [, c] of html.matchAll(/(?:<title>|content=")([^"<]*)/g)) if (/€/.test(c)) assert.match(c, /un an minimum/i, p + ' : ' + c);
}
ok('le prix mensuel est toujours accompagné de « un an minimum »');

// ---------------- les démos
await pg.goto(base + '/demos/'); const demos = await pg.$$eval('.demos a', (l) => l.map((a) => [a.getAttribute('href'), a.textContent.trim()])); assert.equal(demos.length, 6);
for (const [href, nom] of demos) { assert.ok(nom.length > 3); assert.equal((await pg.request.get(base + href)).status(), 200, href); } ok('six démos, chacune avec son nom et sa page');

// ---------------- être rappelé
await pg.goto(base + '/contact/'); let envois = 0, statut = 503, recu = null;
await pg.route('**/api/contact', (r) => { envois++; recu = r.request().postDataJSON(); r.fulfill({ status: statut, contentType: 'application/json', body: '{}' }); });
await pg.click('#step-send'); assert.match(await pg.textContent('#err-name'), /nom/); assert.match(await pg.textContent('#err-phone'), /10 chiffres/); assert.equal(await pg.evaluate(() => document.activeElement.id), 'form-name'); ok('erreurs en ligne, le premier champ fautif reçoit le focus');
await pg.fill('#form-name', 'Léa Martin'); await pg.fill('#form-phone', '06 12'); await pg.click('#step-send'); assert.match(await pg.textContent('#err-phone'), /10 chiffres/); assert.equal(envois, 0); ok('numéro incomplet refusé, rien n’est envoyé');
await pg.fill('#form-phone', '06 12 34 56 78'); await pg.evaluate(() => { document.querySelector('input[name=website]').value = 'http://spam'; }); await pg.click('#step-send'); await pg.waitForTimeout(200); assert.equal(envois, 0); ok('champ piège rempli : rien n’est envoyé');
await pg.evaluate(() => { document.querySelector('input[name=website]').value = ''; }); await pg.click('#step-send'); await pg.waitForSelector('#step-send:not([disabled])'); assert.match(await pg.textContent('#form-status'), /Appelez le 07 67 20 44 24/); assert.equal(await pg.inputValue('#form-phone'), '06 12 34 56 78'); ok('service indisponible : le numéro à appeler s’affiche, la saisie est gardée');
statut = 201; await pg.click('#step-send'); await pg.waitForSelector('#form-done:not([hidden])'); assert.equal(envois, 2);
assert.deepEqual([recu.name, recu.phone, recu.email, recu.activity, recu.service, recu.timing], ['Léa Martin', '06 12 34 56 78', '', 'Autre activité', 'Autre demande', 'Dès que possible']); ok('demande envoyée à /api/contact avec des valeurs connues du service');

// ---------------- pages intérieures
await pg.goto(base + '/sites-pour/'); await pg.click('.cartes a >> nth=0'); await pg.waitForURL('**/artisans-btp/'); assert.equal(await pg.locator('.points li').count(), 6);
await pg.click('.questions summary >> nth=0'); assert.equal(await pg.locator('.questions p').first().isVisible(), true); ok('métier : la liste, la page et ses questions');
await pg.goto(base + '/creation-site-web/'); await pg.click('.cartes a:text-is("Lorient")'); await pg.waitForURL('**/lorient/'); assert.match(await texte('h1'), /Lorient/); ok('ville : la liste et la page');
await pg.goto(base + '/blog/site-rapide-mobile/'); assert.equal(await pg.locator('main a[href="/blog/"]').count(), 1);
const ld = await pg.$$eval('script[type="application/ld+json"]', (n) => n.map((x) => JSON.parse(x.textContent)['@type'])); assert.ok(ld.includes('Article') && ld.includes('BreadcrumbList')); ok('article : retour à la liste et JSON-LD');
await pg.goto(base + '/a-propos/'); await pg.waitForSelector('.portrait'); ok('photo absente : le logo prend sa place');
assert.deepEqual(errs, []); ok('aucune erreur JS'); await ctx.close();

// ---------------- rien ne dépasse, du petit téléphone à l'ordinateur
for (const width of [320, 360, 375, 390, 768, 1024, 1440]) {
  ctx = await b.newContext({ viewport: { width, height: 800 } }); pg = await ctx.newPage();
  for (const p of PAGES.filter((x) => !/^\/demos\/./.test(x))) { await pg.goto(base + p); const d = await pg.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth); assert.ok(d <= 1, `${p} à ${width} px : dépasse de ${d} px`); }
  await ctx.close();
}
ok('aucun débordement de 320 à 1440 px');
// sans JavaScript : tout reste lisible
ctx = await b.newContext({ javaScriptEnabled: false }); pg = await ctx.newPage(); await pg.goto(base + '/'); assert.equal(await pg.locator('.telephones a').count(), 6); await pg.goto(base + '/contact/'); assert.equal(await pg.locator('.numero a').isVisible(), true); ok('sans JavaScript : textes, numéro et liens restent accessibles'); await ctx.close();

// ---------------- 404 avec suggestion
ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); pg = await ctx.newPage();
await pg.goto(base + '/tarifs-lorient'); await pg.waitForSelector('#nf-search:not([hidden])'); const premier = await pg.locator('#nf-results a').first().textContent(); assert.match(premier, /Lorient/); ok('404 : suggestion pour /tarifs-lorient → ' + premier.slice(0, 40));
await pg.fill('#nf-q', 'zzzzqq'); await pg.waitForTimeout(200); assert.match(await pg.textContent('#nf-hint'), /Aucune page/); ok('recherche sans résultat : message');
await pg.fill('#nf-q', 'plombier'); await pg.waitForTimeout(200); assert.match(await pg.locator('#nf-results a').first().getAttribute('href'), /artisans-btp/); await pg.press('#nf-q', 'Enter'); await pg.waitForURL('**/artisans-btp/'); ok('recherche « plombier » puis Entrée → page artisans');
await ctx.close(); await b.close(); close();
