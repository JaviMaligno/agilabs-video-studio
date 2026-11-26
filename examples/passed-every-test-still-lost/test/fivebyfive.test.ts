import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as five from '../src/anim/FiveByFive.state.ts';
import * as win from '../src/anim/WinMeter.state.ts';
import { COMPETENT_LENGTHS, MOVE_LIMIT, RANDOM_LENGTHS } from '../src/anim/FiveByFive.data.ts';

const SCENARIOS = [
  { beats: [0.3, 2.4, 4.6], dur: 7 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [0.2], dur: 12 },
];
const PROGRESS = new Set(['draw', 'pop', 'opacity', 'end', 'tick', 'appear', 'grow', 'axis', 'title', 'footnote', 'at']);

const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    const key = path.split('.').at(-1)!.replace(/\[\d+\]$/, '');
    if (PROGRESS.has(key)) assert.ok(value >= 0 && value <= 1, `${path} = ${value} is outside [0, 1]`);
  } else if (Array.isArray(value)) value.forEach((v, i) => check(v, `${path}[${i}]`));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
};

const times = (beats: number[], dur: number) => [-1, 0, 0.3, 0.62, 1, ...beats, dur / 3, dur / 2, dur - 0.2, dur, dur + 2];

const lookInRange = (l: five.Look, where: string) => {
  for (const [k, v] of Object.entries(l)) {
    assert.ok(Number.isFinite(v), `${where}.${k} = ${v}`);
    const max = k === 'randomMove' ? five.RANDOM_GAME.length : 1;
    assert.ok(v >= -1e-9 && v <= max + 1e-9, `${where}.${k} = ${v} outside [0, ${max}]`);
  }
};

test('FiveByFive is total in every mode', () => {
  for (const mode of five.MODES) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of times(beats, dur)) {
        const s = five.frameState({ mode }, t, beats, dur);
        const where = `${mode}@t=${t},dur=${dur},beats=[${beats}]`;
        check(s, where);
        lookInRange(s.look, where);
        for (const k of ['fiftyDraw', 'fiftyLabel', 'fiftyPop', 'generalRing', 'halo', 'captureX', 'pool', 'goodDraw', 'mainDraw', 'barRandom', 'barGood', 'rayFloorPulse', 'poolPulse', 'stampPop', 'cardPop'] as const) {
          assert.ok(s[k] >= -1e-9 && s[k] <= 1 + 1e-9, `${where}.${k} = ${s[k]}`);
        }
        assert.ok(Number.isInteger(s.readoutValue) && s.readoutValue >= 0 && s.readoutValue <= MOVE_LIMIT, `${where} readout ${s.readoutValue}`);
        assert.ok(Number.isInteger(s.fiftyCount) && s.fiftyCount >= 47 && s.fiftyCount <= 50, `${where} fifty ${s.fiftyCount}`);
      }
    }
  }
});

test('an unknown mode falls back to fifty', () => {
  const s = five.frameState({ mode: 'nope' as five.Mode }, 1, [0], 4);
  assert.equal(s.mode, 'fifty');
});

const close = (a: five.Look, b: five.Look, where: string) => {
  for (const k of Object.keys(a) as (keyof five.Look)[]) assert.ok(Math.abs(a[k] - b[k]) < 1e-6, `${where}: ${k} ${a[k]} vs ${b[k]}`);
};

test('each mode ends on its END look', () => {
  for (const mode of five.MODES) {
    for (const { beats, dur } of SCENARIOS) {
      close(five.frameState({ mode }, dur, beats, dur).look, five.END[mode], `${mode} end (dur ${dur})`);
    }
  }
});

test('each mode starts where the previous one ended (scenes can blend)', () => {
  for (const mode of five.MODES) {
    const prev = five.PREV[mode];
    if (!prev) continue;
    for (const { beats, dur } of SCENARIOS) {
      const a = five.frameState({ mode: prev }, dur, beats, dur);
      const b = five.frameState({ mode }, 0, beats.length ? beats : [0], dur);
      close(b.look, a.look, `${prev} → ${mode}`);
      assert.deepEqual(b.kings, a.kings, `${prev} → ${mode} kings`);
      if (a.look.readout > 0) assert.equal(b.readoutValue, a.readoutValue, `${prev} → ${mode} readout`);
    }
  }
});

test('fifty: kings already moving on frame 0, counter 47 → 50 then draw', () => {
  const beats = [0.2];
  const dur = 5;
  const s0 = five.frameState({ mode: 'fifty' }, 0, beats, dur);
  assert.equal(s0.fiftyCount, 47);
  assert.equal(s0.fiftyDraw, 0);
  const s1 = five.frameState({ mode: 'fifty' }, 0.05, beats, dur);
  assert.notDeepEqual(s0.kings.w, s1.kings.w, 'the white king is moving on the first frames');
  let last = 47;
  for (let t = 0; t <= dur; t += 0.05) {
    const s = five.frameState({ mode: 'fifty' }, t, beats, dur);
    assert.ok(s.fiftyCount >= last, 'counter never goes back');
    assert.ok(s.fiftyCount === 50 || s.fiftyDraw === 0, 'draw only at 50');
    last = s.fiftyCount;
  }
  const end = five.frameState({ mode: 'fifty' }, dur, beats, dur);
  assert.equal(end.fiftyCount, 50);
  assert.equal(end.fiftyDraw, 1);
  // Kings never stand on adjacent squares (it would be illegal).
  for (const w of five.CHESS.wKing) for (const b of five.CHESS.bKing) assert.ok(Math.max(Math.abs(w[0] - b[0]), Math.abs(w[1] - b[1])) >= 2);
});

test('random: the general is taken on move 12 and the rays are the real random lengths', () => {
  const beats = [0.3];
  const dur = 6;
  const s0 = five.frameState({ mode: 'random' }, 0, beats, dur);
  assert.equal(s0.look.randomMove, 0);
  assert.equal(s0.captureX, 0);
  const end = five.frameState({ mode: 'random' }, dur, beats, dur);
  assert.equal(end.look.randomMove, 12);
  assert.equal(end.readoutValue, 12);
  const board = five.randomBoard(12);
  assert.equal(board[five.CAPTURED].alive, 0);
  assert.deepEqual([board[5].c, board[5].r], five.CAPTURE_SQ);
  assert.equal(five.randomBoard(11.5)[five.CAPTURED].alive, 1);
  // No two live pieces share a square at any whole move.
  for (let m = 0; m <= 12; m++) {
    const seen = new Set<string>();
    five.randomBoard(m).forEach((p) => {
      if (!p.alive) return;
      const k = `${p.c},${p.r}`;
      assert.ok(!seen.has(k), `move ${m}: two pieces on ${k}`);
      seen.add(k);
    });
  }
  assert.deepEqual(end.rays.map((r) => r.yEnd), RANDOM_LENGTHS.map((l) => five.depthY(l)));
  assert.equal(RANDOM_LENGTHS.filter((l) => l >= MOVE_LIMIT).length, 1);
  assert.equal(COMPETENT_LENGTHS.filter((l) => l >= MOVE_LIMIT).length, 13);
});

test('competent: the counter runs to the cap and the glow follows the real good-game lengths', () => {
  const beats = [0.2];
  const dur = 6;
  let last = 0;
  for (let t = 1.2; t <= dur; t += 0.05) {
    const s = five.frameState({ mode: 'competent' }, t, beats, dur);
    assert.ok(s.readoutValue >= last || last === 12, 'counter only goes up once the new game starts');
    if (s.readoutValue !== 12) last = s.readoutValue;
    // A strand is never drawn deeper than the counter has gone.
    s.strands.forEach((st, i) => assert.ok(st.draw * COMPETENT_LENGTHS[i] <= s.readoutValue + 1 + 1e-6));
  }
  const end = five.frameState({ mode: 'competent' }, dur, beats, dur);
  assert.equal(end.readoutValue, 100);
  assert.ok(end.strands.every((st) => st.draw === 1));
});

test('passed: only games that never reached the cap are replayed, and the stamp lands after them', () => {
  assert.ok(five.MISSED.every((g) => g.len < MOVE_LIMIT));
  assert.equal(five.MISSED.length, RANDOM_LENGTHS.length - 1);
  const beats = [0.2];
  const dur = 6;
  for (let t = 0; t <= dur; t += 0.05) {
    const s = five.frameState({ mode: 'passed' }, t, beats, dur);
    if (s.look.stamp > 0) assert.ok(s.missed.every((m) => m.tick > 0), `stamp before every tick at t=${t}`);
  }
});

test('decisive: the rose patch lights only once the pulse reaches the floor', () => {
  const beats = [0.2];
  const dur = 5;
  for (let t = 0; t <= dur; t += 0.05) {
    const s = five.frameState({ mode: 'decisive' }, t, beats, dur);
    if (s.look.patch > 0) assert.ok(s.pulse.at >= 1 - 1e-9, `patch before the pulse arrived at t=${t}`);
  }
  const visitsOnFloor = five.VISITS.filter((v) => v.floor).length;
  assert.equal(visitsOnFloor, 13);
});

test('WinMeter is total and shows the article values exactly, never interpolated', () => {
  for (const { beats, dur } of SCENARIOS) {
    for (const t of times(beats, dur)) {
      const s = win.frameState({}, t, beats, dur);
      check(s, `WinMeter@t=${t}`);
      assert.deepEqual(s.rows.map((r) => r.text), ['0.495', '0.404']);
      assert.deepEqual(s.rows.map((r) => r.pos), [win.winPos(0.495), win.winPos(0.404)]);
    }
    const end = win.frameState({}, dur, beats, dur);
    assert.ok(end.rows.every((r) => r.appear === 1 && r.pop === 1));
    assert.equal(end.footnote, 1);
  }
  assert.equal(win.WIN_FOOTNOTE, 'same calculator, same budget · AI-written version lost by more');
  // The missing-rule row lands first ("four games in ten"), then the correct one ("half").
  const mid = win.frameState({}, 0.2 + 0.4 * 7.8, [0.2], 8);
  assert.equal(mid.rows.find((r) => r.id === 'missing')!.appear, 1);
  assert.equal(mid.rows.find((r) => r.id === 'correct')!.appear, 0);
});
