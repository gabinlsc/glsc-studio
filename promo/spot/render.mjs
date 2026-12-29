// Rendu d'un spot vertical : images dessinées dans Chromium, réparties sur plusieurs navigateurs, assemblées par ffmpeg.
//   CHROMIUM_PATH=… node promo/spot/render.mjs sortie.mp4 [--spot fuite|chameau|ouvert|dino] [--audio bande.wav] [--fps 30]
//   CHROMIUM_PATH=… node promo/spot/render.mjs --frames 1,5,9.5 planche.jpg [--spot …]     (images fixes de contrôle)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve, launch } from '../../tests/helpers.mjs';

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; };
const { base, close } = await serve({ csp: false }), dir = mkdtempSync(join(tmpdir(), 'spot-'));
const duree = await (async () => { const b = await launch(), pg = await b.newPage(); pg.on('pageerror', (e) => console.error('ERREUR', e.message)); await pg.goto(base + '/promo/spot/index.html?s=' + opt('spot', 'fuite')); await pg.waitForFunction(() => window.READY === true, null, { timeout: 8000 }); const d = await pg.evaluate(() => window.TOTAL); await b.close(); return d; })();
const fixe = args[0] === '--frames', fps = +opt('fps', 30), OUVRIERS = 4, FLOU = fixe ? 1 : 4;
const instants = fixe ? args[1].split(',').map(Number) : Array.from({ length: duree * fps }, (_, i) => i / fps);
await Promise.all(Array.from({ length: OUVRIERS }, async (_, o) => {
  const b = await launch(), pg = await b.newPage(); pg.on('pageerror', (e) => console.error('ERREUR', e.message));
  await pg.goto(base + '/promo/spot/index.html?s=' + opt('spot', 'fuite')); await pg.waitForFunction(() => window.READY === true);
  for (let i = o; i < instants.length; i += OUVRIERS) writeFileSync(join(dir, String(i).padStart(5, '0') + '.jpg'), Buffer.from(await pg.evaluate(([t, n]) => window.image(t, n), [instants[i], FLOU]), 'base64'));
  await b.close();
}));
close();
if (fixe) { const c = Math.min(instants.length, 7); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(dir, '%05d.jpg'), '-vf', `scale=360:-1,tile=${c}x${Math.ceil(instants.length / c)}:padding=8`, '-frames:v', '1', '-q:v', '3', args[2]]); }
else { const a = opt('audio', ''); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(dir, '%05d.jpg'), ...(a ? ['-i', a] : []), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', ...(a ? ['-c:a', 'aac', '-b:a', '256k', '-shortest'] : []), args[0]]); }
rmSync(dir, { recursive: true, force: true }); console.log('terminé', args[fixe ? 2 : 0]);
