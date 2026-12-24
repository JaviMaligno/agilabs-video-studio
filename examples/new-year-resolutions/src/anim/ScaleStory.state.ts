// Pure state of the ScaleStory scenes (reel 28, script v2, 2026-11-16: "Nobody re-checks good news").
// Classic animation drawn in code (ScaleStory.tsx): the bathroom scale, the chat, the second AI, the
// list of things that would prove you wrong. Keyed to the spoken words. No React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type ScaleMode = 'hook' | 'believe' | 'gained' | 'broken' | 'ai' | 'other' | 'check' | 'ask' | 'close';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
/** `noMove` (New Year cut): the re-weigh stops after stepping back on; the scale is not pushed to another tile. */
export type ScaleStoryProps = { mode: ScaleMode; cues?: number[]; blend?: boolean; noMove?: boolean };

/** What would prove the bar plan wrong. */
export const PROBLEMS = ['You forgot the rent.', 'Two bars already open on that street.', 'A licence takes six months.'] as const;

export function frameState(p: ScaleStoryProps, time: number, beats: number[], dur: number) {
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
  const base = { tc, t, dur };

  switch (p.mode) {
    case 'hook':
      // Frame 0 = the cover: the scale reads −2 kg, he is delighted; "good" lights a sparkle.
      return { ...base, view: 'hook' as const, spark: E(cue(0, b0 + 1.2) - 0.1, 0.4) };
    case 'believe':
      // Seen from above: he steps onto the scale; "lost": −2.0 kg lights up in green; "believe": a
      // happy hop on the spot (both feet up), sparkles and a tick.
      return { ...base, view: 'believe' as const, step: P(0, 0.9), pulse: E(cue(0, b0 + 0.8) - 0.1, 0.4), tick: E(cue(1, b0 + 2) - 0.1, 0.35), hop: P(cue(1, b0 + 2) - 0.05, 0.55) };
    case 'gained': {
      // "+2 kg" in red; off / back on (the reading resets and comes back); "move": the scale slides
      // to another tile.
      const off = cue(1, b0 + 1.4);
      // Seen from above (prototype 19/11): he stands on the scale; "off" two steps back, "back" two steps
      // on again, "move" off, bend, push the scale one tile left, on again. Linear phases: the view eases.
      return { ...base, view: 'gained' as const, red: E(cue(0, b0 + 0.6) - 0.2, 0.3), off: P(off - 0.15, 0.5), back: P(cue(2, off + 0.6) - 0.15, 0.5), move: p.noMove ? 0 : P(cue(3, off + 1.4) - 0.25, 2.0) };
    }
    case 'broken':
      // "broken": a crack runs across the scale, still smiling at −2 kg; "months": calendar pages fly.
      return { ...base, view: 'broken' as const, crack: P(cue(0, b0 + 0.4) - 0.1, 0.5), months: P(cue(1, b0 + 2) - 0.6, 1.6) };
    case 'ai': {
      // Line 1 sets the laptop; "great": the chat says the plan is great; "double": he closes the lid.
      const great = cue(1, b1 + 2);
      return { ...base, view: 'ai' as const, laptop: E(b0 - 0.1, 0.4), msg: E(cue(0, b1) - 0.1, 0.3), great: E(great - 0.4, 0.4), close: E(cue(2, great + 0.8), 0.6) };
    }
    case 'other':
      // The answer he did not want: he asks again ("ask"), rephrases, opens another AI ("another").
      return { ...base, view: 'other' as const, again: E(cue(0, b0 + 0.6) - 0.1, 0.3), reph: E(cue(1, b0 + 1.2) - 0.1, 0.3), second: E(cue(2, b0 + 2) - 0.2, 0.5) };
    case 'check':
      // The good news, both of them, under a magnifier on "check"; "bad": the bad news joins the pile.
      return { ...base, view: 'check' as const, lens: P(cue(0, b0 + 0.3) - 0.2, Math.max(1.2, dur - b0 - 0.4)), bad: E(cue(1, b0 + 1.8) - 0.1, 0.35) };
    case 'ask': {
      // He types "What would prove me wrong?"; the problems arrive one by one. On "yourself" (second line,
      // the article's advice: go and look at the thing itself) he points and a magnifier sweeps the list.
      const w = cue(0, b0 + 0.6);
      const go = cue(2, w + 3.4);
      return { ...base, view: 'ask' as const, typed: P(w - 0.4, 1.2), problems: PROBLEMS.map((_, i) => E(cue(1, w + 1.2) + 0.3 + 0.55 * i, 0.3)), go: E(go - 0.2, 0.4), sweep: P(go, Math.max(1.2, dur - go - 0.4)) };
    }
    default:
      // The scale, a question mark over it.
      return { ...base, view: 'close' as const, ask: E(cue(0, b0 + 2) - 0.2, 0.4) };
  }
}

export type ScaleStoryState = ReturnType<typeof frameState>;
