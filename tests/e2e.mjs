// Parcours de bout en bout dans Chromium : accueil (boutique du visiteur, rue, prix, formulaire), sous-pages (menu, thème, données structurées), 404 (recherche).
import assert from 'node:assert/strict';
import { launch, ok, serve } from './helpers.mjs';

const { base, close } = await serve({ csp: true });
const b = await launch();
const plat = (s) => s.replace(/\s+/g, ' ').trim(); // les espaces insécables deviennent des espaces simples
const suivreErreurs = (pg, ignore) => { const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && !ignore.test(m.text()) && errs.push(m.text())); return errs; };

// waitForFunction passe par eval, que la CSP de production interdit : on interroge la page à intervalle régulier.
const attendre = async (pg, fn, quoi) => { for (let i = 0; i < 80; i++) { if (await pg.evaluate(fn)) return; await pg.waitForTimeout(100); } assert.fail('attendu en vain : ' + quoi); };

// ---------------- accueil : la boutique du visiteur
const home = await b.newContext({ viewport: { width: 1440, height: 900 } });
let pg = await home.newPage(); const errs = suivreErreurs(pg, /ERR_FAILED|net::|503|404/); // 404 : la photo n'est que sur le serveur
await pg.goto(base + '/', { waitUntil: 'networkidle' });
const texte = async (sel) => plat(await pg.textContent(sel));
await attendre(pg, () => document.querySelector('#entreprise').value === 'Boulangerie Martin', 'nom d’exemple'); ok('accueil : l’enseigne d’exemple s’écrit toute seule');
await pg.click('#entreprise'); assert.equal(await pg.inputValue('#entreprise'), ''); ok('un clic dans le champ efface l’exemple');
await pg.fill('#entreprise', 'Voiles du Large'); assert.equal(await texte('.f-mienne [data-enseigne]'), 'Voiles du Large'); ok('l’enseigne reprend le nom écrit');
for (const [metier, attendu] of [['tatoueur', 'Tatoueur'], ['fabricante de voiles', 'Fabricante de voiles'], ['funambule', 'Funambule']]) {
  await pg.fill('#metier', metier); await pg.click('.phrase .btn'); assert.equal(await pg.locator('#monsite').isVisible(), true);
  assert.ok(plat(await pg.textContent('#monsite')).includes('Voiles du Large')); assert.ok((await texte('#monsite [data-m="titre"]')).length > 5, attendu); await pg.keyboard.press('Escape');
}
assert.match(await texte('#aide'), /unambule/); assert.equal(await pg.locator('.facade').count() >= 7, true); ok('n’importe quel métier est accepté, même absent des exemples');
await pg.click('.phrase .btn'); const teinte = () => pg.evaluate(() => document.querySelector('#monsite').style.getPropertyValue('--teinte'));
await pg.click('#couleurs button[aria-label="Vert"]'); assert.equal(await teinte(), '#1F6B4F'); await pg.click('#caracteres button:nth-child(2)'); assert.equal(await pg.getAttribute('#monsite', 'data-caractere'), 'chaleureux');
await pg.click('#monsite [data-ressortir]'); assert.equal(await pg.locator('#monsite').isVisible(), false); ok('aperçu : couleur, caractère, puis sortie');
await pg.fill('#metier', '<img src=x onerror=alert(1)>'); assert.equal(await pg.locator('#rue img[src="x"], #monsite img[src="x"]').count(), 0); ok('le texte du visiteur n’est jamais interprété comme du HTML');

// ---------------- la rue : démos, marche, jour et nuit
const demos = await pg.$$eval('#rue [data-demo]', (l) => l.map((a) => [a.getAttribute('href'), a.textContent.trim().length])); assert.equal(demos.length, 6); assert.ok(demos.every(([h, n]) => /^\/demos\/[a-z]+\/$/.test(h) && n > 3), JSON.stringify(demos)); ok('six boutiques, chacune avec son enseigne et son lien');
await pg.click('.f-restaurant'); await pg.waitForSelector('#visite-cadre iframe'); assert.match(await pg.getAttribute('#visite-cadre iframe', 'src'), /demos\/restaurant\//); assert.equal(await pg.getAttribute('#visite-lien', 'href'), '/demos/restaurant/');
await pg.frameLocator('#visite-cadre iframe').locator('h1').waitFor(); await pg.click('#visite [data-ressortir]'); await pg.waitForSelector('#visite-cadre iframe', { state: 'detached', timeout: 5000 }); /* « close » arrive juste après la fermeture */ ok('entrer dans une boutique charge la démo, ressortir la décharge');
await pg.focus('.f-restaurant'); await pg.keyboard.press('Enter'); await pg.waitForSelector('#visite-cadre iframe'); await pg.keyboard.press('Escape'); await pg.waitForSelector('#visite', { state: 'hidden', timeout: 5000 }); ok('démo au clavier : Entrée ouvre, Échap ferme');
await pg.click('[data-aller="1"]'); await attendre(pg, () => document.querySelector('#rue').scrollLeft > 200, 'défilement de la rue'); ok('les flèches font marcher dans la rue');
await pg.locator('#heure').fill('22'); assert.equal(await texte('#heure-txt'), '22 h'); assert.equal(await pg.evaluate(() => document.body.classList.contains('nuit')), true);
await pg.locator('#heure').fill('12'); assert.equal(await pg.evaluate(() => document.body.classList.contains('nuit')), false); ok('le curseur fait tomber la nuit et revenir le jour');

// ---------------- le prix
const total = () => texte('#sim-total'), detail = () => texte('#sim-detail'), taille = (n) => pg.locator('#sim-taille').fill(String(n));
assert.equal(await total(), '590 €'); assert.equal(await detail(), 'Prix ferme.'); ok('prix par défaut : Express 590 €');
await pg.check('#sim-google'); assert.equal(await total(), '740 €'); ok('fiche Google : + 150 €');
await pg.check('#sim-reseaux'); assert.equal(await total(), '830 €'); await pg.check('#sim-photos'); assert.equal(await total(), '790 €'); assert.match(await detail(), /Pack Lancement : 100 € de moins/); ok('les trois options ensemble : Pack Lancement 790 €');
await pg.uncheck('#sim-google'); assert.equal(await total(), '740 €'); await pg.uncheck('#sim-reseaux'); await pg.uncheck('#sim-photos'); ok('décocher une option défait le pack');
await taille(2); assert.equal(await total(), 'dès 990 €'); assert.match(await detail(), /Entre 990 € et 1 190 €/); assert.equal(await pg.isDisabled('#sim-google') && await pg.isChecked('#sim-google'), true); ok('vitrine : dès 990 €, fiche Google et photos comprises');
await taille(5); assert.match(await detail(), /Entre 1 190 € et 1 490 €/); await taille(10); assert.match(await detail(), /Entre 1 490 € et 1 990 €/); assert.equal(await pg.locator('#etages .fen').count(), 10); ok('vitrine : trois tranches, une fenêtre par page');
await taille(1); assert.equal(await total(), '590 €'); assert.equal(await pg.isChecked('#sim-google'), false); ok('retour à une page : les options reprennent leur état');
await pg.check('#sim-vente'); assert.equal(await total(), 'dès 1 490 €'); assert.match(await detail(), /Entre 1 490 € et 1 890 €/); await taille(2); assert.match(await detail(), /Entre 1 890 € et 2 590 €/); await taille(3); assert.equal(await total(), 'dès 2 590 €'); ok('boutique en ligne : trois tranches');
await pg.check('#sim-serenite'); assert.match(await detail(), /Puis 29 € par mois, sans engagement/); ok('hébergement et mises à jour : 29 € par mois');
await pg.uncheck('#sim-vente'); await pg.uncheck('#sim-serenite');
// toute l'offre reste annoncée, sans trace des anciens prix
const corps = await texte('main');
for (const t of [/590 €/, /790 € au lieu de 890 €/, /à partir de 990 €/, /1 490 €/, /29 € par mois/, /59 € avec une heure/, /99 € avec trois heures/, /deux mois offerts/, /50 € de remise/, /50 € de crédit/]) assert.match(corps, t, String(t));
assert.doesNotMatch(plat(await pg.textContent('body')), /550 €|750 €|950 €|400 €|One-Page|non proposée/); ok('offre : toutes les formules, les options et le parrainage sont annoncés, aucun ancien prix');

// ---------------- la demande de devis
await pg.fill('#metier', 'fleuriste'); for (const o of ['google', 'reseaux', 'photos']) await pg.check('#sim-' + o);
await pg.click('#sim-demander'); assert.match(await texte('#resume'), /fleuriste, une page.*790 €/); assert.match(await texte('#appel'), /Voiles du Large/); ok('« Demander ce devis » reprend le métier et le prix');
let envois = 0, statut = 503, recu = null;
await pg.route('**/api/contact', (r) => { envois++; recu = r.request().postDataJSON(); r.fulfill({ status: statut, contentType: 'application/json', body: '{}' }); });
await pg.click('#step-send'); assert.match(await pg.textContent('#err-name'), /nom/); assert.match(await pg.textContent('#err-email'), /e-mail/); assert.match(await pg.textContent('#err-timing'), /délai/); assert.equal(await pg.evaluate(() => document.activeElement.id), 'form-name'); ok('erreurs en ligne, le premier champ fautif reçoit le focus');
await pg.fill('#form-name', 'Léa Martin'); await pg.fill('#form-email', 'lea@@x'); await pg.selectOption('#form-timing', 'Dans le mois'); await pg.click('#step-send'); assert.match(await pg.textContent('#err-email'), /valide/); assert.equal(envois, 0); ok('e-mail invalide refusé, rien n’est envoyé');
await pg.fill('#form-email', 'lea@example.fr'); await pg.fill('#form-message', 'Ouverture en mars.'); await pg.click('#step-send'); await pg.waitForSelector('#form-done:not([hidden])');
assert.match(await pg.textContent('#done-title'), /Merci Léa/); assert.equal(await pg.locator('#done-fallback').isVisible(), true);
const copie = await pg.inputValue('#done-copy'); for (const t of [/Activité : Commerce/, /Besoin : Pack Lancement/, /Léa Martin/, /Mon activité : fleuriste/i, /Ouverture en mars/]) assert.match(copie, t); ok('service indisponible : repli e-mail et message à copier');
statut = 201; await pg.click('#done-restart'); assert.equal(await pg.locator('#contact-form').isVisible(), true); assert.equal(await pg.inputValue('#form-name'), ''); ok('nouvelle demande : le formulaire est vidé');
await pg.fill('#form-name', 'Léa Martin'); await pg.fill('#form-email', 'lea@example.fr'); await pg.selectOption('#form-timing', 'Dès que possible'); await pg.click('#step-send'); await pg.waitForSelector('#form-done:not([hidden])');
assert.equal(await pg.locator('#done-fallback').isVisible(), false); assert.deepEqual([recu.email, recu.service, recu.activity, recu.timing], ['lea@example.fr', 'Pack Lancement', 'Commerce', 'Dès que possible']); assert.match(recu.message, /Voiles du Large[\s\S]*790/); ok('service disponible : demande envoyée à /api/contact avec des valeurs connues du service');
await pg.click('#done-restart'); const avant = envois;
await pg.fill('#form-name', 'Bot'); await pg.fill('#form-email', 'bot@example.fr'); await pg.selectOption('#form-timing', 'Dans le mois'); await pg.evaluate(() => { document.querySelector('input[name=website]').value = 'http://spam'; }); await pg.click('#step-send'); await pg.waitForTimeout(200);
assert.equal(await pg.locator('#form-done').isVisible(), false); assert.equal(envois, avant); ok('champ piège rempli : rien n’est envoyé');
assert.equal(await pg.locator('a[href="https://cal.com/studioglsc/premier-echange"]').count() >= 1, true); ok('rendez-vous : lien Cal.com du premier échange');
await pg.click('#theme-toggle'); assert.equal(await pg.getAttribute('html', 'data-theme'), 'dark'); assert.equal(await texte('#heure-txt'), '22 h'); ok('éteindre la lumière : thème sombre, et la nuit tombe dans la rue');
assert.equal(await pg.locator('.pied a').count() >= 15, true); assert.equal(await pg.locator('#desktop-nav a').count(), 6); ok('pied de page complet, six liens de navigation');
assert.deepEqual(errs, []); ok('aucune erreur JS sur l’accueil');
await home.close();
// une activité jamais précisée reste acceptée par le service
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); pg = await ctx.newPage(); let d = null; await pg.route('**/api/contact', (r) => { d = r.request().postDataJSON(); r.fulfill({ status: 201, body: '{}' }); });
  await pg.goto(base + '/#contact'); await pg.fill('#form-name', 'Ana'); await pg.fill('#form-email', 'ana@example.fr'); await pg.selectOption('#form-timing', 'Je ne suis pas pressé'); await pg.click('#step-send'); await pg.waitForSelector('#form-done:not([hidden])');
  assert.deepEqual([d.activity, d.service, d.message], ['Autre activité', 'Autre demande', '']); ok('formulaire seul, sur téléphone : l’exemple de boulangerie ne part pas dans la demande'); await ctx.close();
}

// ---------------- sous-pages
let ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); pg = await ctx.newPage(); const errs2 = suivreErreurs(pg, /404|net::ERR/);
await pg.goto(base + '/blog/site-rapide-mobile/');
await pg.click('#menu-toggle'); assert.equal(await pg.locator('#mobile-menu').isVisible(), true); assert.equal(await pg.getAttribute('#menu-toggle', 'aria-expanded'), 'true'); ok('sous-page : menu mobile s’ouvre');
assert.equal(await pg.locator('#mobile-menu a[href="/#offres"]').count(), 1); ok('les liens du menu pointent vers l’accueil (/#offres)');
await pg.keyboard.press('Escape'); assert.equal(await pg.locator('#mobile-menu').isVisible(), false); ok('Échap ferme le menu');
await pg.click('#theme-toggle'); await pg.waitForTimeout(300); assert.equal(await pg.getAttribute('html', 'data-theme'), 'dark'); await pg.reload(); assert.equal(await pg.getAttribute('html', 'data-theme'), 'dark'); ok('sous-page : thème sombre, gardé après rechargement');
assert.equal(await pg.locator('main a[href="/blog/"]').count() >= 1, true); ok('retour au journal');
const ld = await pg.$$eval('script[type="application/ld+json"]', (n) => n.map((x) => JSON.parse(x.textContent)['@type'])); assert.ok(ld.includes('Article') && ld.includes('BreadcrumbList')); ok('JSON-LD : ' + ld.join(', '));
await pg.goto(base + '/sites-pour/artisans-btp/'); await pg.click('.vitrines details:nth-of-type(3) summary'); await attendre(pg, () => document.querySelectorAll('.telephone .zone')[2].classList.contains('vue'), 'zone allumée'); assert.equal(await pg.locator('.vitrines details[open]').count(), 1); ok('métier : la ligne ouverte s’allume sur le téléphone');
await pg.goto(base + '/sites-pour/'); await pg.fill('#autre-metier', 'apicultrice'); assert.match(await pg.textContent('#titre-metier'), /apicultrice/); ok('autre métier : le titre reprend les mots du visiteur');
await pg.goto(base + '/demos/'); await pg.click('.enseignes a[href="#btp"]'); assert.equal(await pg.locator('#btp').isVisible(), true); assert.equal(await pg.locator('#restaurant').isVisible(), false); ok('démos : l’enseigne ouvre sa boutique');
await pg.goto(base + '/a-propos/'); await pg.focus('.objet >> nth=2'); await pg.keyboard.press('Enter'); assert.equal(await pg.locator('.explication.vue').count(), 1); assert.equal(await pg.getAttribute('.objet >> nth=2', 'aria-pressed'), 'true'); ok('qui je suis : les objets du comptoir répondent au clavier');
assert.deepEqual(errs2, []); ok('aucune erreur JS sur les sous-pages');
await ctx.close();
// sans JavaScript : tout reste lisible
ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } }); pg = await ctx.newPage();
await pg.goto(base + '/demos/'); assert.equal(await pg.locator('.demo:visible').count(), 6); await pg.goto(base + '/a-propos/'); assert.equal(await pg.locator('.explication:visible').count(), 4); await pg.goto(base + '/'); assert.equal(await pg.locator('#rue [data-demo]:visible').count(), 6); ok('sans JavaScript : démos, textes et liens restent accessibles'); await ctx.close();

// ---------------- film (téléchargeable sur la page de marque)
ctx = await b.newContext(); pg = await ctx.newPage(); await pg.goto(base + '/marque/');
for (const u of ['complet-h.mp4', 'complet-v.mp4', 'court-h.mp4', 'court-v.mp4']) { assert.equal(await pg.locator(`a[href$="studioglsc-${u}"]`).count() >= 1, true, u); const r = await pg.evaluate((x) => fetch('/assets/video/studioglsc-' + x, { method: 'HEAD' }).then((q) => q.status + ' ' + q.headers.get('content-type')), u); assert.match(r, /^200 video\/mp4/, u + ' : ' + r); }
ok('film : les quatre versions sont proposées et présentes'); await ctx.close();

// ---------------- 404 avec suggestion
ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); pg = await ctx.newPage();
await pg.goto(base + '/tarifs-lorient'); await pg.waitForSelector('#nf-search:not([hidden])');
const premier = await pg.locator('#nf-results a').first().textContent(); assert.ok(premier && premier.length > 3); ok('404 : suggestion pour /tarifs-lorient → ' + premier.slice(0, 40));
await pg.fill('#nf-q', 'zzzzqq'); await pg.waitForTimeout(200); assert.match(await pg.textContent('#nf-hint'), /Aucune page/); ok('recherche sans résultat : message');
await pg.fill('#nf-q', 'plombier'); await pg.waitForTimeout(200); assert.match(await pg.locator('#nf-results a').first().getAttribute('href'), /artisans-btp/); await pg.press('#nf-q', 'Enter'); await pg.waitForURL('**/artisans-btp/'); ok('recherche « plombier » puis Entrée → page artisans & BTP');
await ctx.close(); await b.close(); close();
