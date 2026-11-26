// RobotFence intro with marks: the robot appears on its word and the fence draws on "fence".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frameState } from '../src/anim/RobotFence.state.ts';

const dur = 7.5;
const beats = [0.2];
const at = [3.6, 4.8];

test('fence intro: nothing of the fence before its word, finished by the scene end', () => {
  const early = frameState({ mode: 'intro', at }, 2.0, beats, dur);
  assert.equal(early.world.ring.draw, 0);
  assert.equal(early.world.robots[0].opacity, 0);
  const end = frameState({ mode: 'intro', at }, dur, beats, dur);
  assert.equal(end.world.ring.draw, 1);
  assert.equal(end.world.star.pop, 1);
});

test('fence intro without marks keeps the old timing (ring from beat 0 + 0.5 s)', () => {
  const s = frameState({ mode: 'intro' }, 0.6, beats, dur);
  assert.equal(s.world.ring.draw, 0);
  assert.ok(frameState({ mode: 'intro' }, 1.5, beats, dur).world.ring.draw > 0);
});
