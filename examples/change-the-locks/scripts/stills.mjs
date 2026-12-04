// Stills for checking by eye: one per scene once its last step has played, plus one every ~3 s.
// Usage: node scripts/stills.mjs [frame ...]   (no frames: the default set)  -> out/stills/fNNNN.png
// Bundles once and renders every still from the same bundle.
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const root = path.resolve(import.meta.dirname, '..');
const { VIDEOS } = await import('../src/timeline.ts');
const { FPS, SCENE_TRANSITION, sceneFrames, sceneStarts } = await import('../src/timing.ts');
const scenes = VIDEOS.en.main;
const { starts, total } = sceneStarts(scenes);

let frames = process.argv.slice(2).map(Number).filter(Number.isFinite);
const names = new Map();
if (!frames.length) {
  for (let f = 0; f < total; f += 90) frames.push(f);
  scenes.forEach((s, i) => {
    const end = starts[i] + sceneFrames(s) - SCENE_TRANSITION - 2;
    frames.push(end);
    names.set(end, `end-${s.id}`);
    s.lines.forEach((l) => frames.push(starts[i] + Math.round((l.start + l.dur) * FPS)));
  });
  frames.push(0, 15);
}
frames = [...new Set(frames.map((f) => Math.min(total - 1, Math.max(0, Math.round(f)))))].sort((a, b) => a - b);

const out = path.join(root, 'out', 'stills');
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(root, 'src', 'index.ts'), publicDir: path.join(root, 'public') });
const composition = await selectComposition({ serveUrl, id: 'Main-EN-vertical', timeoutInMilliseconds: 120000 });
for (const frame of frames) {
  const k = scenes.findLastIndex((_, i) => starts[i] <= frame);
  const tag = names.get(frame) ?? scenes[k].id;
  const file = path.join(out, `f${String(frame).padStart(4, '0')}-${tag}.png`);
  await renderStill({ composition, serveUrl, frame, output: file, timeoutInMilliseconds: 120000 });
  console.log(`${file}  t=${(frame / FPS).toFixed(2)} s  scene ${scenes[k].id} +${((frame - starts[k]) / FPS).toFixed(2)} s`);
}
