import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as pinned from '../src/anim/PinnedNote.state.ts';
import * as wall from '../src/anim/MemoryWall.state.ts';
import * as story from '../src/anim/MemoryStory.state.ts';
import * as notetrue from '../src/anim/NoteTrue.state.ts';
import { CHECKED, COUNT, KINDS, OLD_ROWS, QUEUE_ROW, REDS, STALE_GREEN } from '../src/anim/memory.ts';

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
  ...(['hook', 'drift', 'stamp', 'close'] as const).map((mode) => ({
    name: `PinnedNote ${mode}`,
    state: (t: number, b: number[], d: number) => pinned.frameState({ mode }, t, b, d),
  })),
  ...(['fill', 'thread', 'split', 'tally', 'reds', 'greys', 'green', 'folder', 'verdict'] as const).map((mode) => ({
    name: `MemoryWall ${mode}`,
    state: (t: number, b: number[], d: number) => wall.frameState({ mode }, t, b, d),
  })),
  { name: 'MemoryStory', state: (t, b, d) => story.frameState({}, t, b, d) },
  ...(['hook', 'july', 'wall', 'pref', 'rot', 'pending', 'moving', 'fix', 'close'] as const).flatMap((mode) => [
    { name: `NoteTrue ${mode}`, state: (t: number, b: number[], d: number) => notetrue.frameState({ mode }, t, b, d) },
    { name: `NoteTrue ${mode} (cues)`, state: (t: number, b: number[], d: number) => notetrue.frameState({ mode, cues: [0.5, NaN, 2] }, t, b, d) },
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

test('the wall matches the article: 7 green, 3 red, 25 grey of 35', () => {
  assert.equal(KINDS.length, COUNT.all);
  assert.equal(KINDS.filter((k) => k === 'green').length, COUNT.green);
  assert.equal(KINDS.filter((k) => k === 'red').length, COUNT.red);
  assert.equal(KINDS.filter((k) => k === 'grey').length, COUNT.grey);
  assert.equal(CHECKED.length, 10);
  assert.equal(KINDS[0], 'red', 'slot 0 is the hook memory, which came out red');
  assert.equal(KINDS[STALE_GREEN], 'green');
});

test('PinnedNote: the note stays, the tree moves, the edge drifts teal -> rose', () => {
  const beats = [0.2];
  const dur = 4.4;
  const start = pinned.frameState({ mode: 'drift' }, 0, beats, dur);
  const end = pinned.frameState({ mode: 'drift' }, dur, beats, dur);
  assert.equal(start.note.edge, 0);
  assert.equal(end.note.edge, 1);
  assert.equal(start.note.dy, end.note.dy);
  for (const i of OLD_ROWS) {
    assert.equal(start.rows[i].opacity, 1);
    assert.equal(end.rows[i].opacity, 0);
  }
  assert.equal(start.rows[QUEUE_ROW].opacity, 0);
  assert.equal(end.rows[QUEUE_ROW].opacity, 1);
  assert.ok(end.threads.slice(0, 3).every((th) => th.slack === 1));
  assert.equal(end.calendar.month, 2);
});

test('PinnedNote hook: nothing pinned before the first beat; threads taut by the end', () => {
  const s0 = pinned.frameState({ mode: 'hook' }, -1, [0.3, 1.5, 2.8], 5);
  assert.equal(s0.note.opacity, 0);
  const s = pinned.frameState({ mode: 'hook' }, 5, [0.3, 1.5, 2.8], 5);
  assert.equal(s.note.opacity, 1);
  assert.equal(s.note.edge, 0);
  assert.ok(s.threads.slice(0, 3).every((th) => th.draw === 1 && th.slack === 0));
});

test('PinnedNote close: rewritten and teal again by the end, tagged in progress', () => {
  const s = pinned.frameState({ mode: 'close' }, 6, [0.25, 3.5], 6);
  assert.equal(s.note.rewrite, 1);
  assert.equal(s.note.edge, 0);
  assert.equal(s.close.stamp, 1);
  assert.equal(s.close.tag, 1);
});

test('MemoryWall tally: 7 taut, 3 slack, every note coloured, the legend in', () => {
  const dur = 3.4;
  const s = wall.frameState({ mode: 'tally' }, dur, [0.3], dur);
  CHECKED.forEach((i, k) => {
    assert.equal(s.ties[k].draw, 1);
    assert.equal(s.ties[k].slack, KINDS[i] === 'red' ? 1 : 0);
  });
  assert.ok(s.notes.every((n) => n.colour === 1));
  assert.deepEqual(s.band.legend, [1, 1, 1]);
  const before = wall.frameState({ mode: 'tally' }, 0.2, [0.3], dur);
  assert.ok(before.notes.every((n) => n.colour === 0));
});

test('MemoryWall reds and green: the cards land and finish their steps', () => {
  const r = wall.frameState({ mode: 'reds' }, 7, [0.2, 1.6, 3.2], 7);
  assert.equal(r.reds.boxes.length, REDS.length);
  assert.deepEqual(r.reds.stamps, [1, 1, 1]);
  assert.deepEqual(r.reds.glass, [1, 1, 1]);
  const g = wall.frameState({ mode: 'green' }, 9, [0.2, 4.5], 9);
  assert.equal(g.green.open, 1);
  assert.deepEqual(g.green.lines, [1, 1, 1, 1, 1, 1, 1]);
  assert.equal(g.green.words, wall.QUOTE_WORDS.length);
});

test('MemoryStory: nothing before the first beat; session, note pulled, cursor stopped short by the end', () => {
  const beats = [1, 4, 7];
  const before = story.frameState({}, 0.5, beats, 9);
  assert.equal(before.session.appear, 0);
  assert.equal(before.stack.appear, 0);
  assert.equal(before.pull.opacity, 0);
  assert.equal(before.act.appear, 0);
  // The scheduling note only comes out after the article asks, during the second line.
  const mid = story.frameState({}, 4.2, beats, 9);
  assert.equal(mid.article.appear > 0, true);
  assert.equal(mid.pull.draw, 0);
  const end = story.frameState({}, 9, beats, 9);
  for (const v of [end.session.appear, end.session.typed, end.session.ends, end.stack.fly, end.article.ask, end.pull.draw, end.pull.underline, end.act.travel, end.act.almost])
    assert.equal(v, 1);
});

test('NoteTrue: frame 0 of the hook already shows the note and the bricked door; the door is walled up by the end of july', () => {
  const h = notetrue.frameState({ mode: 'hook' }, 0, [0.1], 5);
  assert.equal(h.view, 'hook');
  const j = notetrue.frameState({ mode: 'july', cues: [1, 2, 3] }, 6, [0.1], 6);
  assert.ok(j.view === 'july' && j.bricks === 1 && j.turn === 1);
});

test('NoteTrue: three notes go red and get stamped; the note flies to the new door and gets its tick', () => {
  const w = notetrue.frameState({ mode: 'wall', cues: [2, 3] }, 5, [0.1, 2], 5);
  assert.ok(w.view === 'wall' && w.red.every((x) => x === 1) && w.stamp.every((x) => x === 1));
  assert.deepEqual([...notetrue.RED_NOTES].map((i) => notetrue.WALL_NOTES[i]), ['publish = one workflow', 'article: pending', '2 posts: in review']);
  const f = notetrue.frameState({ mode: 'fix', cues: [2, 4] }, 6, [0.1, 2], 6);
  assert.ok(f.view === 'fix' && f.fly === 1 && f.tick === 1 && f.faces[0].mood === 'happy');
});
