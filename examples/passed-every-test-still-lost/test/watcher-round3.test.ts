// Fixes from the third reel-watcher pass on the long cut (script v0.4): frame 0 teases the illegal
// moves, scenes that blend hold one picture through the blend, labels land on their words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frameState as kitchen } from '../src/anim/KitchenChess.state.ts';
import { frameState as fence, BLEND_HOLD, CONTACT_X } from '../src/anim/RobotFence.state.ts';
import { frameState as cart } from '../src/anim/CartWall.state.ts';
import { frameState as terminal } from '../src/anim/TerminalForget.state.ts';
import { sameWorld } from '../src/timing.ts';
import { TIMELINE } from '../src/timeline.ts';
import { SCENE_TRANSITION, FPS } from '../src/timing.ts';

const BLEND = SCENE_TRANSITION / FPS;

test('hook tease: frame 0 shows both ✕ and the illegal moves, without the word "illegal"', () => {
  const s = kitchen({ mode: 'hook', tease: true }, 0, [0.1], 3.6);
  assert.deepEqual(s.cold.crosses, [1, 1]);
  assert.deepEqual(s.cold.labels, [0, 0]);
  assert.equal(s.cold.slide, 1);
  assert.ok(s.pieces.some((p) => p.id === 'bN2' && p.opacity === 1), 'the knight is back on frame 0');
  const plain = kitchen({ mode: 'hook' }, 0, [0.1], 3.6);
  assert.deepEqual(plain.cold.crosses, [0, 0], 'without tease the hook stays as it was');
});

test('illegal after the tease: same picture at t = 0, each "illegal" on its mark', () => {
  const at = [1.4, 3.0];
  const s0 = kitchen({ mode: 'illegal', tease: true, at }, 0, [0.2], 5);
  assert.deepEqual(s0.cold.crosses, [1, 1]);
  assert.deepEqual(s0.cold.labels, [0, 0]);
  const hookEnd = kitchen({ mode: 'hook', tease: true }, 3.6, [0.1], 3.6);
  assert.deepEqual(
    s0.pieces.filter((p) => p.id !== 'bQ').map((p) => [p.id, p.u, p.v]),
    hookEnd.pieces.filter((p) => p.opacity > 0).map((p) => [p.id, p.u, p.v]),
  );
  assert.equal(kitchen({ mode: 'illegal', tease: true, at }, 1.39, [0.2], 5).cold.labels[0], 0);
  assert.equal(kitchen({ mode: 'illegal', tease: true, at }, 2.99, [0.2], 5).cold.labels[1], 0);
  assert.deepEqual(kitchen({ mode: 'illegal', tease: true, at }, 5, [0.2], 5).cold.labels, [1, 1]);
});

test('calculator after rulebook: the notebook stays big through the blend, then shrinks', () => {
  for (let t = 0; t <= BLEND; t += 1 / 30) assert.equal(kitchen({ mode: 'calculator', fromBig: true }, t, [0.2], 5).shrink, 0);
  assert.equal(kitchen({ mode: 'calculator', fromBig: true }, 5, [0.2], 5).shrink, 1);
  assert.equal(kitchen({ mode: 'calculator' }, 0, [0.2], 5).shrink, 1);
});

test('recipe-kitchen sheet: card on its mark, real data before the tidy rows, gone by line 2', () => {
  const at = [undefined, 2, 5, 8, undefined, undefined];
  const beats = [0.2, 10.6];
  const dur = 17;
  assert.equal(kitchen({ mode: 'recipe-kitchen', setupLen: 7, sheet: true, at }, 1.9, beats, dur).sheet.card, 0);
  const mid = kitchen({ mode: 'recipe-kitchen', setupLen: 7, sheet: true, at }, 6, beats, dur);
  assert.ok(mid.sheet.card === 1 && mid.sheet.real > 0.9 && mid.sheet.tidy === 0);
  assert.equal(kitchen({ mode: 'recipe-kitchen', setupLen: 7, sheet: true, at }, dur, beats, dur).sheet.card, 0);
});

test('RobotFence: blind and gapback end at rest on the fence; question starts there and holds through the blend', () => {
  const dur = 7.3;
  for (const mode of ['blind', 'gapback'] as const) {
    for (let t = dur - BLEND_HOLD + 0.05; t <= dur; t += 1 / 30) {
      const r = fence({ mode }, t, [0.2, 4], dur).world.robots.find((x) => x.kind === 'rulebook')!;
      assert.ok(Math.abs(r.x - CONTACT_X) < 1e-6 && Math.abs(r.y) < 1e-6, `${mode} at t=${t.toFixed(2)}: x=${r.x}`);
    }
  }
  for (let t = 0; t <= BLEND; t += 1 / 30) {
    const r = fence({ mode: 'question' }, t, [0.2, 2.5], 6).world.robots[0];
    assert.ok(Math.abs(r.x - CONTACT_X) < 1e-6, `question at t=${t.toFixed(2)}`);
  }
});

test('TerminalForget: the phone stays centred through the blend from train', () => {
  for (let t = 0; t <= BLEND; t += 1 / 30) assert.equal(terminal({ mode: 'terminal' }, t, [0.2], 6.2).phone.dock, 0);
  assert.equal(terminal({ mode: 'terminal' }, 6.2, [0.2], 6.2).phone.dock, 1);
});

test('CartWall fit: the "same bumps" chip leaves as the bumps spread', () => {
  const dur = 12;
  const at = [2, 5.5, 8];
  for (let t = 0; t <= dur; t += 1 / 30) {
    const s = cart({ mode: 'fit', at }, t, [0.2, 4.5], dur);
    if (s.mode !== 'fit') continue;
    if (s.spread > 0.5) assert.ok(s.same < 0.1, `chip still up at t=${t.toFixed(2)}`);
  }
});

test('CartWall guesses: "placed: never" waits for its own mark', () => {
  const at = [0.8, 2.2, 4.0, 5.2];
  const s = cart({ mode: 'guesses', at }, 5.1, [0.2, 3.6], 7);
  assert.ok(s.mode === 'guesses' && s.label1 > 0.9 && s.label2 === 0);
  const e = cart({ mode: 'guesses', at }, 7, [0.2, 3.6], 7);
  assert.ok(e.mode === 'guesses' && e.label2 === 1);
});

test('a scene that opens a chapter always dips, even after the same component', () => {
  const i = TIMELINE.findIndex((s) => s.id === 'check');
  assert.ok(i > 0);
  assert.equal(TIMELINE[i - 1].anim?.name, TIMELINE[i].anim?.name, 'question1 and check share KitchenChess');
  assert.equal(sameWorld(TIMELINE[i - 1], TIMELINE[i]), false);
  const r = TIMELINE.findIndex((s) => s.id === 'calculator');
  assert.equal(sameWorld(TIMELINE[r - 1], TIMELINE[r]), true, 'rulebook → calculator still blends');
});
