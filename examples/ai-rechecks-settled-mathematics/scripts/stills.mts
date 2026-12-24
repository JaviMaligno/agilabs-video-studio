// Review stills per scene: node scripts/stills.mts [scene ids] -> out/stills/<scene>-<percent>.png
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { TIMELINE } from '../src/timeline.ts';
import { sceneStarts, FPS, sceneFrames } from '../src/timing.ts';
import path from 'node:path';
const { starts } = sceneStarts(TIMELINE);
const want: [string, number][] = [];
TIMELINE.forEach((s, i) => {
  const n = sceneFrames(s), a = starts[i] as number;
  console.log(s.id, a, (n / FPS).toFixed(1), s.beats.join(' '));
  const only = process.argv.slice(2);
  if (only.length && !only.includes(s.id)) return;
  const PICK: Record<string, number[]> = {
    table: [0, 0.1, 0.2, 0.38, 0.43, 0.52, 0.8], bill: [0.05, 0.14, 0.18, 0.3], paper: [0.03, 0.06, 0.08], audit: [0.3, 0.7],
    sign: [0.36], proof: [0.12, 0.24, 0.29, 0.6, 0.85], advice: [0.8, 0.9], outro: [0.7],
  };
  const fr = PICK[s.id] ?? [0.7];
  fr.forEach((f) => want.push([`${s.id}-${Math.round(f * 100)}`, Math.round(a + f * n)]));
});
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const b = await openBrowser('chrome');
const composition = await selectComposition({ serveUrl, id: 'Main-EN-vertical', puppeteerInstance: b });
for (const [n, f] of want) await renderStill({ serveUrl, composition, frame: Math.min(f, composition.durationInFrames - 1), output: `out/stills/${n}.png`, puppeteerInstance: b });
await b.close({ silent: true });
console.log('total', composition.durationInFrames / FPS);
process.exit(0);
