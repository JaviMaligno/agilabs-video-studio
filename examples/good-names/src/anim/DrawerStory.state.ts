// Pure state of the DrawerStory scenes (reel 37, script v3, 2026-11-18: "I wrecked the code an AI had to
// fix. Gibberish names, no folders, no notes. Did it even care?"). From "Bad Code Doesn't Hurt an Agent.
// Until the Repository Is Large.": semantically equivalent degradations; python-stdnum (small, low tier)
// 83% → 81% with both families; pint (large) 54% → 24%, the median turn count pinned at the 40 ceiling;
// hiding "where to look" alone not separable from noise (the author's guess: it searches); giving readable
// names back to destroyed code (stdnum) 97%, distinct from giving back other practices. Opaque names in the
// experiment look like f12, K3, C5. Keyed to the spoken words. No React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type DrawerMode = 'tidy' | 'reads' | 'wreck' | 'bet' | 'small' | 'big' | 'search' | 'exam' | 'names' | 'verdict';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type DrawerStoryProps = { mode: DrawerMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

/** Readable names (python-stdnum style) and the experiment's opaque replacements. */
/** Index 0 is the real pair from the experiment's renaming of python-stdnum: get_birth_date → f183. */
export const NAMES = ['get_birth_date', 'compact', 'format', 'checksum', 'is_valid', 'parse', 'get_cc', 'split', 'clean', 'info', 'lookup', 'to_iban'] as const;
export const OPAQUE = ['f183', 'f7', 'K3', 'f170', 'C5', 'f9', 'f4', 'K1', 'f158', 'f3', 'C2', 'f8'] as const;
export const SMALL = { clean: 83, wrecked: 81 } as const;
export const BIG = { clean: 54, wrecked: 24 } as const;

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
    case 'tidy': {
      // From frame 0 the person labels the drawers one by one, dividers slot in, notes stick; the robot waits;
      // "?" on "that".
      const q = cue(0, b0 + 4);
      return { ...base, view: 'tidy' as const, labels: P(0, Math.max(1, q - 0.8)), q: E(q - 0.2, 0.5), mess: 0, ok: 0, bot: face('smile', 0.5, 0.2) };
    }
    case 'reads':
      // The robot reads a crumpled, scribbled page and gets it ✓ on "gets".
      return { ...base, view: 'tidy' as const, labels: 1, q: 0, mess: E(b0 - 0.1, 0.5), ok: E(cue(0, b0 + 3) - 0.1, 0.4), bot: face('happy', 0.3, 0.2) };
    case 'wreck': {
      // Bugs appear on "bugs"; from "wrecked" the robot walks the wall and the labels turn to gibberish
      // behind it; "same behaviour ✓" on "same".
      const w0 = cue(1, b0 + 3);
      return { ...base, view: 'wreck' as const, bugs: E(cue(0, b0 + 1.5) - 0.2, 0.5), walk: P(w0 - 0.2, Math.max(1, cue(2, b0 + 7) - w0 - 0.3)), check: E(cue(2, b0 + 7) - 0.1, 0.5), bot: face('focus', 0.5, 0.2) };
    }
    case 'bet':
      // The bet card; the robot among messy drawers looks around, lost; "?" marks.
      return { ...base, view: 'bet' as const, card: E(b0 - 0.1, 0.5), lost: E(cue(0, b0 + 2.5) - 0.2, 0.5), cross: 0, beam: 0, solved: 0, bot: face('puzzled', Math.sin(tc * 2.2) * 0.8, 0.2) };
    case 'small':
      // The small cabinet: the robot opens one drawer, finds the bug, fixes it ✓; 83% → 81%. The real
      // GitHub card of python-stdnum on "small" (cue 0).
      return { ...base, view: 'small' as const, open: E(b0 + 0.3, 0.5), fix: E(b0 + 1.2, 0.4), label: E(b0 + 1.4, 0.5), backs: [0, 0, 0], names: 0, ok: E(b0 + 1.2, 0.4), card: E(cue(0, b0 + 0.3) - 0.1, 0.4), code: 0, hl: 0, beside: 0, bot: face('happy', 0.3, 0.2) };
    case 'big':
      // The huge wall; the robot hops drawer to drawer; the real GitHub card of pint on "big" (cue 2); bars:
      // clean 54 on "half", wrecked 24 on "quarter".
      return { ...base, view: 'big' as const, hop: tc, card: E(cue(2, b0 + 0.3) - 0.1, 0.4), clean: E(cue(0, b0 + 3) - 0.3, 0.8), wrecked: E(cue(1, b0 + 5) - 0.3, 0.8), bot: face('oops', 0.3, 0.2) };
    case 'search':
      // The bet card is crossed out on "barely"; a magnifier beam jumps to the right drawer on "searched";
      // "finding wasn't the problem" on "problem".
      return { ...base, view: 'bet' as const, card: 1, lost: 0, cross: E(cue(0, b0 + 1) - 0.1, 0.4), beam: E(cue(1, b0 + 2.5) - 0.3, 0.6), solved: E(cue(2, b0 + 4) - 0.2, 0.5), bot: face('focus', 0.6, 0.2) };
    case 'exam':
      // An exam with garbled questions; the clock runs; the robot reads line by line; TIME'S UP on "time".
      return { ...base, view: 'exam' as const, paper: E(b0 - 0.1, 0.4), read: P(b0, Math.max(1, cue(0, b0 + 5) - b0)), up: E(cue(0, b0 + 5) - 0.1, 0.4), bot: face(t < cue(0, b0 + 5) - 0.1 ? 'focus' : 'oops', 0.2, 0.2) };
    case 'names': {
      // Back to the small wrecked cabinet: notes, folders, formatting come back one at a time (little change);
      // on "names" the labels turn readable and the real code card (python-stdnum's lines with
      // get_birth_date, and the experiment's renamed copy with f183) comes in; on "birth" the pair is
      // highlighted and the robot finds the bug.
      const g = cue(0, b0 + 1.5);
      return { ...base, view: 'small' as const, open: 0, fix: 0, label: 0, backs: [0, 1, 2].map((i) => E(g + i * 0.7, 0.4)), names: E(cue(1, b0 + 4) - 0.1, 0.8), ok: E(cue(2, b0 + 5.5) + 0.2, 0.5), card: 0, code: E(cue(1, b0 + 4) - 0.1, 0.5), hl: E(cue(2, b0 + 5.5) - 0.1, 0.4), beside: 1, bot: face(t < cue(1, b0 + 4) ? 'puzzled' : 'happy', 0.3, 0.2) };
    }
    default:
      // The person relabels one drawer on "name"; the robot gives a thumbs up.
      return { ...base, view: 'end' as const, relabel: E(cue(0, b0 + 4) - 0.4, 0.8), thumbs: E(cue(0, b0 + 4) + 0.3, 0.4), bot: face('happy', -0.3, 0.2) };
  }
}

export type DrawerStoryState = ReturnType<typeof frameState>;
