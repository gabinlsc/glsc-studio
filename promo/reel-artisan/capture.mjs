// Écrans du site « concept » du plombier (site/) et position des boutons touchés dans le reel n° 3.
//   CHROMIUM_PATH=… node promo/reel-artisan/capture.mjs
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { serve, launch, ROOT } from '../../tests/helpers.mjs';
const { base, close } = await serve({ csp: false }), b = await launch(), dir = join(ROOT, 'promo/reel-artisan/img'), pts = {};
const p = await (await b.newContext({ viewport: { width: 390, height: 794 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR' })).newPage(); p.setDefaultTimeout(5000);
p.on('pageerror', (e) => console.error('ERREUR PAGE', e.message)); await p.goto(base + '/promo/reel-artisan/site/', { waitUntil: 'networkidle' }); await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
const vue = async (n, s, dec = 62) => { await p.evaluate(([q, d]) => { document.activeElement?.blur(); scrollTo(0, document.querySelector(q).getBoundingClientRect().top + scrollY - d); }, [s, dec]); await p.waitForTimeout(150); await p.screenshot({ path: join(dir, `${n}.jpg`), type: 'jpeg', quality: 88 }); };
const ou = async (n, l) => { const r = await l.boundingBox(); pts[n] = [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2) + 50]; };
await vue('accueil', 'body', 0); await ou('appeler', p.locator('#appeler')); await vue('tarifs', '#tarifs');
await vue('zone1', '#zone'); const v = p.locator('#villes button').nth(1); await ou('ville', v); await v.click(); await vue('zone2', '#zone'); await vue('avis', '#avis');
await vue('devis1', '#devis'); await p.fill('#nom', 'Tom'); await p.fill('#tel', '06 00 00 00 00'); await p.fill('#msg', 'Fuite sous l’évier, à Ploemeur.'); await vue('devis2', '#devis');
writeFileSync(join(dir, 'points.json'), JSON.stringify(pts)); console.log(pts); await b.close(); close();
