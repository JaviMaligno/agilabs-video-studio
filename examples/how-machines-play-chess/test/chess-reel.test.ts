import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CUT_OUT, DB_LEFT, DISSOLVE, ENTER, FADE_IN_END, FADE_IN_START, FADE_OUT_END, FADE_OUT_START, ENTER_LEAD, KAS_EARLIEST, MODES, OPACITY, POSES, STEPS, coldSlide, frameState, type Mode } from '../src/anim/ChessReel.state.ts';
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
        for (const v of [s.enter, s.crossB, s.crossN, s.laugh, s.sceneO]) assert.ok(v >= 0 && v <= 1, `${mode} ${v}`);
        for (const [k, v] of Object.entries(s.real)) assert.ok(v >= 0 && v <= 1, `${mode} real.${k}=${v}`);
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
    if (DISSOLVE.includes(mode)) {
      // a dissolve: the incoming picture is in its own layout from the first frame
      for (const k of Object.keys(POSES[mode]) as (keyof typeof start)[]) {
        if (['lit0', 'lit1', 'lit2', 'shO', 'caO', 'spO', 'bpO', 'boardO'].includes(k)) continue;
        assert.ok(close(start[k], POSES[mode][k]), `${from}->${mode} (dissolve): ${k}`);
      }
      continue;
    }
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
      // Deep Blue's photo ends slid to the left (it opens big and centred)
      if (mode === 'deepblue' && k in DB_LEFT) {
        assert.ok(close(end[k], DB_LEFT[k as keyof typeof DB_LEFT]), `${mode}: ${k} slid`);
        continue;
      }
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
  // Kasparov's photo is not on frame 0, with or without its mark, even in a very short scene
  assert.equal(s.real.kas, 0);
  assert.equal(frameState({ mode: 'cold', at: [0] }, 0, [0.1], 3.4).real.kas, 0);
  assert.equal(frameState({ mode: 'cold' }, 0, [0.1], 0.4).real.kas, 0);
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

test('real images: Kasparov from "champion" into row 2, then gone; the cards meet across the cut', () => {
  const champion = 3.2;
  assert.equal(frameState({ mode: 'cold', at: [champion] }, champion - 0.05, [0.1], 4.4).real.kas, 0);
  assert.ok(KAS_EARLIEST > 0);
  const endCold = frameState({ mode: 'cold', at: [champion] }, 4.4, [0.1], 4.4).real.kas;
  assert.equal(endCold, 1);
  const at = [2, 2.6, 1.2];
  assert.equal(frameState({ mode: 'illegal', from: 'cold', at }, 0, [0.2, 1.5], 3.6).real.kas, endCold, 'row 2 opens with the card still up');
  assert.ok(frameState({ mode: 'illegal', from: 'cold', at }, 1.3, [0.2, 1.5], 3.6).real.kas < 1);
  assert.equal(frameState({ mode: 'illegal', from: 'cold', at }, 1.8, [0.2, 1.5], 3.6).real.kas, 0);
  for (const mode of MODES.filter((m) => m !== 'cold' && m !== 'illegal')) assert.equal(frameState({ mode }, 99, [], 5).real.kas, 0, mode);
});

test('real images: the AlphaZero chart is up from the first frame, "≈4 hours" on "hours", crown leaves Stockfish on "day"', () => {
  const at = [1.3, 2, 3, 4.2, 5.6, 7.4];
  const st = (t: number) => frameState({ mode: 'alphazero', from: 'deepblue', at }, t, [1.2], 9.4).real;
  assert.equal(st(0).chart, 1, 'chart on the table from the first frame');
  assert.equal(st(4.1).hours, 0);
  assert.equal(st(4.9).hours, 1);
  assert.equal(st(5.5).stockLine, 0);
  assert.ok(st(6.5).stockLine > 0, 'Stockfish line lit while it holds the crown');
  assert.equal(st(9.4).stockLine, 0, 'unlit once AlphaZero has taken the crown');
  assert.equal(st(9.4).chart, 1);
  assert.equal(st(9.4).hours, 1);
  // only in its own scene
  assert.equal(frameState({ mode: 'alone', from: 'alphazero' }, 0, [], 3).real.chart, 0);
});

test('real images: the sheet steps aside, DeepMind\'s page comes in, holds, zooms, highlights, and is gone before the rules are written', () => {
  // clear, paper, hold, zoom, hl, leave, back, write, l1, l2, l3
  const at = [0.6, 1.85, undefined, undefined, undefined, 6.2, undefined, 6.6, 7.3, 8.4, 9.6];
  const st = (t: number) => frameState({ mode: 'rules', from: 'fix', at }, t, [0.9, 6.15, 8.0], 11.2);
  assert.equal(st(0.5).pose.shO, 1, 'sheet still there during the cross-fade');
  assert.ok(Math.abs(st(1.3).pose.shO - 0.3) < 1e-9, 'sheet stays on the table, dimmed, under the page');
  assert.ok(st(1.3).pose.caO > 0, 'calculator too');
  assert.equal(st(1.8).real.paper, 0, 'page waits for "DeepMind"');
  assert.equal(st(2.5).real.paper, 1);
  assert.equal(st(2.7).real.zoom, 0, 'title block held');
  assert.equal(st(3.6).real.zoom, 1);
  assert.equal(st(3.5).real.hl, 0);
  assert.equal(st(4.2).real.hl, 1);
  assert.ok(6.2 - (1.85 + 0.6 + 0.3 + 0.8 + 0.6) >= 2, 'highlight held 2 s');
  assert.equal(st(6.0).real.paper, 1, 'still up just before "give"');
  assert.equal(st(6.75).real.paper, 0, 'gone');
  assert.equal(st(7.3).pose.shO, 1, 'sheet back');
  assert.equal(st(7.25).step.l1, 0, 'before the first rule');
  assert.equal(st(11.2).real.arxiv, 1, 'tiny arXiv label stays');
});

test('the timeline: Kasparov on "champion", the page before its voice, and its zoom readable before "give"', () => {
  const props = (id: string) => TIMELINE.find((s) => s.id === id)!.anim!.props as { at: (number | undefined)[] };
  const cold = props('cold').at;
  assert.ok(cold[0]! >= KAS_EARLIEST, `Kasparov at ${cold[0]}`);
  const r = props('rules').at;
  const rules = TIMELINE.find((s) => s.id === 'rules')!;
  assert.equal(r[0], 0.6, 'sheet steps aside once the cross-fade is over');
  assert.ok(r[1]! > rules.lines[0].start, 'page comes in on "DeepMind", not before the voice');
  const hlEnd = r[1]! + STEPS.rules.slice(1, 5).reduce((a, s) => a + s.len, 0);
  assert.ok(r[5]! - hlEnd >= 2, `highlight held for ${(r[5]! - hlEnd).toFixed(2)} s`);
  assert.ok(r[8]! >= r[5]! + STEPS.rules[5].len, 'the first rule after the page has gone');
  // row 2's first caption waits for the hook card to fade (18-frame cross-fade)
  assert.ok(TIMELINE.find((s) => s.id === 'illegal')!.lines[0].start >= 0.6);
  // row 13: the big phone is in during the first line
  const m = props('match').at;
  assert.ok(m[1]! < TIMELINE.find((s) => s.id === 'match')!.lines[1].start);
});

test('real chat in row 2: after the knight, the phone slides in, zooms onto "Kd7", then the stamp; it leaves as row 3 comes in', () => {
  const at = [0.6, undefined, 1, 2.1, 2.6];
  const st = (t: number) => frameState({ mode: 'illegal', from: 'cold', at }, t, [0.2, 2], 5.8);
  assert.equal(st(0).real.chat, 0, 'not on the first frame of row 2');
  assert.equal(st(1.2).step.jump, 1, 'knight has jumped');
  assert.equal(st(2.05).real.chat, 0);
  assert.equal(st(2.75).real.chat, 1);
  assert.equal(st(2.55).real.chatZoom, 0);
  assert.equal(st(3.4).real.chatZoom, 1);
  assert.equal(st(3.35).real.stamp, 0, 'stamp follows the zoom');
  assert.equal(st(5.8).real.stamp, 1);
  const seats0 = frameState({ mode: 'seats', from: 'illegal' }, 0, [0.3], 4.2).real;
  assert.deepEqual([seats0.chat, seats0.chatZoom, seats0.stamp], [1, 1, 1], 'row 3 opens on the stamped chat');
  assert.equal(frameState({ mode: 'seats', from: 'illegal' }, 4.2, [0.3], 4.2).real.chat, 0);
  for (const mode of MODES.filter((m) => m !== 'illegal' && m !== 'seats')) assert.equal(frameState({ mode }, 99, [], 5).real.chat, 0, mode);
});

test('row 8: "what it thinks" then "the real board", ring on b7 then the cross; both leave as row 9 comes in', () => {
  const at = [0.6, 1.75, 2.8, 3.4, 4.0];
  const st = (t: number) => frameState({ mode: 'blurry', from: 'read', at }, t, [0.2, 2.5], 5.4).real;
  assert.equal(st(ENTER_LEAD + ENTER - 0.01).think, 0, 'waits until the phone has settled');
  assert.equal(st(2.1).think, 1);
  assert.equal(st(1.7).truth, 0);
  assert.equal(st(2.4).truth, 1);
  assert.equal(st(2.75).ringB7, 0);
  assert.equal(st(3.35).ghost, 0);
  assert.ok(st(3.7).ghost > 0 && st(3.7).ghost < 1, 'the ghost bishop moves during "slip through"');
  assert.equal(st(4.0).ghost, 1);
  assert.equal(st(3.95).crossB7, 0);
  assert.equal(st(5.4).crossB7, 1);
  const fix0 = frameState({ mode: 'fix', from: 'blurry' }, 0, [0.2], 3.2).real;
  assert.deepEqual([fix0.think, fix0.truth], [0, 0], 'row 9 opens without them');
  // they leave in row 8's last moments, gone before row 9 fades in over it
  const end = (t: number) => frameState({ mode: 'blurry', from: 'read', at }, t, [0.2, 2.5], 5.4).real;
  assert.equal(end(5.4 - FADE_OUT_START - 0.01).think, 1);
  assert.equal(end(5.4 - FADE_OUT_END + 0.001).think, 0);
});

test('row 4: Deep Blue opens big and centred, slides left for the tree', () => {
  const at = [0.3, 1.1, 3.2, 3.6, 2.9];
  const p0 = frameState({ mode: 'deepblue', from: 'seats', at }, 2.0, [0.3, 2.9], 6.6).pose;
  assert.equal(p0.cabW, POSES.deepblue.cabW);
  assert.ok(p0.cabX + p0.cabW / 2 > 500 && p0.cabX + p0.cabW / 2 < 580, 'centred');
  const p1 = frameState({ mode: 'deepblue', from: 'seats', at }, 6.6, [0.3, 2.9], 6.6).pose;
  assert.deepEqual([p1.cabX, p1.cabY, p1.cabW], [DB_LEFT.cabX, DB_LEFT.cabY, DB_LEFT.cabW]);
  assert.ok(at[4]! <= at[2]!, 'slides before the tree draws');
});

test('dissolves: AlphaZero, the phone alone and the closing seats are in their layout from the first frame', () => {
  for (const [mode, from] of [['alphazero', 'deepblue'], ['alone', 'alphazero'], ['close', 'tally']] as [Mode, Mode][]) {
    const s = frameState({ mode, from }, 0, [], 6);
    assert.equal(s.enter, 1, mode);
  }
  const c = frameState({ mode: 'close', from: 'tally' }, 0, [], 9).pose;
  assert.deepEqual([c.cabO, c.robO, c.phO], [1, 1, 1], 'three seats built while the tally leaves');
});

test('staggered dissolves: the outgoing picture is gone before the incoming one shows (overlap under 0.3 s)', () => {
  const dur = 9.4;
  const out = (t: number) => frameState({ mode: 'alphazero', from: 'deepblue', fadeOut: true }, t, [], dur).sceneO;
  const inn = (t: number) => frameState({ mode: 'alone', from: 'alphazero' }, t, [], 3.4).sceneO;
  assert.equal(out(dur - FADE_OUT_START - 0.01), 1);
  assert.ok(out(dur - FADE_OUT_END) < 1e-9);
  assert.equal(inn(FADE_IN_START), 0);
  assert.equal(inn(FADE_IN_END), 1);
  // overlap: incoming starts showing at FADE_IN_START after the hand-over (0.6 s before the end); outgoing gone 0.3 s before the end
  const overlap = (0.6 - FADE_OUT_END) - FADE_IN_START;
  assert.ok(overlap <= 0.3, `overlap ${overlap}`);
  for (const id of ['deepblue', 'alphazero', 'tally']) {
    const sc = TIMELINE.find((s) => s.id === id)!;
    assert.equal((sc.anim!.props as { fadeOut?: boolean }).fadeOut, true, id);
  }
});

test('row 12: the board never leaves without the grid there', () => {
  for (let t = 0; t <= 5.4; t += 0.05) {
    const s = frameState({ mode: 'small', from: 'lookahead', at: [0.8, 0.8, 1.6] }, t, [0.2], 5.4);
    assert.ok(s.pose.boardO + Math.max(s.step.ttt, s.step.shrink) >= 0.99, `t=${t.toFixed(2)}`);
  }
});
