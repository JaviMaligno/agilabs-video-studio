// Half-size stills of the vertical EN cut at the given frames: node scripts/stills.mjs 0 150 300
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), enableCaching: false });
const composition = await selectComposition({ serveUrl, id: 'Main-EN-vertical', timeoutInMilliseconds: 180000 });
for (const f of frames) {
  await renderStill({ composition, serveUrl, output: `out/${process.env.STILLS_DIR ?? "stills"}/f${String(f).padStart(4, '0')}.jpg`, frame: f, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5, timeoutInMilliseconds: 180000 });
  console.log('still', f);
}
