import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as draws from '../src/anim/DrawsByLevel.state.ts';

const SCENARIOS = [
  { beats: [0.2], dur: 9 },
  { beats: [0.3, 4.1], dur: 8 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 }, // late beats
  { beats: [0], dur: 0.5 }, // very short
  { beats: [0.2], dur: 20 },
];
const PROPS: draws.DrawsByLevelProps[] = [
  ...draws.MODES.map((mode) => ({ mode })),
  { mode: 'beginners', at: [0.5, 2, 6] },
  { mode: 'climb', at: [undefined, 3, 4] },
  { mode: 'rule', at: [NaN, 50, -2] },
  { mode: 'x' as never },
];

const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    assert.ok(value >= 0 && value <= 1, `${path} = ${value} is outside [0, 1]`);
  } else if (Array.isArray(value)) value.forEach((v, i) => check(v, `${path}[${i}]`));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
};

test('DrawsByLevel is total: finite, in [0, 1], in every mode and timing', () => {
  for (const p of PROPS)
    for (const { beats, dur } of SCENARIOS)
      for (const t of [-1, 0, ...beats, dur / 3, dur / 2, dur - 0.01, dur, dur + 3, NaN])
        check(draws.frameState(p, t, beats, dur), `${p.mode}@t=${t},dur=${dur}`);
});

test('beginners: nothing before the first beat; quick game, bar, then the blunder; end state', () => {
  const beats = [0.2];
  const dur = 9;
  const at = (t: number) => draws.frameState({ mode: 'beginners' }, t, beats, dur);
  const s0 = at(0.1);
  assert.equal(s0.frame, 0);
  assert.equal(s0.inset.show, 0);
  assert.ok(s0.bars.every((b) => b.grow === 0));
  const mid = at(2);
  assert.ok(mid.inset.moves[0] > 0.99 && mid.inset.blunder === 0, 'moves before the blunder');
  const end = at(dur);
  assert.equal(end.inset.blunder, 1);
  assert.equal(end.inset.collapse, 1);
  assert.equal(end.bars[0].grow, 1);
  assert.equal(end.label.beginners, 1);
  assert.ok(end.bars.slice(1).every((b) => b.grow === 0), 'only the beginners bar');
  assert.equal(end.label.top, 0);
});

test('beginners: the blunder lands on its anchor', () => {
  const s = (t: number) => draws.frameState({ mode: 'beginners', at: [0.2, 2, 5] }, t, [0.2], 9);
  assert.equal(s(4.99).inset.blunder, 0);
  assert.ok(s(5.2).inset.blunder > 0);
});

test('climb: starts where beginners ended; bars step up in order; top label and half line at the end', () => {
  const beats = [0.2];
  const dur = 8;
  const at = (t: number) => draws.frameState({ mode: 'climb' }, t, beats, dur);
  const s0 = at(0);
  assert.equal(s0.bars[0].grow, 1);
  assert.equal(s0.label.beginners, 1);
  assert.ok(s0.bars.slice(1).every((b) => b.grow === 0));
  for (let t = 0; t <= dur; t += 0.1) {
    const g = at(t).bars.map((b) => b.grow);
    for (let i = 2; i < g.length; i++) assert.ok(g[i] <= g[i - 1] + 1e-9, `bar ${i} ahead of bar ${i - 1} at t=${t}`);
  }
  const end = at(dur);
  assert.ok(end.bars.every((b) => b.grow === 1));
  assert.equal(end.label.top, 1);
  assert.equal(end.half, 1);
  assert.equal(end.inset.show, 0);
});

test('rule: starts where climb ended; the line lights only after it is written; end state', () => {
  const beats = [0.2];
  const dur = 8;
  const at = (t: number) => draws.frameState({ mode: 'rule' }, t, beats, dur);
  const climbEnd = draws.frameState({ mode: 'climb' }, 99, beats, dur);
  const s0 = at(0);
  assert.deepEqual(s0.bars, climbEnd.bars);
  assert.equal(s0.half, 1);
  assert.equal(s0.rule.notebook, 0);
  for (let t = 0; t <= dur; t += 0.1) {
    const r = at(t).rule;
    if (r.light > 0) assert.equal(r.write, 1, `lit before written at t=${t}`);
  }
  const end = at(dur);
  assert.deepEqual(end.rule, { notebook: 1, write: 1, dim: 1, light: 1, link: 1 });
});

test('only the top bar is a measured value (~60%), and draws rise with level', () => {
  assert.equal(draws.BARS.at(-1)!.share, 0.6);
  for (let i = 1; i < draws.BARS.length; i++) assert.ok(draws.BARS[i].share > draws.BARS[i - 1].share);
});
