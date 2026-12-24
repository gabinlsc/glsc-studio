// Écrans réels de la démo « coiffeur » pour le reel n° 2, à l'heure de l'histoire (mardi 5 janvier 2027, 9 h 04).
//   CHROMIUM_PATH=… node promo/reel-coiffeur/capture.mjs
import { join } from 'node:path';
import { serve, launch, ROOT } from '../../tests/helpers.mjs';
const { base, close } = await serve({ csp: false }), b = await launch(), dir = join(ROOT, 'promo/reel-coiffeur/img');
const ctx = await b.newContext({ viewport: { width: 390, height: 794 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, timezoneId: 'Europe/Paris', locale: 'fr-FR' });
const p = await ctx.newPage(); p.setDefaultTimeout(5000);
await p.clock.setFixedTime(new Date('2027-01-05T09:04:00+01:00')); await p.goto(base + '/demos/coiffeur/', { waitUntil: 'networkidle' });
await p.addStyleTag({ content: '.dm-bar,.m-cta,.fx-top,.fx-toast{display:none!important} html{scroll-behavior:auto!important}' });
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 380) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(80); }
const aller = (s, dec) => p.evaluate(([q, d]) => scrollTo(0, document.querySelector(q).getBoundingClientRect().top + scrollY - d), [s, dec]);
const vue = async (n, s, dec) => { await p.evaluate(() => document.activeElement?.blur()); await aller(s, dec); await p.waitForTimeout(900); await p.screenshot({ path: join(dir, `${n}.jpg`), type: 'jpeg', quality: 88 }); };
const ou = async (n, l) => { const r = await l.boundingBox(); console.log(n, Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)); };
await vue('accueil', 'body', 0);
const sw = p.locator('.sw-btn');
await vue('teinte1', '#swatches', 90); for (const i of [4, 2]) await ou('teinte ' + i, sw.nth(i));
await sw.nth(4).click(); await vue('teinte2', '#swatches', 90); await sw.nth(2).click(); await vue('teinte3', '#swatches', 90);
await vue('prix1', '#prestations', 40); await ou('accordéon couleur', p.locator('.acc-item button').nth(1)); await p.locator('.acc-item button').nth(1).click(); await vue('prix2', '#prestations', 40);
await vue('horaires', '.foot', 300);
await vue('rdv1', '#rdv-form', 90); const bal = p.locator('#r-presta button').nth(3), jour = p.locator('#r-days button').nth(2);
await ou('balayage', bal); await bal.click(); await vue('rdv1b', '#rdv-form', 90); await ou('jour', jour); await jour.click(); await p.waitForTimeout(200); await vue('rdv2', '#rdv-form', 90);
console.log(await p.locator('#r-times button').evaluateAll((l) => l.map((x) => x.textContent + (x.disabled ? '×' : '✓')).join(' ')));
const h = p.locator('#r-times button:not([disabled])').first(); await ou('heure', h); await h.click(); await vue('rdv3', '#rdv-form', 90);
await p.fill('#r-name', 'Inès'); await p.fill('#r-tel', '06 00 00 00 00'); await vue('rdv4', '#r-name', 260); const ok = p.locator('#rdv-form [type=submit]'); await ou('confirmer', ok); await ok.click(); await vue('rdv5', '#r-done', 200);
console.log(await p.locator('#r-done').innerText()); await b.close(); close();
