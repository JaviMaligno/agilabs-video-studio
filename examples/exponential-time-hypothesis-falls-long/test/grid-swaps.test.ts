import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as crossing from '../src/anim/CrossingRewrite.state.ts';
import * as interp from '../src/anim/Interpolate.state.ts';

const B4 = [0.2, 9, 17, 27];
const D4 = 38;

test('grid: nothing before the first line, every step lit by the end', () => {
  const pre = crossing.frameState({ mode: 'grid' }, -0.5, B4, D4).grid;
  assert.equal(pre.nodes, 0);
  assert.equal(pre.lines, 0);
  const end = crossing.frameState({ mode: 'grid' }, D4, B4, D4).grid;
  assert.equal(end.diagonals, 1);
  assert.deepEqual(end.legend, [1, 1, 1, 1, 1]);
  // The zoom and "must match" belong to line 1 only.
  assert.equal(end.zoom, 0);
  const mid1 = crossing.frameState({ mode: 'grid' }, 15, B4, D4).grid;
  assert.equal(mid1.zoom, 1);
});

test('grid: rows merge first, then columns, then rows again with the diagonals lit', () => {
  const rows = crossing.frameState({ mode: 'grid' }, 19, B4, D4).grid;
  assert.ok(rows.rows > 0.9 && rows.cols < 0.1, JSON.stringify(rows));
  const cols = crossing.frameState({ mode: 'grid' }, 26.4, B4, D4).grid;
  assert.ok(cols.cols > 0.9 && cols.rows < 0.1, JSON.stringify(cols));
  const back = crossing.frameState({ mode: 'grid' }, D4 - 0.5, B4, D4).grid;
  assert.ok(back.rows > 0.9 && back.cols < 0.1 && back.diagonals === 1, JSON.stringify(back));
});

test('grid: no rectangle outline (it belongs to "Take one rectangle", the next scene)', () => {
  for (const t of [0, 20, 30, D4 - 0.1, D4]) assert.equal(crossing.frameState({ mode: 'grid' }, t, B4, D4).grid.rect, 0);
});

test('rect: sides on line 0; "x = v" and "y = u" only on line 1, in that order; "3 bits" late in lines 4 and 5', () => {
  const b = [0.2, 6, 21, 30, 38, 50, 58];
  const d = 66;
  const l0 = crossing.frameState({ mode: 'rect' }, 4, b, d).rect;
  assert.equal(l0.sides, 1);
  assert.equal(l0.xv, 0);
  assert.equal(l0.yu, 0);
  assert.equal(l0.split, 0);
  // "…must match v…" (63 % of line 1) before "…y must match u" (95 %).
  const v = crossing.frameState({ mode: 'rect' }, 6 + (21 - 0.35 - 6) * 0.75, b, d).rect;
  assert.equal(v.xv, 1);
  assert.equal(v.yu, 0);
  const l1end = crossing.frameState({ mode: 'rect' }, 21, b, d).rect;
  assert.equal(l1end.yu, 1);
  // Row piece on line 4: lit early, "3 bits" only near the end.
  const r4 = crossing.frameState({ mode: 'rect' }, 41, b, d).rect;
  assert.equal(r4.row, 1);
  assert.equal(r4.rowBits, 0);
  const r4end = crossing.frameState({ mode: 'rect' }, 50, b, d).rect;
  assert.equal(r4end.rowBits, 1);
  assert.equal(r4end.colBits, 0);
  const end = crossing.frameState({ mode: 'rect' }, d, b, d).rect;
  assert.equal(end.colBits, 1);
  assert.equal(end.split, 1);
});

test('shrink: level 1 first, level 2 on "one level down", level 3 on "and again", the dinner note last', () => {
  const b = [0.2];
  const d = 12;
  const pre = crossing.frameState({ mode: 'shrink' }, -0.5, b, d).shrink;
  assert.deepEqual(pre.levels, [0, 0, 0]);
  assert.equal(pre.chip, 0);
  const early = crossing.frameState({ mode: 'shrink' }, 2, b, d).shrink;
  assert.equal(early.levels[0], 1);
  assert.equal(early.levels[1], 0);
  assert.equal(early.bigger, 0);
  const end = crossing.frameState({ mode: 'shrink' }, d, b, d).shrink;
  assert.deepEqual(end.levels, [1, 1, 1]);
  assert.deepEqual(end.merge, [1, 1, 1]);
  assert.equal(end.bigger, 1);
});

test('swaps: the zigzag window and "exact" land on the last line; the wiggle has gone', () => {
  const b = [0.2, 12, 19, 29, 41];
  const d = 55;
  const pre = interp.frameState({ mode: 'swaps' }, 10, b, d);
  assert.equal(pre.zig.appear, 0);
  assert.equal(pre.swap.appear, 0);
  assert.equal(pre.bell.appear, 0);
  const end = interp.frameState({ mode: 'swaps' }, d, b, d);
  assert.equal(end.zig.fit, 1);
  assert.equal(end.zig.exact, 1);
  assert.equal(end.bell.window, 1);
  assert.equal(end.zig.wiggle, 0);
  assert.equal(end.zig.dots, 1);
});
