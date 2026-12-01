import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  frameState,
  CONTACT_X,
  COST,
  GAP,
  LANE,
  LANE_CONTACT_X,
  QUESTION,
  RING,
  ROBOT_R,
  SCALE_LABELS,
  START,
  VERDICT_LABEL,
  SAME_LABEL,
  type RobotFenceMode,
} from '../src/anim/RobotFence.state.ts';

const MODES: RobotFenceMode[] = ['intro', 'free', 'blind', 'gapfront', 'gapback', 'question'];
const PROGRESS = new Set(['progress', 'appear', 'grow', 'fill', 'draw', 'pop', 'opacity', 'emphasis', 'drop', 'needle', 'hole', 'label', 'trail', 'dim', 'first', 'strike', 'second', 'cells', 'centre']);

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

const SCENARIOS = [
  { beats: [0.3, 2.4, 4.6], dur: 8 },
  { beats: [], dur: 6 },
  { beats: [0.2], dur: 0.4 },
  { beats: [5, 9, 30], dur: 7 },
  { beats: [NaN, Infinity], dur: 5 },
  { beats: [0.5, 1, 2], dur: Infinity },
];

test('RobotFence: total and bounded in every mode', () => {
  for (const mode of MODES) {
    for (const { beats, dur } of SCENARIOS) {
      const ts = [-1, 0, ...beats.filter(Number.isFinite), dur, dur + 3, 0.01, 1.7, 3.3].filter((x) => Number.isFinite(x));
      for (const t of ts) check(frameState({ mode }, t, beats, dur), `${mode}@${t}[${beats}|${dur}]`);
      check(frameState({ mode }, 1e9, beats, dur), `${mode}@1e9`);
    }
  }
});

const end = (mode: RobotFenceMode, beats = [0.3, 2.4, 4.6], dur = 9) => frameState({ mode }, dur, beats, dur);
const start = (mode: RobotFenceMode, beats = [0.3, 2.4, 4.6], dur = 9) => frameState({ mode }, 0, beats, dur);

test('RobotFence: intro shows nothing before its beat and ends with robot, fence and prize', () => {
  const pre = frameState({ mode: 'intro' }, 0.1, [1], 6);
  assert.equal(pre.world.robots[0].opacity, 0);
  assert.equal(pre.world.ring.draw, 0);
  assert.equal(pre.world.star.pop, 0);
  const e = end('intro');
  assert.equal(e.world.ring.draw, 1);
  assert.equal(e.world.star.pop, 1);
  assert.equal(e.world.robots.length, 1);
  assert.deepEqual([e.world.robots[0].x, e.world.robots[0].y], [START.x, START.y]);
  assert.equal(e.panel.meter.opacity, 0);
});

test('RobotFence: free — disc over the fenced area, two robots move identically to the same stop', () => {
  const beats = [0.3];
  for (const t of [0, 1, 1.9, 2.3, 2.8, 3.4, 4.2, 6]) {
    const s = frameState({ mode: 'free' }, t, beats, 7);
    const [truth, rule] = s.world.robots;
    assert.equal(truth.kind, 'truth');
    assert.equal(rule.kind, 'rulebook');
    assert.equal(truth.x, rule.x, `same x at ${t}`);
    assert.equal(truth.y, -rule.y, `mirror lanes at ${t}`);
  }
  const e = end('free', beats, 7);
  assert.equal(e.world.disc.opacity, 1);
  assert.ok(Math.abs(e.world.robots[0].x - LANE_CONTACT_X) < 1e-9);
  assert.ok(Math.abs(e.world.robots[1].y - LANE) < 1e-9);
  // Stopped by the fence: the robot's edge touches the outer rim.
  assert.ok(Math.abs(Math.hypot(LANE_CONTACT_X, LANE) - (RING.outer + ROBOT_R)) < 0.05);
  assert.ok(e.panel.steps.cells.every((c) => c === 1));
  assert.equal(e.panel.steps.label, 1);
  assert.equal(SAME_LABEL, 'same move, every step');
});

test('RobotFence: the meter shows the article numbers exactly', () => {
  assert.equal(end('blind').panel.meter.text, '1.116');
  assert.equal(end('gapfront').panel.meter.text, '0.029');
  assert.equal(end('gapback').panel.meter.text, '1.116');
  assert.equal(end('question').panel.meter.text, '1.116');
  assert.equal(COST.blind, '1.116');
  assert.equal(COST.front, '0.029');
  assert.equal(SCALE_LABELS.zero, '0 = as good as the truth');
  assert.equal(SCALE_LABELS.one, '1.0 = acting at random');
  // Past 1.0 on the bar (needle is a fraction of METER_MAX = 1.25).
  assert.ok(end('blind').panel.meter.needle > 0.8);
  assert.ok(end('gapfront').panel.meter.needle < 0.05);
  // blind: the meter waits for its second beat.
  assert.equal(frameState({ mode: 'blind' }, 1.0, [0.3, 2.4], 8).panel.meter.opacity, 0);
});

test('RobotFence: blind charges the fence; gapfront reaches the prize; gapback is back at the wall', () => {
  const b = end('blind');
  assert.equal(b.world.promised.draw, 1);
  assert.equal(b.world.bubble.opacity, 1);
  assert.equal(b.world.robots.filter((r) => r.opacity > 0).length, 1);
  assert.deepEqual([b.world.robots[1].x, b.world.robots[1].y], [CONTACT_X, 0]);
  // Contacts happen during the scene.
  const hits = Array.from({ length: 80 }, (_, i) => frameState({ mode: 'blind' }, i * 0.1, [0.3, 2.4], 8).world.sparks.length).filter((n) => n > 0);
  assert.ok(hits.length > 5);

  const f = end('gapfront');
  assert.ok(Math.abs(f.world.ring.gap - GAP) < 1e-9);
  assert.equal(f.world.ring.angle, Math.PI);
  assert.deepEqual([f.world.robots[0].x, f.world.robots[0].y], [0, 0]);

  const k = end('gapback');
  assert.ok(Math.abs(k.world.ring.angle - 2 * Math.PI) < 1e-9);
  assert.deepEqual([k.world.robots[0].x, k.world.robots[0].y], [CONTACT_X, 0]);
  assert.equal(k.panel.verdict.opacity, 1);
  assert.equal(VERDICT_LABEL, 'same rulebook, same mistake');
});

test('RobotFence: question strikes the first line and writes the second', () => {
  const beats = [0.3, 2.0, 4.0];
  const before = frameState({ mode: 'question' }, 1.0, beats, 9);
  assert.equal(before.card.opacity, 0);
  const asked = frameState({ mode: 'question' }, 3.0, beats, 9);
  assert.equal(asked.card.first, 1);
  assert.equal(asked.card.strike, 0);
  assert.equal(asked.card.second, 0);
  const e = end('question', beats, 9);
  assert.equal(e.card.strike, 1);
  assert.equal(e.card.second, 1);
  assert.equal(e.card.dim, 1);
  assert.equal(QUESTION.wrong, 'Is the rulebook right?');
  assert.equal(QUESTION.right, 'Is it wrong anywhere the game actually goes?');
});

test('RobotFence: question takes at = [pulse, card, strike] for a two-line row', () => {
  // v0.4 row 40: line 0 asks the wrong question, line 1 the right one.
  const beats = [0.2, 3.0];
  const at = [0, 0.4, 3.1];
  const asking = frameState({ mode: 'question', at }, 1.5, beats, 6);
  assert.equal(asking.card.first, 1);
  assert.equal(asking.card.strike, 0);
  const before = frameState({ mode: 'question', at }, 3.0, beats, 6);
  assert.equal(before.card.strike, 0);
  const e = frameState({ mode: 'question', at }, 6, beats, 6);
  assert.equal(e.card.strike, 1);
  assert.equal(e.card.second, 1);
});

test('RobotFence: each mode starts where the previous one ends (blend without a jump)', () => {
  const pairs: [RobotFenceMode, RobotFenceMode][] = [
    ['intro', 'free'],
    ['free', 'blind'],
    ['blind', 'gapfront'],
    ['gapfront', 'gapback'],
    ['gapback', 'question'],
  ];
  const near = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) < 1e-6, `${what}: ${a} vs ${b}`);
  for (const [a, b] of pairs) {
    const A = end(a);
    const B = start(b);
    const tag = `${a}→${b}`;
    near(A.world.ring.gap, B.world.ring.gap, `${tag} ring.gap`);
    near(A.world.ring.angle % (2 * Math.PI), B.world.ring.angle % (2 * Math.PI), `${tag} ring.angle`);
    near(A.world.ring.draw, B.world.ring.draw, `${tag} ring.draw`);
    near(A.world.centre, B.world.centre, `${tag} centre`);
    near(A.world.glow.hole, B.world.glow.hole, `${tag} glow.hole`);
    near(A.world.disc.opacity, B.world.disc.opacity, `${tag} disc`);
    near(A.world.promised.draw, B.world.promised.draw, `${tag} promised`);
    near(A.world.bubble.opacity, B.world.bubble.opacity, `${tag} bubble`);
    near(A.panel.meter.opacity, B.panel.meter.opacity, `${tag} meter.opacity`);
    if (A.panel.meter.opacity > 0) assert.equal(A.panel.meter.text, B.panel.meter.text, `${tag} meter.text`);
    near(A.panel.verdict.opacity, B.panel.verdict.opacity, `${tag} verdict`);
    near(A.panel.steps.opacity, B.panel.steps.opacity, `${tag} steps`);
    const visA = A.world.robots.filter((r) => r.opacity > 0);
    const visB = B.world.robots.filter((r) => r.opacity > 0);
    assert.equal(visA.length, visB.length, `${tag} robot count`);
    for (const ra of visA) {
      const rb = visB.find((r) => r.kind === ra.kind);
      assert.ok(rb, `${tag} ${ra.kind} present`);
      near(ra.x, rb.x, `${tag} ${ra.kind}.x`);
      near(ra.y, rb.y, `${tag} ${ra.kind}.y`);
    }
  }
});
