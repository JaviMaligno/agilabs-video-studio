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
  const cols = crossing.frameState({ mode: 'grid' }, 25, B4, D4).grid;
  assert.ok(cols.cols > 0.9 && cols.rows < 0.1, JSON.stringify(cols));
  const back = crossing.frameState({ mode: 'grid' }, D4 - 0.5, B4, D4).grid;
  assert.ok(back.rows > 0.9 && back.cols < 0.1 && back.diagonals === 1, JSON.stringify(back));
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
