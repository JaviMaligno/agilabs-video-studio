import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frameState, stepsOf, TICKS, type KitchenChessProps, type KitchenMode } from '../src/anim/KitchenChess.state.ts';
import { BOARD, CORNER, CORNER_GLOW, POS_CORNER, POS_MID, POS_START, QUEEN_ID, ghostDots, inCorner, project, sq } from '../src/anim/kitchenChess.ts';
import { STAGE } from '../src/layout.ts';

const PROGRESS = new Set(['progress', 'appear', 'grow', 'fill', 'draw', 'pop', 'opacity', 'emphasis']);

const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    const key = path.split('.').at(-1)!.replace(/\[\d+\]$/, '');
    if (PROGRESS.has(key)) assert.ok(value >= 0 && value <= 1, `${path} = ${value} is outside [0, 1]`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => check(v, `${path}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
  }
};

const MODES: KitchenMode[] = [
  'hook', 'fuzzy', 'handoff', 'lose', 'title', 'paper', 'rulebook', 'struck', 'calculator', 'split', 'scoreboard',
  'question', 'test', 'passed', 'shelf', 'paths', 'corner', 'recipe', 'recipe-kitchen',
];

const VARIANTS: KitchenChessProps[] = [
  ...MODES.map((mode) => ({ mode })),
  { mode: 'test', pairs: true, stamp: 'passed' },
  { mode: 'test', stamp: 'none' },
  { mode: 'passed', wobble: true },
  { mode: 'passed', wobble: true, start: 1 },
  { mode: 'rulebook', label: false },
  { mode: 'rulebook', start: 4 },
  { mode: 'corner', start: 1 },
  { mode: 'recipe', beatShift: 1 },
  { mode: 'recipe', at: [0, 1, Number.NaN, 99] },
  { mode: 'hook', start: 99 },
  { mode: 'hook', start: -3 },
];

const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6], dur: 4 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [0.2, 3.1, 6.4], dur: 9 },
];

test('KitchenChess is total over every mode, beat layout and time', () => {
  for (const p of VARIANTS)
    for (const { beats, dur } of SCENARIOS)
      for (const t of [-1, 0, ...beats, dur / 2, dur - 0.01, dur, dur + 2, Number.NaN])
        check(frameState(p, t, beats, dur), `${JSON.stringify(p)}@t=${t},dur=${dur},beats=[${beats}]`);
});

test('every step is finished at the end of the scene, even a short one', () => {
  for (const p of VARIANTS)
    for (const { beats, dur } of SCENARIOS) {
      const s = frameState(p, dur, beats, dur);
      for (const [k, v] of Object.entries(s.step)) assert.equal(v, 1, `${p.mode}.${k} at dur=${dur}`);
    }
});

test('nothing of a played step shows before its time (apart from the cold open hand)', () => {
  for (const mode of MODES) {
    const s = frameState({ mode }, -0.5, [0.5, 3, 6], 9);
    for (const [k, v] of Object.entries(s.step)) assert.equal(v, 0, `${mode}.${k} before the scene`);
  }
});

test('steps fire on their narration lines, and `start` / `beatShift` / `at` move them', () => {
  // rulebook: the "= world model" label waits for the second line
  const beats = [0.2, 5];
  assert.equal(frameState({ mode: 'rulebook' }, 4.9, beats, 9).step.label, 0);
  assert.ok(frameState({ mode: 'rulebook' }, 5.9, beats, 9).step.label > 0.9);
  // split across scenes: row 9 alone shows the written lines from frame 0, label on its first line
  const row9 = frameState({ mode: 'rulebook', start: 4 }, 0, [0.3], 4);
  assert.equal(row9.step.line3, 1);
  assert.equal(row9.step.label, 0);
  assert.ok(frameState({ mode: 'rulebook', start: 4 }, 1.2, [0.3], 4).step.label > 0.9);
  // recipe with the chapter line first: item 1 waits for the second beat
  assert.equal(frameState({ mode: 'recipe', beatShift: 1 }, 2, [0, 3, 6, 9], 12).step.item1, 0);
  assert.ok(frameState({ mode: 'recipe', beatShift: 1 }, 4, [0, 3, 6, 9], 12).step.item1 > 0.9);
  // explicit times win over beats
  assert.equal(frameState({ mode: 'test', at: [0, 0.5, 6] }, 5.9, [0], 9).step.stamp, 0);
  assert.ok(frameState({ mode: 'test', at: [0, 0.5, 6] }, 6.6, [0], 9).step.stamp > 0.9);
});

test('cold open: the hand is in frame on frame 0, the queen is on the board until it is taken, gone after', () => {
  const f0 = frameState({ mode: 'hook' }, 0, [0], 4);
  assert.ok(f0.hand.opacity > 0.9 && f0.hand.reach > 0.3, 'hand visible and reaching at frame 0');
  assert.equal(f0.queenGone, 0);
  assert.equal(f0.hand.grip, 0);
  const end = frameState({ mode: 'hook' }, 4, [0], 4);
  assert.equal(end.queenGone, 1);
  // continuity: every later mode draws the mid-game without the queen
  for (const mode of MODES.filter((m) => m !== 'hook')) assert.equal(frameState({ mode }, 0, [0], 4).queenGone, 1, mode);
  assert.ok(POS_MID.some((p) => p.id === QUEEN_ID));
});

test('test → passed join: the ghost boards end where the stamp scene starts', () => {
  const end = frameState({ mode: 'test', pairs: true, stamp: 'none' }, 6, [0], 6);
  const next = frameState({ mode: 'passed' }, 0, [0], 3);
  assert.equal(end.ghosts.appear, 1);
  assert.equal(next.ghosts.appear, 1);
  assert.equal(end.ghosts.ticks, TICKS);
  assert.equal(next.ghosts.ticks, TICKS);
  assert.equal(next.stamp.pop, 0);
  assert.equal(frameState({ mode: 'passed' }, 3, [0], 3).stamp.pop, 1);
  // the wobble step only exists when asked for
  assert.deepEqual(stepsOf({ mode: 'passed' }).map((s) => s.key), ['stamp']);
  assert.equal(frameState({ mode: 'passed', wobble: true, start: 1 }, 0, [0.2], 4).stamp.pop, 1);
});

test('ticks pile up while the test runs', () => {
  const ticks = [0.5, 1.5, 2.5, 3.5, 4.5].map((t) => frameState({ mode: 'test' }, t, [0], 9).ghosts.ticks);
  for (let i = 1; i < ticks.length; i++) assert.ok(ticks[i] >= ticks[i - 1]);
  assert.ok(ticks[0] < ticks[ticks.length - 1]);
});

test('ghost games are deterministic and stay on their 6x6 board', () => {
  assert.deepEqual(ghostDots(2, 3, 4), ghostDots(2, 3, 4));
  for (let b = 0; b < 3; b++)
    for (let g = 0; g < 5; g++)
      for (let s = 0; s < 8; s++)
        for (const d of ghostDots(b, g, s)) assert.ok(d.c >= 0 && d.c <= 5 && d.r >= 0 && d.r <= 5);
});

test('the board sits inside the landscape stage, far side smaller than near side', () => {
  const st = STAGE.landscape;
  for (const [u, v] of [[0, 0], [8, 0], [0, 8], [8, 8]]) {
    const p = project(u, v);
    assert.ok(p.x >= st.side && p.x <= st.side + st.w, `x ${p.x}`);
    assert.ok(p.y >= st.top && p.y <= st.top + st.h, `y ${p.y}`);
  }
  assert.ok(project(0, 0).s < project(0, 8).s);
  assert.equal(project(4, 4).x, BOARD.cx);
});

test('the walled corner is empty of pieces, and the glow never enters it', () => {
  for (const p of POS_CORNER) assert.ok(!inCorner(sq(p.sq)), `${p.id} on ${p.sq} is inside the corner`);
  for (const name of CORNER_GLOW) assert.ok(!inCorner(sq(name)), `${name} glows inside the corner`);
  assert.equal(CORNER.u1 - CORNER.u0, 3);
});

test('the closing set-up places all 32 pieces on distinct squares', () => {
  assert.equal(POS_START.length, 32);
  assert.equal(new Set(POS_START.map((p) => p.sq)).size, 32);
  assert.equal(frameState({ mode: 'recipe-kitchen' }, 9, [0, 4], 9).hand.placed, 1);
});
