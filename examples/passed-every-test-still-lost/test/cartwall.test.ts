import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_HITS,
  CART_REST,
  CIRCLE_TRIES,
  MATH_WIDE,
  MODES,
  RADIUS_HITS,
  ROUNDS,
  SEEDS,
  WALL_HITS,
  frameState,
  type CartWallMode,
} from '../src/anim/CartWall.state.ts';

// Progress-like fields: must stay within [0, 1]. Counts (round, hits, tries) are checked apart.
const COUNTS = new Set(['round', 'hits', 'tries', 'mathTries', 'mathHits', 'aiTries', 'aiHits']);

const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    const key = path.split('.').at(-1)!.replace(/\[\d+\]$/, '');
    if (!COUNTS.has(key)) assert.ok(value >= 0 && value <= 1, `${path} = ${value} is outside [0, 1]`);
    else assert.ok(value >= 0 && Number.isInteger(value), `${path} = ${value} is not a count`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => check(v, `${path}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
  }
};

const SCENARIOS = [
  { beats: [0.3, 3.4], dur: 8 },
  { beats: [0.3], dur: 8 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [NaN, Infinity], dur: 6 },
];

const st = (mode: CartWallMode, t: number, beats: number[] = [0.3, 3.4], dur = 8) => frameState({ mode }, t, beats, dur);

test('CartWall is total in every mode', () => {
  for (const mode of MODES) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of [-1, 0, ...beats.filter(Number.isFinite), dur / 3, dur / 2, dur - 0.01, dur, dur + 2]) {
        check(st(mode, t, beats, dur), `${mode}@t=${t},dur=${dur},beats=[${beats}]`);
      }
    }
  }
});

test('unknown mode falls back to the bridge', () => {
  const s = frameState({ mode: 'nope' as CartWallMode }, 5, [0], 8);
  assert.equal(s.mode, 'bridge');
});

test('end states at t = dur, even in very short scenes', () => {
  for (const { beats, dur } of SCENARIOS) {
    const b = st('bridge', dur, beats, dur);
    assert.ok(b.mode === 'bridge' && b.notebook === 1 && b.stack === 1 && b.question === 1);
    const ex = st('examples', dur, beats, dur);
    assert.ok(ex.mode === 'examples');
    assert.equal(ex.round, ROUNDS);
    assert.equal(ex.flip, 0, 'no page mid-turn at the end');
    assert.deepEqual(ex.pips, Array(ROUNDS).fill(1));
    assert.ok(ex.feeds.every((f) => f === 1));
    const sp = st('stamps', dur, beats, dur);
    assert.ok(sp.mode === 'stamps' && sp.told === 1 && sp.shown === 1 && sp.lines.every((x) => x === 1) && sp.bounce === 1);
    const c = st('cart', dur, beats, dur);
    assert.ok(c.mode === 'cart' && c.wall === 1 && c.impact === 0);
    assert.ok(Math.abs(c.pos - CART_REST) < 1e-9);
    const w = st('wall', dur, beats, dur);
    assert.ok(w.mode === 'wall' && w.hits === WALL_HITS && w.wallLine === 1 && w.counter === 1);
    const ci = st('circle', dur, beats, dur);
    assert.ok(ci.mode === 'circle' && ci.morph === 1 && ci.tries === CIRCLE_TRIES && ci.hits === 0 && ci.oldCounter === 0 && ci.wallLine === 0);
    const v = st('verdict', dur, beats, dur);
    assert.ok(v.mode === 'verdict' && v.tick === 1 && v.cross === 1 && v.write === 1);
  }
});

test('nothing of a new picture shows before its first beat', () => {
  const beats = [1.5, 4];
  const b = st('bridge', 1.0, beats);
  assert.ok(b.mode === 'bridge' && b.notebook === 0 && b.stack === 0);
  const sp = st('stamps', 1.0, beats);
  assert.ok(sp.mode === 'stamps' && sp.notebook === 0 && sp.told === 0 && sp.shown === 0);
  const v = st('verdict', 1.0, beats);
  assert.ok(v.mode === 'verdict' && v.card === 0);
  const c = st('cart', 1.0, beats);
  assert.ok(c.mode === 'cart' && c.scene === 0);
});

test('blend joins: each continuing mode starts where the previous one ended', () => {
  const dur = 8;
  const bEnd = st('bridge', dur);
  const ex0 = st('examples', 0);
  assert.ok(bEnd.mode === 'bridge' && ex0.mode === 'examples');
  for (const k of ['notebook', 'blank', 'question', 'stack'] as const) assert.equal(ex0[k], bEnd[k], k);
  assert.equal(ex0.flip, 0);
  assert.ok(ex0.feeds.every((f) => f === 0));

  const cEnd = st('cart', dur);
  const w0 = st('wall', 0);
  assert.ok(cEnd.mode === 'cart' && w0.mode === 'wall');
  assert.ok(Math.abs(w0.pos - cEnd.pos) < 1e-9, 'cart rests at the same spot');
  assert.equal(w0.wall, cEnd.wall);
  assert.equal(w0.wallLine, 0);
  assert.equal(w0.counter, 0);
  assert.equal(w0.impact, 0);

  const wEnd = st('wall', dur);
  const ci0 = st('circle', 0);
  assert.ok(wEnd.mode === 'wall' && ci0.mode === 'circle');
  assert.equal(ci0.morph, 0);
  assert.equal(ci0.oldCounter, wEnd.counter);
  assert.equal(ci0.wallLine, wEnd.wallLine);
  assert.ok(Math.abs(ci0.cartPos - wEnd.pos) < 1e-9);
  assert.equal(ci0.puck, 0);
  assert.equal(ci0.counter, 0);
});

test('examples: pages turn one by one on "round after round", round 6 lands with "Six rounds later"', () => {
  const beats = [0.3, 3];
  const dur = 9;
  let last = 0;
  const seen = new Set<number>();
  for (let t = 0; t <= dur; t += 1 / 30) {
    const s = st('examples', t, beats, dur);
    assert.ok(s.mode === 'examples');
    assert.ok(s.round >= last, 'round never goes back');
    last = s.round;
    seen.add(s.round);
    if (t < beats[0] + 0.5) assert.equal(s.round, 0, 'no page turns before "round after round" is under way');
    if (t >= beats[1] + 0.4) {
      assert.equal(s.round, ROUNDS, `round ${ROUNDS} by "Six rounds later" (t=${t.toFixed(2)})`);
      assert.ok(s.pips.every((x) => x >= 0.99), 'all six pips lit by "Six rounds later"');
    }
  }
  for (let r = 0; r <= ROUNDS; r++) assert.ok(seen.has(r), `round ${r} is shown`);
});

test('cart: the wall is a ghost until the cart touches it, and the bump flashes', () => {
  const beats = [0.3];
  const dur = 5;
  let hitT = -1;
  for (let t = 0; t <= dur; t += 1 / 30) {
    const s = st('cart', t, beats, dur);
    assert.ok(s.mode === 'cart');
    if (s.pos >= 0.999 && hitT < 0) hitT = t;
    if (hitT < 0) assert.equal(s.wall, 0, `wall hidden at t=${t}`);
  }
  assert.ok(hitT > 0, 'the cart reaches the wall');
  const after = st('cart', hitT + 0.1, beats, dur);
  assert.ok(after.mode === 'cart' && after.impact > 0.5);
});

test('wall and circle counters count to the article figures', () => {
  const beats = [0.3, 3.5];
  let maxHits = 0;
  for (let t = 0; t <= 7; t += 0.1) {
    const w = st('wall', t, beats, 7);
    assert.ok(w.mode === 'wall' && w.hits <= WALL_HITS);
    maxHits = Math.max(maxHits, w.hits);
    const c = st('circle', t, beats, 7);
    assert.ok(c.mode === 'circle' && c.hits === 0 && c.tries <= CIRCLE_TRIES);
  }
  assert.equal(maxHits, WALL_HITS);
});

test('stamps and verdict: the second half waits for the second beat', () => {
  const beats = [0.3, 4];
  const sp = st('stamps', 3.9, beats);
  assert.ok(sp.mode === 'stamps' && sp.told === 1 && sp.shown === 0 && sp.stack === 0);
  const v = st('verdict', 3.9, beats);
  assert.ok(v.mode === 'verdict' && v.tick === 1 && v.row2 === 0);
});

test('v0.4 modes are registered', () => {
  for (const m of ['ask', 'fit', 'radius', 'guesses'] as const) assert.ok(MODES.includes(m), m);
});

test('v0.4 end states at t = dur, even in very short scenes', () => {
  for (const { beats, dur } of SCENARIOS) {
    const a = st('ask', dur, beats, dur);
    assert.ok(a.mode === 'ask' && a.card === 1 && a.smart === 1 && a.seen === 1 && a.question === 1);
    const f = st('fit', dur, beats, dur);
    assert.ok(f.mode === 'fit');
    assert.ok(f.snap === 1 && f.fitDraw === 1 && f.spread === 1 && f.board === 1 && f.tick === 1 && f.cross === 1);
    assert.ok(f.bumps.every((x) => x === 1) && f.extra.every((x) => x === 1));
    assert.equal(f.mathHits, MATH_WIDE);
    assert.equal(f.mathTries, SEEDS);
    assert.equal(f.aiTries, SEEDS);
    assert.equal(f.aiHits, AI_HITS);
    const r = st('radius', dur, beats, dur);
    assert.ok(r.mode === 'radius' && r.pin === 1 && r.reach === 1 && r.sweep === 1 && r.counter === 1 && r.tick === 1);
    assert.ok(r.board === 0 && r.fitCircle === 0);
    assert.equal(r.hits, RADIUS_HITS);
    const g = st('guesses', dur, beats, dur);
    assert.ok(g.mode === 'guesses' && g.edge === 1 && g.blob === 1 && g.edgeCross === 1 && g.blobCross === 1);
    assert.ok(g.label1 === 1 && g.label2 === 1 && g.told === 0 && g.spread === 0 && g.ghost === 1);
  }
});

test('v0.4: nothing of a new picture shows before its first beat', () => {
  const beats = [1.5, 4];
  const a = st('ask', 1.0, beats);
  assert.ok(a.mode === 'ask' && a.card === 0 && a.smart === 0 && a.seen === 0);
  const f = st('fit', 1.0, beats);
  assert.ok(f.mode === 'fit' && f.floor === 0 && f.ring === 0 && f.fitDraw === 0 && f.board === 0);
  assert.ok(f.bumps.every((x) => x === 0));
});

test('v0.4 blend joins: fit -> radius -> guesses start where the previous one ended', () => {
  const dur = 9;
  const fEnd = st('fit', dur, [0.3, 2, 5], dur);
  const r0 = st('radius', 0);
  assert.ok(fEnd.mode === 'fit' && r0.mode === 'radius');
  assert.equal(r0.floor, fEnd.floor);
  assert.equal(r0.ring, fEnd.ring);
  assert.equal(r0.spread, fEnd.spread);
  assert.equal(r0.fitCircle, fEnd.snap);
  assert.equal(r0.board, fEnd.board);
  assert.equal(r0.dim, 0);
  assert.equal(r0.pin, 0);
  assert.equal(r0.reach, 0);
  assert.equal(r0.counter, 0);

  const rEnd = st('radius', dur);
  const g0 = st('guesses', 0);
  assert.ok(rEnd.mode === 'radius' && g0.mode === 'guesses');
  assert.equal(g0.told, rEnd.pin, 'centre and AI circle still there');
  assert.equal(g0.told, rEnd.counter);
  assert.equal(g0.spread, rEnd.spread);
  assert.equal(g0.dim, rEnd.dim);
  assert.equal(g0.ghost, 0);
  assert.equal(g0.edge, 0);
  assert.equal(g0.label1, 0);
});

test('fit: snap on the first mark, spread on the second, scoreboard on the third; counts stay in range', () => {
  const dur = 12;
  const at = [3, 6, 8];
  const f = (t: number) => {
    const s = frameState({ mode: 'fit', at }, t, [0.2], dur);
    assert.ok(s.mode === 'fit');
    return s;
  };
  assert.equal(f(2.9).fitDraw, 0);
  assert.ok(f(3.3).fitDraw > 0);
  assert.equal(f(5.9).spread, 0);
  assert.ok(f(6.5).spread > 0);
  assert.equal(f(7.9).board, 0);
  assert.ok(f(8.3).board > 0);
  let last = 0;
  for (let t = 0; t <= dur; t += 1 / 30) {
    const s = f(t);
    assert.ok(s.mathHits >= last && s.mathHits <= MATH_WIDE && s.aiHits === AI_HITS && s.aiTries <= SEEDS);
    last = s.mathHits;
  }
  const off = frameState({ mode: 'fit', sameBumps: false }, dur, [0.2], dur);
  assert.ok(off.mode === 'fit' && off.same === 0);
});

test('radius: pin, then sweep, then the count, in order', () => {
  const dur = 9;
  const at = [2, 3.5, 6];
  const r = (t: number) => {
    const s = frameState({ mode: 'radius', at }, t, [0.2], dur);
    assert.ok(s.mode === 'radius');
    return s;
  };
  assert.equal(r(1.9).pin, 0);
  assert.ok(r(2.2).pin > 0);
  assert.equal(r(3.4).reach, 0);
  assert.ok(r(4.5).sweep > 0);
  assert.equal(r(5.9).counter, 0);
  assert.equal(r(dur).hits, RADIUS_HITS);
});

test('guesses: the label waits for the second line', () => {
  const s = st('guesses', 3.9, [0.3, 4], 8);
  assert.ok(s.mode === 'guesses' && s.edge === 1 && s.label1 === 0);
});
