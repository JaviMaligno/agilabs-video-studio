// Prompts: two prompts side by side as columns of five blocks. The same document is first in the
// left one (cached, green, "10 % of the price") and fifth in the right one, after blocks that keep
// changing (red, "full price"). Modes: the cold open (since v4 a prompt and an "AI API bill", see
// the hook branch), the stakes (coins, the obvious fix and a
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
  /** Bill hook (v4): words flying from the prompt into the bill, phase (0..1, cycling) and how
   * strongly they show (0..1); the "words billed" counter. */
  tokPhase: number;
  tokOn: number;
  words: number;
  /** Bill hook: the eye that has read the document before (0..1). */
  readEye: number;
  /** Bill hook: the second call's prompt sliding in over the first (0..1); it stays. */
  call2: number;
  /** Bill hook: the green "10 %" and red "100 %" bill lines (saturated from frame 0); a stamp punch
   * on each pill (0 → 1 → 0: scale 1 → 1.25 → 1 and a flash); the "prompt caching" label (0..1). */
  rowA: number;
  rowB: number;
  popA: number;
  popB: number;
  /** Bill hook, "a tenth": the burst of "word" chips flying from call 2's document into the green
   * line (0..1 over the whole burst; 0 before, 1 once every chip has landed). */
  burstA: number;
  /** Bill hook, "full price": the arrow drawn from the "date" block to the red line (0..1; it stays). */
  arrowB: number;
  caching: number;
  /** Bill hook: the blocks in front of the document outlined (0..1); the date ticking (0/1 after the
   * change) and its amber flash (0..1); "1 word changed" note under the red line (0..1). */
  frontHi: number;
  dateTick: number;
  dateFlash: number;
  changedNote: number;
};

/** Stage size in the units of the drawing (W x H in draw.tsx). */
const SW = 960;
const SH = 1090;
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
  tokPhase: 0,
  tokOn: 0,
  words: 0,
  readEye: 0,
  call2: 0,
  rowA: 0,
  rowB: 0,
  popA: 0,
  popB: 0,
  burstA: 0,
  arrowB: 0,
  caching: 0,
  frontHi: 0,
  dateTick: 0,
  dateFlash: 0,
  changedNote: 0,
});

/** A pulse that rises fast at `at` and decays over `len` s, then holds at `hold`. */
/** A stamp punch: 0 before `at`, rises to 1 half way through `len` and back to 0 at the end. */
const punch = (T: number, at: number, len: number): number => {
  const p = progress(T, at, len);
  return p > 0 && p < 1 ? Math.sin(Math.PI * p) : 0;
};

/** Hook burst timing: the burst starts BURST_LEAD s before "a tenth"; chip i leaves BURST_GAP * i
 * later and flies BURST_FLY s, so the last of BURST_N lands just after the word. */
export const BURST_N = 4;
export const BURST_GAP = 0.07;
export const BURST_FLY = 0.45;
export const BURST_LEN = BURST_FLY + BURST_GAP * (BURST_N - 1);
const BURST_LEAD = 0.5;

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
    f.manual = easeOutCubic(progress(T, mark('manual', instr + 0.55), 0.4));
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
    // v4 cold open: a prompt on the left, an "AI API bill" on the right. Frame 0 already carries the
    // conflict (the same "document" line twice on the bill, a dim green "10 %" and a dim red
    // "100 %", the "?" pulsing) and moves (words fly from the prompt into the bill, the counter
    // ticks). Line 1: every word billed, the eye that has read it before. Line 2: the second call's
    // prompt slides in over the first (the one move; it stays), the green line lights up on "a
    // tenth", "prompt caching" lands. Line 3: the blocks in front of the document light up, the date
    // ticks on "change one word", the red line lights up on "full price", the "?" grows on "why".
    // No camera move: the bill stays in view the whole time.
    f.tick = 0;
    f.changing = 0;
    f.tag10 = 0;
    f.tagFull = 0;
    f.tokPhase = (live * 1.4) % 1;
    const pay = mark('pay', beat(0, 0) + 1.9);
    f.tokOn = 0.55 + 0.45 * easeOutCubic(progress(T, pay, 0.4));
    // the counter runs from frame 0 and speeds up once "every word you send" is said
    f.words = end ? 1384 : Math.floor(1200 + 40 * Math.min(live, pay) + 90 * Math.max(0, live - pay));
    f.readEye = easeOutCubic(progress(T, mark('unless', beat(1, D * 0.15)), 0.4));
    const again = mark('again', beat(2, D * 0.3));
    f.call2 = easeOutCubic(progress(T, again, 0.6));
    const tenth = mark('tenth', again + 3);
    // both bill lines are saturated and readable from frame 0 (round-1 watcher: dim lines had no
    // pull); "a tenth" and "full price" each fire a visible event (round-3 watcher): on "a tenth" a
    // burst of "word" chips flies from call 2's document into the green line and its "10 %" pill
    // takes a stamp punch as they land
    f.rowA = 1;
    f.burstA = progress(T, tenth - BURST_LEAD, BURST_LEN);
    f.popA = punch(T, tenth + 0.1, 0.6);
    f.caching = easeOutCubic(progress(T, mark('caching', again + 6.3), 0.4));
    const b2 = beat(3, D * 0.65);
    f.frontHi = flash(T, mark('front', b2 + 0.9), 1.4, 0.55);
    const change = mark('change', b2 + 2.8);
    f.dateTick = T >= change ? 1 : 0;
    f.dateFlash = flash(T, change, 1.0, 0.3);
    const full = mark('full', b2 + 4.8);
    // on "full price" an arrow runs from the "date" block (which flashes again) to the red line, and
    // its "100 %" pill takes the same stamp punch, with a shake
    f.rowB = 1;
    f.arrowB = easeOutCubic(progress(T, full - 0.3, 0.45));
    f.dateFlash = Math.max(f.dateFlash, flash(T, full - 0.3, 0.8, 0));
    f.popB = punch(T, full + 0.1, 0.6);
    f.shake = end ? 0 : Math.sin(live * 30) * 6 * f.popB;
    f.changedNote = easeOutCubic(progress(T, full + 0.3, 0.4));
    f.qBig = easeOutCubic(progress(T, mark('why', D - 1.2), 0.45));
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
  // ±5° (was 8): a wider swing put its corners on "notes ≠" above and the caption band below
  f.wobble = end ? 0 : Math.sin(live * 9) * 5 * f.answer;
  const task = beat(2, D * 0.7);
  f.gaugeOn = easeOutCubic(progress(T, task, 0.4));
  // the needle sweeps between a small and a large loss, never settling on a value
  f.needle = end ? 0 : -60 + 120 * (0.5 + 0.5 * Math.sin(Math.max(0, T - task) * 2.6)) * f.gaugeOn;
  return f;
};
