// Stills of the landscape (or vertical) cut at given frames, bundling once:
//   CUT=b node scripts/stills.mjs out/stills 120 456 ...   (add --vertical for the 9:16 cut)
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { at } from './lib.mjs';

const args = process.argv.slice(2);
const vertical = args.includes('--vertical');
const [dir, ...frames] = args.filter((a) => a && !a.startsWith('--'));
if (process.env.CUT) process.env.REMOTION_CUT = process.env.CUT;
fs.mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: at('src', 'index.ts'), envVariables: process.env.CUT ? { REMOTION_CUT: process.env.CUT } : {} });
const id = `Main-EN-${vertical ? 'vertical' : 'landscape'}`;
const composition = await selectComposition({ serveUrl, id, envVariables: process.env.CUT ? { REMOTION_CUT: process.env.CUT } : {} });
for (const f of frames) {
  const output = path.join(dir, `f${String(f).padStart(5, '0')}.png`);
  await renderStill({ composition, serveUrl, output, frame: Number(f), envVariables: process.env.CUT ? { REMOTION_CUT: process.env.CUT } : {} });
  console.log(output);
}
