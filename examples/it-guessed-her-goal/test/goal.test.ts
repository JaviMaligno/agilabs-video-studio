// State tests of this reel's bespoke components: GoalChats (rows 1-10) and CopyQuote (row 11).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as goal from '../src/anim/GoalChats.state.ts';
import * as copy from '../src/anim/CopyQuote.state.ts';

const SCENARIOS = [
  { beats: [0.1, 2.6, 5.2], dur: 8.5, marks: [2.9, 4.2, 5.7, 7.4] },
  { beats: [], dur: 4, marks: undefined },
  { beats: [1, 9], dur: 4, marks: [9, 9.5, 10, 11, 12] },
  { beats: [0], dur: 0.5, marks: [0.2] },
];

const inUnit = (s: Record<string, unknown>, where: string) => {
  for (const k of goal.KEYS) {
    const v = s[k] as number;
    assert.ok(Number.isFinite(v) && v >= 0 && v <= 1, `${where}: ${k} = ${v}`);
  }
};

test('GoalChats: every value is a progress in [0, 1] at any time, in every mode', () => {
  for (const mode of goal.GOAL_MODES) {
    for (const { beats, dur, marks } of SCENARIOS) {
      for (const t of [-1, 0, 0.3, ...beats, dur / 2, dur, dur + 2, NaN]) {
        inUnit(goal.frameState({ mode, marks }, t, beats, dur), `${mode}@${t} dur=${dur}`);
      }
    }
  }
});

test('GoalChats: frame 0 of the hook is already being drawn, with no answer and no verdict yet', () => {
  const s = goal.frameState({ mode: 'hook', marks: [2.9, 4.2, 5.7, 7.4] }, 0, [0.1, 2.6, 5.2], 8.5);
  assert.ok(s.phoneDraw > 0.2 && s.phoneDraw < 1, `phoneDraw ${s.phoneDraw}`);
  for (const k of ['ansL', 'ansR', 'hlGuess', 'crossL', 'hlPick', 'hlProven'] as const) assert.equal(s[k], 0, k);
});

test('GoalChats: each highlight lands on its word, not before', () => {
  const marks = [2.9, 4.2, 5.7, 7.4];
  const at = (t: number) => goal.frameState({ mode: 'hook', marks }, t, [0.1, 2.6, 5.2], 8.5);
  assert.equal(at(2.8).hlGuess, 0);
  assert.ok(at(3.2).hlGuess > 0.9);
  assert.equal(at(4.1).crossL, 0);
  assert.equal(at(7.3).hlProven, 0);
  assert.ok(at(7.8).hlProven > 0.9);
  // the answers are fully in before their phrase lights
  assert.equal(at(2.85).ansL, 1);
  assert.equal(at(5.6).ansR, 1);
  // the right chat writes "My choice" only from line 3, and the claim only on "isn't"
  assert.equal(at(5.1).choiceT, 0);
  assert.ok(at(6.2).choiceT > 0);
  assert.equal(at(7.3).claimT, 0);
  assert.equal(at(8.2).claimT, 1);
});

test('GoalChats: every mode reaches its end state by the scene end', () => {
  const dur = 6;
  const end = (mode: goal.GoalMode) => goal.frameState({ mode }, dur, [0.3], dur);
  assert.equal(end('hook').hlProven, 1);
  assert.equal(end('differ').neq, 1);
  assert.equal(end('herask').sent, 1);
  assert.equal(end('assumed').ringOats, 1);
  assert.equal(end('realgoal').crossK, 1);
  assert.equal(end('written').arrow, 1);
  assert.equal(end('askagain').type2, 1);
  assert.equal(end('studies').hlAgree, 1);
  assert.equal(end('thought').src3, 1);
  assert.equal(end('verdict').hlNo, 1);
});

test('GoalChats: a scene starts on the picture the previous one ended on', () => {
  const dur = 6;
  const pairs: [goal.GoalMode, goal.GoalMode, goal.GoalKey[]][] = [
    ['hook', 'differ', ['phoneDraw', 'ansL', 'ansR', 'hlGuess', 'crossL', 'hlPick', 'hlProven']],
    ['differ', 'herask', ['phoneDraw', 'ansL', 'ansR', 'dim', 'eqAI', 'neq']],
    ['herask', 'assumed', ['solo', 'rightOut', 'clearL', 'friend', 'sent']],
    ['assumed', 'realgoal', ['friendDraw']],
    ['written', 'askagain', ['chat2']],
    ['realgoal', 'written', ['friendDraw', 'chipFat', 'chipMuscle', 'chip3x', 'cardPaleo', 'cardKeto', 'crossP', 'crossK']],
    ['askagain', 'studies', ['chat2', 'type2', 'hlGoal', 'hlDiets']],
    ['studies', 'thought', ['type2', 'hlStudies', 'hlAgree']],
    ['thought', 'verdict', ['shrink', 'shot2', 'hlThought', 'src3']],
  ];
  for (const [a, b, keys] of pairs) {
    const last = goal.frameState({ mode: a }, dur, [0.3], dur);
    const first = goal.frameState({ mode: b }, 0, [0.3], dur);
    for (const k of keys) assert.equal(first[k], last[k], `${a} → ${b}: ${k}`);
  }
});

test('CopyQuote: words appear in order as spoken, then the copy icon and its tick', () => {
  const p = { lead: 'Next time, say what you want, and ask:', quote: 'What studies are behind this, and where do they disagree?', marks: [0.3, 2, 2, 5] };
  const mid = copy.frameState(p, 3.2, [0.3], 7);
  const op = mid.quote.map((w) => w.opacity);
  for (let i = 1; i < op.length; i++) assert.ok(op[i] <= op[i - 1] + 1e-9, `word ${i}`);
  assert.equal(mid.lead.every((w) => w.opacity === 1), true);
  assert.equal(mid.copy, 0);
  const end = copy.frameState(p, 7, [0.3], 7);
  assert.ok(end.quote.every((w) => w.opacity === 1) && end.copy === 1 && end.tick === 1);
  for (const { beats, dur } of SCENARIOS) {
    for (const t of [-1, 0, dur / 2, dur, dur + 1]) {
      const s = copy.frameState({ ...p, marks: undefined }, t, beats, dur);
      for (const v of [s.card, s.copy, s.tick, ...s.lead.map((w) => w.opacity), ...s.quote.map((w) => w.opacity)]) assert.ok(Number.isFinite(v) && v >= 0 && v <= 1);
    }
  }
});

test('CopyQuote: wordTimes spreads words from the first to the last mark', () => {
  assert.deepEqual(copy.wordTimes('a bb c', 1, 3), [1, 1 + (2 * 2) / 5, 3]);
});
