import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEASE_LINES, frameState } from '../src/anim/ChapterTease.state.ts';

const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6], dur: 4 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [0.2], dur: 8 },
  { beats: [0.2, 2.6, 4.9], dur: 8 },
];

test('ChapterTease is total and within [0, 1]', () => {
  for (const { beats, dur } of SCENARIOS) {
    for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2, NaN]) {
      const s = frameState({}, t, beats, dur);
      assert.ok(Number.isFinite(s.T));
      for (const v of [s.line, s.marker, s.markerOn, ...s.stops]) assert.ok(Number.isFinite(v) && v >= 0 && v <= 1, `${v} @t=${t} [${beats}] ${dur}`);
      assert.equal(s.stops.length, 3);
    }
  }
});

test('all three stops are lit and the marker has arrived at the scene end', () => {
  for (const { beats, dur } of SCENARIOS) {
    const s = frameState({}, dur, beats, dur);
    assert.deepEqual(s.stops, [1, 1, 1]);
    assert.equal(s.marker, 1);
    assert.equal(s.line, 1);
  }
});

test('stops light in order, one per line when there are three lines', () => {
  const beats = [0.2, 2.6, 4.9];
  assert.equal(TEASE_LINES, 3);
  const before = frameState({}, 0.1, beats, 8);
  assert.deepEqual(before.stops, [0, 0, 0]);
  const mid1 = frameState({}, 2.5, beats, 8);
  assert.ok(mid1.stops[0] === 1 && mid1.stops[1] === 0 && mid1.stops[2] === 0, JSON.stringify(mid1));
  const mid2 = frameState({}, 4.8, beats, 8);
  assert.ok(mid2.stops[1] === 1 && mid2.stops[2] === 0, JSON.stringify(mid2));
  // One line: still in order.
  const one = [0.2];
  const a = frameState({}, 2.0, one, 8);
  const b = frameState({}, 4.5, one, 8);
  assert.ok(a.stops[0] > 0 && a.stops[1] === 0);
  assert.ok(b.stops[1] > 0 && b.stops[2] === 0);
});
