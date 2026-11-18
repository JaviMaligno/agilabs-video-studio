// Pure state of the DrawerStory scenes (reel 37, script v3, 2026-11-18: "I wrecked the code an AI had to
// fix. Gibberish names, no folders, no notes. Did it even care?"). From "Bad Code Doesn't Hurt an Agent.
// Until the Repository Is Large.": semantically equivalent degradations; python-stdnum (small, low tier)
// 83% → 81% with both families; pint (large) 54% → 24%, the median turn count pinned at the 40 ceiling;
// hiding "where to look" alone not separable from noise (the author's guess: it searches); giving readable
// names back to destroyed code (stdnum) 97%, distinct from giving back other practices. Opaque names in the
// experiment look like f12, K3, C5. Keyed to the spoken words. No React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type DrawerMode = 'hook' | 'sheet' | 'bet' | 'same' | 'small' | 'big' | 'search' | 'exam' | 'names' | 'verdict';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type DrawerStoryProps = { mode: DrawerMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

/** Readable names (python-stdnum style) and the experiment's opaque replacements. */
export const NAMES = ['validate', 'compact', 'format', 'checksum', 'is_valid', 'parse', 'calc_digit', 'split', 'clean', 'info', 'lookup', 'to_iban'] as const;
export const OPAQUE = ['f2', 'f7', 'K3', 'f12', 'C5', 'f9', 'f4', 'K1', 'f15', 'f3', 'C2', 'f8'] as const;
export const SMALL = { clean: 83, wrecked: 81 } as const;
export const BIG = { clean: 54, wrecked: 24 } as const;
export const SHEET = { bad: ['col1', 'col2', 'col3', 'col4'], good: ['date', 'client', 'amount', 'paid?'] } as const;

export const blinkAt = (t: number, every = 3.2, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

export function frameState(p: DrawerStoryProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const tc = Math.min(Number.isFinite(time) ? Math.max(time, 0) : 0, Number.isFinite(dur) ? Math.max(dur, 0) : 0);
  const span = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const b0 = beatAt(beats, 0);
  const cue = (i: number, fallback: number) => {
    const c = p.cues?.[i];
    return c !== undefined && Number.isFinite(c) ? c : fallback;
  };
  const P = (s: number, l: number) => progress(t, fit(s, l, dur), l);
  const E = (s: number, l: number) => easeOutCubic(P(s, l));
  const face = (mood: Mood, look = 0, phase = 0): Face => ({ mood, blink: blinkAt(tc, 3.1, phase), look });
  const base = { tc, t, dur, span };

  switch (p.mode) {
    case 'hook':
      // From frame 0 the robot walks along the drawers; behind it the labels turn to gibberish, the folder
      // dividers drop, the notes fall; it stops, "?" on "care".
      return { ...base, view: 'hook' as const, walk: P(0, Math.max(1, cue(0, b0 + 4) - 0.6)), q: E(cue(0, b0 + 4) - 0.2, 0.5), bot: face('puzzled', 0.5, 0.2) };
    case 'sheet':
      return { ...base, view: 'sheet' as const, person: E(b0 - 0.1, 0.4), sheet: E(b0 + 0.3, 0.5), cols: E(cue(0, b0 + 3) - 0.2, 0.8), fixed: 0 };
    case 'bet':
      // The bet card; the robot among messy drawers looks around, lost; "?" marks.
      return { ...base, view: 'bet' as const, card: E(b0 - 0.1, 0.5), lost: E(cue(0, b0 + 2.5) - 0.2, 0.5), cross: 0, beam: 0, solved: 0, bot: face('puzzled', Math.sin(tc * 2.2) * 0.8, 0.2) };
    case 'same':
      // Clean and wrecked walls side by side; "same behaviour ✓" on "same"; bugs on "bugs"; the robot on "fix".
      return { ...base, view: 'same' as const, walls: E(b0 - 0.1, 0.5), check: E(cue(0, b0 + 1.5) - 0.2, 0.5), bugs: E(cue(1, b0 + 3) - 0.2, 0.5), bot: E(cue(2, b0 + 4) - 0.3, 0.5), face: face('focus', 0, 0.2) };
    case 'small':
      // The small cabinet: the robot opens one drawer, finds the bug, fixes it ✓; 83% → 81%.
      return { ...base, view: 'small' as const, open: E(b0 + 0.3, 0.5), fix: E(b0 + 1.2, 0.4), label: E(b0 + 1.4, 0.5), backs: [0, 0, 0], names: 0, ok: E(b0 + 1.2, 0.4), bot: face('happy', 0.3, 0.2) };
    case 'big':
      // The huge wall; the robot hops drawer to drawer; bars: clean 54 on "half", wrecked 24 on "quarter".
      return { ...base, view: 'big' as const, hop: tc, clean: E(cue(0, b0 + 3) - 0.3, 0.8), wrecked: E(cue(1, b0 + 5) - 0.3, 0.8), bot: face('oops', 0.3, 0.2) };
    case 'search':
      // The bet card is crossed out on "barely"; a magnifier beam jumps to the right drawer on "searched";
      // "finding wasn't the problem" on "problem".
      return { ...base, view: 'bet' as const, card: 1, lost: 0, cross: E(cue(0, b0 + 1) - 0.1, 0.4), beam: E(cue(1, b0 + 2.5) - 0.3, 0.6), solved: E(cue(2, b0 + 4) - 0.2, 0.5), bot: face('focus', 0.6, 0.2) };
    case 'exam':
      // An exam with garbled questions; the clock runs; the robot reads line by line; TIME'S UP on "time".
      return { ...base, view: 'exam' as const, paper: E(b0 - 0.1, 0.4), read: P(b0, Math.max(1, cue(0, b0 + 5) - b0)), up: E(cue(0, b0 + 5) - 0.1, 0.4), bot: face(t < cue(0, b0 + 5) - 0.1 ? 'focus' : 'oops', 0.2, 0.2) };
    case 'names': {
      // Back to the small wrecked cabinet: notes, folders, formatting come back one at a time (little change);
      // on "names" the labels turn readable; on "validate" the f2 → validate pair is shown and the robot finds
      // the bug.
      const g = cue(0, b0 + 1.5);
      return { ...base, view: 'small' as const, open: 0, fix: 0, label: 0, backs: [0, 1, 2].map((i) => E(g + i * 0.7, 0.4)), names: E(cue(1, b0 + 4) - 0.1, 0.8), ok: E(cue(2, b0 + 5.5) + 0.2, 0.5), bot: face(t < cue(1, b0 + 4) ? 'puzzled' : 'happy', 0.3, 0.2) };
    }
    default:
      // The spreadsheet again: the headers turn into real names on "name"; the person and the robot happy.
      return { ...base, view: 'sheet' as const, person: 1, sheet: 1, cols: 1, fixed: E(cue(0, b0 + 3) - 0.2, 0.8) };
  }
}

export type DrawerStoryState = ReturnType<typeof frameState>;
