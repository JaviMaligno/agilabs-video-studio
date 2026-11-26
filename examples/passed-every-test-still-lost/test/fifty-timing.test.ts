// FiveByFive fifty: the counter reaches 50 and "draw" lands on the second line's end, not on the chapter line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as five from '../src/anim/FiveByFive.state.ts';

test('fifty: 50 and draw arrive near the end of the scene, after the second line starts', () => {
  const beats = [0.2, 2.93];
  const dur = 8.8;
  let fiftyAt = Infinity;
  let drawAt = Infinity;
  for (let t = 0; t <= dur; t += 1 / 30) {
    const s = five.frameState({ mode: 'fifty' }, t, beats, dur);
    if (s.fiftyCount === 50 && fiftyAt === Infinity) fiftyAt = t;
    if (s.fiftyDraw > 0 && drawAt === Infinity) drawAt = t;
  }
  assert.ok(fiftyAt > beats[1] + 3, `50 at ${fiftyAt.toFixed(2)} s`);
  assert.ok(drawAt >= fiftyAt && drawAt <= dur - 0.5, `draw at ${drawAt.toFixed(2)} s`);
  const end = five.frameState({ mode: 'fifty' }, dur, beats, dur);
  assert.equal(end.fiftyCount, 50);
  assert.equal(end.fiftyDraw, 1);
  const s0 = five.frameState({ mode: 'fifty' }, 0, beats, dur);
  const s1 = five.frameState({ mode: 'fifty' }, 0.05, beats, dur);
  assert.notDeepEqual(s0.kings.w, s1.kings.w, 'kings still move on the first frames');
});
