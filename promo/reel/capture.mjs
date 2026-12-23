// Écrans réels de la démo « restaurant » pour le reel, à l'heure de l'histoire (un vendredi, 19 h 42), avec le parcours de réservation.
//   CHROMIUM_PATH=… node promo/reel/capture.mjs
import { join } from 'node:path';
import { serve, launch, ROOT } from '../../tests/helpers.mjs';
const { base, close } = await serve({ csp: false });
const b = await launch(), dir = join(ROOT, 'promo/reel/img');
const ouvrir = async (path) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, timezoneId: 'Europe/Paris', locale: 'fr-FR' });
  const p = await ctx.newPage(); await p.clock.setFixedTime(new Date('2027-01-15T19:42:00+01:00')); await p.goto(base + path, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '.dm-bar,.m-cta,.fx-top,.fx-toast{display:none!important} html{scroll-behavior:auto!important}' });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < Math.min(H, 5200); y += 380) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(90); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1500); return p;
};
const p = await ouvrir('/demos/restaurant/');
await p.screenshot({ path: join(dir, 'site.jpg'), type: 'jpeg', quality: 90, fullPage: true, clip: { x: 0, y: 0, width: 390, height: 2500 } });
console.log('carte à', await p.evaluate(() => Math.round(document.querySelector('#carte').getBoundingClientRect().top + scrollY)));
await p.evaluate(() => scrollTo(0, document.querySelector('.reserve-card').getBoundingClientRect().top + scrollY - 150)); await p.waitForTimeout(700);
const vue = async (n) => { await p.evaluate(() => { document.activeElement?.blur(); scrollTo(0, document.querySelector('.reserve-card').getBoundingClientRect().top + scrollY - 150); }); await p.waitForTimeout(250); await p.screenshot({ path: join(dir, `${n}.jpg`), type: 'jpeg', quality: 90 }); };
const ou = async (s) => console.log(s, JSON.stringify(await p.locator(s).first().boundingBox()));
await vue('r1'); await ou('#g-plus'); await p.click('#g-plus'); await p.click('#g-plus'); await vue('r2'); await ou('#res-next');
await p.click('#res-next'); await vue('r3'); const h20 = p.locator('.slot', { hasText: /^20 h30/ }).first(); console.log(await p.locator('.slot').allInnerTexts(), await h20.isDisabled(), JSON.stringify(await h20.boundingBox()));
await h20.click(); await vue('r4'); await ou('#res-next'); await p.click('#res-next');
await p.fill('#res-name', 'Léa'); await p.fill('#res-tel', '06 00 00 00 00'); await vue('r5'); await ou('#res-next');
await p.click('#res-next'); await p.waitForTimeout(500); await vue('r6'); console.log(await p.locator('#res-done').innerText());
for (const d of ['coiffeur', 'btp', 'gite']) { const q = await ouvrir(`/demos/${d}/`); await q.screenshot({ path: join(dir, `${d}.jpg`), type: 'jpeg', quality: 88 }); }
await b.close(); close();
