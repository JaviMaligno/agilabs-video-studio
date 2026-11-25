// Renders a list of landscape stills with one bundle: node scripts/stills-local.mjs <outDir> <frame>...
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
const [out, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const comp = await selectComposition({ serveUrl, id: 'Main-EN-landscape' });
for (const f of frames) {
  await renderStill({ serveUrl, composition: comp, frame: Number(f), output: path.join(out, `f${String(f).padStart(5, '0')}.png`) });
  console.log('still', f);
}
