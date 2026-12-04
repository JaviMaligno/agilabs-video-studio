import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as counter from '../src/anim/Counter.state.ts';
import * as bars from '../src/anim/BarCompare.state.ts';
import * as flow from '../src/anim/FlowDiagram.state.ts';
import * as quote from '../src/anim/KeyQuote.state.ts';
import * as grid from '../src/anim/StatGrid.state.ts';
import * as news from '../src/anim/NewsOpen.state.ts';
import * as intact from '../src/anim/IntactLock.state.ts';
import * as puzzle from '../src/anim/LockPuzzle.state.ts';
import * as decades from '../src/anim/DecadesFail.state.ts';
import * as quantum from '../src/anim/QuantumGhost.state.ts';
import * as night from '../src/anim/NightRobot.state.ts';
import * as street from '../src/anim/LockStreet.state.ts';
import * as phone from '../src/anim/PhoneAndCoin.state.ts';
import * as chest from '../src/anim/SatoshiChest.state.ts';
import * as next from '../src/anim/NextLock.state.ts';
import { beatOr } from '../src/anim/beat.ts';

// Fields that are animation progress and must stay within [0, 1].
const PROGRESS = new Set([
  'progress', 'appear', 'grow', 'fill', 'draw', 'pop', 'opacity', 'emphasis',
  // this video's bespoke scenes
  'settle', 'highlight', 'drop', 'bump', 'stamp', 'shift', 'question', 'roll', 'label', 'screen', 'result', 'flip', 'stuck', 'shrink', 'man', 'woman',
  'pages', 'known', 'reach', 'notBuilt', 'doze', 'robot', 'card', 'lines', 'next', 'steel', 'dots', 'danger', 'swaps', 'lens', 'swap', 'tick', 'coin',
  'cross', 'key', 'coins', 'plaque', 'webs', 'solid', 'unlock', 'lid', 'grow', 'tags', 'ring', 'price', 'scratch',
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
  { name: 'NewsOpen', state: (t, b, d) => news.frameState({}, t, b, d) },
  { name: 'IntactLock', state: (t, b, d) => intact.frameState({}, t, b, d) },
  { name: 'LockPuzzle', state: (t, b, d) => puzzle.frameState({}, t, b, d) },
  { name: 'DecadesFail', state: (t, b, d) => decades.frameState({}, t, b, d) },
  { name: 'QuantumGhost', state: (t, b, d) => quantum.frameState({}, t, b, d) },
  { name: 'NightRobot', state: (t, b, d) => night.frameState({}, t, b, d) },
  { name: 'LockStreet', state: (t, b, d) => street.frameState({}, t, b, d) },
  { name: 'PhoneAndCoin', state: (t, b, d) => phone.frameState({}, t, b, d) },
  { name: 'SatoshiChest', state: (t, b, d) => chest.frameState({}, t, b, d) },
  { name: 'NextLock', state: (t, b, d) => next.frameState({}, t, b, d) },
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

// --- Change the Locks: bespoke scenes ---

test('beatOr: a missing beat falls after the last known one', () => {
  assert.equal(beatOr([1, 2], 1, 0.5), 2.5);
  assert.equal(beatOr([1, 2], 3), 2 + 1.2);
  assert.equal(beatOr([], 0, 0.3), 0.6 + 0.3);
});

test('bespoke scenes reach their end state by the end of the scene', () => {
  for (const { beats, dur } of SCENARIOS) {
    const n = news.frameState({}, dur, beats, dur);
    assert.deepEqual([n.settle, n.highlight, n.drop, n.price], [1, 1, 1, 1]);
    assert.ok(Math.abs(n.bump) < 1e-9, 'the label is at rest at the end');
    const i = intact.frameState({}, dur, beats, dur);
    assert.deepEqual([i.stamp, i.shift, i.roll, i.label], [1, 1, 1, 1]);
    const p = puzzle.frameState({}, dur, beats, dur);
    assert.deepEqual([p.typed, p.result, p.flip, p.stuck], [puzzle.EASY.length, 1, 1, 1]);
    const d = decades.frameState({}, dur, beats, dur);
    assert.equal(d.count, decades.TOTAL);
    assert.deepEqual([d.man, d.woman, ...d.pages], [1, 1, 1, 1, 1]);
    const q = quantum.frameState({}, dur, beats, dur);
    assert.deepEqual([...q.tags, q.shift, q.draw, q.label, q.reach, q.notBuilt, q.tremble === 0], [1, 1, 1, 1, 1, 1, 1, true]);
    const r = night.frameState({}, dur, beats, dur);
    assert.deepEqual([r.robot, r.card, ...r.lines, r.next], [1, 1, 1, 1, 1, 1]);
    const s = street.frameState({}, dur, beats, dur);
    assert.deepEqual([s.steel, s.dots, s.danger, ...s.swaps], [1, 1, 1, 1, 1, 1]);
    const ph = phone.frameState({}, dur, beats, dur);
    assert.deepEqual([ph.swap, ph.tick, ph.coin, ph.cross, ph.key, ph.label], [1, 1, 1, 1, 1, 1]);
    const c = chest.frameState({}, dur, beats, dur);
    assert.deepEqual([c.coins, c.plaque, c.webs, c.draw, c.solid, c.unlock, c.lid], [1, 1, 1, 1, 1, 1, 1]);
    const x = next.frameState({}, dur, beats, dur);
    assert.deepEqual([x.dots, x.robot, x.scratch, x.question, x.card], [1, 1, 1, 1, 1]);
    assert.ok(Math.abs(x.flash) < 1e-9, 'the flash is over at the end');
  }
});

test('NewsOpen: a live price from frame 0 that only plunges on "fell"; the figure comes after', () => {
  const beats = [0.1, 3.3, 5.4];
  const f0 = news.frameState({}, 0, beats, 9);
  assert.deepEqual([f0.drop, f0.price, f0.highlight, f0.bump], [0, 0, 0, 0]);
  assert.ok(f0.zoom >= 1 && f0.zoom <= 1.04);
  // the chart ticks from the first frame: the dot has moved one frame later, and keeps moving
  const dot = (t: number) => {
    const s = news.frameState({}, t, beats, 9);
    return news.priceAt(s.now, s.fallAt);
  };
  assert.notEqual(dot(0), dot(1 / 30));
  const before = [0, 0.5, 1, 1.5, 2, 3, 4, 5].map(dot);
  assert.ok(new Set(before.map((v) => v.toFixed(3))).size >= 6, 'the price wobbles through the first two lines');
  // small wobbles only: before "fell" the price stays near its level
  assert.ok(before.every((v) => v > 0.8 && v < 1.2), `wobble out of range: ${before}`);
  const mid = news.frameState({}, 2.7, beats, 9);
  assert.deepEqual([mid.drop, mid.bump, mid.price], [0, 0, 0]);
  // the plunge starts on "fell" and is over FALL_LEN later; the pulse comes on "ten"
  const atFell = news.frameState({}, 5.4 + news.FELL_AT, beats, 9);
  assert.equal(atFell.fallAt, 5.4 + news.FELL_AT);
  assert.deepEqual([atFell.drop, atFell.bump, atFell.price], [0, 0, 0]);
  const half = news.frameState({}, 5.4 + news.FELL_AT + news.FALL_LEN / 2, beats, 9);
  assert.ok(half.drop > 0.3 && half.drop < 0.7);
  const down = news.frameState({}, 6.7, beats, 9);
  assert.equal(down.drop, 1);
  assert.ok(dot(6.7) < 0.12 && dot(8.9) < 0.12, 'the price stays down');
  assert.ok(news.frameState({}, 5.4 + news.TEN_AT + 0.3, beats, 9).bump > 0.9);
  // the article's figure appears only once the price is down
  assert.equal(news.frameState({}, 5.4 + news.FELL_AT + news.FALL_LEN, beats, 9).price, 0);
  assert.equal(news.frameState({}, 7.3, beats, 9).price, 1);
  assert.equal(news.PRICE_LABEL, '≈ $53,500');
  // chart time never runs backwards (the line never jumps)
  let prev = -1;
  for (let t = 0; t <= 9; t += 1 / 30) {
    const k = news.frameState({}, t, beats, 9).now;
    assert.ok(k >= prev);
    prev = k;
  }
  assert.equal(news.frameState({}, 2.5, beats, 9).highlight, 1);
});

test('IntactLock: stamp on the first line, coin only on the second', () => {
  const beats = [0.3, 2.2];
  const a = intact.frameState({}, 1.5, beats, 9);
  assert.equal(a.stamp, 1);
  assert.deepEqual([a.shift, a.roll, a.question, a.label], [0, 0, 0, 0]);
  const b = intact.frameState({}, 4.6, beats, 9);
  assert.equal(b.shift, 1);
  assert.ok(b.roll > 0 && b.roll < 1);
  assert.equal(b.label, 0);
});

test('LockPuzzle: the product is typed before the reverse row flips in', () => {
  const beats = [0.3, 3, 5.4];
  assert.equal(puzzle.frameState({}, 0, beats, 10).grow, 0);
  assert.equal(puzzle.frameState({}, 1, beats, 10).grow, 1);
  assert.equal(puzzle.frameState({}, 2.9, beats, 10).typed, 0);
  const mid = puzzle.frameState({}, 4.2, beats, 10);
  assert.deepEqual([mid.typed, mid.result, mid.flip], [puzzle.EASY.length, 1, 0]);
  const end = puzzle.frameState({}, 7.5, beats, 10);
  assert.deepEqual([end.flip, end.stuck], [1, 1]);
  assert.equal(`${puzzle.EASY} ${puzzle.RESULT}`, '61 × 53 = 3233');
  assert.equal(61 * 53, 3233);
});

test('DecadesFail: the wall starts as 3233 and the years land in order', () => {
  assert.ok(decades.DIGITS.startsWith('3233'));
  assert.equal(decades.DIGITS.length, decades.TOTAL);
  assert.ok(decades.TOTAL >= 200, 'hundreds of digits');
  assert.deepEqual([...decades.YEARS], ['1980', '2000', '2020']);
  const beats = [0.3, 3];
  assert.equal(decades.frameState({}, 0.5, beats, 9).count, 4);
  const s = decades.frameState({}, 4.1, beats, 9);
  assert.ok(s.pages[0] > s.pages[1] && s.pages[1] > s.pages[2]);
  assert.deepEqual(decades.frameState({}, 2.9, beats, 9).pages, [0, 0, 0]);
});

test('QuantumGhost: the two name tags first, then the machine reaches, then "not built yet"', () => {
  const beats = [0.3, 4.4, 8.6];
  assert.deepEqual([...quantum.TAGS], ['RSA', 'elliptic curves']);
  const f0 = quantum.frameState({}, 0, beats, 12.5);
  assert.deepEqual([...f0.tags, f0.shift, f0.draw, f0.reach], [0, 0, 0, 0, 0]);
  // "RSA" lands before "elliptic curves", both within the first line, and both stay
  const a = quantum.frameState({}, 0.3 + quantum.TAG_AT[0] + 0.2, beats, 12.5);
  assert.ok(a.tags[0] > 0.5 && a.tags[1] === 0);
  const b = quantum.frameState({}, 4.3, beats, 12.5);
  assert.deepEqual([...b.tags, b.shift, b.draw, b.known, b.reach], [1, 1, 0, 0, 0, 0]);
  // the machine only comes on the second line, and is reaching by its end
  // the move to the corner is one eased move, half way at half time
  const mv = quantum.frameState({}, 4.4 + 0.45, beats, 12.5).shift;
  assert.ok(Math.abs(mv - 0.5) < 1e-9);
  const c = quantum.frameState({}, 8.5, beats, 12.5);
  assert.deepEqual([...c.tags, c.shift, c.draw, c.known, c.label, c.reach, c.notBuilt], [1, 1, 1, 1, 1, 1, 1, 0]);
  assert.equal(quantum.frameState({}, 10.5, beats, 12.5).notBuilt, 1);
});

test('NightRobot: the robot comes on the second line, the question on the third', () => {
  const beats = [0.3, 1.5, 7];
  const a = night.frameState({}, 1.2, beats, 12);
  assert.deepEqual([a.robot, a.card, a.next], [0, 0, 0]);
  const b = night.frameState({}, 6.5, beats, 12);
  assert.deepEqual([b.robot, b.card, ...b.lines, b.next], [1, 1, 1, 1, 1, 0]);
});

test('LockStreet: doors are swapped one after another and done within the last line', () => {
  const beats = [0.3, 3.6, 6.8];
  // no door moves before "Switch now." starts
  assert.deepEqual(street.frameState({}, 6.8, beats, 10).swaps, [0, 0, 0]);
  assert.deepEqual(street.frameState({}, 8, beats, 10).swaps, [1, 1, 1]);
  const s = street.frameState({}, 7.4, beats, 10);
  assert.equal(s.swaps[0], 1);
  assert.ok(s.swaps[1] > 0 && s.swaps[1] < 1);
  assert.equal(s.swaps[2], 0);
  assert.equal(street.frameState({}, 3.5, beats, 10).danger, 0);
});

test('PhoneAndCoin: the phone gets its tick before the coin appears', () => {
  const beats = [0.3, 2.8];
  const a = phone.frameState({}, 2.6, beats, 9);
  assert.deepEqual([a.swap, a.tick, a.coin, a.cross, a.key], [1, 1, 0, 0, 0]);
  const b = phone.frameState({}, 6.6, beats, 9);
  assert.deepEqual([b.coin, b.cross, b.key, b.label], [1, 1, 1, 1]);
});

test('SatoshiChest: the chest stays shut until the machine is there', () => {
  const beats = [0.3, 3.4, 5.5];
  const a = chest.frameState({}, 5.4, beats, 13);
  assert.deepEqual([a.coins, a.plaque, a.webs, a.draw, a.unlock, a.lid], [1, 1, 1, 0, 0, 0]);
  assert.equal(chest.frameState({}, 3.3, beats, 13).webs, 0);
  const b = chest.frameState({}, 7.8, beats, 13);
  assert.deepEqual([b.draw, b.solid, b.unlock], [1, 1, 0]);
  assert.equal(chest.frameState({}, 9.5, beats, 13).lid, 1);
});

test('NextLock: the lock alone, then the robot, the scratch on "attack", the question, the card', () => {
  const beats = [0.3, 2.2, 6.2];
  const f0 = next.frameState({}, 0, beats, 11);
  assert.ok(f0.dots > 0, 'the padlock is lit on the first frame');
  assert.deepEqual([f0.robot, f0.scratch, f0.flash, f0.question, f0.card], [0, 0, 0, 0, 0]);
  const a = next.frameState({}, 2.1, beats, 11);
  assert.deepEqual([a.dots, a.robot, a.scratch], [1, 0, 0]);
  // the robot has stopped next to the padlock before the scratch appears, and the scratch flashes
  const b = next.frameState({}, 2.2 + next.ATTACK_AT, beats, 11);
  assert.deepEqual([b.robot, b.scratch, b.question], [1, 0, 0]);
  assert.ok(next.frameState({}, 2.2 + next.ATTACK_AT + 0.3, beats, 11).flash > 0.9);
  const c = next.frameState({}, 6.1, beats, 11);
  assert.deepEqual([c.scratch, c.question, c.card], [1, 0, 0]);
  assert.ok(Math.abs(c.flash) < 1e-9);
  // the question mark comes before the card
  const d = next.frameState({}, 6.2 + next.CARD_AT - 0.05, beats, 11);
  assert.deepEqual([d.question, d.card], [1, 0]);
  assert.equal(next.frameState({}, 8.5, beats, 11).card, 1);
  assert.deepEqual([...next.NEXT_CARD], ['next:', 'the chart AI is climbing']);
});
