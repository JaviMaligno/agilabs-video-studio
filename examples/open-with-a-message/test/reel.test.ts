// Behaviour of this reel's bespoke scenes: pictures carried over several scenes start where the
// previous scene ended; scenes after a dip start empty; frame 0 already shows the hook happening.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as farm from '../src/anim/Farm.state.ts';
import * as cost from '../src/anim/Cost.state.ts';
import * as tractor from '../src/anim/Tractor.state.ts';
import * as others from '../src/anim/Others.state.ts';
import * as ask from '../src/anim/AskQuote.state.ts';

const BEATS = [0.2];
const DUR = 6;

test('Farm: each mode starts from the end state of the one before', () => {
  for (let i = 1; i < farm.FARM_MODES.length; i++) {
    const end = farm.frameState({ mode: farm.FARM_MODES[i - 1] }, DUR, BEATS, DUR);
    const start = farm.frameState({ mode: farm.FARM_MODES[i] }, 0, BEATS, DUR);
    assert.deepEqual(start, end, `${farm.FARM_MODES[i - 1]} -> ${farm.FARM_MODES[i]}`);
  }
});

test('Others: each mode starts from the end state of the one before', () => {
  for (let i = 1; i < others.OTHERS_MODES.length; i++) {
    const end = others.frameState({ mode: others.OTHERS_MODES[i - 1] }, DUR, BEATS, DUR);
    const start = others.frameState({ mode: others.OTHERS_MODES[i] }, 0, BEATS, DUR);
    assert.deepEqual(start, end, `${others.OTHERS_MODES[i - 1]} -> ${others.OTHERS_MODES[i]}`);
  }
});

test('Cost: price starts where months ended', () => {
  const end = cost.frameState({ mode: 'months' }, DUR, BEATS, DUR);
  const start = cost.frameState({ mode: 'price' }, 0, BEATS, DUR);
  assert.deepEqual(start, end);
});

test('Others starts on the finished work-log picture (blended in)', () => {
  const end = tractor.frameState({}, DUR, BEATS, DUR);
  assert.ok([end.phone, end.codex, end.day, end.tractor, end.zoom, ...end.rows].every((v) => v === 1));
  const start = others.frameState({ mode: 'others' }, 0, BEATS, DUR);
  assert.equal(start.away, 0);
  assert.deepEqual(start.frames, [0, 0, 0]);
});

test('Frame 0: "open" is being typed and the greenhouse is being sketched, nothing answered yet', () => {
  const s = farm.frameState({ mode: 'open' }, 0, [0.1], DUR);
  assert.ok(s.typed > 0 && s.typed < 1);
  assert.ok(s.house > 0 && s.house < 1);
  assert.equal(s.sent, 0);
  assert.equal(s.wall, 0);
});

test('The side wall rolls up on "opens", not before', () => {
  const marksAt = { sent: 2, opens: 4 };
  assert.equal(farm.frameState({ mode: 'open', marksAt }, 3.9, [0.1], DUR).wall, 0);
  assert.ok(farm.frameState({ mode: 'open', marksAt }, 4.6, [0.1], DUR).wall > 0.5);
  assert.equal(farm.frameState({ mode: 'open', marksAt }, 1.9, [0.1], DUR).sent, 0);
});

test('Before: the wall goes down, then is cranked up by hand on "roll"', () => {
  const marksAt = { walk: 1, thermometer: 2.5, roll: 3.5 };
  const mid = farm.frameState({ mode: 'before', marksAt }, 2.0, BEATS, DUR);
  assert.equal(mid.wall, 0);
  assert.equal(mid.crank, 0);
  const end = farm.frameState({ mode: 'before', marksAt }, DUR, BEATS, DUR);
  assert.equal(end.wall, 1);
  assert.equal(end.crank, 1);
});

test('Scenes after a dip start empty', () => {
  const m = cost.frameState({ mode: 'months' }, 0, [0.3], DUR);
  assert.ok([m.cal, m.cal2, m.days, m.tag].every((v) => v === 0));
  const t = tractor.frameState({}, 0, [0.3], DUR);
  assert.ok([t.phone, t.codex, t.day, t.tractor, t.zoom, ...t.rows].every((v) => v === 0));
  const q = ask.frameState({ text: 'So, what would you open with a message?' }, 0, [0.3], DUR);
  assert.ok(q.words.every((w) => w.opacity === 0));
  assert.equal(q.phone, 0);
});

test('AskQuote: words appear in order across the line, not all at once', () => {
  const p = { text: 'So, what would you open with a message?', emphasis: ['open'], marksAt: { end: 2.5 } };
  const half = ask.frameState(p, 1.4, [0.3], DUR);
  const shown = half.words.filter((w) => w.opacity > 0.5).length;
  assert.ok(shown > 1 && shown < half.words.length, `${shown} words shown half way`);
  assert.deepEqual(ask.frameState(p, DUR, [0.3], DUR).words.filter((w) => w.emphasis).map((w) => w.text), ['open']);
});

test('Carried-over pictures do not move during the 0.6 s cross-fade', () => {
  const moving = (s: farm.FarmState) => [s.slide, s.walk, s.wall, s.ai];
  for (const mode of farm.FARM_MODES.slice(1)) {
    assert.deepEqual(moving(farm.frameState({ mode }, 0.6, BEATS, DUR)), moving(farm.frameState({ mode }, 0, BEATS, DUR)), mode);
  }
  assert.equal(cost.frameState({ mode: 'price', marksAt: { hiring: 0.2 } }, 0.6, BEATS, DUR).shrink, 0);
  assert.equal(others.frameState({ mode: 'others' }, 0.6, BEATS, DUR).away, 0);
});
