import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as c4 from '../src/anim/C4Game.state.ts';
import { readFileSync } from 'node:fs';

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
  ...(['hook', 'opus', 'rules', 'search', 'end', 'trick', 'receipts'] as const).map((mode) => ({
    name: `C4Game ${mode}`,
    state: (t: number, b: number[], d: number) => c4.frameState({ mode }, t, b, d),
  })),
  { name: 'C4Game search (marks)', state: (t, b, d) => c4.frameState({ mode: 'search', m: { chip: 0.5, futures: 1.2, stop: 3.1 } }, t, b, d) },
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

test('C4Game replays game 2 of the data file', () => {
  const data = JSON.parse(readFileSync(new URL('../data/connect4-game2.json', import.meta.url), 'utf8'));
  assert.deepEqual([...c4.MOVES], data.game.moves);
  assert.deepEqual([...c4.OPUS_COST], data.opus_cost_usd);
  // Haiku's side (odd plies) owns the winning diagonal after the last move.
  const last = c4.LANDINGS.at(-1)!;
  assert.equal(last.side, 'haiku');
  for (const [r, c] of c4.WIN) assert.ok(c4.LANDINGS.some((d) => d.r === r && d.c === c && d.side === 'haiku'), `${r},${c}`);
  assert.ok(c4.WIN.some(([r, c]) => r === last.r && c === last.c), 'the last disc completes the four');
  assert.equal(c4.billAfter(18).toFixed(2), '0.18');
});

test('C4Game: each mode starts where the previous one ended, and holds it through the cross-fade', () => {
  const order = ['hook', 'opus', 'rules', 'search', 'end', 'trick', 'receipts'] as const;
  const beats = [0.3];
  const KEYS = ['placed', 'haikuFocus', 'boardOpacity', 'sheetOpacity', 'pageOpacity', 'chipOpacity', 'receiptsOpacity', 'cardOpacity', 'lean', 'stun', 'winGlow', 'haikuWins', 'opusWins', 'winsOpacity', 'labelFull', 'headerDim', 'miniOpacity', 'bonusOpacity'] as const;
  for (let i = 1; i < order.length; i++) {
    const a = c4.frameState({ mode: order[i - 1] }, 12, beats, 12) as unknown as Record<string, number>;
    for (const t of [0, c4.HOLD / 2, c4.HOLD]) {
      const b = c4.frameState({ mode: order[i] }, t, beats, 12) as unknown as Record<string, number>;
      for (const k of KEYS) {
        // winGlow only shows on the board; past the end scene the board is gone.
        if (k === 'winGlow' && a.boardOpacity < 0.05 && b.boardOpacity < 0.05) continue;
        assert.ok(Math.abs(a[k] - b[k]) < 0.01, `${order[i - 1]} -> ${order[i]} at ${t}: ${k} ${a[k]} vs ${b[k]}`);
      }
      if (a.sheetOpacity > 0) assert.ok(Math.abs(a.sheetDock - b.sheetDock) < 0.01, `${order[i - 1]} -> ${order[i]}: sheetDock`);
      if (a.chipOpacity > 0) assert.equal(a.chipTrick, b.chipTrick, `${order[i - 1]} -> ${order[i]}: chipTrick`);
    }
  }
  // Frame 0: mid-game, a disc in the air, the counters at 0 - 0.
  const f0 = c4.frameState({ mode: 'hook' }, 0, [0.1], 4);
  assert.equal(f0.placed, 6);
  assert.ok(f0.dropPly === 6 && f0.dropP > 0);
  assert.deepEqual([f0.haikuWins, f0.opusWins], [0, 0]);
});

test('C4Game: the WINS counters only move when a game is won; the card runs the real series', () => {
  const data = JSON.parse(readFileSync(new URL('../data/connect4-series.json', import.meta.url), 'utf8'));
  const want = data.games.map((g: { winner: string }) => ({ A: 'W', B: 'L', draw: 'D' })[g.winner]);
  assert.equal(want.length, 30);
  assert.deepEqual([...c4.SERIES], want);
  assert.deepEqual(c4.SERIES.slice(19, 25), ['W', 'W', 'W', 'W', 'W', 'W'], 'games 20-25: six wins in a row');
  const D = 12;
  const at = (mode: c4.C4Mode, t: number) => c4.frameState({ mode }, t, [0.3], D);
  // No score change while discs fall: 0 - 0 through every drop of scenes 1-4 and of game 2's end.
  for (const mode of ['hook', 'opus', 'rules', 'search'] as const) {
    for (let t = 0; t <= D; t += 1 / 30) {
      const s = at(mode, t);
      assert.deepEqual([s.haikuWins, s.opusWins, s.cardOpacity], [0, 0, 0], `${mode} at ${t.toFixed(2)}`);
    }
  }
  for (let t = 0; t < c4.WON_AT; t += 1 / 30) {
    const s = at('end', t);
    assert.deepEqual([s.haikuWins, s.opusWins], [0, 0], `end at ${t.toFixed(2)}, disc ${s.dropPly}`);
  }
  // Game 2 is won: Haiku 1 - Opus 0, with a pop.
  const won = at('end', c4.WON_AT + 0.05);
  assert.deepEqual([won.haikuWins, won.opusWins], [1, 0]);
  assert.ok(won.winsPop > 0.5);
  assert.equal(won.placed, 18);
  // Line 5: the card runs the 30 results, one per finished game, in the file's order.
  let prev = 0;
  for (let t = 0; t <= D; t += 1 / 30) {
    const s = at('end', t);
    assert.ok(s.cardGames >= prev && s.cardGames - prev <= 1, `card at ${t.toFixed(2)}: ${prev} -> ${s.cardGames}`);
    const exp = want.slice(0, s.cardGames);
    assert.equal(s.cardHaiku, exp.filter((x: string) => x === 'W').length);
    assert.equal(s.cardOpus, exp.filter((x: string) => x === 'L').length);
    if (s.cardGames === 19) assert.deepEqual([s.cardHaiku, s.cardOpus], [9, 10], 'Opus ahead after game 19');
    prev = s.cardGames;
  }
  // The card comes in on "Thirty games." and shows Opus ahead (9-10) when "Opus was ahead" is said.
  const m5 = { start: 3.0, ahead: 5.9, then: 7.2, row: 8.4, final: 9.2 };
  const early = c4.frameState({ mode: 'end', m: m5 }, 2.85, [3.0, 5.9], D);
  assert.equal(early.cardGames, 0, 'no game on the card before "Thirty games."');
  const said = c4.frameState({ mode: 'end', m: m5 }, 5.9, [3.0, 5.9], D);
  assert.deepEqual([said.cardGames, said.cardHaiku, said.cardOpus], [19, 9, 10]);
  assert.ok(said.cardOpus > said.cardHaiku);
  const last = at('end', D);
  assert.deepEqual([last.cardGames, last.cardHaiku, last.cardOpus, last.cardDraws], [30, 17, 12, 1]);
  assert.deepEqual([last.haikuWins, last.opusWins], [17, 12], 'the counters land on the final score');
  // No money before the bonus scene.
  for (const mode of ['hook', 'opus', 'rules', 'search', 'end', 'trick'] as const) {
    for (const t of [0, 3, 6, 11.9]) assert.equal(at(mode, t).bonusOpacity, 0, mode);
  }
});
