// Vitrines des démos (accueil et /demos/) : ordinateur 960×600 et téléphone 390×2532 (trois écrans, que l'accueil fait défiler), prises dans Chromium puis converties en webp.
//   CHROMIUM_PATH=… node tools/build-demo-thumbs.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve, launch, ROOT } from '../tests/helpers.mjs';

// webp le plus beau possible sous 66 Ko (limite de tools/check-budget.mjs : 70 Ko)
const REDUIRE = 'import sys,os;from PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB")\nif len(sys.argv)>3: im=im.resize((int(sys.argv[3]),int(sys.argv[4])),Image.LANCZOS)\nfor q in range(80,30,-4):\n  im.save(sys.argv[2],"WEBP",quality=q,method=6)\n  if os.path.getsize(sys.argv[2])<66000: break';
const SLUGS = ['restaurant', 'coiffeur', 'photographe', 'gite', 'club', 'btp'];
const tmp = mkdtempSync(join(tmpdir(), 'thumbs-'));
const { base, close } = await serve({ csp: false });
const b = await launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
for (const s of SLUGS) {
  await pg.goto(`${base}/demos/${s}/`, { waitUntil: 'networkidle' });
  await pg.addStyleTag({ content: '.dm-bar{display:none!important}' });
  await pg.waitForTimeout(700);
  await pg.screenshot({ path: join(tmp, `${s}.png`), clip: { x: 0, y: 0, width: 1440, height: 900 } });
  execFileSync('python3', ['-I', '-c', REDUIRE, join(tmp, `${s}.png`), join(ROOT, `assets/img/demo-${s}.webp`), '960', '600']);
  await pg.setViewportSize({ width: 390, height: 844 }); await pg.evaluate(async () => { for (let y = 0; y < 3200; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }); await pg.waitForTimeout(400);
  await pg.screenshot({ path: join(tmp, `${s}-m.png`), fullPage: true, clip: { x: 0, y: 0, width: 390, height: 2532 } });
  execFileSync('python3', ['-I', '-c', REDUIRE, join(tmp, `${s}-m.png`), join(ROOT, `assets/img/demo-${s}-mobile.webp`)]);
  await pg.setViewportSize({ width: 1440, height: 900 });
  console.log(`demo-${s}.webp, demo-${s}-mobile.webp`);
}
await b.close(); close(); rmSync(tmp, { recursive: true, force: true });
