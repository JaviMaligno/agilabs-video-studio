// Review stills: node scripts/stills.mts [scene ids] -> out/stills/<scene>-<percent>.png
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { TIMELINE } from '../src/timeline.ts';
import { sceneStarts, FPS, sceneFrames } from '../src/timing.ts';
import path from 'node:path';
const { starts } = sceneStarts(TIMELINE);
const only = process.argv.slice(2);
const PICK: Record<string, number[]> = { opening: [0, 0.3, 0.97], kinds: [0.12, 0.75], lead: [0.04, 0.38, 0.62, 0.85], job: [0.05, 0.3], race: [0.9], moral: [0.68], catch: [0.35, 0.47, 0.55, 0.76, 0.86], result: [0.4, 0.95], more: [0.1, 0.5, 0.95], ask: [0.12, 0.6], outro: [0.7] };
const want: [string, number][] = [];
TIMELINE.forEach((s, i) => {
  const n = sceneFrames(s), a = starts[i] as number;
  console.log(s.id, (a / FPS).toFixed(1), (n / FPS).toFixed(1), s.beats.join(' '));
  if (only.length && !only.includes(s.id)) return;
  for (const f of PICK[s.id] ?? [0.7]) want.push([`${s.id}-${String(Math.round(f * 100)).padStart(2, '0')}`, Math.round(a + f * n)]);
});
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const b = await openBrowser('chrome');
const composition = await selectComposition({ serveUrl, id: 'Main-EN-vertical', puppeteerInstance: b });
for (const [n, f] of want) await renderStill({ serveUrl, composition, frame: Math.min(f, composition.durationInFrames - 1), output: `out/stills/${n}.png`, puppeteerInstance: b });
await b.close({ silent: true });
console.log('total', composition.durationInFrames / FPS);
process.exit(0);
