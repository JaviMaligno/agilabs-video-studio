// node scripts/stills-local.mjs t1,t2,... [scale]  -> out/stills/<t>.jpg (one bundle, one browser)
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import { sceneStarts, FPS } from '../src/timing.ts';
import { TIMELINE } from '../src/timeline.ts';
const starts = sceneStarts(TIMELINE).starts.map((f) => +(f / FPS).toFixed(2));
TIMELINE.forEach((s, i) => console.log(s.id, starts[i], s.lines.map((l) => +(starts[i] + l.start).toFixed(1)).join(' ')));
const ts = (process.argv[2] ?? '').split(',').filter(Boolean).map(Number);
if (ts.length) {
  fs.mkdirSync('out/stills', { recursive: true });
  const reuse = process.argv[4] === 'reuse' && fs.existsSync('out/bundle/index.html');
  const serveUrl = reuse ? path.resolve('out/bundle') : await bundle({ entryPoint: path.resolve('src/index.ts'), outDir: path.resolve('out/bundle') });
  const browser = await openBrowser('chrome');
  const composition = await selectComposition({ serveUrl, id: 'Main-EN-vertical', puppeteerInstance: browser, timeoutInMilliseconds: 120000 });
  console.log('dur', composition.durationInFrames / FPS);
  for (const t of ts) await renderStill({ timeoutInMilliseconds: 120000, serveUrl, composition, puppeteerInstance: browser, frame: Math.min(composition.durationInFrames - 1, Math.round(t * FPS)), scale: Number(process.argv[3] ?? 0.35), imageFormat: 'jpeg', output: `out/stills/${t.toFixed(2).padStart(6, '0')}.jpg` });
  await browser.close({ silent: true });
}
