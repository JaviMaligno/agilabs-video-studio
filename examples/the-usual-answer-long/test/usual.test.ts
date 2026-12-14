// Frame-state tests of this video's bespoke components: total over any time and beats, nothing
// before its first step, the end state at the scene end, and continuity across blended scenes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as seven from '../src/anim/ChatSeven.state.ts';
import * as diet from '../src/anim/ChatDiet.state.ts';
import * as next from '../src/anim/NextWord.state.ts';
import * as survey from '../src/anim/SurveyBars.state.ts';
import * as thumbs from '../src/anim/ThumbsUp.state.ts';
import * as shelf from '../src/anim/ShelfReach.state.ts';
import * as reqs from '../src/anim/TwoRequests.state.ts';
import * as real from '../src/anim/RealAnswers.state.ts';
import * as kinds from '../src/anim/EvidenceKinds.state.ts';
import * as rules from '../src/anim/SaveRules.state.ts';
import * as recipe from '../src/anim/Recipe.state.ts';

// Names whose values are progress, within [0, 1] (positions, counts and zooms are not).
const PROGRESS = new Set(['opacity', 'pop', 'lit', 'friend', 'chat', 'typed', 'sent', 'behind', 'front', 'badges', 'plate', 'toSplit', 'toLeft', 'toBooks', 'shrink', 'seven', 'stampL', 'stampR', 'checked', 'pane', 'reveal', 'title', 'tick', 'robot', 'pages', 'cands', 'wrong', 'right', 'truth', 'cards', 'sevens', 'label', 'chance', 'source', 'aiLabel', 'raters', 'rated', 'done', 'likely', 'evidence', 'scene', 'take', 'knock', 'open', 'answer', 'dim', 'ribbon', 'q', 'left', 'oracle', 'short', 'tool', 'under', 'bubble', 'search', 'found', 'box', 'chats', 'request', 'lunch', 'subtitle', 'hot', 'obs', 'exp', 'walk', 'lab', 'mix', 'stamp', 'you', 'weeks', 'write', 'small', 'others', 'noEng', 'desc', 'pause', 'drop', 'badge', 'ignore', 'arrow', 'again', 'card', 'move', 'avatar', 'band', 'fill', 'note', 'counter', 'likely', 'check', 'thought', 'choice', 'claim', 'agree', 'noConsensus', 'assuming']);

const check = (value: unknown, path: string) => {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} is ${value}`);
    const key = path.split('.').at(-1)!.replace(/\[\d+\]$/, '');
    if (PROGRESS.has(key)) assert.ok(value >= -1e-9 && value <= 1 + 1e-9, `${path} = ${value} is outside [0, 1]`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => check(v, `${path}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) check(v, `${path}.${k}`);
  }
};

type Case = { name: string; state: (t: number, beats: number[], dur: number) => unknown };
const MARKS = [0.5, 1.5, 2.5, 3.5, 4.5, 5.5];
const CASES: Case[] = [
  ...seven.SEVEN_MODES.map((mode) => ({ name: `ChatSeven ${mode}`, state: (t: number, b: number[], d: number) => seven.frameState({ mode, marks: MARKS }, t, b, d) })),
  ...seven.SEVEN_MODES.map((mode) => ({ name: `ChatSeven ${mode} (no marks)`, state: (t: number, b: number[], d: number) => seven.frameState({ mode }, t, b, d) })),
  ...diet.DIET_MODES.map((mode) => ({ name: `ChatDiet ${mode}`, state: (t: number, b: number[], d: number) => diet.frameState({ mode, marks: MARKS }, t, b, d) })),
  ...diet.DIET_MODES.map((mode) => ({ name: `ChatDiet ${mode} (no marks)`, state: (t: number, b: number[], d: number) => diet.frameState({ mode }, t, b, d) })),
  { name: 'NextWord', state: (t, b, d) => next.frameState({ marks: MARKS }, t, b, d) },
  { name: 'NextWord (no marks)', state: (t, b, d) => next.frameState({}, t, b, d) },
  { name: 'SurveyBars', state: (t, b, d) => survey.frameState({ marks: MARKS }, t, b, d) },
  { name: 'SurveyBars (no marks)', state: (t, b, d) => survey.frameState({}, t, b, d) },
  { name: 'ThumbsUp', state: (t, b, d) => thumbs.frameState({ marks: MARKS }, t, b, d) },
  { name: 'ThumbsUp (no marks)', state: (t, b, d) => thumbs.frameState({}, t, b, d) },
  { name: 'ShelfReach', state: (t, b, d) => shelf.frameState({ marks: MARKS }, t, b, d) },
  { name: 'ShelfReach (no marks)', state: (t, b, d) => shelf.frameState({}, t, b, d) },
  ...reqs.REQ_MODES.map((mode) => ({ name: `TwoRequests ${mode}`, state: (t: number, b: number[], d: number) => reqs.frameState({ mode, marks: MARKS }, t, b, d) })),
  ...reqs.REQ_MODES.map((mode) => ({ name: `TwoRequests ${mode} (no marks)`, state: (t: number, b: number[], d: number) => reqs.frameState({ mode }, t, b, d) })),
  ...real.REAL_MODES.map((mode) => ({ name: `RealAnswers ${mode}`, state: (t: number, b: number[], d: number) => real.frameState({ mode, marks: MARKS }, t, b, d) })),
  ...real.REAL_MODES.map((mode) => ({ name: `RealAnswers ${mode} (no marks)`, state: (t: number, b: number[], d: number) => real.frameState({ mode }, t, b, d) })),
  ...kinds.KIND_MODES.map((mode) => ({ name: `EvidenceKinds ${mode}`, state: (t: number, b: number[], d: number) => kinds.frameState({ mode, marks: MARKS }, t, b, d) })),
  ...rules.RULE_MODES.map((mode) => ({ name: `SaveRules ${mode}`, state: (t: number, b: number[], d: number) => rules.frameState({ mode, marks: MARKS }, t, b, d) })),
  ...rules.RULE_MODES.map((mode) => ({ name: `SaveRules ${mode} (no marks)`, state: (t: number, b: number[], d: number) => rules.frameState({ mode }, t, b, d) })),
  { name: 'Recipe', state: (t, b, d) => recipe.frameState({ marks: MARKS }, t, b, d) },
  { name: 'Recipe endtail', state: (t, b, d) => recipe.frameState({ endtail: true }, t, b, d) },
];

const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6], dur: 4 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [0.2, 4, 9, 14], dur: 20 },
];

test('bespoke components are total over any time and beats', () => {
  for (const c of CASES) {
    for (const { beats, dur } of SCENARIOS) {
      for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2]) check(c.state(t, beats, dur), `${c.name}@t=${t},dur=${dur}`);
    }
  }
});

test('the cold open asks on frame 0 and answers only on the spoken 7', () => {
  const s0 = seven.frameState({ mode: 'ask', marks: [3] }, 0, [0.1], 5);
  assert.equal(s0.chat.opacity, 1);
  assert.equal(s0.answer.pop, 0);
  const s1 = seven.frameState({ mode: 'ask', marks: [3] }, 5, [0.1], 5);
  assert.equal(s1.answer.pop, 1);
});

test('the wall ends at 900/900', () => {
  const s = seven.frameState({ mode: 'pile', marks: [0.5, 1, 3] }, 6, [0.2, 2.5], 6);
  assert.equal(s.wall.count, seven.TOTAL);
  assert.equal(s.wall.fill, 1);
});

test('the diet chat carries over between blended scenes', () => {
  const endAnswer = diet.frameState({ mode: 'answer', marks: [1, 3, 6, 9] }, 12, [0.2, 3, 6, 9], 12);
  const startSplit = diet.frameState({ mode: 'split', marks: [0.6, 3, 5] }, 0, [0.2, 3, 5], 8);
  assert.equal(endAnswer.answer.opacity, 1);
  assert.equal(startSplit.answer.opacity, 1);
  assert.equal(startSplit.answer.toSplit, 0);
  assert.equal(startSplit.friend, 1);
  const endSplit = diet.frameState({ mode: 'split', marks: [0.6, 3, 5] }, 8, [0.2, 3, 5], 8);
  const startBlur = diet.frameState({ mode: 'blur', marks: [0.6, 4] }, 0, [0.2, 2, 4], 9);
  assert.equal(endSplit.answer.toSplit, 1);
  assert.equal(startBlur.answer.toSplit, 1);
  assert.equal(startBlur.answer.toLeft, 0);
  assert.equal(endSplit.split.stampL, 1);
  assert.equal(startBlur.split.stampL, 1);
});

test('next word: the first guess is wrong, then the bars settle on the true word', () => {
  const beats = [0.2, 2, 8];
  const marks = [3, 6, 9, 13];
  const mid = next.frameState({ marks }, 9.5, beats, 16);
  assert.ok(mid.guess.wrong > 0.5);
  const end = next.frameState({ marks }, 16, beats, 16);
  assert.equal(end.guess.right, 1);
  assert.equal(end.bars.indexOf(Math.max(...end.bars)), next.CANDS.indexOf('mat'));
});

test('survey: a third of the six hold a 7', () => {
  assert.equal(survey.PICKS.filter((n) => n === 7).length * 3, survey.PICKS.length);
});

test('thumbs: the AI bar ends full and the 7s get every thumb up', () => {
  const s = thumbs.frameState({ marks: [2, 4, 8, 13, 15] }, 18, [0.2, 12, 14], 18);
  assert.equal(s.bar.ai, 1);
  thumbs.BELT.forEach((a, i) => a === '7' && assert.deepEqual(thumbs.RATINGS[i], [1, 1, 1]));
});

test('real answers: the long scene ends on screenshot 3, where the agree scene starts', () => {
  const endLong = real.frameState({ mode: 'long', marks: [1, 3, 5, 7, 9] }, 14, [0.2, 4.5], 14);
  const startAgree = real.frameState({ mode: 'agree', marks: [1, 4, 6, 8] }, 0, [0.2], 12);
  assert.deepEqual(endLong.shots, [0, 0, 1]);
  assert.deepEqual(startAgree.shots, [0, 0, 1]);
  assert.equal(endLong.zoom, startAgree.zoom);
  assert.equal(endLong.fy, startAgree.fy);
  assert.equal(endLong.hl.claim, 1);
  assert.equal(startAgree.hl.claim, 1);
});

test('save rules: the instruction is whole at the end of its scene and when the lock starts', () => {
  const endText = rules.frameState({ mode: 'text', marks: [0.3, 2.6] }, 15, [0.2], 15);
  const startLock = rules.frameState({ mode: 'lock', marks: [0.5, 3] }, 0, [0.2, 2], 6);
  assert.equal(endText.text.typed, 1);
  assert.equal(startLock.text.typed, 1);
  assert.equal(startLock.lock.drop, 0);
});

test('recipe: every item is on by the end; the end tail starts from the full card', () => {
  const s = recipe.frameState({ marks: [1, 2, 3] }, 8, [0.2, 1.5, 2.5], 8);
  assert.deepEqual(s.items, [1, 1, 1]);
  const e = recipe.frameState({ endtail: true }, 0, [0.3], 20);
  assert.equal(e.move, 0);
  assert.equal(e.card, 1);
});
