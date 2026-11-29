// Pure state of the BridgeStory scenes (reel 36, script v2, 2026-11-18: "Two AIs on one job. That should
// beat one AI alone, right?"). From "Coding Agents and Teamwork: Social Skills, or Structure?": on a
// 19-pair slice of CooperBench, gpt-5.4 solves 30% alone and 7% as a free-form pair; the benchmark's own
// lead + member team scores 0% (the lead ships its own half, never both); a sequential pipeline 35% and
// an integrator 33%; for gpt-5.4-mini, sequencing 26% vs 14% alone. The silent-agent exchange is real
// (the request it never answered, and its own note). Keyed to the spoken words. No React here.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type BridgeMode = 'hook' | 'relate' | 'solo' | 'pair' | 'study' | 'talk' | 'boss' | 'worked' | 'turns' | 'third' | 'climb' | 'weak' | 'verdict';
/** `cues`: scene seconds of the spoken words each mode keys off (TTS word timings, NaN before). */
export type BridgeStoryProps = { mode: BridgeMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

/** Strong tier (gpt-5.4), mean of 3 seeds; team is one seed, 0% at both tiers. */
export const RATES = { alone: 30, pair: 7, turns: 35, third: 33, boss: 0 } as const;
/** Weak tier (gpt-5.4-mini). */
export const WEAK = { alone: 14, turns: 26 } as const;
/** Real messages from the article's log: the request agent 2 never answered, and its own note. */
export const REQUEST = 'Could you add the IsMac re-export there?' as const;
export const NOTE = 'We do overlap. I should inspect and respond with precise coordination.' as const;
export const PAPER = { title: 'Why Coding Agents Cannot be Your Teammates Yet', src: 'CooperBench · Stanford · 2026', credit: 'CooperBench · arXiv:2601.13295' } as const;

export const blinkAt = (t: number, every = 3.2, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

export function frameState(p: BridgeStoryProps, time: number, beats: number[], dur: number) {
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
  // The bridge: how far each half has been laid (0..1), how far apart the halves end in height (px),
  // the jam spark, and who stands where.
  const bridge = { kl: 0, kr: 0, drift: 0, jam: 0, radio: 0, bubble: 0, hlReq: 0, think: 0, hlNote: 0, walk: 0, crown: 0, ground: 0, stamp: 0, owner: 0, q: 0, bars: 0, alone: 0, pair: 0, cross: 0, solo: 0, soloOn: 0 };

  switch (p.mode) {
    case 'hook':
      // From frame 0 both robots lay planks toward the middle; the halves drift apart in height; "?" on "right".
      return { ...base, view: 'bridge' as const, ...bridge, kl: 0.25 + 0.6 * P(0, span * 0.85), kr: 0.3 + 0.6 * P(0, span * 0.85), drift: 46 * P(0, span * 0.9), q: E(cue(0, b0 + 2.4) - 0.2, 0.5), bars: 0, a: face('focus', 0.5, 0.2), b: face('focus', -0.5, 1.2) };
    case 'relate':
      // Two people with half a report each; on "stick" they push the halves together and they don't match.
      return { ...base, view: 'relate' as const, people: E(b0 - 0.1, 0.4), halves: E(b0 + 0.6, 0.5), push: E(cue(0, b0 + 4) - 0.2, 0.6), clash: E(cue(0, b0 + 4) + 0.4, 0.4) };
    case 'solo':
      // ONE robot builds the whole bridge alone, bank to bank, by "jobs"; the 30% bar on "own"; it celebrates.
      return { ...base, view: 'bridge' as const, ...bridge, solo: P(b0, Math.max(1, cue(1, b0 + 4) - b0)), soloOn: 1, bars: 1, alone: E(cue(0, b0 + 2) - 0.2, 0.8), a: face('focus', 0.5, 0.2), b: face('focus', -0.5, 1.2) };
    case 'pair': {
      // New scene: the two robots start building their halves at once (1.6 s), drifting apart; they jam, and
      // the 7% bar grows on "seven".
      const k = P(0.1, 1.6);
      return { ...base, view: 'bridge' as const, ...bridge, kl: 0.15 + 0.85 * k, kr: 0.15 + 0.85 * k, drift: 46 * k, jam: E(1.7, 0.4), bars: 1, alone: 1, pair: E(Math.max(1.8, cue(0, 2) - 0.2), 0.8), a: face(t < 1.7 ? 'focus' : 'oops', 0.5, 0.2), b: face(t < 1.7 ? 'focus' : 'oops', -0.5, 1.2) };
    }
    case 'study': {
      // The real first page of the paper (title block) lands on "study" and stays whole and still: the
      // study's name matters, not the affiliation (author 2026-11-29: no zoom onto "Stanford University");
      // "CooperBench" over the card; the chip on "social".
      const inAt = cue(1, b0 + 0.1) - 0.1;
      return { ...base, view: 'study' as const, card: E(inAt, 0.4), zoom: 0, hl: 0, chip: E(cue(0, b0 + 1.6) - 0.1, 0.4) };
    }
    case 'talk':
      // Radios pulse from the start; the real request lands on "request"; the note on "told"; B goes quiet
      // and walks back to its half on "never".
      // The real capture (the article's render of the run's log): the request card lands on "request" and
      // its line is highlighted; B's own note joins it on "told", highlighted in turn.
      return { ...base, view: 'bridge' as const, ...bridge, kl: 0.8, kr: 0.8, drift: 30, radio: 1, bubble: E(cue(0, b0 + 2) - 0.2, 0.4), hlReq: P(cue(0, b0 + 2), 0.5), think: E(cue(1, b0 + 3) - 0.1, 0.4), hlNote: P(cue(1, b0 + 3) + 0.1, 0.7), walk: E(cue(2, b0 + 5) - 0.1, 0.8), q: 0, bars: 0, a: face('smile', 0.5, 0.2), b: face(t < cue(2, b0 + 5) - 0.1 ? 'focus' : 'smug', -0.5, 1.2) };
    case 'boss':
      // A gets a crown and a clipboard and finishes its half; B's half lies on the far bank, untouched;
      // "0%" on "zero".
      return { ...base, view: 'bridge' as const, ...bridge, kl: 0.45 + 0.55 * P(b0 + 0.3, Math.max(1, cue(0, b0 + 4) - b0 - 0.5)), kr: 0, ground: 1, crown: E(b0 - 0.1, 0.4), stamp: E(cue(0, b0 + 4) - 0.1, 0.4), q: 0, bars: 0, a: face('proud', 0.3, 0.2), b: face('puzzled', -0.5, 1.2) };
    case 'worked':
      // The join glows: the stitching is the problem; a calendar card "stitch at the end" gets crossed out.
      return { ...base, view: 'bridge' as const, ...bridge, kl: 1, kr: 1, drift: 46, jam: 1, owner: E(b0, 0.5), cross: E(cue(0, b0 + 2) - 0.1, 0.4), q: 0, bars: 0, a: face('puzzled', 0.5, 0.2), b: face('puzzled', -0.5, 1.2) };
    case 'turns':
      // Relay: A lays the whole first span, hands a baton on "second", B continues from its end; on "nothing"
      // one continuous deck.
      return { ...base, view: 'relay' as const, deck: P(b0, Math.max(1.5, cue(1, b0 + 4) - b0)), baton: E(cue(0, b0 + 1.5) - 0.2, 0.4), done: E(cue(1, b0 + 4) - 0.1, 0.4), a: face('focus', 0.5, 0.2), b: face('focus', 0.5, 1.2) };
    case 'third':
      // Two spans built apart; a crane robot C lifts both into place and bolts the join on "only".
      return { ...base, view: 'crane' as const, lift: P(b0 + 0.3, Math.max(1.2, cue(0, b0 + 2.5) - b0 - 0.3)), bolt: E(cue(0, b0 + 2.5) - 0.1, 0.4), c: face('focus', 0, 0.2) };
    case 'climb':
      // Bars: pair 7, then turns 35 and third AI 33 grow past it to the dashed "alone" line.
      return { ...base, view: 'climb' as const, pair: E(b0 - 0.1, 0.4), up: E(cue(0, b0 + 1) - 0.1, 1.0), line: E(cue(1, b0 + 2.5) - 0.2, 0.5) };
    case 'weak':
      return { ...base, view: 'weak' as const, alone: E(b0, 0.6), turns: E(cue(0, b0 + 1.6) - 0.1, 0.9), x2: E(cue(1, b0 + 2.6) - 0.1, 0.4), a: face('happy', 0.3, 0.2) };
    default:
      // The finished bridge, C on the join; the two people's report stapled into one.
      return { ...base, view: 'verdict' as const, hop: tc, l1: E(cue(0, b0 + 2) - 0.2, 0.5), l2: E(cue(1, b0 + 4) - 0.2, 0.5), staple: E(cue(1, b0 + 4) + 0.3, 0.4), c: face('happy', 0, 0.2) };
  }
}

export type BridgeStoryState = ReturnType<typeof frameState>;
