// Pure state of the picture: three robots at three desks (rows), a page each, one man at the right.
// trio -> write -> chats -> finish share one picture; clash -> apart; share -> zero -> check; done.
//  trio:   three robots fill page after page; the first ones pile up on him.
//  write:  the pile drops away; the pages at the desks become a quote, a contract and an email.
//  chats:  the pages turn into chats; he jumps, types in the wrong one, asks what they were doing.
//  finish: back to pages; "Done!"; three quick ticks; they are sent.
//  clash:  the quote and the contract side by side: March, May.
//  apart:  each one alone looks fine; together, the red comes back.
//  share:  the quote is pasted into the other two chats; they become pages and the dates match.
//  zero:   the quote loses a zero and the other two copy it; the robots nod.
//  check:  he rings the price and it is put right; a fourth robot has to wait; more pages rush by.
//  done:   a robot holds up "Done" and the page goes to him.
import { ease, lin, mark, mix, sceneT, smooth, type MarksAt } from './kit.ts';

export const TRIO_MODES = ['trio', 'write', 'chats', 'finish', 'clash', 'apart', 'share', 'zero', 'check', 'done'] as const;
export type TrioMode = (typeof TRIO_MODES)[number];
export type TrioProps = { mode: TrioMode; marksAt?: MarksAt };

/** Page design size and the desks. */
export const PAGE = { w: 400, h: 280, head: 70, row: 105 };
export const ROWS = [300, 620, 940];
export const PAGE_X = 276;
export const HEAP = [
  { x: 585, y: 345, rot: -5 },
  { x: 600, y: 610, rot: 4 },
  { x: 600, y: 1238, rot: -4 },
];
export const PAIR = [
  { x: 72, y: 380, s: 1.14 },
  { x: 552, y: 380, s: 1.14 },
];
const NEAR = { x: 72, y: 985, s: 1.1 };
const ALONE = { x: 312, y: 380, s: 1.14 };

export type PageState = { x: number; y: number; s: number; rot: number; lines: number; title: number; price: number; date: number; tick: number };
const page = (i: number, full: number): PageState => ({ x: PAGE_X, y: ROWS[i], s: 1, rot: 0, lines: 0, title: full, price: full, date: full, tick: 0 });

const base = (full: number) => ({
  pages: [0, 1, 2].map((i) => page(i, full)),
  /** Per desk: 0 = page, 1 = chat. */
  flips: [0, 0, 0],
  /** Pages on their way to the pile on him (0..1 each), and the pile dropping away. */
  heap: [0, 0, 0],
  heapOut: 0,
  /** "Done!" at each desk. */
  said: [0, 0, 0],
  /** The quote is in front of him, being marked. */
  near: 0,
  /** The chat or page he is on (0..2) and whether that shows. */
  focus: 0,
  focusOn: 0,
  wrongMsg: 0,
  huh: 0,
  askMsg: 0,
  /** Dates in red (March, May). */
  red: [0, 0],
  reply: 0,
  /** Links between the desks, the copies of the quote on their way, dates glowing green. */
  wires: 0,
  copies: [0, 0],
  green: 0,
  /** The zero falling out (0..1) and which prices are wrong (0/1). */
  drop: 0,
  wrong: [0, 0, 0],
  should: 0,
  nod: 0,
  /** The robots' green ticks when they all agree. */
  agree: 0,
  ring: 0,
  fixed: 0,
  fourth: 0,
  wait: 0,
  zones: 0,
  rush: 0,
  sign: 0,
  give: 0,
  turn: 0,
  /** Robots at work (0/1 per desk). */
  busy: [0, 0, 0],
  /** He is overwhelmed / pleased / alarmed. */
  mood: 0,
});
export type TrioState = ReturnType<typeof base>;

const HOP = 0.42;
/** Nothing moves while a blended scene still cross-fades from the one before. */
const SETTLE = 0.6;

export const frameState = (props: TrioProps, t: number, _beats: number[], dur: number): TrioState => {
  const T = sceneT(t, dur);
  const M = props.marksAt;
  // Marks fall back to a share of the scene, so the state is total without them.
  const at = (name: string, share: number) => Math.min(mark(M, name, dur * share), dur);
  const p = (start: number, len: number) => ease(T, start, len);

  switch (props.mode) {
    case 'trio': {
      const s = base(0);
      // Each desk's first page goes to him; the robot starts another one at once.
      const go = [1.05, 1.75, Math.max(2.5, at('one', 0.6))].map((x, i) => Math.min(x, dur * (0.3 + 0.2 * i)));
      s.pages.forEach((g, i) => {
        s.heap[i] = smooth(T, go[i], 0.6);
        g.lines = T < go[i] ? lin(T, i * 0.06, go[i] - i * 0.06) : lin(T, go[i] + 0.15, Math.max(0.3, Math.min(2.2, dur - go[i] - 0.3)));
        s.busy[i] = g.lines < 1 ? 1 : 0;
      });
      s.mood = T > go[0] + 0.4 || T >= dur ? 1 : 0;
      return s;
    }
    case 'write': {
      const s = base(0);
      s.heapOut = lin(T, SETTLE, 0.5);
      s.heap = s.heapOut < 1 ? [1, 1, 1] : [0, 0, 0];
      if (s.heapOut >= 1) s.heapOut = 0;
      const marks = [at('quote', 0.2), at('contract', 0.45), at('email', 0.7)];
      s.pages.forEach((g, i) => {
        g.lines = 1 - lin(T, SETTLE + i * 0.08, 0.4);
        const m = Math.max(marks[i], SETTLE + 0.65);
        g.title = p(m - 0.1, 0.3);
        g.price = lin(T, m + 0.2, 0.5);
        g.date = lin(T, m + 0.75, 0.45);
        s.busy[i] = g.title > 0 && g.date < 1 ? 1 : 0;
      });
      s.mood = T < SETTLE + 0.2 && T < dur ? 1 : 6;
      return s;
    }
    case 'chats': {
      const s = base(1);
      const jump = Math.max(at('jump', 0.08), SETTLE + 0.45);
      const time = at('time', 0.35);
      const have = at('have', 0.55);
      const what = at('what', 0.75);
      const f = smooth(T, SETTLE, 0.45);
      s.flips = [f, f, f];
      s.mood = 6;
      s.focusOn = lin(T, SETTLE + 0.35, 0.2);
      // Row by row until `time`, then the contract's chat, then back to the quote's.
      const n = Math.max(0, Math.min(4, Math.floor((Math.min(T, time - 0.2) - jump) / HOP) + 1));
      const stops = [0, 1, 2, 0, 1];
      const from = T > time ? 1 : stops[Math.max(0, n - 1)];
      const to = T > time ? 1 : stops[n];
      const hop = n > 0 && T <= time ? smooth(T, jump + (n - 1) * HOP, 0.22) : 1;
      s.focus = T >= have - 0.1 ? mix(1, 0, smooth(T, have - 0.1, 0.35)) : mix(from, to, hop);
      s.wrongMsg = p(Math.min(time + 0.1, have - 0.7), 0.25);
      s.huh = p(Math.min(time + 0.65, have - 0.3), 0.25);
      s.askMsg = lin(T, what - 0.05, 0.8);
      return s;
    }
    case 'finish': {
      const s = base(1);
      const fine = at('fine', 0.55);
      const send = at('send', 0.8);
      const back = lin(T, SETTLE, 0.4);
      const f = 1 - smooth(T, SETTLE, 0.45);
      s.flips = [f, f, f];
      s.wrongMsg = 1 - back;
      s.huh = 1 - back;
      s.askMsg = 1 - back;
      s.focusOn = 1 - lin(T, send - 0.1, 0.2);
      const each = at('each', 0.3);
      s.focus = mix(mix(0, 1, smooth(T, each + 0.25, 0.2)), 2, smooth(T, each + 0.6, 0.2));
      s.pages.forEach((g, i) => {
        g.tick = p(Math.min(each + 0.1 + i * 0.35, fine + 0.1 + i * 0.05), 0.2);
        const go = lin(T, send + i * 0.14, 0.55);
        g.x += 160 * go * go;
        g.y -= 1400 * go * go;
        g.rot = 8 * go;
        s.said[i] = p(Math.max(at('finish', 0.15), SETTLE + 0.35) + i * 0.12, 0.25) * (1 - lin(T, send - 0.2, 0.2));
      });
      s.nod = p(Math.max(at('finish', 0.15), SETTLE), 0.3) * (1 - lin(T, each, 0.3));
      s.mood = T > fine || T >= dur ? 2 : T < SETTLE + 0.2 ? 6 : 0;
      return s;
    }
    case 'clash':
    case 'apart': {
      const s = base(1);
      s.pages.forEach((g, i) => i < 2 && Object.assign(g, PAIR[i]));
      if (props.mode === 'clash') {
        s.pages[1].x = mix(1120, PAIR[1].x, smooth(T, at('contract', 0.5) - 0.35, 0.45));
        const may = at('May', 0.7);
        s.red = [p(at('March', 0.35), 0.3), p(may, 0.3)];
        s.reply = p(may + 0.65, 0.35);
        s.mood = T > may || T >= dur ? 3 : 0;
        return s;
      }
      const own = at('own', 0.4);
      const never = at('never', 0.6);
      const side = at('side', 0.8);
      const a = smooth(T, SETTLE, 0.4);
      const swap = smooth(T, own - 0.35, 0.45);
      const back = smooth(T, never - 0.1, 0.5);
      s.reply = 1 - lin(T, SETTLE, 0.25);
      s.pages[0].x = mix(mix(mix(PAIR[0].x, ALONE.x, a), -560, swap), PAIR[0].x, back);
      s.pages[1].x = mix(mix(mix(PAIR[1].x, 1120, a), ALONE.x, swap), PAIR[1].x, back);
      s.pages[0].tick = p(SETTLE + 0.45, 0.25) * (1 - lin(T, side - 0.3, 0.2));
      s.pages[1].tick = p(own + 0.15, 0.25) * (1 - lin(T, side - 0.3, 0.2));
      const r = Math.max(1 - lin(T, SETTLE, 0.25), p(side - 0.05, 0.3));
      s.red = [r, r];
      s.mood = T < SETTLE + 0.2 || T > side || T >= dur ? 3 : 2;
      return s;
    }
    case 'share': {
      const s = base(1);
      const see = at('see', 0.15);
      const paste = at('paste', 0.42);
      const dates = at('dates', 0.72);
      s.wires = lin(T, see, 0.7);
      s.copies = [smooth(T, paste, 0.6), smooth(T, paste + 0.35, 0.7)];
      const f = 1 - smooth(T, Math.max(at('now', 0.66), paste + 1.3), 0.4);
      s.flips = [0, f, f];
      [1, 2].forEach((i) => {
        s.pages[i].price = lin(T, dates + (i - 1) * 0.15, 0.35);
        s.pages[i].date = lin(T, dates + 0.35 + (i - 1) * 0.2, 0.4);
        s.busy[i] = s.pages[i].price > 0 && s.pages[i].date < 1 ? 1 : 0;
      });
      s.green = p(Math.max(at('match', 0.88), dates + 1), 0.3);
      s.mood = s.green > 0.5 ? 2 : 0;
      return s;
    }
    case 'zero': {
      const s = base(1);
      const zero = at('zero', 0.25);
      const now = at('now', 0.4);
      s.wires = 1;
      s.copies = [1, 1];
      s.green = 1 - lin(T, SETTLE, 0.4);
      s.drop = lin(T, zero, 0.9);
      s.wrong = [T >= zero || T >= dur ? 1 : 0, lin(T, now + 0.35, 0.35), lin(T, now + 0.85, 0.35)];
      s.should = p(zero + 0.45, 0.3);
      s.agree = p(at('they', 0.85), 0.35);
      // The nod stops before the cross-fade: both scenes draw the robots standing still.
      s.nod = s.agree * (1 - lin(T, dur - 1, 0.3));
      s.mood = T < SETTLE + 0.2 && T < dur ? 2 : T >= zero || T >= dur ? 4 : 0;
      return s;
    }
    case 'check': {
      const s = base(1);
      const checking = at('checking', 0.08);
      const job = Math.max(at('job', 0.18), SETTLE + 1.1);
      const stop = at('stop', 0.32);
      const more = at('more', 0.75);
      s.copies = [1, 1];
      s.drop = 1;
      s.agree = 1 - lin(T, SETTLE, 0.3);
      // The quote comes to him to be read, and goes back to its desk once it is right.
      const near = smooth(T, SETTLE, 0.4) * (1 - smooth(T, job + 0.65, 0.45));
      s.near = near;
      Object.assign(s.pages[0], { x: mix(PAGE_X, NEAR.x, near), y: mix(ROWS[0], NEAR.y, near), s: mix(1, NEAR.s, near) });
      s.ring = lin(T, Math.max(checking, SETTLE + 0.4), 0.4) * (1 - lin(T, job + 0.6, 0.3));
      s.fixed = lin(T, job + 0.2, 0.3);
      s.wrong = [1 - s.fixed, 1 - lin(T, job + 0.5, 0.3), 1 - lin(T, job + 0.75, 0.3)];
      s.should = 1 - lin(T, job + 0.2, 0.3);
      s.fourth = p(stop - 0.05, 0.4) * (1 - lin(T, more, 0.3));
      s.wait = p(at('three', 0.42), 0.25) * (1 - lin(T, more, 0.3));
      s.wires = 1 - lin(T, at('separate', 0.55) - 0.2, 0.5);
      s.zones = lin(T, at('separate', 0.55), 0.5) * (1 - lin(T, more, 0.3));
      s.rush = lin(T, more, Math.max(0.8, dur - more));
      s.mood = T > more || T >= dur ? 1 : T >= job + 1 ? 0 : T > SETTLE + 0.1 ? 5 : 4;
      return s;
    }
    case 'done': {
      const s = base(1);
      s.sign = p(at('done', 0.35) - 0.1, 0.35);
      const turn = at('turn', 0.8);
      s.give = smooth(T, at('only', 0.55), 0.7);
      s.turn = p(turn, 0.35);
      s.mood = s.give > 0.6 ? 5 : 0;
      return s;
    }
  }
};
