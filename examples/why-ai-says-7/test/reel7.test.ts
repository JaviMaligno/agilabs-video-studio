// Behaviour of this reel's bespoke scenes: totality is covered by anim.test.ts (CASES); here, what
// each scene must show and that consecutive scenes sharing a picture meet without a jump.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as wall from '../src/anim/SevenWall.state.ts';
import * as chart from '../src/anim/PeopleChart.state.ts';
import * as next from '../src/anim/NextWord.state.ts';
import * as every from '../src/anim/EveryAnswer.state.ts';

test('SevenWall: frame 0 already shows the question and the wall of 7s', () => {
  const s = wall.frameState({ marks: [3, 5, 7, 9] }, 0, [0.1, 4.5], 11);
  assert.equal(s.question.opacity, 1);
  assert.ok(s.wall.fill >= wall.START_FILL && s.wall.fill > 0.8);
  assert.equal(s.counter.opacity, 1);
  assert.equal(s.stamp.pop, 0);
});

test('SevenWall: the counter reaches 900/900 by the spoken "Nine hundred" and the stamp lands on "All"', () => {
  const marks = [3, 5, 7, 9];
  assert.equal(wall.frameState({ marks }, 3.4, [0.1, 4.5], 11).wall.count, 900);
  assert.equal(wall.frameState({ marks }, 6.9, [0.1, 4.5], 11).stamp.pop, 0);
  assert.equal(wall.frameState({ marks }, 7.5, [0.1, 4.5], 11).stamp.pop, 1);
  assert.equal(wall.frameState({ marks }, 11, [0.1, 4.5], 11).stamp.pop, 1);
  assert.equal(wall.frameState({ marks }, 11, [0.1, 4.5], 11).wall.count, wall.TOTAL);
});

test('PeopleChart: the people bars are the article figure and two of the six hold a 7', () => {
  assert.deepEqual([...chart.PEOPLE], [2, 4, 7, 9, 8, 14, 33, 14, 6, 4]);
  assert.equal(chart.PEOPLE[6], 33);
  assert.equal(chart.PICKS.filter((n) => n === 7).length * 3, chart.PICKS.length);
});

test('PeopleChart: crowd → survey and survey → ai meet without a jump', () => {
  const crowdEnd = chart.frameState({ mode: 'crowd', marks: [1] }, 3, [0.2], 3);
  const surveyStart = chart.frameState({ mode: 'survey', marks: [2, 4] }, 0.3, [0.3, 3.5], 6);
  assert.equal(crowdEnd.move, surveyStart.move);
  assert.deepEqual(crowdEnd.people, surveyStart.people);
  assert.equal(surveyStart.axis, 0);
  const surveyEnd = chart.frameState({ mode: 'survey', marks: [2, 4] }, 6, [0.3, 3.5], 6);
  const aiStart = chart.frameState({ mode: 'ai', marks: [1, 3, 5] }, 0, [0.2, 2, 4.5], 7);
  for (const k of ['move', 'axis', 'label7', 'chance', 'source', 'gap'] as const) assert.equal(surveyEnd[k], aiStart[k], k);
  assert.equal(surveyEnd.gap, 0);
  assert.deepEqual(surveyEnd.bars, aiStart.bars);
  assert.equal(aiStart.ai.grow, 0);
});

test('PeopleChart: the AI bar starts on "likely", is unlabelled until "always", full at the end', () => {
  const marks = [1, 3, 5];
  assert.equal(chart.frameState({ mode: 'ai', marks }, 0.8, [0.2, 2, 4.5], 7).ai.grow, 0);
  // At the people's level (33%) from "likely" until "always".
  for (const t of [2, 3, 4, 4.8]) assert.equal(chart.frameState({ mode: 'ai', marks }, t, [0.2, 2, 4.5], 7).ai.grow, chart.PEOPLE[6] / 100);
  assert.equal(chart.frameState({ mode: 'ai', marks }, 4.7, [0.2, 2, 4.5], 7).ai.label, 0);
  assert.equal(chart.frameState({ mode: 'ai', marks }, 7, [0.2, 2, 4.5], 7).ai.grow, 1);
});

test('NextWord: "mat" on "next", the 7 on "favourite"', () => {
  const marks = [2.4, 3.6, 6];
  const b = [0.2, 4.8];
  assert.equal(next.frameState({ marks }, 2.3, b, 8).next.pop, 0);
  assert.equal(next.frameState({ marks }, 3, b, 8).next.pop, 1);
  assert.equal(next.frameState({ marks }, 5.9, b, 8).seven.pop, 0);
  assert.equal(next.frameState({ marks }, 8, b, 8).seven.pop, 1);
});

test('EveryAnswer: answer → verdict meet without a jump', () => {
  const a = every.frameState({ mode: 'answer', marks: [1.2, 4, 3.2] }, 6, [0.2, 2.2], 6);
  const v = every.frameState({ mode: 'verdict', marks: [2, 3.4, 4.6, 6] }, 0.3, [0.3, 4.6], 8);
  for (const k of ['shrink', 'question', 'q2', 'top'] as const) assert.equal(a[k], v[k], k);
  assert.deepEqual(a.answer, v.answer);
  assert.deepEqual(a.arrow, v.arrow);
  assert.equal(v.big.a, 0);
  const end = every.frameState({ mode: 'verdict', marks: [2, 3.4, 4.6, 6] }, 8, [0.3, 4.6], 8);
  const mid = every.frameState({ mode: 'verdict', marks: [2, 3.4, 4.6, 6] }, 5.5, [0.3, 4.6], 8);
  assert.equal(mid.friend, 1);
  assert.equal(mid.you, 0);
  assert.equal(end.big.b, 1);
  assert.equal(end.you, 1);
});
