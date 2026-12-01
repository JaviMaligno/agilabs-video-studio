import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORLD_MODEL_KINDS_MODES, frameState, type WorldModelKindsMode } from '../src/anim/WorldModelKinds.state.ts';

// Every field but `mode` is progress in [0, 1].
const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    assert.ok(value >= 0 && value <= 1, `${path} = ${value} is outside [0, 1]`);
  } else if (Array.isArray(value)) value.forEach((v, i) => check(v, `${path}[${i}]`));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) if (k !== 'mode') check(v, `${path}.${k}`);
};

const SCENARIOS = [
  { beats: [0.2], dur: 6 },
  { beats: [0.2, 3.1], dur: 9 },
  { beats: [], dur: 4 },
  { beats: [30], dur: 5 }, // late beat
  { beats: [0.1], dur: 0.4 }, // very short
  { beats: [0.2], dur: NaN },
];

test('WorldModelKinds states are total: finite, in [0, 1], at every beat, the end and beyond', () => {
  for (const mode of [...WORLD_MODEL_KINDS_MODES, 'x' as WorldModelKindsMode, undefined]) {
    for (const at of [undefined, [1, undefined, 2.5, 3, 4], [NaN, -5, 99]]) {
      for (const { beats, dur } of SCENARIOS) {
        for (const t of [-1, 0, ...beats, ...beats.map((b) => b + 0.25), dur / 2, dur - 0.01, dur, dur + 3, NaN]) {
          check(frameState({ mode, at }, t, beats, dur), `${mode} at=${JSON.stringify(at)} t=${t} dur=${dur}`);
        }
      }
    }
  }
});

test('each mode starts from the finished picture of the one before', () => {
  const dur = 6;
  const beats = [0.2];
  for (let i = 1; i < WORLD_MODEL_KINDS_MODES.length; i++) {
    const prevEnd = frameState({ mode: WORLD_MODEL_KINDS_MODES[i - 1] }, dur, beats, dur);
    const start = frameState({ mode: WORLD_MODEL_KINDS_MODES[i] }, 0, beats, dur);
    for (let k = 0; k < 3; k++) {
      assert.equal(start.tiles[k].frame, prevEnd.tiles[k].frame, `${WORLD_MODEL_KINDS_MODES[i]} tile ${k} frame`);
      assert.equal(start.tiles[k].header, prevEnd.tiles[k].header, `${WORLD_MODEL_KINDS_MODES[i]} tile ${k} header`);
      assert.equal(start.tiles[k].chip, prevEnd.tiles[k].chip, `${WORLD_MODEL_KINDS_MODES[i]} tile ${k} chip`);
    }
    for (const f of ['slide', 'stream', 'board', 'write'] as const) assert.equal(start[f], prevEnd[f], `${WORLD_MODEL_KINDS_MODES[i]} ${f}`);
  }
});

test('nothing new before the first beat; the step lands by the scene end', () => {
  const beats = [0.5];
  const dur = 6;
  const tiles0 = frameState({ mode: 'tiles' }, 0.4, beats, dur);
  assert.ok(tiles0.tiles.every((t) => t.frame === 0));
  assert.ok(frameState({ mode: 'tiles' }, dur, beats, dur).tiles.every((t) => t.frame === 1));

  const w0 = frameState({ mode: 'watch' }, 0.4, beats, dur);
  assert.equal(w0.tiles[0].header, 0);
  assert.equal(w0.slide, 0);
  const wEnd = frameState({ mode: 'watch' }, dur, beats, dur);
  assert.equal(wEnd.slide, 1);
  assert.equal(wEnd.tiles[0].chip, 1);

  const tx = frameState({ mode: 'text' }, dur, beats, dur);
  assert.equal(tx.stream, 1);
  assert.equal(tx.board, 1);
  assert.equal(tx.tiles[1].chip, 1);
  assert.equal(tx.blur, 0);

  const b0 = frameState({ mode: 'blurry' }, 0.4, beats, dur);
  assert.equal(b0.blur, 0);
  assert.equal(b0.cross, 0);
  const bEnd = frameState({ mode: 'blurry' }, dur, beats, dur);
  assert.equal(bEnd.blur, 1);
  assert.equal(bEnd.cross, 1);
  assert.equal(bEnd.flash, 0);

  const wr = frameState({ mode: 'written' }, dur, beats, dur);
  assert.equal(wr.write, 1);
  assert.equal(wr.light, 1);
  assert.equal(wr.tiles[0].dim, 1);
  assert.equal(wr.tiles[1].dim, 1);
  assert.equal(wr.tiles[2].dim, 0);
});

test('explicit `at` moves a step (the Genie chip lands on its mark)', () => {
  const s = frameState({ mode: 'watch', at: [undefined, undefined, 3] }, 2.9, [0.2], 6);
  assert.equal(s.tiles[0].chip, 0);
  assert.ok(frameState({ mode: 'watch', at: [undefined, undefined, 3] }, 3.5, [0.2], 6).tiles[0].chip > 0.9);
});
