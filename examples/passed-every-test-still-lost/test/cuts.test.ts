// The two cuts of this video (src/timeline.ts, CUT=b adds chapter 7): every scene they share has
// the same id, props and lines, so the audio takes and the render chunk cache serve both.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const dump = (cut: string) => {
  const code = `const { VIDEOS, CUT } = await import('./src/timeline.ts');
    console.log(JSON.stringify({ CUT, scenes: VIDEOS.en.main.map((s) => ({ id: s.id, anim: s.anim, chapter: s.chapter ?? null, lines: s.lines.map((l) => l.text.en) })) }));`;
  const out = execFileSync(process.execPath, ['--input-type=module', '--no-warnings', '-e', code], {
    env: { ...process.env, CUT: cut },
    encoding: 'utf8',
  });
  return JSON.parse(out.trim().split('\n').at(-1)!) as { CUT: string; scenes: { id: string; anim: unknown; chapter: unknown; lines: string[] }[] };
};

const A_CHAPTERS = [
  'What a world model is',
  'A rulebook and a calculator',
  'The test',
  "The rule quick tests don't see",
  'The mistake that costs nothing',
  'Is it the model, or what it sees?',
  "What I'd do",
];

test('cut A and cut B share every common scene unchanged; B adds only chapter 7', () => {
  const a = dump('a');
  const b = dump('b');
  assert.equal(a.CUT, 'a');
  assert.equal(b.CUT, 'b');
  const onlyB = ['teachit', 'train', 'terminal', 'meters', 'mix', 'price'];
  assert.deepEqual(b.scenes.map((s) => s.id).filter((id) => !a.scenes.some((s) => s.id === id)), onlyB);
  assert.deepEqual(a.scenes.map((s) => s.id), b.scenes.map((s) => s.id).filter((id) => !onlyB.includes(id)));
  for (const s of a.scenes) assert.deepEqual(b.scenes.find((x) => x.id === s.id), s, `scene ${s.id} differs between cuts`);
  const chapters = (c: typeof a) => c.scenes.filter((s) => s.chapter).map((s) => s.chapter);
  assert.deepEqual(chapters(a), A_CHAPTERS);
  assert.deepEqual(chapters(b), [...A_CHAPTERS.slice(0, 6), 'Or teach it the game?', ...A_CHAPTERS.slice(6)]);
});
