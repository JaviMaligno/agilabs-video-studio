import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as interp from '../src/anim/Interpolate.state.ts';

// curve: 4 lines (door; blend and dial; cheap points; the curve and the read-back).
const b = [1.2, 5.5, 29.8, 42.8];
const d = 55;
const s = (t: number) => interp.frameState({ mode: 'curve' }, t, b, d);

test('curve: nothing of the curve, H(0) or "exact" before line 3', () => {
  for (const t of [0, 3, 10, 20, 28, 35, 42.5]) {
    const x = s(t);
    assert.equal(x.draw, 0, `draw at ${t}`);
    assert.equal(x.h0label, 0, `H(0) at ${t}`);
    assert.equal(x.back, 0, `exact at ${t}`);
    assert.equal(x.rise, 0, `rise at ${t}`);
  }
  const end = s(d);
  assert.equal(end.draw, 1);
  assert.equal(end.h0label, 1);
  assert.equal(end.back, 1);
  assert.equal(end.top, 0);
});

test('curve: the door on line 0 only; the blend on line 1, gone at "just that friend", back on line 2', () => {
  assert.ok(s(3).door > 0.9);
  assert.equal(s(12).door, 0);
  assert.equal(s(5).blend, 0);
  // "replaces" sits at ~46 % of line 1 (5.5 → 29.8): ~16.7 s.
  assert.ok(s(19).blend > 0.9, `blend ${s(19).blend}`);
  // "just that friend" at ~79 %: ~24.8 s; the blend has collapsed by ~26 s.
  assert.ok(s(26.5).blend < 0.05, `blend ${s(26.5).blend}`);
  assert.ok(s(27.5).original > 0.9);
  assert.ok(s(33).blend > 0.9);
  assert.equal(s(33).original, 0);
});

test('curve: the dial sits at 0 on line 1 and reaches Q on line 2; the friends split into groups', () => {
  assert.equal(s(25).dial.value, 0);
  assert.ok(s(25).dial.appear > 0.9);
  assert.ok(Math.abs(s(40).dial.value - interp.EASY) < 1e-6);
  assert.equal(s(29).friends.split, 0);
  assert.ok(s(40).friends.split > 0.99);
  assert.ok(s(40).easy.every((e) => e > 0.99));
  assert.equal(s(10).easy[0], 0);
});
