// Rendu du reel : 4 pages en parallèle, puis ffmpeg (H.264, 1080 × 1920, 30 i/s).
//   CHROMIUM_PATH=… node promo/reel/render.mjs sortie.mp4 [--audio promo/audio/reel.wav] [--reel reel-coiffeur]     ou     --frames 1,5.5 dossier/
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve, launch } from '../../tests/helpers.mjs';
const args = process.argv.slice(2), reel = args.includes('--reel') ? args[args.indexOf('--reel') + 1] : 'reel', FPS = 30, N = 4, { base, close } = await serve({ csp: false }), b = await launch();
const ouvrir = async () => { const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage(); p.on('pageerror', (e) => console.error('ERREUR PAGE', e.message)); await p.goto(base + `/promo/${reel}/`); await p.waitForFunction(() => window.READY === true); return p; };
const pages = await Promise.all(Array.from({ length: N }, ouvrir)), fixe = args[0] === '--frames';
const total = await pages[0].evaluate(() => window.TOTAL), dir = fixe ? args[2] : mkdtempSync(join(tmpdir(), 'reel-')); mkdirSync(dir, { recursive: true });
const images = fixe ? args[1].split(',').map((t) => [+t, `t${(+t).toFixed(2).padStart(5, '0')}.jpg`]) : Array.from({ length: Math.round(total * FPS) }, (_, i) => [i / FPS, `${String(i).padStart(5, '0')}.jpg`]);
await Promise.all(pages.map(async (p, w) => { for (let i = w; i < images.length; i += N) { await p.evaluate((t) => { window.render(t); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, images[i][0]); await p.screenshot({ path: join(dir, images[i][1]), type: 'jpeg', quality: 95 }); } }));
await b.close(); close();
if (!fixe) { const a = args.indexOf('--audio') > 0 ? args[args.indexOf('--audio') + 1] : null; execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(dir, '%05d.jpg'), ...(a ? ['-i', a] : []), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-movflags', '+faststart', ...(a ? ['-c:a', 'aac', '-b:a', '256k', '-shortest'] : []), args[0]], { stdio: 'inherit' }); rmSync(dir, { recursive: true }); console.log('terminé', args[0]); }
