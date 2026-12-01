import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as recipe from '../src/anim/RecipeCard.state.ts';
import * as title from '../src/anim/TitleCard.state.ts';
import * as endscreen from '../src/anim/EndScreen.state.ts';

// Every field of these states is progress in [0, 1].
const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    assert.ok(value >= 0 && value <= 1, `${path} = ${value} is outside [0, 1]`);
  } else if (Array.isArray(value)) value.forEach((v, i) => check(v, `${path}[${i}]`));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
};

const SCENARIOS = [
  { beats: [0.2, 3.1, 7.4, 11.0], dur: 16 },
  { beats: [0.2, 3.1, 7.4], dur: 12 },
  { beats: [], dur: 5 },
  { beats: [0.2, 30, 60, 90], dur: 6 }, // late beats
  { beats: [0.1, 0.2, 0.3, 0.4], dur: 0.5 }, // very short
  { beats: [0.15], dur: 20.5 },
];
const CASES: [string, (t: number, b: number[], d: number) => unknown][] = [
  ['RecipeCard build', (t, b, d) => recipe.frameState({}, t, b, d)],
  ['RecipeCard build from=0', (t, b, d) => recipe.frameState({ from: 0 }, t, b, d)],
  ['RecipeCard build at', (t, b, d) => recipe.frameState({ at: [1, undefined, 9] }, t, b, d)],
  ['RecipeCard done', (t, b, d) => recipe.frameState({ mode: 'done' }, t, b, d)],
  ['RecipeCard bad props', (t, b, d) => recipe.frameState({ mode: 'x' as never, from: -3 }, t, b, d)],
  ['TitleCard', (t, b, d) => title.frameState({}, t, b, d)],
  ['EndScreen', (t, b, d) => endscreen.frameState({}, t, b, d)],
  ['EndScreen tail 5', (t, b, d) => endscreen.frameState({ tail: 5 }, t, b, d)],
];

test('states are total: finite, in [0, 1], at every beat, the end and beyond', () => {
  for (const [name, f] of CASES) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of [-1, 0, ...beats, ...beats.map((b) => b + 0.25), dur / 2, dur - 0.01, dur, dur + 3, NaN]) {
        check(f(t, beats, dur), `${name} t=${t} dur=${dur}`);
      }
    }
  }
});

test('RecipeCard: one item per beat, row 59 first, lit item moves on and earlier ones stay', () => {
  const beats = [0.2, 3.1, 7.4, 11.0];
  const dur = 16;
  const at = (t: number) => recipe.frameState({}, t, beats, dur);
  assert.equal(at(0).card, 0, 'nothing before the first beat');
  assert.ok(at(1).card > 0.99, 'card with empty slots on row 59');
  assert.deepEqual(at(2.9).items.map((i) => i.appear), [0, 0, 0]);
  const s1 = at(4);
  assert.ok(s1.items[0].appear > 0.99 && s1.items[0].lit > 0.99 && s1.items[1].appear === 0);
  const s2 = at(8.5);
  assert.ok(s2.items[0].appear > 0.99 && s2.items[0].lit < 0.01, 'item 1 kept, not lit');
  assert.ok(s2.items[1].lit > 0.99 && s2.items[2].appear === 0);
  const s3 = at(12.5);
  assert.ok(s3.items[2].lit > 0.99 && s3.items[1].lit < 0.01);
  const end = at(dur);
  assert.ok(end.items.every((i) => i.appear === 1 && i.draw === 1));
  assert.equal(end.items[2].lit, 1, 'last item stays lit to the end');
});

test('RecipeCard: with three lines, items land on beats 0, 1, 2', () => {
  const beats = [0.2, 4, 8];
  const s = recipe.frameState({}, 1.2, beats, 12);
  assert.ok(s.items[0].appear > 0.99 && s.items[1].appear === 0);
  assert.ok(recipe.frameState({}, 5, beats, 12).items[1].appear > 0.99);
});

test('RecipeCard: items never land before the card nor out of order', () => {
  const s = recipe.frameState({ at: [5, 2, 1] }, 3, [0.2, 3, 6, 9], 12);
  assert.equal(s.items[1].appear, 0);
  assert.equal(s.items[2].appear, 0);
});

test('TitleCard: the title is on screen from frame 0', () => {
  const s = title.frameState({}, 0, [0.2, 3], 7);
  assert.equal(s.title, 1);
  assert.equal(s.patch, 1);
  assert.equal(s.rose, 0);
  assert.equal(s.glow, 0);
  const e = title.frameState({}, 7, [0.2, 3], 7);
  assert.equal(e.rose, 1);
  assert.equal(e.glow, 1);
});

test('EndScreen: picture held while the site is spoken, then the tail in the last 18 s', () => {
  const dur = 0.15 + 2.4 + endscreen.END_TAIL;
  const before = endscreen.frameState({}, 2.5, [0.15], dur);
  assert.deepEqual([before.dim, before.avatar, before.band, before.slide], [0, 0, 0, 0]);
  assert.equal(before.glow, 1);
  const tailStart = dur - endscreen.END_TAIL;
  const mid = endscreen.frameState({}, tailStart + 3, [0.15], dur);
  assert.ok(mid.dim > 0.99 && mid.avatar > 0.99 && mid.band > 0.99 && mid.slide > 0.99);
  // a silent-only scene (no line) starts the tail at once
  const silent = endscreen.frameState({}, 2.5, [], 18);
  assert.ok(silent.band > 0.99);
});
