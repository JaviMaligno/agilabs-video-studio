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

test('passed: the batch stops well above the cap but one rare game dips near it, never reaching it', () => {
  assert.ok(five.MISSED.every((g) => g.len < MOVE_LIMIT), 'no game in the batch reaches the cap');
  const rare = five.MISSED.filter((g) => g.rare);
  assert.equal(rare.length, 1);
  assert.ok(rare[0].len >= 90, 'the rare one gets near the cap');
  assert.ok(five.MISSED.filter((g) => !g.rare).every((g) => g.len < five.WELL_ABOVE), 'the rest stop well above it');
  // The others are the real random lengths under WELL_ABOVE, in order.
  assert.deepEqual(five.MISSED.filter((g) => !g.rare).map((g) => g.len), RANDOM_LENGTHS.filter((l) => l < five.WELL_ABOVE));
  // No two rays share a column.
  assert.equal(new Set(five.MISSED.map((g) => Math.round(g.x))).size, five.MISSED.length);
});

test('passed: ticks after the rare game lands, stamp after every tick and within its line', () => {
  // Row 29 is ~27 words (~9.5 s with the 0.8 s tail); also a short scene and anchored marks.
  for (const [beats, dur, at] of [[[0.2], 10.5, undefined], [[0.2], 6, undefined], [[0.2], 10.5, [6.2, 8.4]], [[0.2], 10.5, [2, 9.9]]] as [number[], number, (number | undefined)[] | undefined][]) {
    let stampT = -1;
    for (let t = 0; t <= dur; t += 0.02) {
      const s = five.frameState({ mode: 'passed', at }, t, beats, dur);
      if (s.look.stamp > 0) assert.ok(s.missed.every((m) => m.tick > 0), `stamp before every tick at t=${t}`);
      const r = s.missed.find((m) => m.rare)!;
      if (s.missed.some((m) => m.tick > 0)) assert.equal(r.end, 1, `ticks before the rare game stopped at t=${t}`);
      if (s.stampPop >= 1 && stampT < 0) stampT = t;
    }
    assert.ok(stampT > 0 && stampT <= dur - five.LINE_TAIL + 0.02, `stamp lands at ${stampT}, after the line ends (${dur - five.LINE_TAIL})`);
    if (at?.[1] !== undefined && at[1] <= dur - 1.5) assert.ok(Math.abs(stampT - 0.35 - at[1]) < 0.05, `stamp follows its mark: ${stampT}`);
  }
  // The stamp does not land in the first half of a long line (it is about "every single move").
  let first = -1;
  for (let t = 0; t <= 10.5; t += 0.02) if (first < 0 && five.frameState({ mode: 'passed' }, t, [0.2], 10.5).look.stamp > 0) first = t;
  assert.ok(first > 0.2 + 0.6 * 10.3, `stamp at ${first}`);
});

test('every on-screen text has ~3.5 words/s before its scene ends', () => {
  const W = five.TEXT_WORDS;
  const need = (words: number) => words / five.READ_WPS;
  const cases: [five.Mode, (s: five.FiveByFiveState) => number, number][] = [
    ['shrink', (s) => s.look.armyLabel, W.armyNote],
    ['crown', (s) => s.look.truth, W.truth],
    ['bars', (s) => s.barRandom, W.barRandom],
    ['bars', (s) => s.barGood, W.barGood],
    ['passed', (s) => s.look.stamp, W.stamp],
    ['passed', (s) => s.look.sub, W.sub],
    ['accuracy', (s) => s.look.tile, W.tile],
    ['regions', (s) => s.look.legendTest, W.legend],
    ['regions', (s) => s.look.legendCalc, W.legend],
  ];
  for (const dur of [5, 7, 10.5, 13]) {
    for (const [mode, get, words] of cases) {
      // Also with marks pushed to the very end of the scene.
      for (const at of [undefined, [dur, dur, dur]]) {
        let full = -1;
        for (let t = 0; t <= dur; t += 0.02) if (full < 0 && get(five.frameState({ mode, at }, t, [0.2], dur)) >= 0.5) full = t;
        assert.ok(full >= 0 && dur - full >= need(words) - 0.05, `${mode}: text of ${words} words half-in at ${full}, scene ends ${dur}`);
      }
    }
    const fn = (t: number) => win.frameState({}, t, [0.2], dur).footnote;
    let full = -1;
    for (let t = 0; t <= dur; t += 0.02) if (full < 0 && fn(t) >= 0.5) full = t;
    assert.ok(dur - full >= win.WIN_FOOTNOTE_WORDS / five.READ_WPS - 0.05, `WinMeter footnote at ${full}, scene ends ${dur}`);
  }
});

test('shrink opens on a plain chess board and names the real experiment once', () => {
  const s0 = five.frameState({ mode: 'shrink' }, 0, [0.2], 10);
  assert.equal(s0.look.board, 1);
  assert.equal(s0.look.chess, 1);
  assert.equal(s0.look.fifty, 0, 'no fifty-move panel');
  assert.equal(s0.look.armyLabel, 0, 'note not before its beat');
  assert.equal(five.END.shrink.armyLabel, 1);
  // Only shrink shows the note.
  for (const m of five.MODES) if (m !== 'shrink') assert.equal(five.END[m].armyLabel, 0, m);
});

test('regions: the rose patch lights on the floor only once the pulse reaches it, after the shallow band', () => {
  const beats = [0.2];
  const dur = 10.5;
  let shallowFirst = -1;
  for (let t = 0; t <= dur; t += 0.02) {
    const s = five.frameState({ mode: 'regions' }, t, beats, dur);
    if (shallowFirst < 0 && s.look.bandShallow > 0) shallowFirst = t;
    if (s.look.patch > 0) assert.ok(s.pulse.at >= 1 - 1e-9, `patch before the pulse arrived at t=${t}`);
    if (s.look.bandDeep > 0) assert.ok(shallowFirst >= 0 && shallowFirst < t, 'deep band after the shallow one');
  }
  const s0 = five.frameState({ mode: 'regions' }, 0, beats, dur);
  assert.equal(s0.look.patch, 0);
  assert.equal(s0.look.stamp, 1, 'the stamp from accuracy is still there on frame 0 (blend)');
  const end = five.frameState({ mode: 'regions' }, dur, beats, dur);
  assert.equal(end.look.stamp, 0);
  assert.equal(end.look.patch, 1);
  assert.ok(end.floorSquares.every((f) => f === 1));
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
  assert.equal(win.WIN_ROWS.find((r) => r.id === 'missing')!.label, 'missing one rule (hand-written)');
  // v0.4: "it won about nine fewer than a correct rulebook": the correct row first, then the missing one.
  const mid = win.frameState({}, 0.2 + 0.32 * 10.8, [0.2], 11);
  assert.equal(mid.rows.find((r) => r.id === 'correct')!.appear, 1);
  assert.equal(mid.rows.find((r) => r.id === 'missing')!.appear, 0);
  // Marks in scene seconds: [missing, correct, footnote].
  const marked = (t: number) => win.frameState({ at: [5, 3, 7] }, t, [0.2], 11);
  assert.equal(marked(2.99).rows.find((r) => r.id === 'correct')!.appear, 0);
  assert.ok(marked(3.1).rows.find((r) => r.id === 'correct')!.appear > 0);
  assert.equal(marked(4.99).rows.find((r) => r.id === 'missing')!.appear, 0);
  assert.equal(marked(6.99).footnote, 0);
  assert.ok(marked(7.2).footnote > 0);
  // The v0.2 object form still works.
  check(win.frameState({ at: { correct: 0.45 } }, 3, [0.2], 11), 'object at');
});
