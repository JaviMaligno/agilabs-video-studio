import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as dinner from '../src/anim/DinnerParty.state.ts';
import * as papers from '../src/anim/TwoPapers.state.ts';
import * as expander from '../src/anim/ExpanderCut.state.ts';
import * as sub from '../src/anim/Subtraction.state.ts';
import * as crossing from '../src/anim/CrossingRewrite.state.ts';
import * as interp from '../src/anim/Interpolate.state.ts';
import * as translate from '../src/anim/Translate.state.ts';
import * as octo from '../src/anim/Octonions.state.ts';
import * as growth from '../src/anim/Growth.state.ts';
import * as recap from '../src/anim/Recap.state.ts';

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

  { name: 'DinnerParty cold', state: (t, b, d) => dinner.frameState({ mode: 'cold' }, t, b, d) },
  { name: 'DinnerParty intro', state: (t, b, d) => dinner.frameState({ mode: 'intro' }, t, b, d) },
  { name: 'DinnerParty stamp', state: (t, b, d) => dinner.frameState({ mode: 'stamp' }, t, b, d) },
  { name: 'DinnerParty check', state: (t, b, d) => dinner.frameState({ mode: 'check' }, t, b, d) },
  { name: 'DinnerParty closer', state: (t, b, d) => dinner.frameState({ mode: 'closer' }, t, b, d) },
  { name: 'DinnerParty endtail', state: (t, b, d) => dinner.frameState({ mode: 'endtail' }, t, b, d) },
  { name: 'TwoPapers papers', state: (t, b, d) => papers.frameState({ mode: 'papers' }, t, b, d) },
  { name: 'TwoPapers doors', state: (t, b, d) => papers.frameState({ mode: 'doors' }, t, b, d) },
  { name: 'ExpanderCut build', state: (t, b, d) => expander.frameState({ mode: 'build' }, t, b, d) },
  { name: 'ExpanderCut clustered', state: (t, b, d) => expander.frameState({ mode: 'clustered' }, t, b, d) },
  { name: 'ExpanderCut tangle', state: (t, b, d) => expander.frameState({ mode: 'tangle' }, t, b, d) },
  { name: 'ExpanderCut wall', state: (t, b, d) => expander.frameState({ mode: 'wall' }, t, b, d) },
  { name: 'Subtraction subtract', state: (t, b, d) => sub.frameState({ mode: 'subtract' }, t, b, d) },
  { name: 'Subtraction expand', state: (t, b, d) => sub.frameState({ mode: 'expand' }, t, b, d) },
  { name: 'CrossingRewrite grid', state: (t, b, d) => crossing.frameState({ mode: 'grid' }, t, b, d) },
  { name: 'CrossingRewrite rect', state: (t, b, d) => crossing.frameState({ mode: 'rect' }, t, b, d) },
  { name: 'CrossingRewrite shrink', state: (t, b, d) => crossing.frameState({ mode: 'shrink' }, t, b, d) },
  { name: 'Translate', state: (t, b, d) => translate.frameState({}, t, b, d) },
  { name: 'Interpolate curve', state: (t, b, d) => interp.frameState({ mode: 'curve' }, t, b, d) },
  { name: 'Octonions ladder', state: (t, b, d) => octo.frameState({ mode: 'ladder' }, t, b, d) },
  { name: 'Octonions table', state: (t, b, d) => octo.frameState({ mode: 'table' }, t, b, d) },
  { name: 'Octonions bridge', state: (t, b, d) => octo.frameState({ mode: 'bridge' }, t, b, d) },
  { name: 'Octonions bill', state: (t, b, d) => octo.frameState({ mode: 'bill' }, t, b, d) },
  { name: 'Octonions hurwitz', state: (t, b, d) => octo.frameState({ mode: 'hurwitz' }, t, b, d) },
  { name: 'Octonions ladder (marks)', state: (t, b, d) => octo.frameState({ mode: 'ladder', markAt: { triangle: 3, arrow: Number.NaN, gives: 1e9 } }, t, b, d) },
  { name: 'Growth', state: (t, b, d) => growth.frameState({}, t, b, d) },
  { name: 'Recap', state: (t, b, d) => recap.frameState({}, t, b, d) },
  { name: 'Recap (marks)', state: (t, b, d) => recap.frameState({ markAt: { dinner: 1, bet: 2, wall: 3.5, minus: Number.NaN } }, t, b, d) },
  { name: 'Interpolate swaps', state: (t, b, d) => interp.frameState({ mode: 'swaps' }, t, b, d) },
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

test('octonion table: e_i² = −1, distinct units anticommute, every row a signed permutation', () => {
  for (let a = 1; a < 8; a++) assert.deepEqual(octo.mul(a, a), [-1, 0]);
  for (let a = 0; a < 8; a++) {
    const seen = new Set<number>();
    for (let b = 0; b < 8; b++) {
      const [sg, c] = octo.mul(a, b);
      seen.add(c);
      if (a > 0 && b > 0 && a !== b) {
        const [sg2, c2] = octo.mul(b, a);
        assert.equal(c2, c);
        assert.equal(sg2, -sg);
      }
    }
    assert.equal(seen.size, 8);
  }
  assert.deepEqual(octo.mul(1, 2), [1, 4]);
  assert.deepEqual(octo.mul(2, 1), [-1, 4]);
});

test('octonion norm is multiplicative on basis sums (the eight-square identity holds for the table)', () => {
  const prod = (x: number[], y: number[]) => {
    const z = Array(8).fill(0);
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
      const [sg, c] = octo.mul(a, b);
      z[c] += sg * x[a] * y[b];
    }
    return z;
  };
  const n2 = (v: number[]) => v.reduce((s, q) => s + q * q, 0);
  const x = [1, 2, -1, 3, 0, 5, -2, 1];
  const y = [2, -1, 4, 0, 3, 1, 1, -3];
  assert.equal(n2(prod(x, y)), n2(x) * n2(y));
});

test('Octonions ladder: nothing before its line, the marker runs e₁ → e₄ and back', () => {
  const beats = [0.2, 15, 25, 44];
  const d = 63;
  const at = (t: number) => octo.frameState({ mode: 'ladder' }, t, beats, d);
  // Before the octonion line, no Fano plane, no octonion row, no equation.
  for (const t of [1, 14, 30, 43.5]) {
    const s = at(t);
    assert.equal(s.fano, 0);
    assert.equal(s.rows[3], 0);
    assert.equal(s.eq, 0);
  }
  // The mixed terms have cancelled before the ladder rows come in.
  assert.ok(at(24.5).cancel.every((c) => c === 1));
  assert.equal(at(24.5).rows[0], 0);
  // The marker goes forward, then back to e₁, with both equations shown at the end.
  let peak = 0;
  let last = 0;
  for (let t = 44; t <= 63; t += 0.05) {
    const r = at(t).run;
    peak = Math.max(peak, r);
    last = r;
  }
  assert.equal(peak, 1);
  assert.equal(last, 0);
  const end = at(63);
  assert.equal(end.eq, 1);
  assert.equal(end.eqNeg, 1);
  assert.equal(end.fano, 1);
});

test('Octonions marks override the line fraction', () => {
  const s = octo.frameState({ mode: 'hurwitz', markAt: { save: 2 } }, 2.6, [0.2], 18);
  assert.equal(s.save, 1);
  assert.equal(octo.frameState({ mode: 'hurwitz' }, 2.6, [0.2], 18).save, 0);
});

test('Fano labels: the seven lines of the drawing are the seven triples', () => {
  const L = octo.FANO_AT;
  const lines = [[L.T, L.ML, L.BL], [L.T, L.MR, L.BR], [L.BL, L.MB, L.BR], [L.T, L.O, L.MB], [L.BL, L.O, L.MR], [L.BR, L.O, L.ML], [L.ML, L.MR, L.MB]];
  const key = (l: number[]) => [...l].sort().join(',');
  assert.deepEqual(new Set(lines.map(key)), new Set(octo.TRIPLES.map(key)));
  // The lines the component draws are exactly these: six straight ones and the circle (2, 3, 5),
  // which runs ML → MR → MB, the cyclic order of its triple.
  const drawn = [...octo.FANO_STRAIGHT, octo.FANO_CIRCLE].map((names) => names.map((n) => L[n]));
  assert.deepEqual(new Set(drawn.map(key)), new Set(octo.TRIPLES.map(key)));
  const [c1, c2, c3] = octo.FANO_CIRCLE.map((n) => L[n]);
  assert.deepEqual(octo.mul(c1, c2), [1, c3]);
});

test('Fano drawing: every line, the circle included, is complete well before the plane is fully in', () => {
  assert.deepEqual(octo.fanoParts(0), [0, 0, 0, 0, 0, 0, 0]);
  assert.ok(octo.fanoParts(0.85).every((k) => k === 1), `${octo.fanoParts(0.85)}`);
  assert.ok(octo.fanoParts(1).every((k) => k === 1));
  // The circle is not left for last: it is complete no later than the last straight line.
  for (const d of [0.3, 0.5, 0.7, 0.8]) {
    const p = octo.fanoParts(d);
    assert.ok(p[6] >= p[5], `circle ${p[6]} behind line ${p[5]} at ${d}`);
  }
});

test('Octonions cancelling pair: the terms are gone before the 0 appears (no overlapping glyphs)', () => {
  for (let c = 0; c <= 1.0001; c += 0.01) {
    const p = octo.cancelPair(c);
    assert.ok(!(p.terms > 0 && p.zero > 0), `overlap at c = ${c.toFixed(2)}: terms ${p.terms}, zero ${p.zero}`);
  }
  assert.equal(octo.cancelPair(0).terms, 1);
  assert.equal(octo.cancelPair(1).zero, 1);
  assert.equal(octo.cancelPair(1).terms, 0);
});

test('Recap: each tile lights on its word mark, in order, and stays lit; odds chip only on line 1', () => {
  const beats = [0.2, 14];
  const dur = 22;
  const marks = { dinner: 1.4, bet: 2.6, wall: 5.0, minus: 8.0 };
  const at = (t: number) => recap.frameState({ markAt: marks }, t, beats, dur);
  assert.ok(at(1.0).tiles.every((v) => v === 0), 'nothing drawn before the first word');
  assert.ok(at(0.5).frames > 0.5, 'tile frames on from the start');
  assert.ok(at(2.2).tiles[0] > 0.9 && at(2.2).tiles[1] === 0, 'dinner lit, bet not yet');
  assert.ok(at(9).tiles.every((v) => v > 0.9), 'all four lit after "minus"');
  assert.ok(at(9).glow[3] > 0.9 && at(9).glow[0] < 0.1, 'only the newest tile glows');
  assert.equal(at(13).odds, 0, 'no odds chip during line 0');
  assert.ok(at(dur).odds > 0.9 && at(dur).found > 0.9, 'both chips by the end');
  assert.ok(at(dur).tiles.every((v) => v > 0.9), 'tiles stay lit to the end');
});

test('Recap with line 0 only: tiles light and stay, no odds chips, last tile keeps glowing', () => {
  const marks = { dinner: 1.4, bet: 2.6, wall: 5.0, minus: 8.0 };
  const at = (t: number) => recap.frameState({ markAt: marks }, t, [0.2], 12);
  assert.ok(at(12).tiles.every((v) => v > 0.9));
  assert.equal(at(12).odds, 0);
  assert.equal(at(12).found, 0);
  assert.ok(at(11).glow[3] > 0.9);
});

test('DinnerParty tug: every move fixes its card, breaks another, and no list ever meets all three', () => {
  for (let k = 0; k < 12; k++) {
    const before = dinner.tugList(k);
    const after = dinner.tugList(k + 1);
    const m = dinner.TUG[k % dinner.TUG.length];
    assert.equal(dinner.meets(before)[m.card], false);
    assert.equal(dinner.meets(after)[m.card], true);
    assert.ok(dinner.meets(after).includes(false));
    assert.ok(dinner.NAMES[m.card].includes(m.friend));
  }
});
