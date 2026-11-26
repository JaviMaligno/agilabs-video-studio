// Frame states of the chapter-2 drawings (finding, prune, the base): total, in range, continuous.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as doubling from '../src/anim/Doubling.state.ts';
import * as tree from '../src/anim/SearchTree.state.ts';
import * as dial from '../src/anim/BaseDial.state.ts';

const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => check(v, `${path}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
  }
};
// Fields that are 0..1 progress.
const UNIT = /^(start|first|zoom|billion|listsOut|computers|computersLabel|hourglass|sand|years|question|appear|wrong|back|fix|chainAccent|chainOut|line|pinOn|tryLabel|recordsOut|brace|rowsOut|near1|near1Label|year|names|wall|wallLabel|never|multiplier|notOne|wallGone|noFloor|noFloorSub)$/;
const inUnit = (s: Record<string, unknown>, where: string) => {
  for (const [k, v] of Object.entries(s)) {
    if (UNIT.test(k)) assert.ok(typeof v === 'number' && v >= 0 && v <= 1, `${where}.${k} = ${v}`);
  }
};

type Case = { name: string; n: number; state: (t: number, beats: number[], dur: number) => Record<string, unknown> };
const MODES = ['factor', 'bases', 'digits', 'eth1999', 'eth', 'nofloor'] as const;
const CASES: Case[] = [
  { name: 'Doubling', n: 5, state: (t, b, d) => doubling.frameState({}, t, b, d) },
  { name: 'SearchTree', n: 1, state: (t, b, d) => tree.frameState({ enter: 2.5 }, t, b, d) },
  ...MODES.map((m) => ({ name: `BaseDial ${m}`, n: m === 'bases' ? 2 : m === 'digits' ? 3 : 1, state: (t: number, b: number[], d: number) => dial.frameState({ mode: m }, t, b, d) })),
];
const SCENARIOS = [
  { beats: [0.2, 5.1, 8.1, 12.9, 15.1], dur: 20.6 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
];

test('bet scenes: finite and in range at any time, with missing, late and short beats', () => {
  for (const c of CASES) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2, Number.NaN]) {
        const s = c.state(t, beats, dur);
        check(s, `${c.name}@${t}`);
        inUnit(s, `${c.name}@${t}`);
      }
    }
  }
});

test('Doubling reaches 1,024 lists (10 doublings) before the second line', () => {
  const s = doubling.frameState({}, 5.0, [0.2, 5.14, 8.13, 12.94, 15.08], 20.6);
  assert.equal(s.growth, doubling.STEPS);
  assert.equal(2 ** doubling.STEPS, 1024);
  const { cols, rows } = doubling.blockShape(10);
  assert.equal(cols * rows, 1024);
  assert.equal(doubling.frameState({}, 0.1, [0.2, 5.14], 20.6).growth, 0);
});

test('SearchTree: the cuts break a condition, the guess breaks one, the fix works; nothing before the tree enters', () => {
  const { meets } = { meets: (l: boolean[]) => [l[0] || !l[1], l[2] || l[3], !(l[0] && l[1] && l[2])] };
  assert.ok(!meets([true, true, true, false])[2]);
  assert.ok(!meets([false, true, false, false])[0]);
  assert.ok(!tree.works(tree.GUESS));
  assert.ok(tree.works(tree.FIX));
  const early = tree.frameState({ enter: 2.5 }, 2.0, [1.2], 8);
  assert.equal(early.appear, 0);
  assert.deepEqual(early.cuts, [0, 0]);
  const end = tree.frameState({ enter: 2.5 }, 8, [1.2], 8);
  assert.equal(end.fix, 1);
});

test('BaseDial: each mode starts where the previous one ends (they crossfade)', () => {
  const pairs: [dial.BaseDialMode, dial.BaseDialMode][] = [
    ['factor', 'bases'],
    ['bases', 'digits'],
    ['digits', 'eth1999'],
    ['eth1999', 'eth'],
  ];
  for (const [a, b] of pairs) {
    const end = dial.frameState({ mode: a }, 30, [0.2, 3, 6], 30);
    const start = dial.frameState({ mode: b }, 0, [0.2, 3, 6], 30);
    for (const k of ['line', 'pin', 'pinOn', 'wall', 'brace', 'near1'] as const) {
      assert.ok(Math.abs((end[k] as number) - (start[k] as number)) < 1e-6, `${a}→${b}: ${k} ${end[k]} vs ${start[k]}`);
    }
  }
});

test('BaseDial: the marker lands on the records in order and stops at the wall; with no floor it heads to 1', () => {
  const bases = dial.frameState({ mode: 'bases' }, 7.87, [0.2, 2.81], 7.87);
  assert.ok(Math.abs(bases.pin - 1.308) < 1e-6);
  const eth = dial.frameState({ mode: 'eth' }, 8.5, [0.2], 8.57);
  assert.ok(Math.abs(eth.pin - dial.AT_WALL) < 1e-6);
  assert.ok(dial.AT_WALL > dial.WALL);
  const nf = dial.frameState({ mode: 'nofloor' }, 11.8, [0.2], 11.8);
  assert.ok(nf.pin > 1 && nf.pin < 1.05, `pin ${nf.pin}`);
  assert.equal(nf.wallGone, 1);
});
