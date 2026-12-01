// Integration pieces added for the long cut: VortexPush's overlay clock and SwarmToVortex's
// `cloud` (row 17) and `settle` (row 24) modes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { overlayState } from '../src/anim/VortexPush.state.ts';
import { frameState as swarm } from '../src/anim/SwarmToVortex.state.ts';
import { asVariant, envVariant } from '../src/variant.ts';

const beats = [1, 6, 8, 14, 17, 20, 24, 29];

test('VortexPush: the overlay covers row 51 only and is total', () => {
  for (const t of [-1, 0, 5.5, 6, 10, 16.9, 17, 40, NaN]) {
    const o = overlayState({}, t, beats, 36);
    assert.ok(o.opacity >= 0 && o.opacity <= 1 && Number.isFinite(o.t) && Number.isFinite(o.dur));
    assert.deepEqual(o.beats, [0, 2, 8]);
  }
  assert.equal(overlayState({}, 2, beats, 36).opacity, 0);
  assert.equal(overlayState({}, 10, beats, 36).opacity, 1);
  assert.equal(overlayState({}, 20, beats, 36).opacity, 0);
  assert.equal(overlayState({}, 3, [], 4).opacity >= 0, true);
});

test('SwarmToVortex: cloud never settles and dissolves the robot; settle hides the label', () => {
  const end = swarm({ mode: 'cloud' }, 12, [0.2], 12);
  assert.equal(end.settle, 0);
  assert.equal(end.threads.opacity, 0);
  assert.equal(end.robot.opacity, 0);
  assert.equal(end.emerge, 1);
  assert.equal(end.label.opacity, 1);
  assert.equal(swarm({ mode: 'cloud' }, 0, [0.2], 12).robot.opacity, 1);
  const st = swarm({ mode: 'settle' }, 5, [0.3], 5);
  assert.equal(st.label.opacity, 0);
  assert.equal(st.settle, 1);
});

test('variant: anything but "with" is the default cut', () => {
  assert.equal(asVariant('with'), 'with');
  assert.equal(asVariant(undefined), 'without');
  assert.equal(asVariant('x'), 'without');
  assert.ok(['with', 'without'].includes(envVariant()));
});
