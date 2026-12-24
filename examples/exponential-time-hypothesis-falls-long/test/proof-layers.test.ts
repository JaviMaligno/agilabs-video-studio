import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FILE_LINES, LAYOUT, frameState, type ProofMode } from '../src/anim/ProofLayers.state.ts';

const MODES: ProofMode[] = ['lean', 'review', 'paragraph', 'prove', 'layers', 'verdict'];
const finite = (v: unknown, path: string): void => {
  if (typeof v === 'number') assert.ok(Number.isFinite(v), `${path} = ${v}`);
  else if (Array.isArray(v)) v.forEach((x, i) => finite(x, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) finite(x, `${path}.${k}`);
};

test('ProofLayers: finite at any time, with missing, late and short beats', () => {
  for (const mode of MODES)
    for (const beats of [[], [0.2], [0.2, 3], [50, 60]])
      for (const dur of [0, 0.5, 8, 12])
        for (const t of [-1, 0, 0.3, 1, 2.5, 4, 8, 12, 99]) finite(frameState({ mode }, t, beats, dur), `${mode}@${t}`);
});

test('ProofLayers: each mode starts where the previous one ended (one continuous picture)', () => {
  for (let i = 1; i < MODES.length; i++) {
    const start = frameState({ mode: MODES[i] }, 0, [0.2, 3], 10).pieces;
    for (const key of Object.keys(start) as (keyof typeof start)[]) {
      const a = start[key];
      const b = LAYOUT[MODES[i - 1]][key];
      // The paragraph card is born hidden inside the paper.
      if (MODES[i] === 'paragraph' && key === 'card') {
        assert.equal(a.o, 0);
        continue;
      }
      for (const f of ['x', 'y', 'w', 'h', 'o'] as const) assert.ok(Math.abs(a[f] - b[f]) < 1e-6, `${MODES[i]}.${key}.${f}: ${a[f]} vs ${b[f]}`);
    }
  }
});

test('ProofLayers lean: nothing under the chapter card, every line ticked by the end', () => {
  const early = frameState({ mode: 'lean' }, 1.5, [1.2], 8);
  assert.equal(early.pieces.fileA.o, 0);
  const end = frameState({ mode: 'lean' }, 8, [1.2], 8);
  assert.equal(end.ticks.length, FILE_LINES);
  for (const tk of end.ticks) assert.equal(tk, 1);
});

test('ProofLayers: things appear on their words, not before', () => {
  const r0 = frameState({ mode: 'review' }, 0.5, [0.2], 11.6);
  assert.equal(r0.people, 0);
  assert.equal(r0.names, 0);
  const l = frameState({ mode: 'layers' }, 1, [0.2], 9);
  assert.deepEqual(l.slabs, [0, 0, 0]);
  const lEnd = frameState({ mode: 'layers' }, 9, [0.2], 9);
  for (const x of lEnd.slabs) assert.equal(x, 1);
  const p = frameState({ mode: 'prove' }, 0.3, [0.2, 2.2], 10);
  assert.equal(p.model, 0);
  assert.equal(p.caveat, 0);
});
