import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frameState, stepsOf, TICKS, type KitchenChessProps, type KitchenMode } from '../src/anim/KitchenChess.state.ts';
import {
  BOARD,
  CORNER,
  CORNER_GLOW,
  ILLEGAL,
  IMAGINE,
  IMAGINED,
  MISMATCHED,
  NEXT_MOVE,
  POS_CORNER,
  POS_MID,
  POS_START,
  QUEEN_ID,
  alongSquares,
  ghostDots,
  inCorner,
  project,
  sq,
} from '../src/anim/kitchenChess.ts';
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
  'hook', 'illegal', 'drift', 'named', 'next', 'imagine', 'fuzzy', 'handoff', 'lose', 'title', 'paper', 'rulebook', 'struck', 'calculator', 'split', 'scoreboard',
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
  { mode: 'handoff', clear: true },
  { mode: 'test', noteOut: true },
  { mode: 'recipe-kitchen', clear: true, setupLen: 7 },
  { mode: 'recipe-kitchen', setupLen: Number.NaN },
  { mode: 'recipe-kitchen', setupLen: 999 },
  { mode: 'imagine', start: 1 },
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

// ---------------------------------------------------------------------------------------------
// Script v0.4: cold open (rows 2-4), chapter 1 (rows 8-9), row 5 and row 60 joins.

const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** Everything the drawing reads that must not jump between two consecutive kitchen scenes. */
const picture = (st: ReturnType<typeof frameState>) => ({
  dim: r3(st.dim),
  hand: r3(st.hand.opacity),
  pieces: st.pieces
    .filter((p) => p.opacity > 0)
    .map((p) => `${p.id}@${r3(p.u)},${r3(p.v)},${r3(p.h)}:${r3(p.opacity)}`)
    .sort(),
  cold: {
    ...st.cold,
    imagined: st.cold.imagined.filter((p) => p.opacity > 0).map((p) => `${p.id}@${r3(p.u)},${r3(p.v)}:${r3(p.opacity)}`).sort(),
    arrow: { draw: r3(st.cold.arrow.draw), opacity: r3(st.cold.arrow.opacity) },
  },
});
const end = (p: KitchenChessProps, dur = 7) => picture(frameState(p, dur, [0.2], dur));
const first = (p: KitchenChessProps) => picture(frameState(p, 0, [0.2], 7));

test('each new kitchen mode starts on the picture the previous one ends on (no dip, no jump)', () => {
  const chain: [KitchenChessProps, KitchenChessProps][] = [
    [{ mode: 'hook' }, { mode: 'illegal' }],
    [{ mode: 'illegal' }, { mode: 'drift' }],
    [{ mode: 'drift' }, { mode: 'named' }],
    [{ mode: 'named' }, { mode: 'handoff', clear: true }],
    [{ mode: 'next' }, { mode: 'imagine' }],
    [{ mode: 'recipe' }, { mode: 'recipe-kitchen', clear: true }],
  ];
  for (const [a, b] of chain) assert.deepEqual(first(b), end(a), `${a.mode} → ${b.mode}`);
  // handoff → test with the rulebook still on the table: the ghost boards have not come in yet
  assert.equal(frameState({ mode: 'test', noteOut: true }, 0, [0.2], 7).ghosts.appear, 0);
  // and `clear` really clears: the handoff ends on the plain kitchen, the set-up on the bare board
  const h = frameState({ mode: 'handoff', clear: true }, 7, [0.2], 7).cold;
  assert.deepEqual([h.bubble, h.overlay, h.label, h.phoneSide], [0, 0, 0, 0]);
  const rk = frameState({ mode: 'recipe-kitchen', clear: true }, 1.2, [0.2, 9], 12);
  assert.equal(rk.dim, 0);
  assert.ok(rk.pieces.filter((p) => p.opacity > 0).every((p) => p.id.startsWith('s')), 'only set-up pieces left');
});

test('row 2: the bishop slides through a pawn, a captured knight comes back, each gets a ✕', () => {
  const occupied = new Map(POS_MID.map((p) => [p.sq, p]));
  const [from, through, to] = ILLEGAL.bishop.path;
  assert.equal(occupied.get(from)?.id, ILLEGAL.bishop.id);
  assert.equal(occupied.get(through)?.kind, 'P', 'a pawn stands in the way');
  assert.equal(through, ILLEGAL.bishop.through);
  const a = sq(from);
  const c = sq(to);
  assert.equal(Math.abs(c.u - a.u), Math.abs(c.v - a.v), 'a bishop line (diagonal)');
  assert.ok(!occupied.has(to));
  // the knight: the chatbot has only one left, and its old square is empty
  assert.equal(POS_MID.filter((p) => p.side === 'b' && p.kind === 'N').length, 1);
  assert.ok(!occupied.has(ILLEGAL.knight.sq));
  const beats = [0.2];
  const before = frameState({ mode: 'illegal' }, 0.1, beats, 5);
  assert.deepEqual(before.cold.crosses, [0, 0]);
  assert.ok(!before.pieces.some((p) => p.id === ILLEGAL.knight.id));
  const done = frameState({ mode: 'illegal' }, 5, beats, 5);
  assert.deepEqual(done.cold.crosses, [1, 1]);
  const b = done.pieces.find((p) => p.id === ILLEGAL.bishop.id)!;
  assert.deepEqual([b.u, b.v], [c.u, c.v]);
  assert.equal(done.pieces.find((p) => p.id === ILLEGAL.knight.id)?.opacity, 1);
  // mid-slide the bishop is on the pawn's square: through it, not round it
  const mid = alongSquares(ILLEGAL.bishop.path, 0.5);
  assert.deepEqual(mid, sq(through));
});

test('rows 3-4: the imagined board starts as the real one and drifts onto empty squares; the label comes last', () => {
  const real = new Set(POS_MID.filter((p) => p.id !== QUEEN_ID).map((p) => p.sq));
  for (const m of IMAGINED) {
    assert.ok(!real.has(m.to), `${m.id} drifts onto ${m.to}, which is occupied`);
    if (m.from) assert.equal(POS_MID.find((p) => p.id === m.id)?.sq, m.from);
  }
  assert.ok(MISMATCHED.length >= IMAGINED.length);
  const at = (t: number) => frameState({ mode: 'drift' }, t, [0.2], 7);
  // before the drift the bubble board shows the real position
  const still = at(1.5).cold.imagined.filter((p) => p.opacity > 0);
  assert.equal(still.length, POS_MID.length - 1);
  // at the end every imagined piece sits on its wrong square
  const drifted = at(7).cold.imagined;
  for (const m of IMAGINED) {
    const p = drifted.find((q) => q.id === m.id)!;
    assert.deepEqual([p.u, p.v], [sq(m.to).u, sq(m.to).v], m.id);
  }
  assert.equal(at(7).cold.label, 0, 'the name waits for row 4');
  assert.equal(frameState({ mode: 'named' }, 0, [0.2], 4).cold.label, 0);
  assert.equal(frameState({ mode: 'named' }, 4, [0.2], 4).cold.label, 1);
});

test('rows 8-9: the arrow, then the knight lands; the hand hovers and the reply plays above the board', () => {
  const a = sq(NEXT_MOVE.from);
  const b = sq(NEXT_MOVE.to);
  assert.deepEqual([Math.abs(b.u - a.u), Math.abs(b.v - a.v)].sort(), [1, 2], 'a knight move');
  const next = (t: number) => frameState({ mode: 'next' }, t, [0.2], 4);
  assert.equal(next(0.5).cold.arrow.draw, 0);
  assert.equal(next(0.5).pieces.find((p) => p.id === NEXT_MOVE.id)?.u, a.u);
  assert.ok(next(1.9).cold.arrow.draw > 0.9, 'the arrow is drawn before the knight moves');
  assert.equal(next(1.9).pieces.find((p) => p.id === NEXT_MOVE.id)?.u, a.u);
  const landed = next(4).pieces.find((p) => p.id === NEXT_MOVE.id)!;
  assert.deepEqual([landed.u, landed.v, r3(landed.h)], [b.u, b.v, 0]);
  // the considered move is a clear bishop diagonal, the reply recaptures on the same square
  const m0 = sq(IMAGINE.mine.from);
  const m1 = sq(IMAGINE.mine.to);
  assert.equal(Math.abs(m1.u - m0.u), Math.abs(m1.v - m0.v));
  assert.equal(POS_MID.find((p) => p.sq === IMAGINE.mine.from)?.id, IMAGINE.mine.id);
  assert.equal(POS_MID.find((p) => p.sq === IMAGINE.reply.from)?.id, IMAGINE.reply.id);
  assert.equal(IMAGINE.reply.to, IMAGINE.mine.to);
  const img = (t: number) => frameState({ mode: 'imagine' }, t, [0.2], 5);
  assert.equal(img(0).hand.opacity, 0);
  assert.ok(img(1.4).hand.opacity > 0.9);
  assert.ok(!img(1.4).pieces.some((p) => p.ghost), 'no ghost before the hand has come in');
  const g = img(3).pieces.filter((p) => p.ghost);
  assert.ok(g.length > 0 && g.every((p) => p.h > 50 && p.opacity < 0.6), 'ghosts are faint and above the board');
  // the real pieces never move in row 9
  const real = img(5).pieces.filter((p) => !p.ghost);
  assert.deepEqual(real.map((p) => `${p.id}@${p.u},${p.v}`).sort(), next(4).pieces.filter((p) => p.opacity > 0).map((p) => `${p.id}@${p.u},${r3(p.v)}`).sort());
  assert.ok(img(5).hand.opacity > 0.9, 'the hand is still hovering at the end');
});

test('row 60: the set-up length is a prop, clamped, and always finishes', () => {
  assert.equal(stepsOf({ mode: 'recipe-kitchen', setupLen: 7 }).find((s) => s.key === 'setup')?.len, 7);
  assert.equal(stepsOf({ mode: 'recipe-kitchen', setupLen: 999 }).find((s) => s.key === 'setup')?.len, 20);
  assert.equal(stepsOf({ mode: 'recipe-kitchen', setupLen: Number.NaN }).find((s) => s.key === 'setup')?.len, 3.6);
  const half = frameState({ mode: 'recipe-kitchen', clear: true, setupLen: 7 }, 4.5, [0.2, 9], 12);
  assert.ok(half.hand.placed > 0.3 && half.hand.placed < 0.7);
  assert.equal(frameState({ mode: 'recipe-kitchen', clear: true, setupLen: 7 }, 12, [0.2, 9], 12).hand.placed, 1);
});
