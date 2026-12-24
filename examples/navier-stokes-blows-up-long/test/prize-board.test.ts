import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOXES, CANDIDATES, frameState, type PrizeBoardProps, type PrizeBoardState } from '../src/anim/PrizeBoard.state.ts';

const MODES: PrizeBoardProps[] = [
  { mode: 'glass' },
  { mode: 'glass', from: 'rules' },
  { mode: 'rules' },
  { mode: 'rules', at: [3, 4, 5, 6, 8] },
  { mode: 'four' },
  { mode: 'all' },
  { mode: 'all', at: [0.5, 2] },
];

const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6, 4, 5.5], dur: 8 },
  { beats: [1], dur: 12 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [1, 4, 8, 12, 16], dur: 20 },
];

/** Every number finite and, except the clock T, within [0, 1]. */
const check = (s: PrizeBoardState, where: string) => {
  for (const [k, v] of Object.entries(s)) {
    const vals = Array.isArray(v) ? v : [v];
    for (const x of vals) {
      assert.ok(Number.isFinite(x), `${where}: ${k} = ${x}`);
      if (k !== 'T') assert.ok(x >= 0 && x <= 1, `${where}: ${k} = ${x} outside [0, 1]`);
    }
  }
};

test('PrizeBoard is total in every mode', () => {
  for (const p of MODES) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2, NaN]) {
        check(frameState(p, t, beats, dur), `${JSON.stringify(p)} t=${t} dur=${dur} beats=[${beats}]`);
      }
    }
  }
});

test('labels on screen match the script', () => {
  assert.deepEqual(BOXES, ['published', 'two years', 'accepted']);
  assert.deepEqual(CANDIDATES.map((c) => c.name.join(' ')), ['OpenAI', 'Córdoba & Martínez-Zoroa', 'Alpöge & Buckmaster', 'nobody yet']);
  assert.equal(CANDIDATES[0].note.join(' '), 'full proof + Lean');
  assert.equal(CANDIDATES[1].note.join(' '), 'the route');
  assert.equal(CANDIDATES[3].note.join(' '), 'the fluid nobody pushes');
});

test('glass: medal centred and locked by the end; from rules it slides back and the boxes wipe', () => {
  const end = frameState({ mode: 'glass' }, 4, [1], 4);
  assert.equal(end.toLeft, 0);
  assert.equal(end.lock, 1);
  assert.equal(end.caseIn, 1);
  const start = frameState({ mode: 'glass', from: 'rules' }, 0, [0.3], 3);
  assert.equal(start.toLeft, 1);
  assert.deepEqual(start.draw, [1, 1, 1]);
  assert.equal(start.badge, 1);
  const back = frameState({ mode: 'glass', from: 'rules' }, 3, [0.3], 3);
  assert.equal(back.toLeft, 0);
  assert.deepEqual(back.draw, [0, 0, 0]);
});

test('rules: boxes named in order, Lean ticks the first only, nothing ticks the third', () => {
  const beats = [0.2];
  const dur = 12;
  const pre = frameState({ mode: 'rules' }, 0, beats, dur);
  assert.deepEqual(pre.label, [0, 0, 0]);
  assert.equal(pre.badge, 0);
  const mid = frameState({ mode: 'rules' }, 0.2 + 0.5 * (dur - 1), beats, dur);
  assert.ok(mid.label[0] > 0.9 && mid.label[1] > 0.5 && mid.badge === 0, JSON.stringify(mid));
  const end = frameState({ mode: 'rules' }, dur, beats, dur);
  assert.equal(end.toLeft, 1);
  assert.deepEqual(end.label, [1, 1, 1]);
  assert.equal(end.badge, 1);
  assert.equal(end.tick, 1);
  // The override pins the moments.
  const pinned = frameState({ mode: 'rules', at: [3, 4, 5, 6, 8] }, 5.1, beats, dur);
  assert.ok(pinned.label[0] === 1 && pinned.label[1] === 1 && pinned.label[2] < 1 && pinned.badge === 0);
});

test('four: pedestals rise on line 1, candidate i fills on line i+1, the spotlight moves on', () => {
  const beats = [1, 4, 8, 12, 16];
  const dur = 20;
  const s0 = frameState({ mode: 'four' }, 0.9, beats, dur);
  assert.equal(s0.rise, 0);
  assert.deepEqual(s0.fill, [0, 0, 0, 0]);
  const s1 = frameState({ mode: 'four' }, 3.9, beats, dur);
  assert.equal(s1.rise, 1);
  assert.deepEqual(s1.fill, [0, 0, 0, 0]);
  const s2 = frameState({ mode: 'four' }, 7.9, beats, dur);
  assert.deepEqual(s2.fill, [1, 0, 0, 0]);
  assert.equal(s2.light[0], 1);
  const s3 = frameState({ mode: 'four' }, 11.9, beats, dur);
  assert.deepEqual(s3.fill, [1, 1, 0, 0]);
  assert.equal(s3.light[0], 0);
  assert.equal(s3.light[1], 1);
  const end = frameState({ mode: 'four' }, dur, beats, dur);
  assert.deepEqual(end.fill, [1, 1, 1, 1]);
  assert.deepEqual(end.light, [0, 0, 0, 1]);
  assert.equal(end.toTop, 1);
});

test('all: every pedestal filled; all lit at once and the medal shrunk by the end', () => {
  const start = frameState({ mode: 'all' }, 0, [0.3], 14);
  assert.deepEqual(start.fill, [1, 1, 1, 1]);
  assert.equal(start.allLit, 0);
  assert.equal(start.shrink, 0);
  const end = frameState({ mode: 'all' }, 14, [0.3], 14);
  assert.deepEqual(end.light, [1, 1, 1, 1]);
  assert.equal(end.shrink, 1);
  const mid = frameState({ mode: 'all' }, 6, [0.3], 14);
  assert.ok(mid.light.every((v) => v === mid.light[0]), 'lit at once');
});
