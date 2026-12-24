import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, REJOIN_AT, cueTime, elementsOf, frameState, linesFor, planKey, type BoardProps } from '../src/anim/Board.state.ts';

const VARIANTS: BoardProps[] = [
  { mode: 'newton' },
  { mode: 'continuum' },
  { mode: 'uses' },
  { mode: 'leray' },
  { mode: 'smooth' },
  { mode: 'prize' },
  { mode: 'prize', lock: true },
  { mode: 'grid', part: 'left' },
  { mode: 'grid', part: 'right' },
  { mode: 'grid' },
  { mode: 'griddone' },
  { mode: 'residual' },
  { mode: 'residual', overlay: true },
  { mode: 'bubbles' },
];

const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6], dur: 4 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [1.2, 3.5, 6.1, 8.4], dur: 11 },
  { beats: [3.0], dur: 9 },
];

const exact = (p: BoardProps): number[] => Array.from({ length: linesFor(p) }, (_, i) => 1 + i * 3);

test('every mode is total: finite, within [0, 1], at any time and with any beats', () => {
  for (const p of VARIANTS) {
    for (const sc of [...SCENARIOS, { beats: exact(p), dur: 3 * linesFor(p) + 2 }]) {
      for (const t of [-1, 0, ...sc.beats, sc.dur / 2, sc.dur, sc.dur + 2, NaN]) {
        const s = frameState(p, t, sc.beats, sc.dur);
        assert.ok(Number.isFinite(s.T), `${planKey(p)} T`);
        assert.deepEqual(Object.keys(s.el).sort(), elementsOf(planKey(p)).sort());
        for (const [k, v] of Object.entries(s.el)) {
          assert.ok(Number.isFinite(v) && v >= 0 && v <= 1, `${planKey(p)}.${k}=${v} @t=${t} beats=[${sc.beats}] dur=${sc.dur}`);
        }
      }
    }
  }
});

test('every element has finished at the end of the scene', () => {
  for (const p of VARIANTS) {
    for (const sc of [...SCENARIOS, { beats: exact(p), dur: 3 * linesFor(p) + 2 }]) {
      const s = frameState(p, sc.dur, sc.beats, sc.dur);
      for (const [k, v] of Object.entries(s.el)) assert.equal(v, 1, `${planKey(p)}.${k} at dur`);
    }
  }
});

test('fresh pictures show nothing before the first beat; carried ones start full', () => {
  for (const p of VARIANTS) {
    const key = planKey(p);
    const s = frameState(p, 0.5, [1.5, 4, 7, 10], 14);
    for (const k of Object.keys(PLANS[key].cues)) assert.equal(s.el[k], 0, `${key}.${k} before its beat`);
    for (const k of PLANS[key].carried ?? []) assert.equal(s.el[k], 1, `${key}.${k} carried`);
  }
});

test('prize lock: after the grid, the medal, "2000" and the Institute come back only after the cross-fade', () => {
  const p: BoardProps = { mode: 'prize', lock: true };
  const beats = [0.2, 3.4];
  const dur = 7.1;
  for (const t of [0, REJOIN_AT / 2, REJOIN_AT]) {
    const s = frameState(p, t, beats, dur);
    assert.equal(s.el.medal, 0, `medal at ${t}`);
    assert.equal(s.el.year, 0, `year at ${t}`);
    assert.equal(s.el.clay, 0, `clay at ${t}`);
  }
  const back = frameState(p, REJOIN_AT + 0.6, beats, dur);
  assert.equal(back.el.medal, 1);
  assert.equal(back.el.year, 1);
  assert.equal(back.el.clay, 1);
});

test('with the designed number of lines, each element starts inside its own line', () => {
  for (const p of VARIANTS) {
    const key = planKey(p);
    const beats = exact(p);
    const dur = 3 * beats.length + 2;
    for (const [k, cue] of Object.entries(PLANS[key].cues)) {
      const at = cueTime(cue, PLANS[key].lines, beats, dur);
      const lineStart = beats[cue[0]];
      const lineEnd = cue[0] + 1 < beats.length ? beats[cue[0] + 1] : dur - 0.8;
      assert.ok(at >= lineStart - 1e-9 && at <= lineEnd + 1e-9, `${key}.${k} at ${at} outside line ${cue[0]} [${lineStart}, ${lineEnd}]`);
    }
  }
});

test('reveal order holds when a scene has fewer lines than designed', () => {
  // Grid: the frame comes before the left header, the left column before the right, the crowd before its bubble.
  const one = [0.5];
  const dur = 12;
  const at = (p: BoardProps, k: string) => cueTime(PLANS[planKey(p)].cues[k], PLANS[planKey(p)].lines, one, dur);
  const g: BoardProps = { mode: 'grid' };
  assert.ok(at(g, 'frame') < at(g, 'hLeft'));
  assert.ok(at(g, 'rowBox') < at(g, 'hRight'));
  assert.ok(at(g, 'crowd') < at(g, 'bubble'));
  const d: BoardProps = { mode: 'griddone' };
  assert.ok(at(d, 'tickOpen') < at(d, 'turn'));
  const r: BoardProps = { mode: 'residual' };
  assert.ok(at(r, 'tip') < at(r, 'weight') && at(r, 'weight') < at(r, 'balance'));
  const b: BoardProps = { mode: 'bubbles' };
  assert.ok(at(b, 'solution') < at(b, 'loophole') && at(b, 'loophole') < at(b, 'tickSolution'));
});

test('mid-scene pictures: the scale tips before it balances; the crowd turns only at the end of row 56', () => {
  const r = { mode: 'residual' } as const;
  const beats = [0.5, 2.5, 9];
  const tipped = frameState(r, 5.2, beats, 12);
  assert.ok(tipped.el.tip > 0.9 && tipped.el.balance === 0, JSON.stringify(tipped.el));
  const done = frameState({ mode: 'griddone' }, 1.5, [0.5], 8);
  assert.equal(done.el.turn, 0);
  assert.equal(done.el.crowd, 1);
});

test('lines each mode is designed for', () => {
  assert.deepEqual(
    VARIANTS.map((p) => [planKey(p), linesFor(p)]),
    [
      ['newton', 2],
      ['continuum', 1],
      ['uses', 1],
      ['leray', 1],
      ['smooth', 1],
      ['prize', 1],
      ['prizelock', 2],
      ['gridleft', 2],
      ['gridright', 2],
      ['gridall', 4],
      ['griddone', 1],
      ['residual', 3],
      ['residual', 3],
      ['bubbles', 3],
    ],
  );
});
