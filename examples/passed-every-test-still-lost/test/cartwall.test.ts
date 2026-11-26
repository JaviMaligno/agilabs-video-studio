import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CART_REST, CIRCLE_TRIES, MODES, ROUNDS, WALL_HITS, frameState, type CartWallMode } from '../src/anim/CartWall.state.ts';

// Progress-like fields: must stay within [0, 1]. Counts (round, hits, tries) are checked apart.
const COUNTS = new Set(['round', 'hits', 'tries']);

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

test('examples: pages turn one by one and the counter climbs 1..6', () => {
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
    if (t < beats[1]) assert.equal(s.round, 0, 'no page turns before the second line');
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
