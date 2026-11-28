import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CUT_OUT, ENTER, ENTER_LEAD, MODES, OPACITY, POSES, STEPS, coldSlide, frameState, type Mode } from '../src/anim/ChessReel.state.ts';
import { GAMES, ILLEGAL, POS_MID, TALLY, alongSquares, fanTree, project, sq } from '../src/anim/chessGeo.ts';
import { TIMELINE } from '../src/timeline.ts';
import { STAGE } from '../src/layout.ts';

const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) <= eps;

test('every mode is total: finite numbers, steps and opacities within [0, 1]', () => {
  for (const mode of MODES) {
    for (const { beats, dur } of [
      { beats: [0.3, 2], dur: 5 },
      { beats: [], dur: 4 },
      { beats: [9], dur: 3 },
      { beats: [0], dur: 0.4 },
    ]) {
      for (const t of [-1, 0, 0.5, dur / 2, dur, dur + 3]) {
        const s = frameState({ mode, from: MODES[Math.max(0, MODES.indexOf(mode) - 1)], at: [0.5, undefined, 9] }, t, beats, dur);
        for (const [k, v] of Object.entries(s.step)) assert.ok(v >= 0 && v <= 1, `${mode} step ${k}=${v}`);
        for (const [k, v] of Object.entries(s.pose)) {
          assert.ok(Number.isFinite(v), `${mode} pose ${k}`);
          if (k.endsWith('O') || k.startsWith('lit')) assert.ok(v >= -1e-9 && v <= 1 + 1e-9, `${mode} pose ${k}=${v}`);
        }
        for (const p of s.pieces) assert.ok(Number.isFinite(p.u) && Number.isFinite(p.v) && Number.isFinite(p.h), `${mode} piece ${p.id}`);
        for (const v of [s.enter, s.crossB, s.crossN, s.laugh]) assert.ok(v >= 0 && v <= 1, `${mode} ${v}`);
        assert.ok(s.clock >= 0 && Number.isFinite(s.clock));
      }
    }
  }
});

test('every step has finished by the scene end', () => {
  for (const mode of MODES) {
    const s = frameState({ mode }, 6, [0.4, 1.2], 6);
    for (const st of STEPS[mode]) assert.equal(s.step[st.name], 1, `${mode}.${st.name}`);
  }
});

test('a scene opens in the layout of the one before and ends in its own (blend continuity)', () => {
  for (let i = 1; i < MODES.length; i++) {
    const from = MODES[i - 1];
    const mode = MODES[i];
    const start = frameState({ mode, from }, 0, [], 6).pose;
    const end = frameState({ mode, from }, 6, [], 6).pose;
    const prevEnd = frameState({ mode: from, from: MODES[Math.max(0, i - 2)] }, 6, [], 6).pose;
    for (const k of Object.keys(POSES[mode]) as (keyof typeof start)[]) {
      // step-driven fields (seats lights, the sheet and calculator arriving, phones) start at 0 by design
      if (['lit0', 'lit1', 'lit2', 'shO', 'caO', 'spO', 'bpO', 'boardO'].includes(k)) continue;
      // in CUT_OUT scenes what leaves is already gone (it fades out with the old scene underneath)
      if (CUT_OUT.includes(mode) && OPACITY.includes(k) && POSES[mode][k] < prevEnd[k]) {
        assert.ok(close(start[k], POSES[mode][k]), `${from}->${mode}: ${k} should be cut out`);
        continue;
      }
      assert.ok(close(start[k], prevEnd[k]), `${from}->${mode}: ${k} starts at ${start[k]}, previous ended at ${prevEnd[k]}`);
    }
    assert.ok(frameState({ mode, from }, ENTER_LEAD + ENTER + 0.01, [], 6).enter === 1);
    // nothing moves while the new scene fades in over the old one
    assert.equal(frameState({ mode, from }, ENTER_LEAD - 0.01, [], 6).enter, 0);
    for (const k of Object.keys(end) as (keyof typeof end)[]) {
      if (['lit0', 'lit1', 'lit2', 'shO', 'caO', 'spO', 'bpO', 'boardO'].includes(k)) continue;
      assert.ok(close(end[k], POSES[mode][k]), `${mode}: ${k}`);
    }
  }
});

test('what leaves is gone from the incoming picture: cabinet under AlphaZero, robots under the phone, match phones in close', () => {
  assert.equal(frameState({ mode: 'alphazero', from: 'deepblue' }, 0, [], 9).pose.cabO, 0);
  assert.equal(frameState({ mode: 'alone', from: 'alphazero' }, 0, [], 3).pose.robO, 0);
  const c = frameState({ mode: 'close', from: 'tally' }, 0.3, [], 9).pose;
  assert.equal(c.spO, 0);
  assert.equal(c.bpO, 0);
});

test('frame 0 already shows the illegal move: the bishop on its pawn, the cross up, the hand laughing', () => {
  const s = frameState({ mode: 'cold' }, 0, [0.1], 3.4);
  const bishop = s.pieces.find((p) => p.id === ILLEGAL.bishop.id)!;
  const pawn = sq(ILLEGAL.bishop.through);
  assert.ok(Math.hypot(bishop.u - pawn.u, bishop.v - pawn.v) < 0.05, 'bishop on b7 at frame 0');
  assert.equal(s.crossB, 1);
  assert.equal(s.laugh, 1);
  assert.equal(s.pose.handO, 1);
  assert.ok(coldSlide(0) > 0 && coldSlide(3) === 1);
  const end = frameState({ mode: 'cold' }, 3.4, [0.1], 3.4).pieces.find((p) => p.id === ILLEGAL.bishop.id)!;
  assert.deepEqual({ u: end.u, v: end.v }, sq('a6'));
});

test('the knight jumps on its mark and lands on e4, the second cross follows', () => {
  const before = frameState({ mode: 'illegal', from: 'cold', at: [1, 1.6] }, 0.9, [0.2], 3.6);
  assert.equal(before.crossN, 0);
  assert.deepEqual(
    (({ u, v }) => ({ u, v }))(before.pieces.find((p) => p.id === ILLEGAL.knight.id)!),
    sq(ILLEGAL.knight.from),
  );
  const after = frameState({ mode: 'illegal', from: 'cold', at: [1, 1.6] }, 3.6, [0.2], 3.6);
  const n = after.pieces.find((p) => p.id === ILLEGAL.knight.id)!;
  assert.deepEqual({ u: n.u, v: n.v }, sq(ILLEGAL.knight.to));
  assert.equal(after.crossN, 1);
});

test('seats light one by one on their marks; crosses leave', () => {
  const at = [1, 2, 3, 3.5];
  const s = frameState({ mode: 'seats', from: 'illegal', at }, 2.1, [0.3], 4.5);
  assert.equal(s.pose.lit0, 1);
  assert.ok(s.pose.lit1 > 0 && s.pose.lit1 < 1);
  assert.equal(s.pose.lit2, 0);
  assert.equal(frameState({ mode: 'seats', from: 'illegal', at }, 4.5, [0.3], 4.5).crossB, 0);
});

test('the crown lands after the games, not on top of them', () => {
  const s = frameState({ mode: 'match', from: 'small', at: [0.3, 1.5, 2] }, 4, [0.2], 7.2);
  assert.ok(s.step.games > 0 && s.step.games < 1);
  assert.equal(s.step.crown, 0);
  assert.equal(frameState({ mode: 'match', from: 'small', at: [0.3, 1.5, 2] }, 7.2, [0.2], 7.2).step.crown, 1);
});

test('data shown on screen matches the sources', () => {
  assert.equal(TALLY.small, 0);
  assert.equal(TALLY.big, 6);
  assert.equal(TALLY.bigOther, 5);
  assert.ok(GAMES.filter((g) => g === 'w').length > GAMES.length / 2, 'the small phone wins most games');
  assert.equal(fanTree(4, 3).length, 3 + 9 + 27 + 81);
  assert.equal(POS_MID.filter((p) => p.sq === 'e4').length, 0, 'e4 is empty for the knight');
  // the knight's jump c6-e4 is not a knight move
  const a = sq(ILLEGAL.knight.from);
  const b = sq(ILLEGAL.knight.to);
  const d = [Math.abs(a.u - b.u), Math.abs(a.v - b.v)].sort();
  assert.notDeepEqual(d, [1, 2]);
  const mid = alongSquares(ILLEGAL.bishop.path, 0.5);
  assert.deepEqual(mid, sq(ILLEGAL.bishop.through));
});

test('the board stays inside the vertical stage in every layout', () => {
  const corners = [project(-0.32, -0.32, 95), project(8.32, -0.32, 95), project(-0.32, 8.32), project(8.32, 8.32)];
  const st = STAGE.vertical;
  for (const mode of MODES) {
    const P = POSES[mode];
    if (P.boardO === 0) continue;
    for (const c of corners) {
      const x = P.bx + c.x * P.bs;
      const y = P.by + c.y * P.bs;
      assert.ok(x >= st.side && x <= st.side + st.w, `${mode}: x ${x}`);
      assert.ok(y >= 280 && y <= 1280, `${mode}: y ${y}`);
    }
  }
});

test('the timeline: one ChessReel picture, each scene starting from the one before', () => {
  const reels = TIMELINE.filter((s) => s.anim?.name === 'ChessReel');
  assert.equal(reels.length, MODES.length);
  reels.forEach((s, i) => {
    const props = s.anim!.props as { mode: Mode; from?: Mode; at?: unknown[] };
    assert.equal(props.mode, MODES[i]);
    if (i > 0) assert.equal(props.from, MODES[i - 1]);
    if (i > 0) assert.ok(Array.isArray(props.at), `${s.id} resolved its marks`);
    for (const a of props.at ?? []) if (a !== undefined) assert.ok(Number.isFinite(a as number), `${s.id} mark ${a}`);
  });
  assert.equal(TIMELINE[0].kind, 'intro');
  assert.equal(TIMELINE.at(-1)!.kind, 'outro');
});
