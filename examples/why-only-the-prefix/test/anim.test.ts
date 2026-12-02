import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as prompts from '../src/anim/Prompts.state.ts';
import * as notes from '../src/anim/Notes.state.ts';
import * as tb from '../src/anim/TestBars.state.ts';
import * as stakes from '../src/anim/Stakes.state.ts';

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
  { name: 'Prompts hook', state: (t, b, d) => prompts.frameState({ mode: 'hook' }, t, b, d) },
  { name: 'Prompts hook (marks)', state: (t, b, d) => prompts.frameState({ mode: 'hook', marksAt: { pay: 0.5, unless: 1, again: 1.5, tenth: 2, caching: 2.5, front: 2.8, change: 3, full: 3.2, why: 3.5, reuse: 1, worse: 2, exact: 1, instr: 1, question: 2 } }, t, b, d) },
  { name: 'Prompts stakes', state: (t, b, d) => prompts.frameState({ mode: 'stakes' }, t, b, d) },
  { name: 'Prompts stakes (marks)', state: (t, b, d) => prompts.frameState({ mode: 'stakes', marksAt: { first: 1, fifth: 2, full: 3, why: 3.5, reuse: 1, worse: 2, exact: 1, change: 2, instr: 1, question: 2 } }, t, b, d) },
  { name: 'Prompts verdict', state: (t, b, d) => prompts.frameState({ mode: 'verdict' }, t, b, d) },
  { name: 'Prompts verdict (marks)', state: (t, b, d) => prompts.frameState({ mode: 'verdict', marksAt: { first: 1, fifth: 2, full: 3, why: 3.5, reuse: 1, worse: 2, exact: 1, change: 2, instr: 1, question: 2 } }, t, b, d) },
  { name: 'Prompts rule', state: (t, b, d) => prompts.frameState({ mode: 'rule' }, t, b, d) },
  { name: 'Prompts rule (marks)', state: (t, b, d) => prompts.frameState({ mode: 'rule', marksAt: { first: 1, fifth: 2, full: 3, why: 3.5, reuse: 1, worse: 2, exact: 1, change: 2, instr: 1, question: 2 } }, t, b, d) },
  { name: 'Notes kv', state: (t, b, d) => notes.frameState({ mode: 'kv' }, t, b, d) },
  { name: 'Notes position', state: (t, b, d) => notes.frameState({ mode: 'position' }, t, b, d) },
  { name: 'Notes restamp', state: (t, b, d) => notes.frameState({ mode: 'restamp' }, t, b, d) },
  { name: 'Notes read', state: (t, b, d) => notes.frameState({ mode: 'read' }, t, b, d) },
  { name: 'Notes alone', state: (t, b, d) => notes.frameState({ mode: 'alone' }, t, b, d) },
  { name: 'TestBars test', state: (t, b, d) => tb.frameState({ mode: 'test' }, t, b, d) },
  { name: 'TestBars fewshot', state: (t, b, d) => tb.frameState({ mode: 'fewshot' }, t, b, d) },
  { name: 'TestBars test (marks)', state: (t, b, d) => tb.frameState({ mode: 'test', marksAt: { title: 1.6, two: 4, cached: 6.5, wrong: 8.8, fixing: 12 } }, t, b, d) },
  { name: 'TestBars fewshot (marks)', state: (t, b, d) => tb.frameState({ mode: 'fewshot', marksAt: { title: 1.5, format: 4, cached: 5.3, forgot: 6.8, answers: 8.1, wrong: 9.4 } }, t, b, d) },
  { name: 'Stakes', state: (t, b, d) => stakes.frameState({}, t, b, d) },
  { name: 'Stakes (marks)', state: (t, b, d) => stakes.frameState({ marksAt: { reuse: 1.3, worse: 5.2 } }, t, b, d) },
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

test('Prompts: frame 0 of the hook already shows the bill with both document lines and the "?", moving, both lines already saturated', () => {
  const f = prompts.frameState({ mode: 'hook' }, 0, [0.1], 20);
  assert.equal(f.qOn, 1);
  assert.equal(f.rowA, 1, 'the green line is saturated on frame 0 (round-1 watcher)');
  assert.equal(f.rowB, 1);
  assert.equal(f.popA, 0, 'no pulse before "a tenth"');
  assert.equal(f.popB, 0);
  assert.equal(f.burstA, 0, 'no burst before "a tenth"');
  assert.equal(f.arrowB, 0, 'no arrow before "full price"');
  assert.equal(f.call2, 0, 'the second call has not been sent yet');
  assert.ok(f.tokOn > 0.5, 'words already fly into the bill');
  assert.equal(f.ghost, 0, 'the fix does not appear on frame 0');
  assert.equal(f.sameNotes, 0, 'no verdict on frame 0');
  // already moving: the words fly and the counter ticks from the first second
  const later = prompts.frameState({ mode: 'hook' }, 0.5, [0.1], 20);
  assert.notEqual(later.tokPhase, f.tokPhase);
  assert.ok(later.words > f.words);
});

test('Prompts: pinned marks drive the hook (one move to the second call, no camera) and the stakes', () => {
  const m = { pay: 2, unless: 4.3, again: 6.3, tenth: 9.3, caching: 12.6, front: 15, change: 16.9, full: 18.9, why: 20.1 };
  const h = (t: number) => prompts.frameState({ mode: 'hook', marksAt: m }, t, [0.1, 4.3, 6.3, 14.2], 22);
  assert.equal(h(6.29).call2, 0);
  assert.equal(h(99).call2, 1, 'the second call stays');
  assert.equal(h(8.79).burstA, 0, 'the word burst starts just before "a tenth"');
  assert.ok(h(9.3).burstA > 0 && h(9.3).burstA < 1, 'chips in flight on "a tenth"');
  assert.equal(h(10).burstA, 1, 'every chip has landed');
  assert.equal(h(9.39).popA, 0, 'the 10 % pill is stamped as the chips land');
  assert.ok(h(9.7).popA > 0.9, 'peak of the stamp');
  assert.equal(h(10.1).popA, 0, 'back to rest');
  assert.equal(h(12.59).caching, 0);
  assert.equal(h(16.89).dateTick, 0);
  assert.equal(h(16.9).dateTick, 1);
  assert.equal(h(18.59).arrowB, 0, 'the arrow from the date starts just before "full price"');
  assert.equal(h(19.1).arrowB, 1, 'and stays drawn');
  assert.equal(h(99).arrowB, 1);
  assert.equal(h(18.99).popB, 0, 'the 100 % pill is stamped on "full price"');
  assert.ok(h(19.3).popB > 0.9);
  assert.equal(h(19.7).popB, 0);
  assert.equal(h(20.09).qBig, 0);
  assert.equal(h(99).qBig, 1);
  for (const t of [0, 5, 10, 15, 20, 99]) assert.equal(h(t).camS, 1, 'no zoom in the hook');
  const s = (t: number) => prompts.frameState({ mode: 'stakes', marksAt: { reuse: 3.8, worse: 6.6 } }, t, [0.1, 2.2], 10);
  assert.equal(s(3.79).ghost, 0);
  assert.equal(s(6.59).answer, 0);
  assert.equal(s(99).answerBad, 1);
});

test('Notes: notes appear word by word behind the eye, and the cache holds copies of them', () => {
  const at = (t: number) => notes.frameState({ mode: 'kv', marksAt: { read: 2.4 } }, t, [0.2, 2.2, 7.4], 10);
  assert.deepEqual(at(2.4).notes, new Array(notes.N).fill(0));
  const mid = at(2.4 + 0.6 * 2 + 0.6);
  assert.equal(mid.notes[0], 1);
  assert.equal(mid.notes[notes.N - 1], 0);
  assert.deepEqual(at(99).copies, new Array(notes.N).fill(1));
  assert.equal(at(99).boxKV, 1);
});

test('Notes: the restamp changes the page numbers on contact, and the alone stamp bounces off', () => {
  const r = (t: number) => notes.frameState({ mode: 'restamp', marksAt: { restamp: 3 } }, t, [0.1, 1.5, 4.9], 8);
  assert.equal(r(2.99).renum, 0);
  assert.equal(r(3.0).stampLift, 0);
  assert.equal(r(3.01).renum, 1);
  assert.equal(r(99).exact, 1);
  const a = notes.frameState({ mode: 'alone' }, 99, [0.1, 2.6], 5.6);
  assert.equal(a.pale, 1);
  assert.equal(a.readFill, 0, 'a document cached alone never read the text in front');
  assert.equal(a.recompute, 1);
  // what it read: the notes fill only once the lines from the four blocks arrive
  const rd = (t: number) => notes.frameState({ mode: 'read', marksAt: { four: 5 } }, t, [0.1, 3], 8);
  assert.equal(rd(4.99).lines, 0);
  assert.equal(rd(99).readFill, 1);
});

test('TestBars: situations and consequences, figures only as the article writes them', () => {
  assert.equal(tb.HOTPOT_LABEL, 'score 0.50 → 0.30');
  assert.equal(tb.FEWSHOT_LABEL, '0.86 → 0.24 · 32 examples');
  // half the answers right with the full prompt, three in ten after the flips
  assert.equal(tb.RIGHT_BEFORE.length / tb.ANSWERS, 0.5);
  assert.equal((tb.RIGHT_BEFORE.length - tb.FLIPS.length) / tb.ANSWERS, 0.3);
  const m = { question: 3.5, two: 4, cached: 6.5, wrong: 8.8, fixing: 12 };
  const t = (x: number) => tb.frameState({ mode: 'test', marksAt: m }, x, [0.1, 3.5, 11.5], 14);
  assert.equal(t(3.49).articles, 0, 'nothing appears before the line that names it');
  assert.equal(t(3.49).question, 0);
  assert.ok(t(4.2).articles > 0.5, 'the articles enter with the question');
  assert.equal(t(3.99).links, 0);
  assert.equal(t(6.49).broken, 0);
  assert.equal(t(99).broken, 1);
  assert.equal(t(8.79).flips[0], 0);
  assert.deepEqual(t(99).flips, [1, 1]);
  assert.equal(t(11.99).fixInk, 0);
  assert.equal(t(99).fixInk, 1);
  assert.equal(t(99).still, 1);
  const fm = { format: 4, cached: 5.3, forgot: 6.8, answers: 8.1, wrong: 9.4 };
  const f = (x: number) => tb.frameState({ mode: 'fewshot', marksAt: fm }, x, [0.1, 5.3], 11.9);
  assert.ok(f(0.8).cards.every((c) => c > 0.5), 'the example cards are dealt within the first second');
  assert.equal(f(5.29).scatter, 0);
  assert.equal(f(9.39).bad, 0);
  assert.equal(f(99).bad, 1);
  assert.equal(f(99).forgot, 1);
  assert.equal(f(8.09).figure, 0);
  assert.equal(f(9).figure, 1, 'the small figure lands with the answers, not at the cut');
});

test('Stakes: the copy drops on "reuse", the ✗ on "worse"; no meter', () => {
  const s = (t: number) => stakes.frameState({ marksAt: { reuse: 1.3, worse: 5.2 } }, t, [0.6, 4.2], 8);
  assert.equal(s(0).doc, 1, 'the cached document is on frame 0');
  assert.equal(s(1.29).arrow, 0);
  assert.equal(s(99).drop, 1);
  assert.equal(s(5.19).bad, 0);
  assert.ok(s(5.19).answer > 0.5, 'the bubble is up before "worse"');
  assert.equal(s(99).bad, 1);
  assert.ok(!('coinOn' in s(3)), 'v4: the coins and the meter are gone');
});

test('Notes alone: the notes keep their read colour until "never" and only then go pale', () => {
  const marksAt = { never: 1.8 };
  const before = notes.frameState({ mode: 'alone', marksAt }, 1.7, [0.1, 2.6], 5.6);
  assert.equal(before.readFill, 1, 'still coloured before "never"');
  assert.equal(before.pale, 0, 'not pale before "never"');
  const after = notes.frameState({ mode: 'alone', marksAt }, 2.6, [0.1, 2.6], 5.6);
  assert.equal(after.readFill, 0);
  assert.ok(after.pale > 0.99);
});
