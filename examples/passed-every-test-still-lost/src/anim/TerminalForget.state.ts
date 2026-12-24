// Pure state of the optional chapter 6 (cut B, rows 53B-57B): teaching the game into the AI.
// One picture across five scenes, each a mode that advances it (blend between them):
//   train    : the phone's chatbot bubble fills with a stack of training pages.
//   terminal : the phone docks left; a small terminal shows a real command, and the phone
//              predicts what it prints (ls -> file list, then pwd -> a path), each matched with a tick.
//   meters   : full fine-tuning; the terminal-task meter grows ~0.36 -> ~0.90, then the
//              general-knowledge meter drops (its lost part stays as a dashed ghost).
//   mix      : a slider moves to "10% ordinary text" (one page in ten is ordinary text); the
//              ghost mostly refills, exactly 73% of the drop, label "~73% recovered"; the task
//              meter stays at ~0.90.
//   price    : the meters dim behind a card "Teaching it has a price. / Measure it."
// Numbers exactly as forgetting-you-dont-measure.md writes them. No Remotion or React here.
import { beatAt, clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type TerminalForgetMode = 'train' | 'terminal' | 'meters' | 'mix' | 'price';

export type TerminalForgetProps = {
  mode: TerminalForgetMode;
  /**
   * The scene does not follow the previous mode (no blend): what the earlier modes left on
   * screen fades in over the first 0.5 s instead of being there from frame 0. Default false.
   */
  enter?: boolean;
  /** General-knowledge meter, schematic (no scale is drawn): level before and after training. */
  generalFrom?: number;
  generalTo?: number;
  /** Scene seconds (from `atMarks`): mix = [refill starts]; price = ["Measure it." appears]. */
  at?: (number | undefined)[];
};

/** Task accuracy (held-out exact match), as the article writes it. */
export const TASK_FROM = 0.36;
export const TASK_TO = 0.9;
/** Share of the average forgetting that 10% replay wins back ("about 73%"). */
export const RECOVERED = 0.73;
/** The replay fraction on the slider. */
export const MIX = 0.1;
/** Pages flying into the bubble in `train`; page strip under the slider in `mix` (one is ordinary text). */
export const TRAIN_PAGES = 7;
export const STRIP_PAGES = 10;
export const ORDINARY_INDEX = 6;

/** The two commands of `terminal` and the output the phone predicts for each. */
export const COMMANDS = [
  { cmd: 'ls', out: ['notes.txt', 'photos/', 'report.pdf', 'todo.md'] },
  { cmd: 'pwd', out: ['/home/user'] },
] as const;

const ORDER: TerminalForgetMode[] = ['train', 'terminal', 'meters', 'mix', 'price'];

/** Task value as on screen: "~0.36" ... "~0.90". */
export const taskText = (v: number): string => `~${(Math.round(v * 100) / 100).toFixed(2)}`;

export function frameState(p: TerminalForgetProps, t: number, beats: number[], dur: number) {
  const T = sceneTime(t, dur);
  const d = Number.isFinite(dur) ? Math.max(0, dur) : 1e6;
  const b0 = beatAt(beats, 0);
  const b1 = (fallback: number) => {
    const b = beats[1];
    return b !== undefined && Number.isFinite(b) ? b : b0 + fallback;
  };
  const idx = Math.max(0, ORDER.indexOf(p.mode));
  const is = (m: TerminalForgetMode) => p.mode === m;
  const past = (m: TerminalForgetMode) => idx > ORDER.indexOf(m);
  const ease = (start: number, len: number) => easeOutCubic(progress(T, fit(start, len, d), len));
  /** What earlier modes left on screen: there from frame 0 (blend), or fading in with `enter`. */
  const carried = p.enter ? progress(T, 0, 0.5) : 1;

  const g0 = clamp01(p.generalFrom ?? 0.8);
  const g1 = Math.min(g0, clamp01(p.generalTo ?? 0.5));

  // ---- Phone: centre stage in `train`, docks left from `terminal` on.
  const phoneAppear = is('train') ? ease(0, 0.5) : carried;
  // Docking waits out the 0.6 s blend from `train`, so both scenes show the phone in one place.
  const dock = is('train') ? 0 : is('terminal') ? (p.enter ? 1 : ease(0.65, 0.8)) : 1;

  // ---- Training pages into the bubble (train); the full stack stays from then on.
  const pileAppear = is('train') ? ease(0.1, 0.5) * (1 - ease(Math.max(b0 + 0.6 + TRAIN_PAGES * 0.42, d - 0.6), 0.5)) : 0;
  const pages = Array.from({ length: TRAIN_PAGES }, (_, i) => {
    const fly = is('train') ? ease(b0 + 0.5 + i * 0.42, 0.6) : 1;
    return { fly, opacity: is('train') ? progress(T, fit(b0 + 0.5 + i * 0.42, 0.6, d), 0.15) : carried };
  });
  const fill = pages.reduce((a, pg) => a + (pg.fly >= 1 ? 1 : 0), 0) / TRAIN_PAGES;

  // ---- Terminal (terminal mode only; fades out at the start of meters when blended in).
  const termAppear = is('terminal') ? ease(0.2, 0.5) : is('meters') && !p.enter ? 1 - ease(0, 0.5) : 0;
  const cmdStarts = [b0 + 0.7, b1(2.9)];
  const commands = COMMANDS.map((c, i) => {
    const s = cmdStarts[i];
    const typed = is('terminal') ? progress(T, fit(s, 0.45, d), 0.45) : past('terminal') ? 1 : 0;
    const thinking = is('terminal') ? progress(T, fit(s + 0.5, 0.2, d), 0.2) * (1 - progress(T, fit(s + 1.1, 0.2, d), 0.2)) : 0;
    const out = c.out.map((_, j) => ({ appear: is('terminal') ? ease(s + 1.15 + j * 0.16, 0.35) : past('terminal') ? 1 : 0 }));
    const tick = is('terminal') ? ease(s + 1.25 + c.out.length * 0.16 + 0.25, 0.4) : past('terminal') ? 1 : 0;
    return { cmd: c.cmd, out: c.out, chars: Math.round(typed * c.cmd.length), typed, thinking, outLines: out, tick };
  });
  /** Beam from the phone to the predicted output, while it is being written. */
  const beam = is('terminal')
    ? Math.max(...cmdStarts.map((s) => progress(T, fit(s + 0.9, 0.3, d), 0.3) * (1 - progress(T, fit(s + 2.2, 0.4, d), 0.4))))
    : 0;
  const thinkingAny = Math.max(...commands.map((c) => c.thinking));

  // ---- Meters (meters on; dimmed under the price card).
  const metersAppear = is('meters') ? (p.enter ? progress(T, 0, 0.5) : ease(0.35, 0.6)) : past('meters') ? carried : 0;
  const chip = is('meters') ? ease(0.2, 0.5) : past('meters') ? carried : 0;
  const grow = is('meters') ? ease(b0 + 0.6, 1.4) : past('meters') ? 1 : 0;
  const drop = is('meters') ? ease(b1(2.7), 1.3) : past('meters') ? 1 : 0;
  const ghost = is('meters') ? progress(T, fit(b1(2.7), 0.4, d), 0.4) : past('meters') ? carried : 0;
  const task = TASK_FROM + (TASK_TO - TASK_FROM) * grow;

  // ---- Mix: slider, page strip, refill.
  const sliderAppear = is('mix') ? ease(0.1, 0.5) : past('mix') ? carried : 0;
  const knob = is('mix') ? ease(b0 + 0.3, 1.0) : past('mix') ? 1 : 0;
  const strip = Array.from({ length: STRIP_PAGES }, (_, i) => ({
    appear: is('mix') ? ease(b0 + 0.5 + i * 0.08, 0.35) : past('mix') ? carried : 0,
    ordinary: i === ORDINARY_INDEX,
  }));
  const ordinaryGlow = is('mix') ? progress(T, fit(b0 + 1.3, 0.3, d), 0.3) : past('mix') ? 1 : 0;
  const mark0 = p.at?.[0] !== undefined && Number.isFinite(p.at[0]) ? (p.at[0] as number) : undefined;
  const refillAt = mark0 ?? b0 + 1.7;
  const refill = is('mix') ? ease(refillAt, 1.5) : past('mix') ? 1 : 0;
  const recoveredLabel = is('mix') ? ease(refillAt + 1.2, 0.5) : past('mix') ? carried : 0;
  const general = g0 - (g0 - g1) * drop + (g0 - g1) * RECOVERED * refill;

  // ---- Price card.
  const card = is('price') ? ease(0.25, 0.6) : 0;
  const line2 = is('price') ? ease(mark0 ?? b1(1.9), 0.5) : 0;
  const dim = is('price') ? 1 - 0.88 * card : 1;

  return {
    mode: p.mode,
    phone: { appear: phoneAppear, dock, fill, thinking: thinkingAny, pulse: 0.5 + 0.5 * Math.sin((Number.isFinite(T) ? Math.min(T, 1e6) : 0) * 7) },
    pile: { appear: clamp01(pileAppear) },
    pages,
    terminal: { appear: termAppear, commands, beam },
    meters: {
      appear: metersAppear * dim,
      chip: chip * dim,
      grow,
      task,
      taskText: taskText(task),
      taskFromText: taskText(TASK_FROM),
      drop,
      ghost: ghost * dim,
      general,
      generalFrom: g0,
      generalLow: g1,
    },
    mix: {
      appear: sliderAppear * dim,
      knob,
      value: MIX * knob,
      strip,
      ordinaryGlow,
      refill,
      recovered: recoveredLabel * dim,
    },
    price: { card, line2, dim },
  };
}

export type TerminalForgetState = ReturnType<typeof frameState>;
