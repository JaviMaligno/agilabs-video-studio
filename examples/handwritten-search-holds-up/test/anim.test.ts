import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as stack from '../src/anim/Stack.state.ts';
import * as search from '../src/anim/Search.state.ts';
import * as hook from '../src/anim/HookDesk.state.ts';
import * as duel from '../src/anim/Duel.state.ts';
import * as hsearch from '../src/anim/HookSearch.state.ts';
import * as handoff from '../src/anim/Handoff.state.ts';
import * as qpair from '../src/anim/QuotePair.state.ts';
import * as forty from '../src/anim/Forty.state.ts';
import * as laptop from '../src/anim/Laptop.state.ts';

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
  { name: 'Stack (hook)', state: (t, b, d) => stack.frameState({ wander: true, badge: 'A+?' }, t, b, d) },
  { name: 'Stack (bar)', state: (t, b, d) => stack.frameState({ bar: { from: 30, to: 44, grow: { beat: 0 }, max: 50, ref: 41, refLabel: 'r', label: 'l', note: { text: 'n', beat: 1 } } }, t, b, d) },
  { name: 'Stack (trick)', state: (t, b, d) => stack.frameState({ bands: { beat: 0 }, pick: { beat: 1, index: 16 }, tag: { text: 'x', beat: 2 } }, t, b, d) },
  { name: 'Stack (shuffle)', state: (t, b, d) => stack.frameState({ colored: true, shuffle: { beat: 0 }, bar: { from: 44, to: 44, then: 36.8, thenAt: { beat: 0, at: 0.8 }, max: 50, ref: 41, refLabel: 'r', label: 'l' } }, t, b, d) },
  { name: 'HookDesk', state: (t, b, d) => hook.frameState({ stampAt: 0.5, questionAt: 2.6, orderAt: 3.9 }, t, b, d) },
  { name: 'HookDesk (no stamp, no sort)', state: (t, b, d) => hook.frameState({ noStamp: true, noSort: true, questionAt: 1.2 }, t, b, d) },
  { name: 'HookSearch', state: (t, b, d) => hsearch.frameState({ query: 'Too Much Iodine', cards: [{ title: 'a', at: 2 }, { title: 'b', at: 4 }] }, t, b, d) },
  { name: 'HookSearch (settled)', state: (t, b, d) => hsearch.frameState({ query: 'q', cards: [{ title: 'a', at: 2 }], settled: true, labelAt: 0.5, highlightAt: 1 }, t, b, d) },
  { name: 'QuotePair', state: (t, b, d) => qpair.frameState({ first: 'a b', second: 'c' }, t, b, d) },
  { name: 'Handoff', state: (t, b, d) => handoff.frameState({}, t, b, d) },
  { name: 'Duel (skip 2)', state: (t, b, d) => duel.frameState({ query: 'q', left: ['a'], right: ['d', 'e'], ranks: [9, 16], skip: 2 }, t, b, d) },
  { name: 'Duel', state: (t, b, d) => duel.frameState({ query: 'q', left: ['a', 'b', 'c'], right: ['d', 'e', 'f'], ranks: [17, 9, 16] }, t, b, d) },
  { name: 'Duel (empty)', state: (t, b, d) => duel.frameState({ query: '', left: [], right: [], ranks: [] }, t, b, d) },
  { name: 'Forty', state: (t, b, d) => forty.frameState({}, t, b, d) },
  { name: 'Laptop', state: (t, b, d) => laptop.frameState({}, t, b, d) },
  { name: 'HookDesk (defaults)', state: (t, b, d) => hook.frameState({}, t, b, d) },
  { name: 'Search', state: (t, b, d) => search.frameState({ query: 'Does organic chicken contain less arsenic?', results: ['a', 'b', 'c'], rival: 'r', gradeBeat: 2, gradeLabel: 'g' }, t, b, d) },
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

test('HookDesk: blank exam at frame 0, every article in its sorted slot at the end', () => {
  const p = { stampAt: 0.5, questionAt: 2.6, orderAt: 3.9 };
  const s0 = hook.frameState(p, 0, [0.1], 6.8);
  assert.equal(s0.stamp, 0);
  assert.equal(s0.question, 0);
  assert.ok(s0.cards.some((c) => c.opacity > 0.5), 'articles already in the air at frame 0');
  const end = hook.frameState(p, 6.8, [0.1], 6.8);
  assert.equal(end.stamp, 1);
  assert.equal(end.order, 1);
  const xs = end.cards.map((c, i) => ({ x: c.x, topic: hook.TOPIC_OF[i] })).sort((a, b) => a.x - b.x);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i].topic >= xs[i - 1].topic, 'row sorted by topic');
});

test('HookDesk noStamp/noSort: exam stays blank, articles never sort', () => {
  const end = hook.frameState({ noStamp: true, noSort: true }, 6, [0.1], 6);
  assert.equal(end.stamp, 0);
  assert.equal(end.order, 0);
});

test('Forty: every exam stamped and the title shown by the scene end', () => {
  const end = forty.frameState({}, 6, [0.2], 6);
  assert.ok(end.stamps.every((v) => v === 1));
  assert.equal(end.title, 1);
  const before = forty.frameState({}, 0, [0.2], 6);
  assert.ok(before.stamps.every((v) => v === 0));
});

test('HookSearch: query part-typed and articles flying on frame 0; settled starts finished', () => {
  const p = { query: 'Too Much Iodine Can Be as Bad as Too Little', cards: [{ title: 'a', at: 2 }, { title: 'b', at: 4 }] };
  const s0 = hsearch.frameState(p, 0, [0.1], 6);
  assert.ok(s0.chars > 0 && s0.chars < p.query.length);
  assert.ok(s0.cards.every((c) => c === 0));
  assert.ok(s0.fly.some((c) => c.opacity > 0.5));
  const c0 = hsearch.frameState({ ...p, settled: true }, 0, [0.1], 6);
  assert.equal(c0.chars, p.query.length);
  assert.ok(c0.cards.every((c) => c === 1));
});
