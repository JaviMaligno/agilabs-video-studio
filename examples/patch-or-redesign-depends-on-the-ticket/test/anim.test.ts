import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as lg from '../src/anim/ListGrows.state.ts';
import * as tvr from '../src/anim/TapeVsRebuild.state.ts';
import * as lab from '../src/anim/Lab.state.ts';
import * as cvr from '../src/anim/CaseVsRule.state.ts';
import * as world from '../src/anim/World.state.ts';

// Fields that are animation progress and must stay within [0, 1].
const PROGRESS = new Set(['progress', 'appear', 'grow', 'fill', 'draw', 'pop', 'opacity', 'emphasis']);

/** Walks a frame state: every number finite, every progress field within [0, 1]. */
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

type Case = { name: string; state: (t: number, beats: number[], dur: number) => unknown };

const CASES: Case[] = [
  { name: 'Counter', state: (t, b, d) => counter.frameState({ value: 70, suffix: '%', label: 'pass rate', decimals: 1, beat: 1 }, t, b, d) },
  { name: 'Counter (beat out of range)', state: (t, b, d) => counter.frameState({ value: 3, label: 'x', beat: 9 }, t, b, d) },
  {
    name: 'BarCompare',
    state: (t, b, d) =>
      bars.frameState({ bars: [{ label: 'A', value: 14, display: '14/20', highlight: true }, { label: 'B', value: 4 }, { label: 'C', value: 0 }] }, t, b, d),
  },
  { name: 'BarCompare (all zero)', state: (t, b, d) => bars.frameState({ bars: [{ label: 'A', value: 0 }, { label: 'B', value: 0 }] }, t, b, d) },
  {
    name: 'FlowDiagram',
    state: (t, b, d) =>
      flow.frameState(
        {
          layout: 'vertical',
          nodes: [{ id: 'a', label: 'Planner' }, { id: 'b', label: 'Lead' }, { id: 'c', label: 'Implementer' }],
          edges: [{ from: 'a', to: 'b', label: 'plan' }, { from: 'b', to: 'c', broken: true }, { from: 'a', to: 'c' }, { from: 'a', to: 'missing' }],
        },
        t,
        b,
        d,
      ),
  },
  { name: 'KeyQuote', state: (t, b, d) => quote.frameState({ text: 'Nobody tells the implementer why.', emphasis: ['why'] }, t, b, d) },
  { name: 'KeyQuote (empty)', state: (t, b, d) => quote.frameState({ text: '' }, t, b, d) },
  {
    name: 'StatGrid',
    state: (t, b, d) => grid.frameState({ stats: [{ value: '14/20', label: 'with context' }, { value: '4/20', label: 'without' }, { value: '0.0018', label: 'p' }] }, t, b, d),
  },
  { name: 'World', state: (t, b, d) => world.frameState({ marksAt: { bucket: 1.6, instead: 3.4 } }, t, b, d) },
  { name: 'World (no marks)', state: (t, b, d) => world.frameState({}, t, b, d) },
  { name: 'ListGrows hook', state: (t, b, d) => lg.frameState({ mode: 'hook' }, t, b, d) },
  { name: 'ListGrows post', state: (t, b, d) => lg.frameState({ mode: 'post', marksAt: { patching: 2.5 } }, t, b, d) },
  { name: 'ListGrows story', state: (t, b, d) => lg.frameState({ mode: 'story', marksAt: { box: 0.5, type: 1, complains: 9 } }, t, b, d) },
  { name: 'TapeVsRebuild patch', state: (t, b, d) => tvr.frameState({ mode: 'patch' }, t, b, d) },
  { name: 'TapeVsRebuild rebuild', state: (t, b, d) => tvr.frameState({ mode: 'rebuild', marksAt: { fix: 0.4, number: 1, unit: 1.4, again: 2, any: 3 } }, t, b, d) },
  { name: 'Lab setup', state: (t, b, d) => lab.frameState({ mode: 'setup' }, t, b, d) },
  { name: 'Lab case', state: (t, b, d) => lab.frameState({ mode: 'case', marksAt: { complaints: 0.5, patched: 2, rebuilt: 3 } }, t, b, d) },
  { name: 'Lab twist', state: (t, b, d) => lab.frameState({ mode: 'twist', marksAt: { complaints: Number.NaN, rebuilt: 3 } }, t, b, d) },
  { name: 'Lab green', state: (t, b, d) => lab.frameState({ mode: 'green', marksAt: { checks: 1, fine: 2, rejected: 3, like: 3.2 } }, t, b, d) },
  { name: 'Lab green (no marks)', state: (t, b, d) => lab.frameState({ mode: 'green' }, t, b, d) },
  { name: 'CaseVsRule rule', state: (t, b, d) => cvr.frameState({ mode: 'rule' }, t, b, d) },
  { name: 'CaseVsRule verdict', state: (t, b, d) => cvr.frameState({ mode: 'verdict', marksAt: { how: 1, write: 2.5 } }, t, b, d) },
];

const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6], dur: 4 },
  { beats: [], dur: 4 },
  // Beats past the scene end (a line pushed late), and a very short scene.
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
];

test('components are total over [0, sceneEnd]', () => {
  for (const c of CASES) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2]) {
        check(c.state(t, beats, dur), `${c.name}@t=${t},dur=${dur},beats=[${beats}]`);
      }
    }
  }
});

test('components reach their end state by the end of the scene', () => {
  for (const { beats, dur } of SCENARIOS) {
    const b = bars.frameState({ bars: [{ label: 'A', value: 10 }, { label: 'B', value: 5 }, { label: 'C', value: 1 }] }, dur, beats, dur);
    assert.deepEqual(b.bars.map((x) => x.grow), [1, 1, 1]);
    const g = grid.frameState({ stats: [{ value: '1', label: 'a' }, { value: '2', label: 'b' }] }, dur, beats, dur);
    assert.deepEqual(g.tiles.map((x) => x.pop), [1, 1]);
    const f = flow.frameState({ layout: 'horizontal', nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], edges: [{ from: 'a', to: 'b' }] }, dur, beats, dur);
    assert.deepEqual(f.nodes.map((x) => x.appear), [1, 1]);
    assert.equal(f.edges[0].draw, 1);
    const q = quote.frameState({ text: 'one two three', emphasis: ['two'] }, dur, beats, dur);
    assert.ok(q.words.every((w) => w.opacity === 1));
    assert.equal(q.emphasis, 1);
  }
});

test('components show nothing before their first beat', () => {
  const b = bars.frameState({ bars: [{ label: 'A', value: 10 }] }, 0.5, [1], 4);
  assert.equal(b.bars[0].grow, 0);
  const c = counter.frameState({ value: 42, label: 'x' }, 0.5, [1], 4);
  assert.equal(c.appear, 0);
  assert.equal(c.text, '0');
});

test('Counter shows exact final value at end', () => {
  for (const props of [
    { value: 70, suffix: '%', label: 'x' },
    { value: 0.0018, decimals: 4, label: 'p' },
    { value: 1234.5, prefix: '$', decimals: 1, label: 'cost' },
  ]) {
    const dur = 3;
    const s = counter.frameState(props, dur, [2.5], dur);
    assert.equal(s.text, `${props.prefix ?? ''}${props.value.toFixed(props.decimals ?? 0)}${props.suffix ?? ''}`);
    assert.equal(s.progress, 1);
  }
});

test('Counter counts up monotonically with ease-out', () => {
  const values = [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2].map((t) => counter.frameState({ value: 100, label: 'x' }, t, [0], 5).value);
  for (let i = 1; i < values.length; i++) assert.ok(values[i] >= values[i - 1]);
  // Ease-out: more than half the way there at half the time.
  assert.ok(values[3] > 50, `value at 0.6 s is ${values[3]}`);
});

test('BarCompare uses display text when given', () => {
  const s = bars.frameState(
    { bars: [{ label: 'with', value: 14, display: '14/20', highlight: true }, { label: 'without', value: 4 }, { label: 'rate', value: 70 }], unit: '%' },
    5,
    [0, 1, 2],
    5,
  );
  assert.equal(s.bars[0].text, '14/20');
  assert.equal(s.bars[1].text, '4%');
  assert.equal(s.bars[0].highlight, true);
  assert.equal(s.bars[2].text, '70%');
  assert.equal(s.bars[2].fill, 1);
  assert.ok(Math.abs(s.bars[0].fill - 14 / 70) < 1e-9);
  assert.ok(Math.abs(s.bars[1].fill - 4 / 70) < 1e-9);
});

test('BarCompare grows one bar per beat', () => {
  const s = bars.frameState({ bars: [{ label: 'A', value: 1 }, { label: 'B', value: 1 }] }, 1.5, [0, 2], 5);
  assert.equal(s.bars[0].grow, 1);
  assert.equal(s.bars[1].grow, 0);
});

test('KeyQuote colours emphasised words and phrases', () => {
  const s = quote.frameState({ text: 'Help came from the topology, not the protocol.', emphasis: ['topology', 'not the protocol'] }, 4, [0], 4);
  assert.deepEqual(
    s.words.filter((w) => w.emphasis).map((w) => w.text),
    ['topology,', 'not', 'the', 'protocol.'],
  );
  // "the" before "topology" is not part of the emphasised phrase.
  assert.equal(s.words[3].emphasis, false);
});

test('FlowDiagram: an edge draws before the node it leads to; broken edges keep a gap', () => {
  const props = {
    layout: 'vertical' as const,
    nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
    edges: [{ from: 'a', to: 'b', broken: true }],
  };
  const s = flow.frameState(props, 2.1, [0, 2], 6);
  assert.ok(s.edges[0].draw > 0);
  assert.equal(s.nodes[1].appear, 0);
  const geo = flow.flowGeometry(props, { w: 936, h: 1000 });
  const parts = flow.edgeSegments(geo.edges[0].points, 1, true);
  assert.equal(parts.length, 2);
  assert.ok(flow.polylineLength(parts[0]) + flow.polylineLength(parts[1]) < flow.polylineLength(geo.edges[0].points) * 0.8);
});

test('FlowDiagram layout keeps every node inside the box', () => {
  for (const layout of ['vertical', 'horizontal'] as const) {
    for (const n of [2, 3, 4, 5]) {
      const nodes = Array.from({ length: n }, (_, i) => ({ id: `n${i}`, label: `Node ${i}` }));
      const edges = nodes.slice(1).map((node, i) => ({ from: nodes[i].id, to: node.id }));
      edges.push({ from: 'n0', to: `n${n - 1}` });
      for (const box of [{ w: 936, h: 1000 }, { w: 1600, h: 680 }]) {
        const geo = flow.flowGeometry({ layout, nodes, edges }, box);
        for (const nd of geo.nodes) {
          assert.ok(nd.x - nd.w / 2 >= -0.5 && nd.x + nd.w / 2 <= box.w + 0.5, `${layout} n=${n} x overflow`);
          assert.ok(nd.y - nd.h / 2 >= -0.5 && nd.y + nd.h / 2 <= box.h + 0.5, `${layout} n=${n} y overflow`);
        }
        for (const e of geo.edges) for (const [x, y] of e.points) assert.ok(x >= 0 && x <= box.w && y >= 0 && y <= box.h, `${layout} n=${n} edge outside`);
      }
    }
  }
});

test('StatGrid: tiles pop in per beat and lay out in a grid', () => {
  const s = grid.frameState({ stats: [{ value: '1', label: 'a' }, { value: '2', label: 'b' }, { value: '3', label: 'c' }, { value: '4', label: 'd' }] }, 1.2, [0, 1, 2, 3], 5);
  assert.equal(s.tiles[0].pop, 1);
  assert.ok(s.tiles[1].pop > 0 && s.tiles[1].pop < 1);
  assert.equal(s.tiles[2].pop, 0);
  assert.deepEqual(grid.gridShape(4, true), { cols: 2, rows: 2 });
  assert.deepEqual(grid.gridShape(3, true), { cols: 1, rows: 3 });
  assert.deepEqual(grid.gridShape(3, false), { cols: 3, rows: 1 });
});

// ---- this video's napkin scenes ----

/** Every number field of a napkin state that is a progress (all but the noted ones) within [0, 1]. */
const NOT_UNIT = new Set(['qPulse', 'steps', 'read', 'claudeRead', 'codexRead', 'boxInput', 'spin', 'claudeSpin', 'codexSpin']);
const inUnit = (name: string, f: Record<string, unknown>) => {
  for (const [k, v] of Object.entries(f)) {
    if (typeof v === 'number' && !NOT_UNIT.has(k)) assert.ok(v >= 0 && v <= 1, `${name}.${k} = ${v}`);
    if (Array.isArray(v)) v.forEach((x, i) => assert.ok(x >= 0 && x <= 1, `${name}.${k}[${i}] = ${x}`));
  }
};
const NAPKIN = CASES.filter((c) => /^(World|ListGrows|TapeVsRebuild|Lab|CaseVsRule)/.test(c.name));

test('napkin states: progress fields stay within [0, 1] at every moment', () => {
  for (const c of NAPKIN) {
    for (const { beats, dur } of SCENARIOS) {
      for (let t = -1; t <= dur + 2; t += 0.1) inUnit(`${c.name}@${t.toFixed(1)}`, c.state(t, beats, dur) as Record<string, unknown>);
    }
  }
});

test('ListGrows hook: frame 0 already moves (the taped row sliding in) and asks without answering', () => {
  const f0 = lg.frameState({ mode: 'hook' }, 0, [0.1, 2.6], 8);
  assert.equal(f0.note1, 1, 'the complaint has landed on frame 0');
  assert.ok(f0.row1 > 0 && f0.row1 < 1, `taped row moving at frame 0 (${f0.row1})`);
  assert.equal(f0.chips, 1, 'the "fix the cause ? patch" question is on frame 0');
  assert.equal(f0.causeHi + f0.patchHi, 2, 'both options lit on frame 0 (a question, no answer)');
  const later = lg.frameState({ mode: 'hook', marksAt: { cause: 4, patch: 5 } }, 6, [0.1, 2.6], 8);
  assert.equal(later.row1, 1);
  assert.equal(later.row2, 1);
  assert.equal(later.causeHi, 1);
  assert.equal(later.patchHi, 1);
});

test('ListGrows: the post opens already moving, marks "step back" then "patch"; hook end = story start', () => {
  const p0 = lg.frameState({ mode: 'post', marksAt: { patching: 2.5 } }, 0, [0.2], 9.3);
  assert.equal(p0.post, 1, 'the card is up on frame 0 (cold open)');
  assert.ok(p0.hiStep > 0 && p0.hiStep < 0.5, `the first marker is already moving on frame 0 (${p0.hiStep})`);
  assert.equal(p0.hiPatch, 0);
  const p = (t: number) => lg.frameState({ mode: 'post', marksAt: { patching: 2.5 } }, t, [0.2], 9.3);
  assert.equal(p(2).hiStep, 1, 'the first passage is marked before the second starts');
  assert.equal(p(3.5).hiPatch, 1);
  assert.ok(9.3 - 0.6 - 3.5 >= 5, 'the second passage stays readable 5 s before the dip');
  assert.ok(p(9.3).push > p(1).push, 'the card keeps moving');
  const end = lg.frameState({ mode: 'hook' }, 99, [0.1, 2.6], 8);
  const start = lg.frameState({ mode: 'story' }, 0, [0.4, 4.5], 8);
  for (const k of ['note1', 'row1', 'note2', 'row2', 'causeHi', 'patchHi', 'chips', 'post'] as const) assert.equal(start[k], end[k], k);
  assert.equal(start.held, 1, 'the box still shows the accepted "2h 30m" as the story fades in');
  const story = lg.frameState({ mode: 'story', marksAt: { box: 0.8, type: 2, complains: 5 } }, 7, [0.4, 4.5], 8);
  assert.equal(story.row1, 0);
  assert.equal(story.post, 0);
  assert.equal(story.bigNote, 1);
  assert.equal(story.bad2, 1);
});

test('TapeVsRebuild: a taped row per complaint, then the held-out input bounces off the list and passes the machine', () => {
  const p = (t: number) => tvr.frameState({ mode: 'patch', marksAt: { add: 1, complaint: 3, row: 4 } }, t, [0.3, 2.8], 6);
  assert.equal(p(0.5).rowA, 0);
  assert.equal(p(2).rowA, 1);
  assert.equal(p(3.3).rowB, 0);
  assert.equal(p(3.85).rowB, 1, 'the second row settles within a second of the complaint');
  const end = p(99);
  const r0 = tvr.frameState({ mode: 'rebuild' }, 0, [0.2, 5], 9);
  assert.equal(r0.rowA, end.rowA);
  assert.equal(r0.rowB, end.rowB);
  assert.equal(r0.machine, 0, 'no machine before "fix"');
  const marks = { fix: 0.5, number: 2, unit: 2.6, again: 3.2, any: 5.2 };
  const r = (t: number) => tvr.frameState({ mode: 'rebuild', marksAt: marks }, t, [0.2, 5], 12);
  assert.equal(r(2.4).steps >= 1 && r(2.4).steps < 2, true);
  assert.equal(r(2.9).dropA, 0);
  const done = tvr.rebuildDoneAt(marks.any, marks.again);
  assert.ok(done < marks.any + 1.1, 'accepted (✓) while "any mix works" is said');
  const fEnd = r(done + 0.01);
  assert.equal(fEnd.badA, 1);
  assert.equal(r(99).outA, 1, 'the refused copy leaves the list');
  assert.equal(fEnd.read, tvr.HELD_OUT_PIECES);
  assert.equal(fEnd.okB, 1);
});

test('Lab: robots on from the scene start; Codex patches while Claude rebuilds; in the twist Codex rebuilds later', () => {
  const s = (t: number) => lab.frameState({ mode: 'setup', marksAt: { claude: 2, codex: 3 } }, t, [0.3], 5);
  assert.equal(s(0.6).claude, 1);
  assert.equal(s(0.6).codex, 1);
  assert.equal(s(1).claudeList, 0, 'each list comes in as its agent is named');
  const c = (t: number) => lab.frameState({ mode: 'case', marksAt: { complaints: 1, patched: 4, rebuilt: 6 } }, t, [0.2, 5, 5.8], 10);
  assert.equal(c(5).rowA, 1);
  assert.equal(c(5).claudeMachine, 0);
  const ce = c(99);
  assert.equal(ce.claudeMachine, 1);
  assert.equal(ce.claudeOk, 1);
  assert.equal(ce.codexMachine, 0, 'Codex is still on its list at the end of the case');
  const tw = (t: number) => lab.frameState({ mode: 'twist', marksAt: { complaints: 3, rebuilt: 5 } }, t, [0.3, 2.2], 10);
  assert.equal(tw(0).claudeMachine, 1);
  assert.equal(tw(0).codexMachine, 0);
  assert.equal(tw(4.6).rowC, 1);
  assert.equal(tw(lab.twistDoneAt(5) + 0.01).codexOk, 1);
});

test('Lab green: every row gets its ✓ and the input still gets a ✗, the ✓ stay', () => {
  const marksAt = { checks: 1, fine: 2.5, rejected: 3.5, like: 4.5 };
  const f = lab.frameState({ mode: 'green', marksAt }, 6, [0.3], 7);
  assert.deepEqual(f.checks, [1, 1, 1, 1]);
  assert.equal(f.allPass, 1);
  assert.equal(f.bad, 1);
  assert.equal(f.focus, 1);
  const before = lab.frameState({ mode: 'green', marksAt }, 0.9, [0.3], 7);
  assert.deepEqual(before.checks, [0, 0, 0, 0]);
});

test('Lab: case end = green start, green end = twist start (one picture, no jump)', () => {
  const keys = ['claudeMachine', 'claudeOk', 'claudeList', 'rowA', 'codexMachine', 'focus', 'allPass', 'bad'] as const;
  const caseEnd = lab.frameState({ mode: 'case' }, 99, [0.2, 5, 5.8], 10);
  const green0 = lab.frameState({ mode: 'green' }, 0, [0.3], 9);
  for (const k of ['claudeMachine', 'claudeOk', 'claudeList', 'rowA', 'codexMachine', 'focus'] as const) assert.equal(green0[k], caseEnd[k], `case→green ${k}`);
  const greenEnd = lab.frameState({ mode: 'green' }, 99, [0.3], 9);
  const twist0 = lab.frameState({ mode: 'twist' }, 0, [0.3, 2.2], 10);
  for (const k of keys) assert.equal(twist0[k], greenEnd[k], `green→twist ${k}`);
  assert.deepEqual(twist0.checks, greenEnd.checks);
});

test('TapeVsRebuild: the patch scene opens on the story camera; the rebuild pulls back', () => {
  assert.equal(tvr.frameState({ mode: 'patch' }, 0, [0.3, 3], 6).cam, 0);
  assert.equal(tvr.frameState({ mode: 'rebuild' }, 0, [0.2, 5], 9).cam, 0);
  assert.equal(tvr.frameState({ mode: 'rebuild' }, 2, [0.2, 5], 9).cam, 1);
});

test('CaseVsRule: the rule note joins the case before the rebuild; the verdict ends on the card', () => {
  const r = (t: number) => cvr.frameState({ mode: 'rule', marksAt: { complaint: 3, rule: 5, decimal: 6, rebuilt: 8 } }, t, [0.3, 7.6], 12);
  assert.ok(r(4).caseNote === 1 && r(4).ruleNote === 0);
  assert.equal(r(7).ruleNote, 1);
  assert.equal(r(7).machine, 0);
  assert.equal(r(cvr.ruleDoneAt(8) + 0.01).ok, 1);
  const v = cvr.frameState({ mode: 'verdict', marksAt: { how: 5, write: 8 } }, 99, [0.2, 4.8, 7.6], 12);
  assert.equal(v.card, 1);
  assert.equal(v.cardNote, 1);
  assert.equal(v.lanesOut, 1);
});

test('World: a drip already falls on frame 0; a bucket per new drip; on "instead" the cracks light up', () => {
  const marks = { bucket: 1.6, instead: 3.4 };
  const w = (t: number) => world.frameState({ marksAt: marks }, t, [0.3], 6.5);
  const f0 = w(0);
  assert.ok(f0.drip[0] > 0.9 && f0.fall[0] > 0, 'the first leak is dripping on frame 0');
  assert.equal(f0.bucket[0], 0, 'no bucket before "bucket"');
  assert.equal(f0.cracks, 0);
  assert.equal(w(2.0).bucket[0], 1, 'the first bucket lands on "bucket"');
  const b = (t: number) => w(t).bucket.filter((x) => x > 0.99).length;
  assert.ok(b(2.2) < b(3.6) && b(3.6) === world.LEAKS, 'buckets multiply, one per new drip, all down as "instead" is said');
  assert.equal(w(3.3).cracks, 0);
  assert.ok(w(4).cracks >= 0.75, 'the cracks are lit after "instead"');
  const end = w(6.4);
  assert.ok(Math.min(...end.drip) === 1, 'nobody fixed the roof: every leak still drips');
  assert.ok(end.ghost > 0 && end.ghost < 0.5, 'only a faint ghost of the mended ceiling');
});

test('World: every later drop falls into a bucket that is already down', () => {
  const marks = { bucket: 1.6, instead: 3.4 };
  for (let t = 0; t <= 6.5; t += 1 / 30) {
    const f = world.frameState({ marksAt: marks }, t, [0.3], 6.5);
    for (let i = 1; i < world.LEAKS; i++) {
      // the drop reaches the bucket's water from fall ≈ 0.8 on
      if (f.drip[i] > 0.01 && f.fall[i] > 0.5) assert.equal(f.bucket[i], 1, `leak ${i} at ${t.toFixed(2)} s`);
    }
  }
});
