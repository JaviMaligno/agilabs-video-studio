import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/anim/TwoAccounts.state.ts';

const MODES = ['intro', 'rumour', 'openai', 'buckmaster', 'neutral', 'both', 'all'] as const;
const UNIT = new Set(['title', 'titleUp', 'heads', 'bubble', 'chart', 'jump', 'pair', 'point', 'personal', 'compact', 'fade', 'left', 'right', 'cross', 'neutral', 'glow', 'footnote']);

const check = (st: Record<string, unknown>, path: string) => {
  for (const [k, v] of Object.entries(st)) {
    for (const x of Array.isArray(v) ? v : [v]) {
      assert.ok(typeof x === 'number' && Number.isFinite(x), `${path}.${k} = ${x}`);
      if (UNIT.has(k)) assert.ok(x >= 0 && x <= 1, `${path}.${k} = ${x} outside [0, 1]`);
    }
  }
};

const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6], dur: 4 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [0.2, 3.1, 11.4, 21.0, 31.2, 39.8, 49.0, 55.6], dur: 61 },
];

test('TwoAccounts is total for every mode over t<0, beats, mid, dur, past dur, NaN', () => {
  for (const mode of [...MODES, 'unknown']) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2, NaN]) {
        check(m.frameState({ mode }, t, beats, dur) as Record<string, unknown>, `${mode}@t=${t},dur=${dur},beats=[${beats}]`);
      }
    }
  }
});

const end = (mode: string, beats: number[], dur: number) => m.frameState({ mode }, dur, beats, dur);
const start = (mode: string, beats: number[], dur: number) => m.frameState({ mode }, 0, beats, dur);

test('intro: title then both headers; nothing else', () => {
  const s0 = m.frameState({ mode: 'intro' }, 0, [0.1], 4);
  assert.equal(s0.title, 0);
  assert.equal(s0.heads, 0);
  const e = end('intro', [0.1], 4);
  assert.equal(e.title, 1);
  assert.equal(e.titleUp, 1);
  assert.equal(e.heads, 1);
  assert.equal(e.bubble, 0);
  assert.ok(e.left.every((v) => v === 0) && e.right.every((v) => v === 0));
});

test('rumour: bubble and jump on line 1, figures and "personal collaboration" on line 2', () => {
  const beats = [0.2, 8];
  const dur = 15;
  const at = (t: number) => m.frameState({ mode: 'rumour' }, t, beats, dur);
  assert.equal(at(0).heads, 1, 'intro already done');
  assert.equal(at(0).bubble, 0);
  // Not during the cross-fade from the intro (whose columns are still on screen).
  assert.equal(at(m.BUBBLE_AFTER).bubble, 0);
  assert.equal(at(1.1).bubble, 1);
  assert.equal(at(7.9).jump, 1);
  assert.equal(at(7.9).pair, 0);
  assert.equal(at(14).pair, 1);
  assert.equal(at(14).point, 1);
  assert.equal(at(14).personal, 1);
  assert.equal(at(dur).compact, 0, 'columns not filling yet');
  assert.ok(at(dur).left.every((v) => v === 0));
});

test('openai: left column fills in order, right stays empty', () => {
  const beats = [0.2];
  const dur = 10;
  const at = (t: number) => m.frameState({ mode: 'openai' }, t, beats, dur);
  assert.equal(at(0).personal, 1);
  assert.equal(at(0).left[0], 0);
  assert.ok(at(3).left[0] === 1 && at(3).left[2] === 0);
  assert.ok(at(dur).left.every((v) => v === 1));
  assert.ok(at(dur).right.every((v) => v === 0));
  assert.equal(at(dur).compact, 1);
  assert.equal(at(dur).neutral, 0);
});

test('buckmaster: right column fills, name crossed before "declined"', () => {
  const beats = [0.2, 8];
  const dur = 16;
  const at = (t: number) => m.frameState({ mode: 'buckmaster' }, t, beats, dur);
  assert.ok(at(0).left.every((v) => v === 1));
  assert.ok(at(0).right.every((v) => v === 0));
  assert.ok(at(7.9).right[1] === 1 && at(7.9).right[2] === 0);
  assert.equal(at(7.9).cross, 0);
  const crossed = [8, 9, 10, 11, 12, 13, 14, 15].find((t) => at(t).cross === 1)!;
  assert.ok(crossed !== undefined && at(crossed).right[3] < 1, 'crossed before declined');
  assert.ok(at(dur).right.every((v) => v === 1));
  assert.equal(at(dur).neutral, 0);
});

test('neutral: the quote card appears and the rumour clears; columns unchanged', () => {
  const s0 = start('neutral', [0.2], 8);
  assert.equal(s0.neutral, 0);
  const e = end('neutral', [0.2], 8);
  assert.equal(e.neutral, 1);
  assert.equal(e.fade, 1);
  assert.ok(e.left.every((v) => v === 1) && e.right.every((v) => v === 1));
  assert.equal(e.footnote, 0);
});

test('both: footnote appears, both columns kept, glow back to rest', () => {
  const e = end('both', [0.2], 7);
  assert.equal(e.footnote, 1);
  assert.equal(e.neutral, 1);
  assert.ok(e.left.every((v) => v === 1) && e.right.every((v) => v === 1));
  assert.ok(e.glow < 1e-9);
  assert.ok(m.frameState({ mode: 'both' }, 0.8, [0.2], 7).glow > 0.5);
});

test('all: one scene, eight beats, every step in row order', () => {
  const beats = [0.2, 3.1, 11.4, 21.0, 31.2, 39.8, 49.0, 55.6];
  const at = (t: number) => m.frameState({ mode: 'all' }, t, beats, 61);
  assert.equal(at(3.0).bubble, 0);
  assert.equal(at(11.3).pair, 0);
  assert.ok(at(20.9).left.every((v) => v === 0));
  assert.ok(at(31.1).left.every((v) => v === 1) && at(31.1).right[0] === 0);
  assert.ok(at(48.9).right.every((v) => v === 1) && at(48.9).neutral === 0);
  assert.equal(at(55.5).footnote, 0);
  assert.equal(at(61).footnote, 1);
});

test('rows override: rumour scene that opens on the chapter line', () => {
  const at = (t: number) => m.frameState({ mode: 'rumour', rows: [66, 67, 68] }, t, [0.2, 3, 10], 16);
  assert.equal(at(0).heads, 0);
  assert.equal(at(2.9).heads, 1);
  assert.equal(at(2.9).bubble, 0);
  assert.equal(at(16).personal, 1);
  assert.equal(at(16).left[0], 0);
});

test('every mode has as many default rows as it expects beats', () => {
  assert.deepEqual(
    Object.fromEntries(Object.entries(m.MODE_ROWS).map(([k, v]) => [k, v.length])),
    { intro: 1, rumour: 2, openai: 1, buckmaster: 2, neutral: 1, both: 1, all: 8 },
  );
});
