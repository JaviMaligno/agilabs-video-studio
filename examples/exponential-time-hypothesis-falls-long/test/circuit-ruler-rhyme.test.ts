import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as circuit from '../src/anim/Circuit.state.ts';
import * as ruler from '../src/anim/Ruler.state.ts';
import * as rhyme from '../src/anim/Rhyme.state.ts';

const SCENARIOS = [
  { beats: [0.2, 4.6, 15], dur: 30 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
];

/** Every number finite; progress fields (all but maxExp) within [0, 1]. */
const check = (v: unknown, path: string) => {
  if (typeof v === 'number') {
    assert.ok(Number.isFinite(v), `${path} = ${v}`);
    if (!path.endsWith('maxExp')) assert.ok(v >= 0 && v <= 1, `${path} = ${v}`);
  } else if (Array.isArray(v)) v.forEach((x, i) => check(x, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'mode') check(x, `${path}.${k}`);
};

const states: [string, (t: number, b: number[], d: number) => unknown][] = [
  ['Circuit', (t, b, d) => circuit.frameState({}, t, b, d)],
  ['Ruler', (t, b, d) => ruler.frameState({}, t, b, d)],
  ['Rhyme bounds', (t, b, d) => rhyme.frameState({ mode: 'bounds' }, t, b, d)],
  ['Rhyme rhyme', (t, b, d) => rhyme.frameState({ mode: 'rhyme' }, t, b, d)],
  ['Rhyme held', (t, b, d) => rhyme.frameState({ mode: 'held' }, t, b, d)],
];

test('Circuit, Ruler and Rhyme are total over [0, sceneEnd]', () => {
  for (const [name, f] of states)
    for (const { beats, dur } of SCENARIOS) for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2]) check(f(t, beats, dur), `${name}@${t}`);
});

test('Circuit: nothing of the chart before line 3; all drawn by the end', () => {
  const b = [0.2, 4.6, 15];
  const mid = circuit.frameState({}, 10, b, 30);
  assert.equal(mid.old, 0);
  assert.equal(mid.curve, 0);
  const end = circuit.frameState({}, 30, b, 30);
  assert.equal(end.curve, 1);
  assert.equal(end.gates, 1);
});

test('Circuit: the new bound ends above every straight line it is shown with', () => {
  for (const m of [circuit.OLD_SLOPE, ...circuit.FAN]) assert.ok(circuit.curveY(1) > m);
});

test('Ruler zooms from 10^4 to 10^10,000', () => {
  assert.equal(ruler.maxExpAt(0), ruler.E_START);
  assert.ok(Math.abs(ruler.maxExpAt(1) - ruler.E_END) < 1e-6);
  const end = ruler.frameState({}, 12, [0.2, 2.6], 12);
  assert.ok(Math.abs(end.maxExp - 10000) < 1e-6);
  assert.equal(end.hundred, 1);
  assert.equal(end.atoms, 1);
});

test('Ruler: 10^10,000 flag, then the atoms, then the 100, in the order spoken', () => {
  const beats = [0.2, 2.6];
  const dur = 14;
  const first = (k: 'far' | 'atoms' | 'hundred') => {
    for (let t = 0; t <= dur; t += 0.05) if (ruler.frameState({}, t, beats, dur)[k] > 0) return t;
    return Infinity;
  };
  assert.ok(first('far') < first('atoms') && first('atoms') < first('hundred'));
  const marked = ruler.frameState({ markAt: { atoms: 9 } }, 8.5, beats, dur);
  assert.equal(marked.atoms, 0, 'atoms waits for its word mark');
});

test('Rhyme bounds: nothing moves under the chapter card', () => {
  const s = rhyme.frameState({ mode: 'bounds' }, 2.2, [1.2], 12);
  assert.deepEqual(s.cards, [0, 0]);
});
