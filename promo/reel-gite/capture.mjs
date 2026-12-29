// Écrans réels de la démo « gîte » pour le reel n° 4, à l'heure de l'histoire (vendredi 15 janvier 2027, 21 h 36).
//   CHROMIUM_PATH=… node promo/reel-gite/capture.mjs
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { serve, launch, ROOT } from '../../tests/helpers.mjs';
const { base, close } = await serve({ csp: false }), b = await launch(), dir = join(ROOT, 'promo/reel-gite/img'), pts = {};
const p = await (await b.newContext({ viewport: { width: 390, height: 794 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, timezoneId: 'Europe/Paris', locale: 'fr-FR' })).newPage(); p.setDefaultTimeout(5000);
await p.clock.setFixedTime(new Date('2027-01-15T21:36:00+01:00')); await p.goto(base + '/demos/gite/', { waitUntil: 'networkidle' });
await p.addStyleTag({ content: '.dm-bar,.m-cta,.fx-top,.fx-toast{display:none!important} html{scroll-behavior:auto!important}' });
const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 380) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(80); }
const vue = async (n, s, dec) => { await p.evaluate(([q, d]) => { document.activeElement?.blur(); scrollTo(0, document.querySelector(q).getBoundingClientRect().top + scrollY - d); }, [s, dec]); await p.mouse.move(2, 2); await p.waitForTimeout(800); await p.screenshot({ path: join(dir, `${n}.jpg`), type: 'jpeg', quality: 88 }); };
const ou = async (n, l) => { const r = await l.boundingBox(); pts[n] = [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2) + 50]; };
await vue('accueil', 'body', 0); await vue('photos', '#galerie', 95); await vue('equip', '.feat', 90); await vue('tarifs', '#tarifs', 40);
const j = (n) => p.locator(`.day[data-k="202701${n}"]`);
await vue('cal1', '#cal', 90); await ou('arrivee', j(22)); await ou('depart', j(24)); await j(22).click(); await vue('cal2', '#cal', 90); await j(24).click(); await vue('cal3', '#cal', 90);
await vue('sejour', '.se-sum', 90); await ou('demander', p.locator('#s-go')); console.log((await p.locator('#s-box').innerText()).replace(/\n+/g, ' | ')); await p.click('#s-go'); await vue('fait', '.se-sum', 90);
writeFileSync(join(dir, 'points.json'), JSON.stringify(pts)); console.log(pts); await b.close(); close();
