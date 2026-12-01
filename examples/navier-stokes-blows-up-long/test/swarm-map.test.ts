import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/anim/SwarmMap.state.ts';

const PROGRESS = new Set(['progress', 'appear', 'grow', 'fill', 'draw', 'pop', 'opacity', 'emphasis']);
/** Fields that are 0..1 shares in this component (besides the house progress keys). */
const UNIT = new Set([
  'astra', 'internal', 'astraTag', 'internalTag', 'dim', 'lit', 'gather', 'links', 'smoothTag', 'breaksTag', 'count',
  'form', 'viscosity', 'push', 'light', 'stat', 'sheet', 'pull', 'walls', 'hop', 'notes', 'condense', 'stack', 'pages',
  'checker', 'stamp', 'burst', 'glow', 'o',
]);
const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    const key = path.split('.').at(-1)!.replace(/\[\d+\]$/, '');
    if (PROGRESS.has(key) || UNIT.has(key)) assert.ok(value >= 0 && value <= 1, `${path} = ${value} is outside [0, 1]`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => check(v, `${path}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
  }
};

const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6], dur: 4 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [1.2, 4.8, 9.1], dur: 12.5 },
  { beats: [1.0], dur: 14 },
];

test('SwarmMap is total in every mode over t<0, beats, mid, dur, past dur', () => {
  for (const mode of m.MODES) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2, NaN]) {
        const st = m.frameState({ mode }, t, beats, dur);
        const where = `${mode}@t=${t},dur=${dur},beats=[${beats}]`;
        check(st, where);
        for (const i of [0, 1, 7, 33, 500, 1799]) check(m.dotAt(i, st), `${where}.dot${i}`);
      }
    }
  }
});

test('unknown mode falls back to groups; cue overrides apply', () => {
  assert.equal(m.frameState({ mode: 'nope' as never }, 1, [0], 4).mode, 'groups');
  const c = m.cueTimes('euler', [1], [null, 3, 4]);
  assert.equal(c[0], 1.3);
  assert.equal(c[1], 3);
  assert.equal(c[2], 4);
});

const at = (mode: m.SwarmMapMode, t: number, beats: number[], dur: number) => m.frameState({ mode }, t, beats, dur);

test('model: Astra tag on line 2, then it dims while the internal model lights', () => {
  const beats = [1.0, 3.2];
  const dur = 9;
  assert.ok(at('model', 0, beats, dur).robots.astra === 0);
  assert.equal(at('model', 3.0, beats, dur).robots.astraTag, 0);
  assert.equal(at('model', 4.5, beats, dur).robots.astraTag, 1);
  assert.equal(at('model', 4.5, beats, dur).robots.lit, 0);
  assert.equal(at('model', dur, beats, dur).robots.lit, 1);
  assert.equal(at('model', dur, beats, dur).robots.internalTag, 1);
  assert.equal(at('model', dur, beats, dur).robots.dim, 1);
  // No dots in the model scene.
  assert.equal(m.dotAt(5, at('model', dur, beats, dur)).o, 0);
});

test('groups: gather, then "stays smooth" on line 2 and "breaks" on line 3, no count yet', () => {
  const beats = [0.2, 3.0, 6.5];
  const dur = 9;
  assert.equal(at('groups', 0, beats, dur).gather, 0);
  assert.equal(at('groups', 2.9, beats, dur).smoothTag, 0);
  assert.ok(at('groups', 6.0, beats, dur).smoothTag === 1);
  assert.equal(at('groups', 6.4, beats, dur).breaksTag, 0);
  const end = at('groups', dur, beats, dur);
  assert.equal(end.gather, 1);
  assert.equal(end.breaksTag, 1);
  // The count is spoken in notes ("And the 2.7 million messages?"), so it shows there, not here.
  assert.equal(end.count, 0);
  assert.equal(end.euler.form, 0);
});

test('each mode opens where the previous one ended', () => {
  const beats = [0.3, 3, 6];
  const dur = 14;
  const open = (mode: m.SwarmMapMode) => at(mode, 0, beats, dur);
  const close = (mode: m.SwarmMapMode) => at(mode, dur, beats, dur);
  assert.equal(open('euler').gather, close('groups').gather);
  assert.equal(open('euler').smoothTag, 1);
  assert.equal(open('euler').count, close('groups').count);
  assert.equal(open('handoff').euler.form, close('euler').euler.form);
  assert.equal(open('handoff').euler.push, 1);
  assert.equal(open('courier').pull, close('handoff').pull);
  assert.equal(open('courier').euler.light, 1);
  assert.deepEqual(open('lean').courier.notes, close('courier').courier.notes);
  assert.equal(open('lean').lean.condense, 0);
  assert.equal(close('lean').lean.stamp, 1);
  assert.equal(open('notes').lean.stamp, close('lean').lean.stamp);
});

test('euler: the cluster forms, "no viscosity" then "no push"', () => {
  const beats = [1];
  const dur = 14;
  assert.equal(at('euler', 1, beats, dur).euler.form, 0);
  assert.equal(at('euler', 4, beats, dur).euler.form, 1);
  assert.equal(at('euler', 6.4, beats, dur).euler.viscosity, 0);
  assert.equal(at('euler', 8, beats, dur).euler.viscosity, 1);
  assert.equal(at('euler', 8, beats, dur).euler.push, 0);
  assert.equal(at('euler', dur, beats, dur).euler.push, 1);
});

test('handoff: Euler lights on line 1, sheet and pull on line 2', () => {
  const beats = [0.3, 4.2];
  const dur = 9;
  assert.equal(at('handoff', 0.3, beats, dur).euler.light, 0);
  assert.equal(at('handoff', 1.5, beats, dur).euler.light, 1);
  assert.equal(at('handoff', 4.2, beats, dur).sheet, 0);
  assert.ok(at('handoff', 5.8, beats, dur).sheet > 0);
  const end = at('handoff', dur, beats, dur);
  assert.equal(end.sheet, 1);
  assert.equal(end.pull, 1);
});

test('courier: walls on line 1, courier on line 2, every group gets a note by the end', () => {
  const beats = [0.3, 3.4];
  const dur = 12;
  assert.equal(at('courier', 3.0, beats, dur).courier.appear, 0);
  assert.ok(at('courier', 3.0, beats, dur).walls === 1);
  assert.ok(at('courier', 3.0, beats, dur).courier.notes.every((n) => n === 0));
  const mid = at('courier', 7, beats, dur).courier;
  assert.ok(mid.from !== mid.to);
  assert.ok(at('courier', dur - 0.01, beats, dur).courier.notes.every((n) => n === 1));
  assert.ok(at('courier', dur, beats, dur).courier.notes.every((n) => n === 1));
});

test('lean: condense and "166 pages" on line 1, stamp on line 2, "17 h" on line 3', () => {
  const beats = [0.3, 2.6, 9.0];
  const dur = 12;
  assert.equal(at('lean', 0.2, beats, dur).lean.condense, 0);
  assert.equal(at('lean', 2.5, beats, dur).lean.pages, 1);
  assert.equal(at('lean', 2.5, beats, dur).lean.stamp, 0);
  assert.equal(at('lean', 8.9, beats, dur).lean.stamp, 1);
  assert.equal(at('lean', 8.9, beats, dur).lean.stat, 0);
  const end = at('lean', dur, beats, dur);
  assert.equal(end.lean.stat, 1);
  assert.equal(end.courier.appear, 0);
  assert.equal(m.dotAt(100, end).o, 0);
});

test('notes: clusters dim on line 2, notes glow on line 3', () => {
  const beats = [0.3, 2.4, 4.6];
  const dur = 10;
  assert.equal(at('notes', 2.3, beats, dur).dim, 0);
  assert.equal(at('notes', 4.5, beats, dur).dim, 1);
  assert.equal(at('notes', 4.5, beats, dur).glow, 0);
  const end = at('notes', dur, beats, dur);
  assert.equal(end.glow, 1);
  assert.ok(end.courier.notes.every((n) => n === 1));
  assert.ok(m.dotAt(300, end).o <= 0.18 + 1e-9);
});

test('lean: the Euler label and figure are gone before "166 pages" comes in', () => {
  const beats = [0.2, 3.8, 11.9];
  const dur = 14.5;
  assert.equal(at('lean', 0, beats, dur).euler.stat, 1);
  const c = m.cueTimes('lean', beats);
  const pagesIn = at('lean', c[1], beats, dur);
  assert.equal(pagesIn.lean.pages, 0);
  assert.equal(pagesIn.euler.viscosity, 0);
  assert.equal(pagesIn.euler.stat, 0);
});

test('notes: holds the paper through the cross-fade, its labels leave before the map and the count come in', () => {
  const beats = [0.2, 3.1, 4.7];
  const dur = 9.8;
  const lean = at('lean', dur, beats, dur);
  // Through the cross-fade the incoming scene draws the outgoing scene's last picture.
  for (const t of [0, m.NOTES_HOLD / 2, m.NOTES_HOLD]) {
    const s = at('notes', t, beats, dur);
    assert.equal(s.lean.pages, lean.lean.pages);
    assert.equal(s.lean.stamp, lean.lean.stamp);
    assert.equal(s.lean.stat, lean.lean.stat);
    assert.equal(s.lean.condense, 1, 'the map (and its labels) stays hidden');
    assert.equal(s.count, 0);
  }
  // The paper's labels are gone before the map starts to come back.
  const gone = at('notes', m.NOTES_HOLD + m.NOTES_LABELS_OUT, beats, dur);
  assert.equal(gone.lean.pages, 0);
  assert.equal(gone.lean.stamp, 0);
  assert.equal(gone.lean.stat, 0);
  assert.equal(gone.lean.condense, 1);
  assert.equal(gone.count, 0);
  // The count is up while line 1 ("And the 2.7 million messages?") is still being said, and the
  // Euler label it replaces is not drawn.
  const said = at('notes', 2.2, beats, dur);
  assert.equal(said.count, 1);
  assert.equal(said.euler.viscosity, 0);
  assert.equal(said.euler.stat, 0);
  assert.equal(at('notes', dur, beats, dur).count, 1);
});

test('labels are written as the script and the article write them', () => {
  assert.equal(m.TEXT.count, '2.7 million messages · ~130 billion tokens');
  assert.equal(m.TEXT.eulerStat, '~100 agents · ~50 h');
  assert.equal(m.TEXT.pages, '166 pages');
  assert.equal(m.TEXT.leanStat, '17 h · GPT-6 Astra');
  assert.equal(m.TEXT.astra, 'GPT-6 Astra · released');
  assert.equal(m.TEXT.internal, 'internal model · still training');
});
