import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as page from '../src/anim/PageStory.state.ts';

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
  ...(['hook', 'order', 'list', 'slots', 'one', 'two', 'three', 'cut', 'mail', 'close'] as const).flatMap((mode) => [
    { name: `PageStory ${mode}`, state: (t: number, b: number[], d: number) => page.frameState({ mode }, t, b, d) },
    { name: `PageStory ${mode} (cues)`, state: (t: number, b: number[], d: number) => page.frameState({ mode, cues: [0.5, NaN, 2, 3, 1] }, t, b, d) },
  ]),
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

test('PageStory: the hidden line is read and listed by the end of its lines; the cross lands on the way out', () => {
  const o = page.frameState({ mode: 'order', cues: [2.2] }, 4.6, [0.1], 4.6);
  assert.ok(o.view === 'desk' && o.reveal === 1 && o.eye === 1);
  const l = page.frameState({ mode: 'list', cues: [0.8] }, 5, [0.1], 5);
  assert.ok(l.view === 'desk' && l.intrude === 1 && l.list === 1);
  const c = page.frameState({ mode: 'cut', cues: [2.4] }, 5, [0.1], 5);
  assert.ok(c.view === 'trio' && c.hop === 1 && c.cross === 1);
});

test('PageStory: blended joins keep the same picture', () => {
  const pairs = [['hook', 'order'], ['order', 'list'], ['slots', 'one'], ['one', 'two'], ['two', 'three'], ['three', 'cut']] as const;
  for (const [a, b] of pairs) {
    const end = page.frameState({ mode: a, cues: [0.8, 2] }, 6, [0.1], 6);
    const start = page.frameState({ mode: b, cues: [3, 4, 5] }, 0, [0.1], 6);
    assert.equal(end.view, start.view, `${a} → ${b}`);
    if (end.view === 'trio' && start.view === 'trio') assert.deepEqual(end.fill, start.fill, `${a} → ${b}`);
    if (end.view === 'desk' && start.view === 'desk') assert.equal(end.reveal >= start.reveal, true, `${a} → ${b}`);
  }
});

test('PageStory real cards: Willison on "Never", items on "all three", docked by "any"; NVD on "plugged", docked before the slots light', () => {
  // cut: cues [any, never, all, take] (scene seconds of the spoken words).
  const cues = [3.47, 0.27, 1.63, 2.96];
  const before = page.frameState({ mode: 'cut', cues }, 0.1, [0.15], 6.23);
  assert.equal(before.view === 'trio' && before.will.k, 0, 'no card before "Never"');
  const big = page.frameState({ mode: 'cut', cues }, 2.6, [0.15], 6.23);
  assert.ok(big.view === 'trio' && big.will.k === 1 && big.will.dock === 0, 'big card while the rule is said');
  assert.deepEqual(big.view === 'trio' && big.will.hl, [1, 1, 1], 'all three items lit by the end of "all three at once"');
  const hop = page.frameState({ mode: 'cut', cues }, 3.37, [0.15], 6.23);
  assert.ok(hop.view === 'trio' && hop.will.dock > 0.95, 'docked when the cross starts hopping');
  // mail: cues [private, strangers, send, plugged, it].
  const mc = [4.35, 5.79, 7.39, 1.55, 3.87];
  const m0 = page.frameState({ mode: 'mail', cues: mc }, 1.4, [0.15], 8.63);
  assert.equal(m0.view === 'trio' && m0.nvd.k, 0, 'no NVD card before "plugged"');
  const m1 = page.frameState({ mode: 'mail', cues: mc }, 3, [0.15], 8.63);
  assert.ok(m1.view === 'trio' && m1.nvd.k === 1 && m1.nvd.dock === 0 && m1.nvd.hl[0] === 1, 'big NVD card, description lit');
  const m2 = page.frameState({ mode: 'mail', cues: mc }, 4.15, [0.15], 8.63);
  assert.ok(m2.view === 'trio' && m2.nvd.dock === 1 && m2.lit[0] === 0, 'docked before "private" lights its slot');
  const end = page.frameState({ mode: 'mail', cues: mc }, 8.63, [0.15], 8.63);
  assert.ok(end.view === 'trio' && end.nvd.k === 1 && end.nvd.dock === 1 && end.will.k === 0);
});

test('PageStory real cards: the cut → mail join keeps Willison docked (then it leaves)', () => {
  const end = page.frameState({ mode: 'cut', cues: [3.47, 0.27, 1.63, 2.96] }, 6.23, [0.15], 6.23);
  const start = page.frameState({ mode: 'mail', cues: [4.35, 5.79, 7.39, 1.55, 3.87] }, 0, [0.15], 8.63);
  assert.ok(end.view === 'trio' && start.view === 'trio');
  if (end.view === 'trio' && start.view === 'trio') {
    assert.deepEqual(end.will, start.will);
    assert.equal(start.nvd.k, 0);
  }
});

test('PageStory real cards: the scrim is down before the card shows; Willison items lit early for the longest read', () => {
  const cues = [3.47, 0.27, 1.63, 2.96];
  const at = (t: number) => page.frameState({ mode: 'cut', cues }, t, [0.15], 6.23);
  // The card starts fading in at never - 0.05 = 0.22: the scrim is already more than half way by then.
  const s0 = at(0.22);
  assert.ok(s0.view === 'trio' && s0.will.k === 0 && s0.will.dim > 0.5, 'scrim leads the card');
  // By "never" + 0.15 the card is up (a short fade) and the scrim is full.
  const s1 = at(0.42);
  assert.ok(s1.view === 'trio' && s1.will.dim === 1 && s1.will.k === 1);
  // All three items lit by "all" (1.63), leaving at least 1.3 s of read before docking on "take".
  const s2 = at(1.63);
  assert.deepEqual(s2.view === 'trio' && s2.will.hl, [1, 1, 1]);
  assert.ok(cues[3] - 1.63 >= 1.3);
  // The first item does not light before the card is up.
  const s3 = at(0.7);
  assert.ok(s3.view === 'trio' && s3.will.hl[0] === 0, 'items wait for the card');
  // NVD: the scrim leads its card too.
  const m = page.frameState({ mode: 'mail', cues: [4.35, 5.79, 7.39, 1.55, 3.87] }, 1.5, [0.15], 8.63);
  assert.ok(m.view === 'trio' && m.nvd.k === 0 && m.nvd.dim > 0.5);
});
