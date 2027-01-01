// Kit de marque : SVG (python), PNG (Chromium), archive .zip (python).
//   CHROMIUM_PATH=… node tools/build-brand.mjs            # tout le kit (Python, fonttools, police Inter)
//   CHROMIUM_PATH=… node tools/build-brand.mjs partage    # seulement l'image de partage, après un changement de prix
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, ROOT } from '../tests/helpers.mjs';
import { T } from './content/offres.mjs';

const OUT = join(ROOT, 'assets/brand');
const py = (...a) => execFileSync('python3', ['-I', join(ROOT, 'tools/build-brand.py'), ...a], { stdio: 'inherit' });
const PARTAGE = process.argv[2] === 'partage';
if (!PARTAGE) py('svg');
const svg = (n) => readFileSync(join(OUT, n), 'utf8').replace(/ width="[\d.]+" height="[\d.]+"/, ' width="100%" height="100%"');
const LOGO_W = parseFloat(readFileSync(join(OUT, '.logo-width'), 'utf8'));

const b = await launch(); const ctx = await b.newContext({ deviceScaleFactor: 1 });
async function shot(name, w, h, html, transparent = true) {
  const pg = await ctx.newPage(); await pg.setViewportSize({ width: w, height: h });
  await pg.setContent(`<!doctype html><meta charset=utf-8><style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:transparent}svg{display:block}</style>${html}`);
  await pg.screenshot({ path: join(OUT, name), omitBackground: transparent, clip: { x: 0, y: 0, width: w, height: h } }); await pg.close(); console.log(name);
}
if (!PARTAGE) {
for (const s of [1024, 512, 180]) await shot(`studioglsc-monogramme-${s}.png`, s, s, `<div style="width:${s}px;height:${s}px">${svg('studioglsc-monogramme.svg')}</div>`);
const lw = 2400, lh = Math.round(lw * 64 / LOGO_W);
await shot('studioglsc-logo-2400.png', lw, lh, `<div style="width:${lw}px;height:${lh}px">${svg('studioglsc-logo.svg')}</div>`);
await shot('studioglsc-logo-fond-sombre-2400.png', lw, lh, `<div style="width:${lw}px;height:${lh}px">${svg('studioglsc-logo-fond-sombre.svg')}</div>`);
// avatar carré (les réseaux sociaux le recadrent en rond : le G reste dans la zone sûre)
await shot('studioglsc-avatar-1080.png', 1080, 1080, `<div style="width:1080px;height:1080px;background:#2447D6;display:grid;place-items:center"><div style="width:560px;height:620px">${svg('studioglsc-lettre-blanc.svg')}</div></div>`, false);
// bannière 1500 × 500
await shot('studioglsc-banniere-1500x500.png', 1500, 500, `<div style="width:1500px;height:500px;background:#0B1220;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:50px 50px;position:relative;overflow:hidden"><div style="position:absolute;right:-180px;top:-260px;width:760px;height:760px;border-radius:50%;background:radial-gradient(closest-side,rgba(36,71,214,.75),transparent)"></div><div style="position:absolute;left:120px;top:100px;width:${Math.round(900 * 1)}px;height:${Math.round(900 * 64 / LOGO_W)}px">${svg('studioglsc-logo-fond-sombre.svg')}</div><div style="position:absolute;left:124px;top:352px;font:600 30px/1.2 system-ui,sans-serif;color:#ffffff;letter-spacing:.01em">Sites vitrines clairs et rapides · Bretagne</div></div>`, false);
}
// image de partage 1200 × 630 (le prix vient de tools/content/offres.mjs)
{
  const { writeFileSync, mkdtempSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const dir = mkdtempSync(join(tmpdir(), 'og-')); const f = (n) => 'file://' + join(ROOT, 'assets/fonts', n);
  const html = `<!doctype html><meta charset=utf-8><style>
  @font-face{font-family:Inter;font-weight:400;src:url(${f('inter-400.woff2')})}@font-face{font-family:Inter;font-weight:600;src:url(${f('inter-600.woff2')})}@font-face{font-family:ID;font-weight:700;src:url(${f('inter-display-700.woff2')})}
  html,body{margin:0;width:1200px;height:630px;overflow:hidden}body{background:#dfe8ff;font-family:Inter;color:#0b1220;position:relative}
  .brand{position:absolute;left:72px;top:60px;display:flex;align-items:center;gap:16px;font:700 36px/1 ID;letter-spacing:-.03em}.brand svg{width:60px;height:60px}.brand b{color:#2447d6}
  h1{position:absolute;left:72px;top:160px;margin:0;font:700 84px/1.02 ID;letter-spacing:-.035em}
  .prix{position:absolute;left:72px;top:428px;font:600 44px/1 Inter}.prix small{display:block;margin-top:14px;font:600 32px/1 Inter}.prix b{color:#2447d6;font:700 122px/1 ID;letter-spacing:-.045em}
  .tel{position:absolute;width:236px;height:511px;border:8px solid #0b1220;border-radius:38px;overflow:hidden;box-shadow:0 24px 50px -14px rgba(27,55,176,.45)}.tel img{display:block;width:100%}.t0{left:660px;top:84px}.t1{left:926px;top:36px}
  </style><div class=brand>${readFileSync(join(OUT, 'studioglsc-monogramme.svg'), 'utf8').replace(/ width="[\d.]+" height="[\d.]+"/, '')}<span>Studio<b>GLSC</b></span></div>
  <h1>Création<br>de sites<br>internet</h1><div class=prix><b>${T.site}</b> par mois<br><small>Un an minimum</small></div>${['btp', 'coiffeur'].map((d, i) => `<div class="tel t${i}"><img src="file://${join(ROOT, `assets/img/demo-${d}-mobile.webp`)}" alt=""></div>`).join('')}`;
  writeFileSync(join(dir, 'og.html'), html);
  const pg = await ctx.newPage(); await pg.setViewportSize({ width: 1200, height: 630 }); await pg.goto('file://' + join(dir, 'og.html')); await pg.waitForTimeout(400);
  await pg.screenshot({ path: join(ROOT, 'assets/img/og.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } }); 
  // une palette réduite divise le poids par quatre : la plus riche qui tienne sous 68 Ko (limite de tools/check-budget.mjs : 70 Ko) ; nécessite Pillow
  execFileSync('python3', ['-I', '-c', 'import sys, os; from PIL import Image\np = sys.argv[1]; im = Image.open(p).convert("RGB")\nfor n in (128, 96, 80, 64, 48):\n  im.quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(p, optimize=True)\n  if os.path.getsize(p) < 68000: break', join(ROOT, 'assets/img/og.png')]);
  console.log('og.png');
}
await b.close();
if (!PARTAGE) py('zip');
