// Pure state of the BenchStage scenes (reel 27, script v6, 2026-11-16: "Number one… at what?").
// Classic animation: every character and prop is drawn in code (BenchStage.tsx); this file only says
// where things are and how far each motion has got, keyed to the spoken words. No React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type BenchMode = 'hook' | 'exam' | 'catch' | 'practice' | 'show' | 'meta' | 'metr' | 'lie' | 'task' | 'close';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type BenchStageProps = { mode: BenchMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

/** Smooth start and stop, for zooms and camera moves. */
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);

export const blinkAt = (t: number, every = 3.2, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

export function frameState(p: BenchStageProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const tc = Math.min(Number.isFinite(time) ? Math.max(time, 0) : 0, Number.isFinite(dur) ? Math.max(dur, 0) : 0);
  const b0 = beatAt(beats, 0);
  const b1 = beats.length > 1 && Number.isFinite(beats[1]) ? beats[1] : b0 + dur * 0.5;
  const cue = (i: number, fallback: number) => {
    const c = p.cues?.[i];
    return c !== undefined && Number.isFinite(c) ? c : fallback;
  };
  const P = (s: number, l: number) => progress(t, fit(s, l, dur), l);
  const E = (s: number, l: number) => easeOutCubic(P(s, l));
  const face = (mood: Mood, look = 0, phase = 0): Face => ({ mood, blink: blinkAt(tc, 3.1, phase), look });
  const base = { tc, span: Math.max(dur, 0.001), t };

  switch (p.mode) {
    case 'hook': {
      // Frame 0 = the cover: the robot on the podium with the trophy. The score counts up on
      // "score"; the "#1" badge lands on "number".
      const sc = cue(0, b0 + 1);
      return { ...base, view: 'hook' as const, count: E(sc - 0.3, 1.2), badge: E(cue(1, sc + 0.8) - 0.1, 0.35), face: face('proud', 0.2 * Math.sin(tc * 2), 0.3) };
    }
    case 'exam': {
      // Four robots at desks, the same paper on each; they write; on "compared" the scores pop.
      const same = cue(1, b0 + 1.6);
      // Line 2: each desk gets its subject as it is said (coding, maths, writing, images).
      const kinds = [3, 4, 5, 6].map((k, i) => E(cue(k, b1 + 0.3 + 0.8 * i) - 0.1, 0.35));
      return { ...base, view: 'exam' as const, word: E(cue(0, b0 + 0.6) - 0.05, 0.35), papers: E(cue(0, b0 + 0.6) - 0.2, 0.4), same: E(same - 0.1, 0.4), scores: [0, 1, 2, 3].map((i) => E(cue(2, same + 1.2) - 0.1 + 0.15 * i, 0.3)), kinds };
    }
    case 'catch': {
      // The exam bar climbs, the job bar stays put (on "exam" / "job"); the word lands on line 2.
      const ex = cue(0, b0 + 1.4);
      return { ...base, view: 'catch' as const, exam: E(ex - 0.3, 1.2), job: E(cue(1, ex + 1.6) - 0.3, 0.6), word: E(cue(2, b1) - 0.05, 0.35), face: face(t > ex ? 'proud' : 'focus', 0.3, 0.5) };
    }
    case 'practice': {
      // Near-identical practice sheets fly past the robot, faster and faster, each ticked.
      return { ...base, view: 'practice' as const, flow: P(b0 - 0.2, Math.max(1, dur - b0)), face: face('focus', 0.5, 0.2) };
    }
    case 'show': {
      // The robot holds a fan of result cards; the low ones slide behind its back; one high card up.
      const sh = cue(0, b0 + 0.5);
      return { ...base, view: 'show' as const, fan: E(b0 - 0.2, 0.4), hide: E(sh, 0.8), raise: E(cue(1, sh + 1) - 0.2, 0.4), face: face('smug', -0.3, 0.4) };
    }
    case 'meta': {
      // The curtain opens on 27 robots ("twenty-seven"), the voting ranking lights ("ranking"), a
      // small "allowed" tick ("allowed"); line 2: the curtain closes on all but one, in the spotlight.
      const n = cue(0, b0 + 1.2);
      return {
        ...base,
        view: 'meta' as const,
        open: E(b0 - 0.1, 0.7),
        logo: E(cue(4, n - 0.6) - 0.1, 0.4),
        count: P(n - 0.2, 1.4),
        ranking: E(cue(1, n + 1.4) - 0.2, 0.4),
        allowed: E(cue(2, n + 3) - 0.1, 0.35),
        close: E(cue(3, b1) - 0.1, 0.8),
        // The real source (2026-11-28): The Leaderboard Illusion's first page slides in on
        // "twenty-seven" (title block), zooms onto the abstract's "27 private LLM variants tested by
        // Meta", the highlight sweeps it, and it slides off before the curtain closes.
        paper: E(cue(5, n) - 0.05, 0.45),
        zoom: easeInOut(P(cue(5, n) + 0.85, 0.8)),
        hl: P(cue(5, n) + 1.7, 0.6),
        paperOut: P(Math.max(cue(3, b1) - 0.7, cue(5, n) + 3.2), 0.55),
      };
    }
    case 'metr': {
      // A programmer at a laptop: line 1 sets the job; on "nineteen" the real clock overruns by 19 %;
      // on "felt" his thought bubble says "faster!".
      // The real source (2026-11-28): METR's Figure 1 (arXiv:2507.09089) rises in on "study" as the
      // programmer and the clock move up; on "nineteen" the observed result is ringed (+19%); on
      // "felt" the developers' own after-study estimate is ringed, next to the "faster!" bubble.
      const ln2 = cue(0, b1);
      const study = cue(3, ln2 + 0.4);
      return {
        ...base,
        view: 'metr' as const,
        desk: E(b0 - 0.1, 0.4),
        clock: P(ln2 - 0.2, Math.max(1, cue(1, ln2 + 2) - ln2 + 0.8)),
        over: E(cue(1, ln2 + 2) - 0.1, 0.5),
        felt: E(cue(2, ln2 + 3.4) - 0.15, 0.35),
        lift: easeInOut(P(study - 0.25, 0.6)),
        card: E(study - 0.1, 0.5),
        dev: E(cue(2, ln2 + 3.4) - 0.1, 0.4),
      };
    }
    case 'lie': {
      // The trophy, close: on "lie" a tick (not a lie); on "exam" a tag "for THIS exam" swings on it.
      return { ...base, view: 'lie' as const, tick: E(cue(0, b0 + 1) - 0.1, 0.35), tag: E(cue(1, b0 + 2.4) - 0.1, 0.5), face: face('happy', 0, 0.3) };
    }
    case 'task': {
      // The ranking glows at the top; on "real task" it dims and the man hands the robot a folder of his own
      // work; on "yours" the robot's result on that folder gets the tick.
      const real = cue(1, b0 + 1.8);
      return { ...base, view: 'task' as const, rank: E(b0 - 0.1, 0.5), dim: E(real - 0.2, 0.5), hand: E(real - 0.1, 0.7), work: P(real + 0.6, 1.0), tick: E(Math.max(cue(2, real + 1.4) - 0.1, real + 1.7), 0.4), face: face('focus', -0.3, 0.4) };
    }
    default: {
      // Back on the podium: the robot looks at its trophy; "at what?" — a big question mark.
      return { ...base, view: 'close' as const, look: E(b0, 0.6), ask: E(cue(0, b0 + 1) - 0.15, 0.35), face: face('puzzled', -0.6, 0.2) };
    }
  }
}

export type BenchStageState = ReturnType<typeof frameState>;
