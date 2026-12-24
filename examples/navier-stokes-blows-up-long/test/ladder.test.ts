import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOMENTS, REFS_NEW, REFS_V1, RUNGS, frameState, type LadderMode } from '../src/anim/Ladder.state.ts';

const MODES: LadderMode[] = ['madrid', 'cascade', 'rungs', 'quotes', 'slop', 'refs'];
const UNBOUNDED = new Set(['T', 'focus']);

const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    const key = path.split('.').at(-1)!.replace(/\[\d+\]$/, '');
    if (!UNBOUNDED.has(key)) assert.ok(value >= -1e-9 && value <= 1 + 1e-9, `${path} = ${value} is outside [0, 1]`);
  } else if (Array.isArray(value)) value.forEach((v, i) => check(v, `${path}[${i}]`));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
};

/** Realistic beats per mode (estimated line starts) and degenerate ones. */
const REAL: Record<LadderMode, { beats: number[]; dur: number }> = {
  madrid: { beats: [1.0, 4.6, 9.4], dur: 14 },
  cascade: { beats: [0.3, 8.6], dur: 11 },
  rungs: { beats: [0.3, 6.8, 11.0, 19.5], dur: 23 },
  quotes: { beats: [0.3, 4.8], dur: 11 },
  slop: { beats: [0.3, 6.9], dur: 12 },
  refs: { beats: [0.3, 4.0, 6.6, 15.8, 20.2], dur: 26 },
};
const DEGENERATE = [
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [3, 1, Number.NaN], dur: 6 },
];

test('Ladder is total over [0, sceneEnd] in every mode', () => {
  for (const mode of MODES)
    for (const { beats, dur } of [REAL[mode], ...DEGENERATE])
      for (const t of [-1, 0, ...beats.filter(Number.isFinite), dur / 2, dur, dur + 2, Number.NaN])
        check(frameState({ mode }, t, beats, dur), `${mode}@t=${t},dur=${dur},beats=[${beats}]`);
});

test('nothing of a mode shows before its first beat, everything by the scene end', () => {
  const beats = REAL.madrid.beats;
  const s0 = frameState({ mode: 'madrid' }, 0.5, beats, 14);
  assert.equal(s0.board, 0);
  assert.equal(s0.nameA, 0);
  const end = frameState({ mode: 'madrid' }, 14, beats, 14);
  for (const k of ['board', 'sketch', 'figA', 'figB', 'nameA', 'nameB', 'screens'] as const) assert.equal(end[k], 1, k);
});

test('madrid: names on line 2, screens on line 3', () => {
  const at = (t: number) => frameState({ mode: 'madrid' }, t, REAL.madrid.beats, 14);
  assert.equal(at(4.5).nameA, 0);
  assert.equal(at(7.5).nameA, 1);
  assert.equal(at(7.5).nameB, 1);
  assert.equal(at(9).screens, 0);
  assert.equal(at(10.5).screens, 1);
  // two-line version: screens still come, ~5 s into line 2
  const two = (t: number) => frameState({ mode: 'madrid' }, t, [1, 4.6], 14);
  assert.equal(two(9).screens, 0);
  assert.equal(two(11).screens, 1);
});

test('cascade: rings draw biggest first, light one after another, label last', () => {
  const at = (t: number) => frameState({ mode: 'cascade' }, t, REAL.cascade.beats, 11);
  const s = at(2);
  assert.ok(s.rings[0] > s.rings[6]);
  const mid = at(5);
  assert.ok(mid.lit[0] === 1 && mid.lit[6] === 0, 'lighting runs from big to small');
  assert.equal(at(8).label, 0);
  assert.equal(at(11).label, 1);
  assert.ok(at(11).lit.every((x) => x === 1));
});

test('rungs: 1-2 first, gaps and empty top on line 2, rung 3 then rung 4; top never filled', () => {
  const at = (t: number) => frameState({ mode: 'rungs' }, t, REAL.rungs.beats, 23);
  const a = at(3);
  assert.deepEqual(a.rung.map((x) => +x.toFixed(2)), [1, 1, 0, 0, 0]);
  assert.equal(a.gaps, 0);
  const g = at(9);
  assert.equal(g.gaps, 1);
  assert.equal(g.rung[4], 1, 'top rung drawn (dashed, empty) with the gaps');
  assert.equal(g.gapNote, 1);
  assert.equal(g.rung[2], 0);
  const r3 = at(15.5);
  assert.equal(r3.rung[2], 1);
  assert.equal(r3.rung[3], 0);
  assert.equal(r3.gapNote, 0);
  const end = at(23);
  assert.ok(end.rung.every((x) => x === 1));
  assert.equal(end.focus, 3);
  assert.equal(RUNGS[4].who, 'nobody');
  // three-line version: rung 4 still lands before the end
  const e3 = frameState({ mode: 'rungs' }, 21.5, [0.3, 6.8, 11.0], 23);
  assert.equal(e3.rung[3], 1);
});

test('quotes: Buckmaster card on line 1, Fefferman card on line 2', () => {
  const at = (t: number) => frameState({ mode: 'quotes' }, t, REAL.quotes.beats, 11);
  assert.equal(at(0).figA, 1, 'figures carried over from madrid');
  assert.equal(at(0).nameB, 1);
  assert.equal(at(2).card1, 1);
  assert.equal(at(2).card2, 0);
  assert.equal(at(6).card2, 1);
  assert.equal(at(11).heroes, 1);
});

test('slop: messy page first, tidied with "two weeks" on line 2', () => {
  const at = (t: number) => frameState({ mode: 'slop' }, t, REAL.slop.beats, 12);
  assert.equal(at(3).page, 1);
  assert.equal(at(3).tidy, 0);
  assert.equal(at(3).weeks, 0);
  assert.equal(at(12).tidy, 1);
  assert.equal(at(12).weeks, 1);
  assert.equal(at(12).days, 1);
});

test('refs: 16 -> 0 found -> 22 with three lit and the paragraph -> announcement, 0 found', () => {
  assert.equal(REFS_V1.length, 16);
  assert.equal(REFS_V1.length + REFS_NEW.length, 22);
  assert.equal(REFS_NEW.filter((r) => r.theirs).length, 3);
  const at = (t: number) => frameState({ mode: 'refs' }, t, REAL.refs.beats, 26);
  assert.equal(at(3).lines, 1);
  assert.equal(at(1).search, 0);
  // The search runs late in line 1; "0 found" is up on line 2 and holds until v2.
  assert.ok(at(3).search > 0);
  assert.equal(at(4.1).found, 0);
  assert.equal(at(4.6).found, 1);
  assert.equal(at(6).found, 1);
  assert.equal(at(6).v2, 0);
  const v2 = at(12);
  assert.equal(v2.v2, 1);
  assert.equal(v2.found, 0);
  assert.equal(v2.newLines, 1);
  assert.equal(v2.litRefs, 1);
  assert.equal(v2.para, 1);
  assert.equal(v2.announce, 0);
  assert.ok(at(18.5).diff > 0.9);
  const end = at(26);
  assert.equal(end.announce, 1);
  assert.equal(end.annFound, 1);
  assert.equal(end.para, 1);
});

test('marks pin moments to scene seconds', () => {
  for (const mode of MODES) assert.ok(MOMENTS[mode].length > 0);
  const s = frameState({ mode: 'madrid', marks: { screens: 2 } }, 3, REAL.madrid.beats, 14);
  assert.equal(s.screens, 1);
});
