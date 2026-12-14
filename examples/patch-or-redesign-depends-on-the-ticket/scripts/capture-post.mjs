// Usage: node scripts/capture-post.mjs <outDir> <viewportWidth> [postUrl]   (needs playwright: installed here, or PLAYWRIGHT_MODULE=<dir of a project that has it>)
//
// Captures the cited LinkedIn post as shown (never retyped): public page, no login, narrow viewport
// at 3x so the text wraps onto more lines and stays sharp. Only page chrome is removed from the DOM
// (sign-in modal, alerts, cookie banner, header, nav); no text is edited. Writes
// <outDir>/tokarev-narrow.png, cropped to the header (photo, name, time) and the two paragraphs, and
// <outDir>/tokarev-narrow.json with the source URL, the crop and the line boxes of the two marked
// sentences (Range.getClientRects), as fractions of the image. Copy those boxes into POST_HI
// (src/anim/napkin.tsx) and the image size into POST. public/post/ is gitignored.
// Without a URL argument it reuses the `source` of an existing <outDir>/tokarev-narrow.json.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const [outDir, widthArg, urlArg] = process.argv.slice(2);
if (!outDir || !widthArg) {
  console.error('usage: node scripts/capture-post.mjs <outDir> <viewportWidth> [postUrl]');
  process.exit(2);
}
const jsonPath = path.join(outDir, 'tokarev-narrow.json');
const url = urlArg ?? (fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, 'utf8')).source : undefined);
if (!url) {
  console.error(`no post URL: pass it as the third argument (no ${jsonPath} to reuse)`);
  process.exit(2);
}

const loadPlaywright = async () => {
  if (process.env.PLAYWRIGHT_MODULE) return createRequire(path.join(path.resolve(process.env.PLAYWRIGHT_MODULE), 'package.json'))('playwright');
  try {
    return await import('playwright');
  } catch {
    console.error('playwright is not installed here: npm i --no-save playwright, or set PLAYWRIGHT_MODULE');
    process.exit(2);
  }
};
const { chromium } = await loadPlaywright();

const SCALE = 3;
const MARKS = {
  step: 'AI coding agents are very poor at taking a step back.',
  patch: 'Agents patch the single case instead.',
};
// margins around the text, in CSS px: sides, above the header, below the last marked line
const PAD = { side: 8, top: 9, bottom: 14 };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +widthArg, height: 2000 }, deviceScaleFactor: SCALE, locale: 'en-GB' });
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(6000);
await page.evaluate(() => {
  const chrome = [
    '#artdeco-global-alert-container', '.artdeco-global-alert', '[class*="cookie"]', '.contextual-sign-in-modal',
    '[class*="sign-in-modal"]', '.modal', '[role="dialog"]', 'header', 'nav', '.top-level-modal-container',
    '.base-contextual-sign-in-modal', '.cta-modal',
  ];
  for (const sel of chrome) document.querySelectorAll(sel).forEach((e) => e.remove());
  document.body.style.overflow = 'auto';
  window.scrollTo(0, 0);
});
await page.waitForTimeout(800);

const info = await page.evaluate((marks) => {
  const R = (b) => ({ x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height });
  const head = document.querySelector('[data-test-id="main-feed-activity-card__entity-lockup"]');
  const body = document.querySelector('[data-test-id="main-feed-activity-card__commentary"]') ?? document.querySelector('.attributed-text-segment-list__content');
  if (!head || !body) return null;
  const rangeRects = (needle) => {
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let full = '';
    while (walker.nextNode()) {
      nodes.push([walker.currentNode, full.length]);
      full += walker.currentNode.data;
    }
    const i = full.indexOf(needle);
    if (i < 0) return null;
    const locate = (k) => {
      for (let j = nodes.length - 1; j >= 0; j--) if (nodes[j][1] <= k) return [nodes[j][0], k - nodes[j][1]];
    };
    const r = document.createRange();
    r.setStart(...locate(i));
    r.setEnd(...locate(i + needle.length));
    return [...r.getClientRects()].map(R);
  };
  return { head: R(head.getBoundingClientRect()), body: R(body.getBoundingClientRect()), step: rangeRects(marks.step), patch: rangeRects(marks.patch) };
}, MARKS);
if (!info || !info.step || !info.patch) {
  await browser.close();
  console.error('post header, text or a marked sentence not found on the page');
  process.exit(1);
}

// one box per line (a sentence's rects on the same line merged; trailing-space slivers dropped)
const lineBoxes = (rects) => {
  const byLine = new Map();
  for (const r of rects.filter((r) => r.w > 5)) {
    const k = Math.round(r.y);
    const a = byLine.get(k) ?? [r.x, r.y, r.x + r.w, r.y + r.h];
    byLine.set(k, [Math.min(a[0], r.x), a[1], Math.max(a[2], r.x + r.w), a[3]]);
  }
  return [...byLine.keys()].sort((a, b) => a - b).map((k) => byLine.get(k));
};
const step = lineBoxes(info.step);
const patch = lineBoxes(info.patch);
const bottom = Math.max(...patch.map((b) => b[3]));
const crop = {
  x: Math.round(info.body.x - PAD.side),
  y: Math.round(info.head.y - PAD.top),
  w: Math.round(info.body.w + 2 * PAD.side),
  h: Math.round(bottom + PAD.bottom - (info.head.y - PAD.top)),
};
const frac = ([x0, y0, x1, y1]) =>
  [(x0 - crop.x) / crop.w, (y0 - crop.y) / crop.h, (x1 - crop.x) / crop.w, (y1 - crop.y) / crop.h].map((v) => +v.toFixed(4));

fs.mkdirSync(outDir, { recursive: true });
await page.screenshot({ path: path.join(outDir, 'tokarev-narrow.png'), clip: { x: crop.x, y: crop.y, width: crop.w, height: crop.h }, fullPage: true });
await browser.close();

const out = {
  source: url,
  viewport: +widthArg,
  deviceScaleFactor: SCALE,
  cropCss: crop,
  w: crop.w * SCALE,
  h: crop.h * SCALE,
  note: 'Line boxes of the two marked sentences (Range.getClientRects at capture time), as fractions of the crop: x0,y0,x1,y1.',
  step: step.map(frac),
  patch: patch.map(frac),
};
fs.writeFileSync(jsonPath, JSON.stringify(out, null, 1));
console.log(`${path.join(outDir, 'tokarev-narrow.png')}: ${out.w}x${out.h}`);
console.log(JSON.stringify({ step: out.step, patch: out.patch }));
