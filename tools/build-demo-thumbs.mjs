// Vitrines des démos (accueil et /demos/) : ordinateur 960×600 et téléphone 390×844, prises dans Chromium puis converties en webp.
//   CHROMIUM_PATH=… node tools/build-demo-thumbs.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve, launch, ROOT } from '../tests/helpers.mjs';

const SLUGS = ['restaurant', 'coiffeur', 'photographe', 'gite', 'club', 'btp'];
const tmp = mkdtempSync(join(tmpdir(), 'thumbs-'));
const { base, close } = await serve({ csp: false });
const b = await launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
for (const s of SLUGS) {
  await pg.goto(`${base}/demos/${s}/`);
  await pg.addStyleTag({ content: '.dm-bar{display:none!important}' });
  await pg.waitForTimeout(700);
  await pg.screenshot({ path: join(tmp, `${s}.png`), clip: { x: 0, y: 0, width: 1440, height: 900 } });
  execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGB").resize((960,600),Image.LANCZOS);im.save(sys.argv[2],"WEBP",quality=80,method=6)', join(tmp, `${s}.png`), join(ROOT, `assets/img/demo-${s}.webp`)]);
  await pg.setViewportSize({ width: 390, height: 844 }); await pg.waitForTimeout(400);
  await pg.screenshot({ path: join(tmp, `${s}-m.png`) });
  execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],"WEBP",quality=80,method=6)', join(tmp, `${s}-m.png`), join(ROOT, `assets/img/demo-${s}-mobile.webp`)]);
  await pg.setViewportSize({ width: 1440, height: 900 });
  console.log(`demo-${s}.webp, demo-${s}-mobile.webp`);
}
await b.close(); close(); rmSync(tmp, { recursive: true, force: true });
