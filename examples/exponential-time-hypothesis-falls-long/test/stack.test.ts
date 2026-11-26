import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as stack from '../src/anim/Stack.state.ts';

const SCENARIOS = [
  { beats: [0.2], dur: 11 },
  { beats: [], dur: 4 },
  { beats: [9], dur: 4 },
  { beats: [0], dur: 0.5 },
];

/** Every number finite and within [0, 1] (all Stack fields are progress). */
const check = (v: unknown, path: string) => {
  if (typeof v === 'number') assert.ok(Number.isFinite(v) && v >= 0 && v <= 1, `${path} = ${v}`);
  else if (Array.isArray(v)) v.forEach((x, i) => check(x, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'mode') check(x, `${path}.${k}`);
};

test('Stack is total over every mode and timing', () => {
  for (const mode of ['built', 'williams', 'shelf'] as const)
    for (const { beats, dur } of SCENARIOS)
      for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2]) check(stack.frameState({ mode }, t, beats, dur), `${mode}@${t}`);
});

test('built: empty before its line, the whole pile and 800+ by the end', () => {
  const s0 = stack.frameState({ mode: 'built' }, 0.1, [0.2], 11);
  assert.ok(s0.sheets.every((x) => x === 0));
  assert.equal(s0.count, 0);
  const s1 = stack.frameState({ mode: 'built' }, 11, [0.2], 11);
  assert.ok(s1.sheets.every((x) => x === 1));
  assert.equal(s1.count, 1);
});

test('williams starts where built ends (same pile, same 800+)', () => {
  const end = stack.frameState({ mode: 'built' }, 11, [0.2], 11);
  const start = stack.frameState({ mode: 'williams' }, 0, [0.2], 10);
  assert.deepEqual(start.sheets, end.sheets);
  assert.equal(start.count, end.count);
  assert.equal(start.foundation, end.foundation);
});

test('shelf: the foundation leaves, supports rise, the middle hangs', () => {
  const s = stack.frameState({ mode: 'shelf' }, 11, [0.2], 11);
  assert.equal(s.foundation, 0);
  assert.equal(s.supports, 1);
  assert.equal(s.hang, 1);
  assert.deepEqual(stack.HELD, [0, 4]);
});
