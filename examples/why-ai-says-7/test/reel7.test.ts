// Behaviour of this reel's bespoke scenes: totality is covered by anim.test.ts (CASES); here, what
// each scene must show and that consecutive scenes sharing a picture meet without a jump.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as wall from '../src/anim/SevenWall.state.ts';
import * as chart from '../src/anim/PeopleChart.state.ts';
import * as next from '../src/anim/NextWord.state.ts';
import * as every from '../src/anim/EveryAnswer.state.ts';

test('SevenWall: frame 0 is the question alone and 0/900; the wall fills while line 1 is spoken', () => {
  const s = wall.frameState({ marks: [3, 5, 7] }, 0, [0.1, 4.5], 11);
  assert.equal(s.question.opacity, 1);
  assert.equal(s.wall.fill, 0);
  assert.equal(s.wall.count, 0);
  assert.equal(s.counter.opacity, 1);
  assert.equal(s.stamp.pop, 0);
  const f = [0.5, 1, 1.5, 2, 2.5, 3].map((t) => wall.frameState({ marks: [3, 5, 7] }, t, [0.1, 4.5], 11).wall.fill);
  for (let i = 1; i < f.length; i++) assert.ok(f[i] > f[i - 1] && f[i] < 1, `fill ${f}`);
});

test('SevenWall: the counter reaches 900/900 by the spoken "Nine hundred" and the stamp lands on "All"', () => {
  const marks = [3, 5, 7];
  assert.equal(wall.frameState({ marks }, 3.4, [0.1, 4.5], 11).wall.count, 900);
  assert.equal(wall.frameState({ marks }, 4.9, [0.1, 4.5], 11).stamp.pop, 0);
  assert.equal(wall.frameState({ marks }, 5.5, [0.1, 4.5], 11).stamp.pop, 1);
  assert.equal(wall.frameState({ marks }, 11, [0.1, 4.5], 11).stamp.pop, 1);
  assert.equal(wall.frameState({ marks }, 11, [0.1, 4.5], 11).wall.count, wall.TOTAL);
});

test('PeopleChart: the people bars are the article figure and two of the six hold a 7', () => {
  assert.deepEqual([...chart.PEOPLE], [2, 4, 7, 9, 8, 14, 33, 14, 6, 4]);
  assert.equal(chart.PEOPLE[6], 33);
  assert.equal(chart.PICKS.filter((n) => n === 7).length * 3, chart.PICKS.length);
});

test('PeopleChart: crowd → survey meets without a jump; ai redraws the chart before "likely"', () => {
  const crowdEnd = chart.frameState({ mode: 'crowd', marks: [1] }, 3, [0.2], 3);
  const surveyStart = chart.frameState({ mode: 'survey', marks: [2, 4] }, 0.3, [0.3, 3.5], 6);
  assert.equal(crowdEnd.move, surveyStart.move);
  assert.deepEqual(crowdEnd.people, surveyStart.people);
  assert.equal(surveyStart.axis, 0);
  // ai follows a dip: it starts empty and has redrawn the survey's end picture by "likely".
  const surveyEnd = chart.frameState({ mode: 'survey', marks: [2, 4] }, 6, [0.3, 3.5], 6);
  const aiStart = chart.frameState({ mode: 'ai', marks: [1.4, 3, 5, 4.7] }, 0.3, [0.2, 2, 4.5], 7);
  assert.equal(aiStart.axis, 0);
  assert.ok(aiStart.people.every((p) => p === 0));
  assert.equal(aiStart.ai.grow, 0);
  const aiLikely = chart.frameState({ mode: 'ai', marks: [1.4, 3, 5, 4.7] }, 1.38, [0.2, 2, 4.5], 7);
  for (const k of ['move', 'axis', 'label7', 'chance', 'source'] as const) assert.equal(surveyEnd[k], aiLikely[k], k);
  assert.deepEqual(surveyEnd.bars, aiLikely.bars);
  assert.equal(surveyEnd.gap, 0);
});

test('PeopleChart: no AI bar before "AI"; it enters on "AI" and is full and labelled after "always"', () => {
  const marks = [1.4, 3, 5, 4.7];
  const b = [0.2, 2, 4.5];
  for (const t of [0, 1.5, 3, 4.4]) {
    const s = chart.frameState({ mode: 'ai', marks }, t, b, 7);
    assert.equal(s.ai.grow, 0, `grow at ${t}`);
    assert.equal(s.ai.legend, 0, `legend at ${t}`);
  }
  assert.equal(chart.frameState({ mode: 'ai', marks }, 2, b, 7).likely, 1);
  const mid = chart.frameState({ mode: 'ai', marks }, 5, b, 7);
  assert.ok(mid.ai.grow > 0 && mid.ai.grow < 1);
  assert.equal(mid.ai.label, 0);
  const end = chart.frameState({ mode: 'ai', marks }, 7, b, 7);
  assert.equal(end.ai.grow, 1);
  assert.equal(end.ai.label, 1);
});

test('PeopleChart: the nine model chips come in on "Nine models", after the AI bar is full', () => {
  const marks = [1.4, 3, 5, 4.7, 6.2];
  const b = [0.2, 2, 4.5, 5.8];
  assert.equal(chart.MODELS.length, 9);
  assert.equal(chart.MODELS.filter((x) => x === 'Claude').length, 5);
  const before = chart.frameState({ mode: 'ai', marks }, 6, b, 10);
  assert.ok(before.chips.every((c) => c === 0));
  assert.equal(before.ai.grow, 1);
  const after = chart.frameState({ mode: 'ai', marks }, 10, b, 10);
  assert.ok(after.chips.every((c) => c === 1));
});

test('NextWord: "mat" on "next", the 7 on "favourite"', () => {
  const marks = [2.4, 3.6, 6];
  const b = [0.2, 4.8];
  assert.equal(next.frameState({ marks }, 2.3, b, 8).next.pop, 0);
  assert.equal(next.frameState({ marks }, 3, b, 8).next.pop, 1);
  assert.equal(next.frameState({ marks }, 5.9, b, 8).seven.pop, 0);
  assert.equal(next.frameState({ marks }, 8, b, 8).seven.pop, 1);
});

test('EveryAnswer: answer → verdict meet without a jump; each piece on its word', () => {
  const marks = [1.2, 4, 3.2];
  const a0 = every.frameState({ mode: 'answer', marks }, 0, [0.2, 2.2], 6.5);
  assert.equal(a0.question, 0);
  assert.equal(a0.seven.pop, 0);
  assert.equal(a0.card.opacity, 0);
  const a = every.frameState({ mode: 'answer', marks }, 6.5, [0.2, 2.2], 6.5);
  assert.deepEqual(a.meter, { likes: 1, reposts: 1, results: 1 });
  const vm = [2, 3.4, 4.6, 6];
  const v = every.frameState({ mode: 'verdict', marks: vm }, 0.3, [0.3, 4.6], 8);
  for (const k of ['question', 'q2', 'top'] as const) assert.equal(a[k], v[k], k);
  assert.deepEqual(a.seven, v.seven);
  assert.deepEqual(a.card, v.card);
  assert.deepEqual(a.meter, v.meter);
  assert.deepEqual(a.arrow, v.arrow);
  assert.equal(v.big.a, 0);
  assert.equal(v.right.pop, 0);
  const mid = every.frameState({ mode: 'verdict', marks: vm }, 5.5, [0.3, 4.6], 8);
  assert.equal(mid.friend, 1);
  assert.equal(mid.you, 0);
  const end = every.frameState({ mode: 'verdict', marks: vm }, 8, [0.3, 4.6], 8);
  assert.equal(end.big.b, 1);
  assert.equal(end.right.lit, 1);
  assert.equal(end.you, 1);
});

test('EveryAnswer: illustrative counts format', () => {
  assert.equal(every.kCount(every.LIKES), '48K');
  assert.equal(every.kCount(950), '950');
  assert.equal(every.commas(every.RESULTS), '2,340,000,000');
});
