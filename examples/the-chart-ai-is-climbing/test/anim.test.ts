import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as hook from '../src/anim/ChartHook.state.ts';
import * as tier from '../src/anim/TierChart.state.ts';
import * as verdict from '../src/anim/Verdict.state.ts';
import * as mile from '../src/anim/LastMile.state.ts';
import * as chart from '../src/anim/chart.ts';
import { beatOr } from '../src/anim/beat.ts';

// Fields that are animation progress and must stay within [0, 1].
const PROGRESS = new Set([
  'progress', 'appear', 'grow', 'fill', 'draw', 'pop', 'opacity', 'emphasis',
  // this video's bespoke scenes
  'settle', 'ranks', 'title', 'grow', 'chips8', 'glow', 'icon', 'desc', 'marks', 'checked', 'legend', 'torn', 'bench', 'dent', 'dots', 'zoom7', 'zoom8', 'years', 'notch', 'panel', 'count',
  'passed', 'extras', 'tag', 'machine', 'notBuilt', 'five', 'strip', 'swaps', 'highlight', 'stop', 'post', 'scratchLabel', 'wayIn', 'tick', 'places', 'locks', 'label',
]);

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
  { name: 'ChartHook', state: (t, b, d) => hook.frameState({}, t, b, d) },
  { name: 'TierChart', state: (t, b, d) => tier.frameState({}, t, b, d) },
  { name: 'Verdict', state: (t, b, d) => verdict.frameState({}, t, b, d) },
  { name: 'LastMile', state: (t, b, d) => mile.frameState({}, t, b, d) },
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

// --- The Chart AI Is Climbing: bespoke scenes ---

test('beatOr: a missing beat falls after the last known one', () => {
  assert.equal(beatOr([1, 2], 1, 0.5), 2.5);
  assert.equal(beatOr([1, 2], 3), 2 + 1.2);
  assert.equal(beatOr([], 0, 0.3), 0.6 + 0.3);
});

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

test('ChartHook: the marker moves from frame 0 but stays beside the bottom row; the words go before the hand-over', () => {
  const beats = [0.1, 2.6, 7.4];
  const st = (t: number) => hook.frameState({}, t, beats, 10);
  assert.ok(close(st(0).markerY, chart.shotRowY(chart.HOOK_FROM)));
  assert.ok(close(st(10).markerY, chart.shotRowY(chart.HOOK_TO)), 'it ends exactly where the chart scene picks it up');
  assert.ok(st(0.5).markerY !== st(0).markerY);
  const lo = chart.SHOT.y + chart.SHOT.h + 10;
  const hi = chart.SHOT.y + chart.SHOT.h - chart.SHOT_ROW_H;
  for (let t = 0; t <= 10; t += 0.05) {
    const y = st(t).markerY;
    assert.ok(y <= lo && y >= hi, `the marker left the bottom row at ${t.toFixed(2)} s`);
    assert.ok(Math.abs(st(t + 1 / 30).markerY - y) < 6, 'no jump');
  }
  assert.ok(chart.HOOK_TO > chart.HOOK_FROM && chart.HOOK_TO < 0.3);
  assert.deepEqual([st(2.5).ranks, st(3.5).ranks], [0, 1]);
  // the words are whole while the lines are spoken and gone before the 0.6 s cross-fade starts
  assert.equal(st(10 - hook.TITLE_OUT).title, 1);
  assert.equal(st(10 - 0.7).title, 0);
  assert.ok(close(st(10).bump, 0));
});

test('chart: six rows, bottom to top, in the wording of the quoted chart; five dated marks', () => {
  assert.deepEqual(
    chart.ROWS.map((r) => r.label.join(' ')),
    ['Numberphile uploads a video', 'Million-dollar problems', 'Rewrite the textbooks', 'Locks nobody uses', 'Quantum fix is broken', "We're fucked"],
  );
  assert.deepEqual(chart.MARKS.map((m) => `${m.row}:${m.kind}:${m.text}`), ['1:solved:Riemann · Nov', '1:solved:Navier–Stokes · Sep', '2:solved:ETH · Oct', '3:attacked:Jul', '4:attacked:30 Nov']);
  assert.deepEqual(chart.BY_DATE.map((i) => chart.MARKS[i].text.split(' · ').at(-1)), ['Jul', 'Sep', 'Oct', 'Nov', '30 Nov']);
  assert.ok(chart.MARKS.every((m) => m.row < 5), 'the top row never gets an AI mark');
  assert.ok(chart.rowY(5) < chart.rowY(0));
  assert.ok(chart.CHART_BOTTOM > 1200 && chart.CHART_BOTTOM + 75 < 1326, 'the chart fills the stage and leaves one line for the legend');
});

// Beats of the 21 lines of the chart scene, about as voiced: 3 s apart.
const CHART_BEATS = Array.from({ length: 21 }, (_, i) => 0.3 + i * 3);
const CHART_DUR = 66;
const L = tier.LINE;
const tc = (t: number) => tier.frameState({}, t, CHART_BEATS, CHART_DUR);
const lineAt = (i: number, d = 0) => CHART_BEATS[i] + d;

test('TierChart: one marker for the whole scene; it travels, never jumps, and stops under the top row', () => {
  // it starts where the hook left it, beside the bottom row, in the capture's geometry (grow 0),
  // and settles on the row while the chart grows to its own size: no trip down
  assert.ok(close(tc(0).markerY, chart.rowY(chart.HOOK_TO)));
  assert.equal(tc(0).grow, 0);
  assert.equal(tc(tier.HANDOVER_WAIT).grow, 0);
  assert.ok(Math.abs(tc(0).markerY - chart.rowY(0)) < chart.CHART.rowH / 4);
  assert.ok(close(tc(tier.HANDOVER_WAIT + tier.HANDOVER_TRIP).markerY, chart.rowY(0)));
  assert.equal(tc(tier.HANDOVER_WAIT + tier.HANDOVER_TRIP).grow, 1);
  // no jump: at 30 fps it never moves more than a fifth of a row between two frames
  let prev = tc(0).markerY;
  for (let f = 1; f <= CHART_DUR * 30; f++) {
    const y = tc(f / 30).markerY;
    assert.ok(Math.abs(y - prev) < chart.CHART.rowH / 5, `jump of ${Math.abs(y - prev).toFixed(0)} px at ${(f / 30).toFixed(2)} s`);
    prev = y;
  }
  // it only goes up, a row at a time, and ends on the fifth row
  const rows = [L.video, L.checked, L.october, L.locks, L.dented, L.attack, L.untouched, L.years].map((i) => tc(lineAt(i, 1)).markerY);
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i] <= rows[i - 1] + 1e-9);
  assert.deepEqual(rows.map((y) => Math.round((chart.CHART_BOTTOM - y) / chart.CHART.rowH - 0.5)), [0, 1, 2, 3, 3, 4, 4, 4]);
  assert.ok(Math.max(...Object.values(tier.AT)) === 4);
  // the nudge against the top row comes on "No AI has touched it" and is over well before the next line
  assert.equal(tc(lineAt(L.untouched, -0.1)).bump, 0);
  assert.ok(tc(lineAt(L.untouched, 0.5)).bump > 0.9);
  assert.ok(close(tc(lineAt(L.wayIn)).bump, 0));
});

test('TierChart: the row being told is the lit one; rows not reached stay dim', () => {
  const g = tc(lineAt(L.solved, 1)).glow;
  assert.equal(g[1], 1);
  assert.ok(g[0] < 0.6 && g[2] < 0.3 && g[5] < 0.3);
  assert.equal(tc(lineAt(L.untouched, 1)).glow[5], 1);
  assert.ok(tc(CHART_DUR).glow.every((x) => x > 0.9));
});

test('TierChart: marks appear on the line that tells them, in two colours, never on the top row', () => {
  assert.deepEqual(tc(lineAt(L.solved, -0.1)).marks, [0, 0, 0, 0, 0]);
  assert.deepEqual(tc(lineAt(L.solved, -0.1)).legend, [0, 0]);
  assert.deepEqual(tc(lineAt(L.solved, 1.2)).marks, [1, 0, 0, 0, 0], 'the two solved ones come one after the other');
  assert.deepEqual(tc(lineAt(L.checked, -0.1)).marks, [1, 1, 0, 0, 0]);
  assert.deepEqual(tc(lineAt(L.checked, -0.1)).legend, [1, 0]);
  assert.equal(tc(lineAt(L.checked, -0.1)).checked, 0);
  assert.equal(tc(lineAt(L.checked, 1)).checked, 1);
  // "ETH · Oct" waits for "Exponential" (4.6 s into the real 6.4 s line), not "October"
  assert.equal(tc(lineAt(L.october, 4.5)).marks[2], 0);
  assert.deepEqual(tc(lineAt(L.october, 5.1)).marks, [1, 1, 1, 0, 0]);
  // the three padlocks come one by one over the line of the locks
  assert.deepEqual(tc(lineAt(L.locks, 1.2)).icon.slice(3), [1, 0, 0]);
  assert.deepEqual(tc(lineAt(L.unused, -0.1)).icon, [1, 1, 1, 1, 1, 1]);
  assert.deepEqual(tc(lineAt(L.dented, 0.4)).marks, [1, 1, 1, 0, 0]);
  assert.deepEqual(tc(lineAt(L.newLocks, 0)).marks, [1, 1, 1, 1, 0]);
  assert.deepEqual(tc(lineAt(L.newLocks, 0)).legend, [1, 1]);
  assert.deepEqual(tc(lineAt(L.attack, 0.6)).marks, [1, 1, 1, 1, 0]);
  assert.deepEqual(tc(lineAt(L.onPaper, -0.5)).marks, [1, 1, 1, 1, 1]);
  assert.deepEqual(tc(CHART_DUR).marks, [1, 1, 1, 1, 1]);
  // the top row: names and tag, no mark
  assert.deepEqual([tc(lineAt(L.topRow, 1)).extras, tc(lineAt(L.topRow, 2.2)).extras, tc(lineAt(L.topRow, 2.2)).desc[5]], [0, 1, 1]);
  assert.deepEqual([tc(lineAt(L.wayIn, 1.9)).tag, tc(lineAt(L.wayIn, 2.5)).tag], [0, 1]);
  // the torn page falls on "fell" (3.56 s into the real line) and is gone
  assert.deepEqual([tc(lineAt(L.october, 3.5)).torn, tc(lineAt(L.october, 4.5)).torn], [0, 1]);
});

test('TierChart: the three close-ups go over the chart one at a time and come back to it', () => {
  // the new padlock: close-up on "On paper", one notch, the counter on the next line
  assert.equal(tc(lineAt(L.onPaper, -0.5)).zoom7, 0);
  // the notch is there when "On paper." is said, not a line later
  assert.deepEqual([tc(lineAt(L.onPaper, 0.15)).zoom7, tc(lineAt(L.onPaper, 0.15)).notch], [1, 1]);
  assert.deepEqual([tc(lineAt(L.atoms, -0.1)).panel, tc(lineAt(L.atoms, -0.1)).count], [0, 0]);
  const racing = tc(lineAt(L.atoms, 2.6));
  assert.ok(racing.passed === 1 && racing.count < 1, 'it keeps racing after passing the atoms');
  assert.equal(tc(lineAt(L.topRow, 0.1)).zoom7, 0);
  // the old padlock and the machine: only on the line of the machine
  assert.equal(tc(lineAt(L.wayIn, 2.5)).zoom8, 0);
  assert.equal(tc(lineAt(L.machine, 0.5)).zoom8, 1);
  assert.deepEqual([tc(lineAt(L.machine, 0.4)).machine, tc(lineAt(L.machine, 1.42)).machine, tc(lineAt(L.machine, 2.15)).notBuilt], [0, 1, 0]);
  assert.equal(tc(lineAt(L.machine, 2.6)).notBuilt, 1);
  // the chips go before the padlock travels back
  assert.deepEqual([tc(lineAt(L.notBroken, -0.85)).chips8, tc(lineAt(L.notBroken, -0.48)).chips8, tc(lineAt(L.notBroken, -0.48)).zoom8], [1, 0, 1]);
  assert.equal(tc(lineAt(L.notBroken, 0.1)).zoom8, 0);
  // never two at once
  for (let t = 0; t <= CHART_DUR; t += 0.05) {
    const s = tc(t);
    assert.ok([s.zoom7, s.zoom8, s.years].filter((z) => z > 0.001).length <= 1, `two close-ups at ${t.toFixed(2)} s`);
  }
});

test('TierChart: the marks pulse in date order, then the years', () => {
  const peak = (m: number) => {
    let best = 0;
    let when = 0;
    for (let t = lineAt(L.count); t < lineAt(L.count, 2.6); t += 0.01) {
      const v = tc(t).pulse[m];
      if (v > best) [best, when] = [v, t];
    }
    return when;
  };
  const times = chart.BY_DATE.map(peak);
  for (let i = 1; i < times.length; i++) assert.ok(times[i] > times[i - 1], `mark ${i} pulses after mark ${i - 1}`);
  // the count comes after the five pulses
  assert.ok(times[4] < lineAt(L.count, 2.5));
  assert.deepEqual([tc(lineAt(L.count, 2.45)).five, tc(lineAt(L.count, 2.9)).five], [0, 1]);
  assert.equal(tc(lineAt(L.years, -0.2)).years, 0);
  const end = tc(CHART_DUR);
  assert.deepEqual([end.years, end.swaps[0], end.five], [1, 1, 1]);
  assert.ok(end.swaps[1] < 1, 'the second door is still half-way: it takes years');
  assert.ok(end.pulse.every((p) => close(p, 0)));
});

test('Verdict: both padlocks from frame 0; the post only passes by; labels on the third line', () => {
  const beats = [0.3, 4.4, 7.2];
  const dur = 12.6;
  const at = (t: number) => verdict.frameState({}, t, beats, dur);
  assert.equal(at(0).post, 0);
  assert.equal(at(1.2).post, 1);
  assert.equal(at(1.1 + verdict.POST_HOLD).post, 1);
  assert.equal(at(1.1 + verdict.POST_HOLD + 0.35).post, 0, 'gone about 1.5 s later');
  assert.ok(verdict.POST_HOLD <= 1.6);
  assert.deepEqual([at(4.3).stop, at(5).stop], [0, 1]);
  assert.ok(at(5.85).move > 0.9 && close(at(dur).move, 0));
  assert.deepEqual([at(7.1).scratchLabel, at(8).scratchLabel, at(8).wayIn], [0, 1, 0]);
  const end = at(dur);
  assert.deepEqual([end.settle, end.post, end.wayIn, end.tick], [1, 0, 1, 1]);
  // "a known way in" is up at least 2.1 s before the scene ends (the line is 3.8 s long, then the tail)
  assert.equal(at(7.2 + 2.4).wayIn, 1); // on "a lock with a known way in" (Cartesia)
});

test('LastMile: a bank on frame 0, brass padlocks on the three places, the machine sketched last', () => {
  const beats = [0.3];
  const dur = 8;
  assert.equal(mile.frameState({}, 0, beats, dur).places[0], 1);
  const a = mile.frameState({}, 1.2, beats, dur);
  assert.deepEqual([a.places, a.locks, a.machine], [[1, 1, 1], [0, 0, 0], 0]);
  const b = mile.frameState({}, 3.4, beats, dur);
  assert.deepEqual([b.locks, b.label, b.machine], [[1, 1, 1], 1, 0]);
  assert.equal(mile.frameState({}, dur, beats, dur).machine, 1);
});
