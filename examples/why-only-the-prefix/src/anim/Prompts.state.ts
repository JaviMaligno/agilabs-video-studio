// Prompts: two prompts side by side as columns of five blocks. The same document is first in the
// left one (cached, green, "10 % of the price") and fifth in the right one, after blocks that keep
// changing (red, "full price"). Modes: the cold open, the stakes (coins, the obvious fix and a
// worse answer), the mechanism verdict (same notes vs notes ≠) and the closing rule (one app
// prompt built in order: instructions, manual, the customer's question last).
// Pure state: no Remotion or React, tested with `node --test`.
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export type PromptsMode = 'hook' | 'stakes' | 'verdict' | 'rule';

/** `marksAt`: scene seconds of named spoken moments (resolved from `marks` by Video.tsx). */
export type PromptsProps = { mode: PromptsMode; marksAt?: Record<string, number> };

export type PromptsFrame = {
  /** Text in the changing blocks: an integer that steps while they change (0 when frozen). */
  tick: number;
  /** How strongly the changing blocks flash amber (0..1). */
  changing: number;
  /** "?" between the prompts: on (0..1), pulse scale (around 1) and the "why" pop (0..1): it lights
   * up and grows a little, always inside the gap between the prompts. */
  qOn: number;
  qPulse: number;
  qBig: number;
  /** Highlight on the left (first) and right (fifth) document (0..1). */
  leftHi: number;
  rightHi: number;
  /** Price tags: on (0..1), and a shake angle on the red one (degrees). */
  tag10: number;
  tagFull: number;
  shake: number;
  /** Coins dropping from the red tag: on (0..1) and phase (0..1, cycling). */
  coinOn: number;
  coinPhase: number;
  /** "obvious fix" label (0..1); the green copy flying from the left document to the fifth slot (0..1). */
  fixLabel: number;
  ghost: number;
  /** Answer bubble (0..1) and its red ✗ (0..1); wobble angle (degrees) while it changes. */
  answer: number;
  answerBad: number;
  wobble: number;
  /** Verdict chips: "same notes" on the first, "notes ≠" on the fifth, the fifth greying out, ✓ exact. */
  sameNotes: number;
  notesNe: number;
  rightGrey: number;
  exact: number;
  /** "depends on the task" gauge: on (0..1) and needle angle (degrees). */
  gaugeOn: number;
  needle: number;
  /** Rule mode: card, column, bracket, the three blocks, "cached" chip, and which question is shown. */
  card: number;
  column: number;
  bracket: number;
  instr: number;
  manual: number;
  question: number;
  cached: number;
  qIndex: number;
  /** Rule mode: the question block's swap (0..1 within each new call). */
  swap: number;
  /** Hook: both documents flash together on "same document" (0..1); the bracket round the four
   * blocks in front of the fifth one (0..1) and its "changes every call" label (0..1). */
  same: number;
  front: number;
  frontLabel: number;
  /** Hook camera: zoom (1 = whole stage) and the stage point it centres on (stage units). */
  camS: number;
  camX: number;
  camY: number;
  /** Hook: opacity of the left and right prompt (with their tags). A zoom frames one prompt whole
   * and fades the other out instead of showing it cut by the edge of the frame. */
  leftOn: number;
  rightOn: number;
  /** Hook: the coin that pops out of the green tag on "a tenth" and shrinks (0..1 of its flight). */
  coinFly: number;
  /** Hook: the red "full price" ink stamp slammed on the fifth document (0..1). */
  fullStamp: number;
  /** Hook: the four changing blocks show real, changing content (time, user id...) (0..1). */
  rewrite: number;
};

/** Stage size in the units of the drawing (W x H in draw.tsx). */
const SW = 960;
const SH = 1090;
const NEUTRAL = { s: 1, x: SW / 2, y: SH / 2, l: 1, r: 1 };
/** Hook wide shot: both prompts, centred on them (labels at y ≈ 95 down to the tag at ≈ 880), so the
 * empty strip under the stacks is split above and below instead of all sitting under them. Not
 * scaled up: at scale 1 the two stacks already span the stage width between the 72 px side margins.
 * Not clamped: past the stage edges there is only background. */
const HOOK_WIDE = { s: 1, x: SW / 2, y: 470, l: 1, r: 1, free: true };
/** Zoom, centre and the opacity of the left / right prompt. */
type Cam = { s: number; x: number; y: number; l: number; r: number; free?: boolean };
/** Keep a zoomed camera inside the stage: the visible window never shows past its edges. */
const clampCam = (c: Cam): Cam => {
  const hw = SW / 2 / c.s;
  const hh = SH / 2 / c.s;
  return { ...c, x: Math.min(SW - hw, Math.max(hw, c.x)), y: Math.min(SH - hh, Math.max(hh, c.y)) };
};
/** Camera at T from timed keys: each key eases in from the previous camera over `len` s. */
const camAt = (T: number, keys: [number, Cam][], len = 0.55, start: Cam = NEUTRAL): Cam => {
  let cur: Cam = start;
  for (const [at, c] of keys) {
    if (!(T >= at)) break;
    const q = progress(T, at, len);
    const p = easeOutCubic(q);
    const to = c.free ? c : clampCam(c);
    // the prompt going out is gone within the first ~2 frames of the move, the one coming in shows
    // only once the camera has (nearly) settled, so neither is seen cut by the frame
    const pIn = clamp01((q - 0.5) / 0.3);
    const pOut = clamp01(q / 0.15);
    const op = (a: number, b: number) => a + (b - a) * (b > a ? pIn : pOut);
    cur = { s: cur.s + (to.s - cur.s) * p, x: cur.x + (to.x - cur.x) * p, y: cur.y + (to.y - cur.y) * p, l: op(cur.l, to.l), r: op(cur.r, to.r) };
  }
  return cur;
};

const base = (): PromptsFrame => ({
  tick: 0,
  changing: 0,
  qOn: 0,
  qPulse: 1,
  qBig: 0,
  leftHi: 0,
  rightHi: 0,
  tag10: 0,
  tagFull: 0,
  shake: 0,
  coinOn: 0,
  coinPhase: 0,
  fixLabel: 0,
  ghost: 0,
  answer: 0,
  answerBad: 0,
  wobble: 0,
  sameNotes: 0,
  notesNe: 0,
  rightGrey: 0,
  exact: 0,
  gaugeOn: 0,
  needle: 0,
  card: 0,
  column: 0,
  bracket: 0,
  instr: 0,
  manual: 0,
  question: 0,
  cached: 0,
  qIndex: 0,
  swap: 0,
  same: 0,
  front: 0,
  frontLabel: 0,
  camS: 1,
  camX: SW / 2,
  camY: SH / 2,
  leftOn: 1,
  rightOn: 1,
  coinFly: 0,
  fullStamp: 0,
  rewrite: 0,
});

/** A pulse that rises fast at `at` and decays over `len` s, then holds at `hold`. */
const flash = (T: number, at: number, len: number, hold = 0.35): number => {
  if (!(T >= at)) return 0;
  const p = progress(T, at, len);
  return p < 0.25 ? p / 0.25 : 1 - (1 - hold) * ((p - 0.25) / 0.75);
};

export const frameState = (props: PromptsProps, t: number, beats: number[], dur: number): PromptsFrame => {
  const T = sceneTime(t, dur);
  const end = T >= Number.MAX_SAFE_INTEGER;
  const D = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const beat = (i: number, fb: number) => {
    const v = beats[i];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const mark = (k: string, fb: number) => {
    const v = props.marksAt?.[k];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const live = end ? 0 : Math.max(0, T);
  const f = base();

  if (props.mode === 'rule') {
    const b1 = beat(1, D * 0.25);
    f.card = easeOutCubic(progress(T, beat(0, 0), 0.45));
    // the prompt frame and its empty slots are drawn from the first line, so the stage is never
    // bare; each slot gets its label when it is spoken
    f.column = easeOutCubic(progress(T, beat(0, 0) + 0.3, 0.45));
    f.bracket = easeOutCubic(progress(T, b1 + 0.7, 0.4));
    const instr = mark('instr', b1 + 2.1);
    f.instr = easeOutCubic(progress(T, instr, 0.4));
    f.manual = easeOutCubic(progress(T, instr + 0.55, 0.4));
    const q = mark('question', b1 + 4.2);
    f.question = easeOutCubic(progress(T, q, 0.4));
    f.cached = easeOutCubic(progress(T, q + 0.9, 0.4));
    // a new call every 1.1 s after the question lands: the question changes, the top stays cached
    const calls = end ? 0 : Math.max(0, Math.floor((T - (q + 1.2)) / 1.1) + 1);
    f.qIndex = T >= q + 1.2 && !end ? calls : 0;
    f.swap = T >= q + 1.2 && !end ? clamp01(((T - (q + 1.2)) % 1.1) / 0.35) : 1;
    return f;
  }

  // The two prompts, in every other mode.
  f.tick = end ? 0 : Math.floor(live * 2.4);
  f.changing = 1;
  f.qOn = 1;
  f.qPulse = 1 + 0.12 * Math.sin(live * 6);
  f.tag10 = 1;
  f.tagFull = 1;

  if (props.mode === 'hook') {
    // everything is on from frame 0 (whole stage); then one big change per spoken part, about one
    // every 1-2 s: same document (both glow) → first (the camera closes in on the green document) →
    // a tenth (a coin pops out of the green tag and shrinks) → fifth (the camera pans to the red
    // one) → full price (a red "FULL PRICE" stamp slams on it) → the next line (back to the whole
    // stage) → what sits in front (the camera moves up the second prompt, bracket round the four
    // blocks) → changes every call (the blocks rewrite with real changing content) → why (back to
    // the whole stage, the "?" grows to fill the centre)
    f.same = flash(T, mark('same', beat(0, 0)), 1.0, 0);
    const first = mark('first', beat(1, 1.5));
    const fifth = mark('fifth', first + 2.6);
    f.leftHi = Math.max(f.same, flash(T, first, 1.6, 0.4));
    const tenth = mark('tenth', first + 1.1);
    f.tag10 = 1 + 0.25 * flash(T, tenth, 0.8, 0);
    f.coinFly = T >= tenth ? progress(T, tenth, 1.1) : 0;
    f.rightHi = Math.max(f.same, flash(T, fifth, 1.6, 0.4));
    const full = mark('full', fifth + 0.5);
    f.shake = end ? 0 : Math.sin(live * 30) * 7 * flash(T, full, 1.0, 0);
    f.fullStamp = easeOutCubic(progress(T, full, 0.25));
    // the stamp lands where the "full price" tag hangs and replaces it: one mark, not two
    f.tagFull = 1 - progress(T, full, 0.2);
    const b2 = beat(2, D * 0.45);
    const front = mark('front', b2 + 1.1);
    f.front = easeOutCubic(progress(T, front, 0.4));
    const changes = mark('changes', b2 + 2.2);
    f.changing = 1 + 0.6 * flash(T, changes, 1.6, 0.3);
    f.frontLabel = easeOutCubic(progress(T, changes, 0.4));
    // the four blocks carry their real changing content (clock running) from frame 0: the conflict
    // is visible before a word is said; "changes every call" adds the bracket's label and a flash
    f.rewrite = 1;
    const why = mark('why', D - 1.8);
    f.qBig = easeOutCubic(progress(T, why, 0.45));
    // zoom 1.3 centred at y 500: the window (stage y 81..919) holds a whole column, from its
    // "prompt N" label down to the tag under the fifth block, so no card is cut at the top or the
    // bottom; the other column is faded out rather than cut at the side
    const cam = camAt(T, [
      [first, { s: 1.3, x: 330, y: 500, l: 1, r: 0 }],
      [fifth, { s: 1.3, x: 630, y: 500, l: 0, r: 1 }],
      [b2, HOOK_WIDE],
      // zoom 1.2 centred at y 467: "prompt 2" stays below the "changes every call" chip (screen
      // y 36) and the stamp under the fifth block above the bottom edge
      [front, { s: 1.2, x: 640, y: 467, l: 0, r: 1 }],
      [why, HOOK_WIDE],
    ], 0.55, HOOK_WIDE);
    f.camS = cam.s;
    f.camX = cam.x;
    f.camY = cam.y;
    f.leftOn = cam.l;
    f.rightOn = cam.r;
    return f;
  }

  if (props.mode === 'stakes') {
    // "you pay more": coins pour out of the red tag on "pay more", and stop when the fix is named
    // (so they never reach the answer bubble)
    const fix = beat(1, D * 0.25);
    const more = mark('more', beat(0, 0) + 1.1);
    f.coinOn = progress(T, more, 0.3) * (1 - progress(T, fix - 0.1, 0.4));
    f.coinPhase = (Math.max(0, T - more) % 0.55) / 0.55;
    f.shake = end ? 0 : Math.sin(live * 30) * 6 * flash(T, more, 0.9, 0);
    // the "?" makes way for the dashed path through the gap between the prompts
    f.qOn = 1 - progress(T, fix, 0.4);
    f.fixLabel = easeOutCubic(progress(T, fix, 0.4));
    f.ghost = easeOutCubic(progress(T, mark('reuse', fix + 1.5), 1.4));
    // the cached copy takes the fifth slot: "full price" fades out instead of sitting under it
    f.tagFull = 1 - clamp01((f.ghost - 0.7) / 0.3);
    const worse = mark('worse', fix + 4.3);
    f.answer = easeOutCubic(progress(T, worse, 0.4));
    f.answerBad = easeOutCubic(progress(T, worse + 0.5, 0.35));
    return f;
  }

  // verdict
  f.tag10 = 1 - progress(T, 0, 0.4);
  f.tagFull = f.tag10;
  f.qOn = 1 - progress(T, 0, 0.4);
  f.sameNotes = easeOutCubic(progress(T, beat(0, 0) + 0.5, 0.4));
  f.leftHi = 0.4 * f.sameNotes;
  f.exact = easeOutCubic(progress(T, mark('exact', beat(0, 0) + 2.1), 0.35));
  const other = beat(1, D * 0.4);
  f.ghost = easeOutCubic(progress(T, other, 0.8));
  // the copy greys out on "anything else" (it has landed by then), not on "can change"
  const change = mark('change', other + 0.56);
  f.rightGrey = easeOutCubic(progress(T, change, 0.5));
  f.notesNe = easeOutCubic(progress(T, change + 0.2, 0.4));
  f.answer = easeOutCubic(progress(T, change + 0.4, 0.4));
  f.wobble = end ? 0 : Math.sin(live * 9) * 8 * f.answer;
  const task = beat(2, D * 0.7);
  f.gaugeOn = easeOutCubic(progress(T, task, 0.4));
  // the needle sweeps between a small and a large loss, never settling on a value
  f.needle = end ? 0 : -60 + 120 * (0.5 + 0.5 * Math.sin(Math.max(0, T - task) * 2.6)) * f.gaugeOn;
  return f;
};
