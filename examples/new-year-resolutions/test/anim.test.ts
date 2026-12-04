import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as stamp from '../src/anim/HabitStamp.state.ts';
import * as ny from '../src/anim/NewYear.state.ts';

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
  { name: 'HabitStamp', state: (t, b, d) => stamp.frameState({ n: 2 }, t, b, d) },
  { name: 'HabitStamp (n out of range, late)', state: (t, b, d) => stamp.frameState({ n: 9, at: 99 }, t, b, d) },
  ...(['hook', 'gained', 'ai', 'check'] as const).map((mode) => ({ name: `NewYear scale/${mode}`, state: (t: number, b: number[], d: number) => ny.frameState({ world: 'scale', mode, tag: true, confetti: true, stamp: 1, stampAt: 1 }, t, b, d) })),
  ...(['own', 'second', 'opinion'] as const).map((mode) => ({ name: `NewYear kitchen/${mode}`, state: (t: number, b: number[], d: number) => ny.frameState({ world: 'kitchen', mode, stamp: 2, collected: 1, cues: [1, 2, 3] }, t, b, d) })),
  ...(['fix', 'told', 'why'] as const).map((mode) => ({ name: `NewYear tower/${mode}`, state: (t: number, b: number[], d: number) => ny.frameState({ world: 'tower', mode, collected: 2 }, t, b, d) })),
  { name: 'NewYear final', state: (t, b, d) => ny.frameState({ world: 'final', mode: 'final', cues: [0.2, 1.4, 2.6, 3.5] }, t, b, d) },
  { name: 'NewYear final (no cues)', state: (t, b, d) => ny.frameState({ world: 'final', mode: 'final', cues: [NaN] }, t, b, d) },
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

test('HabitStamp: nothing before it lands, fully down at the end, the same three texts', () => {
  assert.equal(stamp.frameState({ n: 1, at: 2 }, 1, [0], 6).appear, 0);
  for (const n of [1, 2, 3]) {
    const s = stamp.frameState({ n, at: 2 }, 6, [0], 6);
    assert.equal(s.pop, 1);
    assert.equal(s.appear, 1);
    assert.equal(s.text, stamp.HABITS[n - 1]);
  }
  // a stamp asked for after the scene ends still lands inside it
  assert.equal(stamp.frameState({ n: 3, at: 99 }, 4, [0], 4).pop, 1);
});

test('NewYear: one picture carries on across the lines of a world', () => {
  const end = (mode: ny.NewYearMode, world: ny.World) => ny.frameState({ world, mode }, 8, [0.15], 8);
  const start = (mode: ny.NewYearMode, world: ny.World) => ny.frameState({ world, mode, cues: [3, 4, 5] }, 0, [0.15], 8);
  // kitchen: the 10 is up and the second cook is in when "second" starts; both cards are up in "opinion"
  const own = end('own', 'kitchen') as { card10: number; enter: number };
  const second0 = start('second', 'kitchen') as { card10: number; enter: number; card6: number };
  assert.deepEqual([own.card10, own.enter], [1, 1]);
  assert.deepEqual([second0.card10, second0.enter, second0.card6], [1, 1, 0]);
  const second = end('second', 'kitchen') as { card6: number; droop: number };
  const opinion0 = start('opinion', 'kitchen') as { card6: number; droop: number; avatar: number };
  assert.deepEqual([second.card6, second.droop], [1, 1]);
  assert.deepEqual([opinion0.card6, opinion0.droop, opinion0.avatar], [1, 1, 0]);
  // tower: the wall is mended before the other wall appears; the smash is over when "why" starts
  const fix = end('fix', 'tower') as { lift: number; slide: number; settle: number; split: number; smash: number };
  assert.deepEqual([fix.lift, fix.slide, fix.settle, fix.split, fix.smash], [1, 1, 1, 0, 0]);
  const told = end('told', 'tower') as { split: number; press: number; swing: number; smash: number };
  const why0 = start('why', 'tower') as { split: number; press: number; swing: number; smash: number; lit: number; tick: number };
  assert.deepEqual([told.split, told.press, told.swing, told.smash], [1, 1, 1, 1]);
  assert.deepEqual([why0.split, why0.press, why0.swing, why0.smash, why0.lit, why0.tick], [1, 1, 1, 1, 0, 0]);
  const why = end('why', 'tower') as { lit: number; tick: number };
  assert.deepEqual([why.lit, why.tick], [1, 1]);
  // final: the three stamps are down at the end
  const fin = ny.frameState({ world: 'final', mode: 'final', cues: [0.2, 1.4, 2.6, 3.5] }, 8, [0.15], 8) as { stamps: { pop: number }[] };
  assert.deepEqual(fin.stamps.map((x) => x.pop), [1, 1, 1]);
});

test('NewYear: the button goes down, then the ball swings, and the wall only reacts once the ball touches it', () => {
  const at = (t: number) => ny.frameState({ world: 'tower', mode: 'told', cues: [2] }, t, [0.15], 6) as { press: number; swing: number; smash: number };
  // before "wipe": nothing
  assert.deepEqual([at(1.5).press, at(1.5).swing, at(1.5).smash], [0, 0, 0]);
  // the button is down before the ball has moved far
  assert.equal(at(2.25).press, 1);
  assert.ok(at(1.9).press > 0 && at(1.9).press < 1);
  assert.ok(at(2.3).swing > 0 && at(2.3).swing < 0.2);
  // no block moves before the contact point of the swing (IMPACT)
  const justBefore = at(2.25 + ny.SWING * ny.IMPACT - 0.05);
  assert.ok(justBefore.swing < ny.IMPACT);
  assert.equal(justBefore.smash, 0);
  const justAfter = at(2.25 + ny.SWING * ny.IMPACT + 0.1);
  assert.ok(justAfter.swing > ny.IMPACT);
  assert.ok(justAfter.smash > 0);
  // and it is all down by the end
  assert.equal(at(6).smash, 1);
});

test('NewYear: the title card is complete at frame 0 and gone for good after about a second', () => {
  const st = (t: number) => ny.frameState({ world: 'scale', mode: 'hook', title: true }, t, [0.1], 7) as { titleOn: number };
  assert.equal(st(0).titleOn, 1);
  assert.equal(st(ny.TITLE_HOLD).titleOn, 1);
  assert.equal(st(ny.TITLE_HOLD + ny.TITLE_OUT).titleOn, 0);
  assert.equal(st(7).titleOn, 0);
  assert.equal((ny.frameState({ world: 'scale', mode: 'hook' }, 0, [0.1], 7) as { titleOn: number }).titleOn, 0);
});
