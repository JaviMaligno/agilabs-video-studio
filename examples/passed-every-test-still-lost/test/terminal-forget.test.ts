import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as tf from '../src/anim/TerminalForget.state.ts';

const PROGRESS = new Set(['progress', 'appear', 'grow', 'fill', 'draw', 'pop', 'opacity', 'emphasis', 'fly', 'dock', 'typed', 'thinking', 'tick', 'beam', 'drop', 'ghost', 'knob', 'refill', 'recovered', 'card', 'line2', 'dim', 'chip', 'pulse', 'ordinaryGlow']);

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

const MODES: tf.TerminalForgetMode[] = ['train', 'terminal', 'meters', 'mix', 'price'];
const SCENARIOS = [
  { beats: [0.3, 1.4, 2.6], dur: 4 },
  { beats: [], dur: 4 },
  { beats: [1, 9], dur: 4 },
  { beats: [0], dur: 0.5 },
  { beats: [0.4], dur: 7 },
  { beats: [NaN], dur: NaN },
];

test('TerminalForget is total in every mode', () => {
  for (const mode of MODES) {
    for (const enter of [false, true]) {
      for (const { beats, dur } of SCENARIOS) {
        for (const t of [-1, 0, ...beats, dur / 2, dur, dur + 2, NaN]) {
          check(tf.frameState({ mode, enter }, t, beats, dur), `${mode}${enter ? '+enter' : ''}@t=${t},dur=${dur},beats=[${beats}]`);
        }
      }
    }
  }
});

test('nothing of a mode shows before the scene starts (fresh entries)', () => {
  const s = tf.frameState({ mode: 'train' }, -1, [0.4], 6);
  assert.equal(s.phone.appear, 0);
  assert.ok(s.pages.every((p) => p.fly === 0 && p.opacity === 0));
  const term = tf.frameState({ mode: 'terminal' }, 0, [0.4], 6);
  assert.equal(term.terminal.appear, 0);
  assert.ok(term.terminal.commands.every((c) => c.typed === 0 && c.tick === 0));
  const m = tf.frameState({ mode: 'meters' }, 0, [0.4], 6);
  assert.equal(m.meters.grow, 0);
  assert.equal(m.meters.taskText, '~0.36');
  assert.equal(m.meters.drop, 0);
  const mix = tf.frameState({ mode: 'mix' }, 0, [0.4], 6);
  assert.equal(mix.mix.knob, 0);
  assert.equal(mix.mix.refill, 0);
  assert.equal(tf.frameState({ mode: 'price' }, 0, [0.4], 6).price.card, 0);
});

test('end states: bubble full, both commands matched, numbers as the article writes them', () => {
  for (const { beats, dur } of SCENARIOS.filter((x) => Number.isFinite(x.dur))) {
    const train = tf.frameState({ mode: 'train' }, dur, beats, dur);
    assert.equal(train.phone.fill, 1);
    assert.equal(train.pile.appear, 0);
    const term = tf.frameState({ mode: 'terminal' }, dur, beats, dur);
    assert.equal(term.phone.dock, 1);
    assert.ok(term.terminal.commands.every((c) => c.typed === 1 && c.tick === 1 && c.chars === c.cmd.length));
    const m = tf.frameState({ mode: 'meters' }, dur, beats, dur);
    assert.equal(m.meters.taskText, '~0.90');
    assert.equal(m.meters.drop, 1);
    assert.equal(m.terminal.appear, 0);
    const mix = tf.frameState({ mode: 'mix' }, dur, beats, dur);
    assert.equal(mix.mix.value, 0.1);
    assert.equal(mix.meters.taskText, '~0.90');
    const { generalFrom, generalLow, general } = mix.meters;
    assert.ok(Math.abs((general - generalLow) / (generalFrom - generalLow) - 0.73) < 1e-9, 'refills 73% of the drop');
    const price = tf.frameState({ mode: 'price' }, dur, beats, dur);
    assert.equal(price.price.card, 1);
    assert.equal(price.price.line2, 1);
    assert.ok(price.meters.appear < 0.3, 'meters dim behind the card');
  }
});

test('blend: each mode starts where the previous one ended', () => {
  const beats = [0.4];
  const dur = 6;
  for (let i = 1; i < MODES.length; i++) {
    const end = tf.frameState({ mode: MODES[i - 1] }, dur, beats, dur);
    const start = tf.frameState({ mode: MODES[i] }, 0, beats, dur);
    assert.equal(start.phone.appear, end.phone.appear, `${MODES[i]} phone`);
    assert.equal(start.phone.fill, end.phone.fill, `${MODES[i]} bubble`);
    assert.ok(Math.abs(start.meters.task - end.meters.task) < 1e-9, `${MODES[i]} task`);
    assert.ok(Math.abs(start.meters.general - end.meters.general) < 1e-9, `${MODES[i]} general`);
    assert.equal(start.mix.value, end.mix.value, `${MODES[i]} slider`);
    assert.equal(start.meters.chip, end.meters.chip, `${MODES[i]} chip`);
  }
  // The terminal is still there at the first frame of meters, then fades out.
  assert.equal(tf.frameState({ mode: 'meters' }, 0, beats, dur).terminal.appear, 1);
});

test('meters: the task grows before general knowledge drops; a second beat moves the drop', () => {
  const mid = tf.frameState({ mode: 'meters' }, 2.4, [0.4], 8);
  assert.equal(mid.meters.grow, 1);
  assert.equal(mid.meters.drop, 0);
  const early = tf.frameState({ mode: 'meters' }, 2.4, [0.4, 1.8], 8);
  assert.ok(early.meters.drop > 0);
  assert.ok(tf.frameState({ mode: 'meters' }, 7, [0.4], 8).meters.general < 0.8);
});

test('mix: task stays at ~0.90 while the drop refills', () => {
  for (const t of [0, 1, 2, 3, 4, 6]) assert.equal(tf.frameState({ mode: 'mix' }, t, [0.3], 6).meters.taskText, '~0.90');
  const s = tf.frameState({ mode: 'mix' }, 6, [0.3], 6);
  assert.equal(s.mix.strip.length, 10);
  assert.equal(s.mix.strip.filter((p) => p.ordinary).length, 1);
});

test('taskText rounds to two decimals', () => {
  assert.equal(tf.taskText(0.36), '~0.36');
  assert.equal(tf.taskText(0.9), '~0.90');
  assert.equal(tf.taskText(0.6349), '~0.63');
});
