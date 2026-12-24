// The real images (src/reals.ts, src/components/RealCards.state.ts): total states, each card on
// the word that names it, inside the landscape stage, gone before the next scene, and the chat
// carried from row 2 into row 3 without a jump.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIMELINE } from '../src/timeline.ts';
import { FPS, handOverAt, sceneFrames } from '../src/timing.ts';
import { WORDS } from '../src/audio.generated.ts';
import { resolveMark } from '../src/marks.ts';
import * as R from '../src/reals.ts';
import {
  CARD_PAD,
  CREDIT_H,
  cardBounds,
  cardState,
  cardTimes,
  dimState,
  timeOf,
  type CardKey,
  type DimKey,
  type RealCard,
} from '../src/components/RealCards.state.ts';
import type { Scene } from '../src/types.ts';

const STAGE = { x0: 160, x1: 1760, y0: 140, y1: 830 };
const LABEL_H = 14 + 12 + 42;

const scene = (id: string): Scene => {
  const s = TIMELINE.find((x) => x.id === id);
  assert.ok(s, `no scene ${id}`);
  return s!;
};
const durOf = (s: Scene) => sceneFrames(s) / FPS;
const cardsOf = (s: Scene) => ((s.anim?.props.reals as RealCard[] | undefined) ?? []);
const dimOf = (s: Scene) => s.anim?.props.realDim as DimKey[] | undefined;
const withReals = () => TIMELINE.filter((s) => cardsOf(s).length > 0);
const word = (s: Scene, li: number, w: string) => resolveMark(s.lines, [li, w], WORDS.en, 'en');

test('the scenes the task lists carry real cards', () => {
  const ids = withReals().map((s) => s.id);
  for (const id of ['illegal', 'drift', 'movelists', 'written', 'scoreboard', 'shrink', 'winmeter', 'cart']) {
    assert.ok(ids.includes(id), `${id} has no real card`);
  }
  // the repeat of the preprint title in row 29 was removed (it flashed for ~1.5 s)
  assert.ok(!ids.includes('passed100'), 'passed100 still carries a real card');
});

test('no personal name on screen: credits say AGILabs, preprint views stop above the author line', () => {
  for (const s of withReals()) {
    for (const c of cardsOf(s)) {
      assert.ok(!/aguilar|javier|mart[ií]n/i.test(c.credit ?? ''), `${s.id}: credit ${c.credit}`);
      if (!c.src.startsWith('real/aguilar2026-') || !c.src.endsWith('-p1.png')) continue;
      assert.match(c.credit ?? '', /^AGILabs preprint · arXiv:/);
      // the author line of both title pages starts at y ~ 700 (300 dpi page pixels)
      for (const k of c.keys) if ('view' in k && k.view) assert.ok(k.view.y + k.view.h <= 660, `${s.id}: view ends at ${k.view.y + k.view.h}`);
    }
  }
});

test('card and dim states are total: finite, opacity and dim within [0, 1], at any time', () => {
  for (const s of withReals()) {
    const dur = durOf(s);
    for (const t of [-1, 0, 0.01, dur / 3, dur / 2, dur - 0.5, dur, dur + 2, Number.MAX_SAFE_INTEGER]) {
      for (const c of cardsOf(s)) {
        const st = cardState(c, t, dur);
        for (const v of [st.opacity, st.x, st.y, st.w, st.vh, st.scale, st.dx, st.dy, st.view.x, st.view.y, st.view.w, st.view.h, st.label]) {
          assert.ok(Number.isFinite(v), `${s.id} t=${t}: ${v}`);
        }
        assert.ok(st.opacity >= 0 && st.opacity <= 1, `${s.id} opacity ${st.opacity}`);
        for (const sh of st.shapes) assert.ok(sh.draw >= 0 && sh.draw <= 1);
      }
      const d = dimState(dimOf(s), t, dur);
      assert.ok(Number.isFinite(d) && d >= 0 && d <= 1, `${s.id} dim ${d}`);
    }
  }
});

test('every mark is resolved and every time falls inside its scene', () => {
  for (const s of withReals()) {
    const dur = durOf(s);
    for (const c of cardsOf(s)) {
      for (const t of cardTimes(c, dur)) {
        assert.ok(Number.isFinite(t), `${s.id}: unresolved time`);
        assert.ok(t >= 0 && t < dur, `${s.id}: time ${t} outside 0..${dur}`);
      }
    }
  }
});

test('each card enters on the word that names it', () => {
  const enters = (id: string, i: number) => timeOf(cardsOf(scene(id))[i].keys[0].at, durOf(scene(id)));
  const near = (a: number, b: number, tol = 0.001) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
  near(enters('movelists', 0), word(scene('movelists'), 0, 'Othello'));
  near(enters('movelists', 1), word(scene('movelists'), 0, 'board'));
  near(enters('written', 0), word(scene('written'), 0, 'write'));
  near(enters('shrink', 0), word(scene('shrink'), 0, 'DeepMind'));
  near(enters('scoreboard', 0), word(scene('scoreboard'), 0, 'reproduced'));
  near(enters('winmeter', 0), word(scene('winmeter'), 0, 'Out'));
  near(enters('cart', 0), word(scene('cart'), 0, 'physical'));
  // the chat half a second after "allow" (once the knight's cross has landed), the real board on "real"
  near(enters('illegal', 0), word(scene('illegal'), 0, 'allow') + 0.5);
  near(enters('drift', 1), word(scene('drift'), 1, 'real'));
  // the chat zooms onto the board it drew on "playing"; "what it thinks" on "imagines"
  const chat = cardsOf(scene('drift'))[0];
  near(timeOf((chat.keys[1] as CardKey).at, durOf(scene('drift'))), word(scene('drift'), 1, 'playing'));
  near(timeOf(chat.label!.at, durOf(scene('drift'))), word(scene('drift'), 1, 'imagines'));
});

test('cards sit inside the landscape stage, labels included, once they are in', () => {
  for (const s of withReals()) {
    const dur = durOf(s);
    for (const c of cardsOf(s)) {
      // every key's resting place: just after each key has finished
      for (const k of c.keys) {
        const t = Math.max(0, timeOf(k.at, dur)) + 1;
        if (t >= dur || cardState(c, t, dur).opacity < 0.99) continue;
        const b = cardBounds(c, t, dur);
        const bottom = b.y + b.h + (cardState(c, t, dur).label > 0 ? LABEL_H : 0);
        assert.ok(b.x >= STAGE.x0 && b.x + b.w <= STAGE.x1, `${s.id}: x ${b.x}..${b.x + b.w}`);
        assert.ok(b.y >= STAGE.y0 && bottom <= STAGE.y1, `${s.id}: y ${b.y}..${bottom}`);
      }
    }
  }
});

test('the two boards of row 3 are the same height and do not overlap', () => {
  const s = scene('drift');
  const dur = durOf(s);
  const t = word(s, 1, 'real') + 1.2;
  const [a, b] = cardsOf(s).map((c) => cardBounds(c, t, dur));
  assert.ok(Math.abs(a.h - b.h) < 1, `heights ${a.h} vs ${b.h}`);
  assert.ok(a.x + a.w + 40 <= b.x, 'boards overlap');
});

test('every card and dim is gone before its scene ends, unless the next scene carries it on', () => {
  for (const s of withReals()) {
    const dur = durOf(s);
    const next = TIMELINE[TIMELINE.indexOf(s) + 1];
    const carried = cardsOf(next).some((c) => timeOf(c.keys[0].at, durOf(next)) <= 0);
    if (carried) continue;
    for (const c of cardsOf(s)) assert.equal(cardState(c, handOverAt(s), dur).opacity, 0, `${s.id} card still on at the hand-over`);
  }
  const drift = scene('drift');
  assert.equal(dimState(dimOf(drift), handOverAt(drift), durOf(drift)), 0);
});

test('row 2 ends exactly where row 3 starts: the chat card, its highlight and the dim', () => {
  const a = scene('illegal');
  const b = scene('drift');
  const end = cardState(cardsOf(a)[0], durOf(a), durOf(a));
  const start = cardState(cardsOf(b)[0], 0, durOf(b));
  for (const k of ['opacity', 'x', 'y', 'w', 'vh', 'scale', 'dx', 'dy'] as const) assert.ok(Math.abs(end[k] - start[k]) < 1e-6, `${k}: ${end[k]} vs ${start[k]}`);
  assert.deepEqual(end.view, start.view);
  assert.equal(end.shapes[0].draw, 1);
  assert.equal(start.shapes[0].draw, 1);
  assert.equal(dimState(dimOf(a), durOf(a), durOf(a)), 1);
  assert.equal(dimState(dimOf(b), 0, durOf(b)), 1);
  // the real board is not there yet at the start of row 3
  assert.equal(cardState(cardsOf(b)[1], 0, durOf(b)).opacity, 0);
});

test('a card is not drawn before it enters, and grows out of its point', () => {
  const c = R.illegalReals().reals[0];
  const spec: RealCard = { ...c, keys: [{ ...c.keys[0], at: 2 }] };
  assert.equal(cardState(spec, 1.9, 6).opacity, 0);
  const mid = cardState(spec, 2.1, 6);
  assert.ok(mid.scale < 1 && mid.opacity > 0);
  const done = cardState(spec, 3, 6);
  assert.equal(done.scale, 1);
  assert.equal(done.dx, 0);
  // card height = viewport + top padding + credit strip
  const b = cardBounds(spec, 3, 6);
  assert.ok(Math.abs(b.h - (done.vh + CARD_PAD + CREDIT_H)) < 1e-9);
});
