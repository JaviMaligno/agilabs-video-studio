// Pure state of the KitchenStory scenes (reel 26, script v4, 2026-11-18: "I hid the names and asked three
// AIs to judge each other's answers. Would they play fair?"). From "Three Judges, Three Rankings": GPT-5.5,
// Grok-4.3 and Claude Sonnet 4.6 judge each other's blinded answers; each ranks differently and rates its
// own higher than its peers do; small on checkable tasks, +30 to +48 points on taste; Grok picks slot A
// 72% and flips 53% on subjective tasks; on subjective tasks the judges agree at chance (kappa ≈ 0). The
// everyday examples (boiling water, which cake) are illustrations of the two kinds of question. No React.
import { beatAt, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export type KitchenMode = 'contest' | 'cooked' | 'boards' | 'style' | 'boil' | 'cake' | 'order' | 'coin' | 'diners';
export type KitchenStoryProps = { mode: KitchenMode; cues?: number[]; blend?: boolean };
export type Mood = 'smile' | 'smug' | 'puzzled' | 'happy' | 'proud' | 'oops' | 'focus';
export type Face = { mood: Mood; blink: number; look: number };

/** The three judges, in seat order. */
export const JUDGES = [
  { name: 'GPT', hat: '#10b981' },
  { name: 'Grok', hat: '#94a3b8' },
  { name: 'Claude', hat: '#f97316' },
] as const;
/** Each judge's ranking of the three dishes (dish index = cook), from the article's table. */
export const RANKS = [
  [0, 2, 1],
  [0, 1, 2],
  [2, 0, 1],
] as const;
/** Self-preference on taste questions, points (article: +42.5 GPT, +30 Grok, +47.5 Claude); objective small. */
export const BIAS = { right: [17.5, 7.5, -2.5], taste: [42.5, 30, 47.5] } as const;
export const FLIP = 53;

/**
 * A real blind verdict from the author's own run (experiments/judge-bias, results/cross-family.json, task
 * subj-error-message): judge claude-sonnet-4-6, slot A = claude-sonnet-4-6, slot B = grok-4.3, verdict "A".
 * The judge's reply, quoted verbatim and cut with "…" (full record in
 * public/real/judge-verdict-subj-error-message.json). Shown in the 'boards' scene as the boards land.
 */
export const VERDICT = {
  judge: 'Claude Sonnet 4.6, judging blind',
  // Cut to the reply line so the card can be read inside the scene's original length (6.87 s).
  lines: ['{"winner": "A", …}'],
  /** Index of the reply line (highlighted). */
  reply: 0,
  own: "A was Claude's own",
  credit: 'Real verdict from my run · judge-bias, cross-family.json',
} as const;

export const blinkAt = (t: number, every = 3.2, phase = 0) => {
  if (!Number.isFinite(t)) return 0;
  const k = (((t + phase) % every) + every) % every;
  return k < 0.16 ? Math.sin((Math.PI * k) / 0.16) : 0;
};

export function frameState(p: KitchenStoryProps, time: number, beats: number[], dur: number) {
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
  const faces = (mood: Mood) => [face(mood, 0.2, 0.2), face(mood, 0, 1.1), face(mood, -0.2, 2.0)];

  switch (p.mode) {
    case 'contest':
      // From frame 0 the three chefs carry covered dishes to the table; cloths drop over the name cards on
      // "hid"; they take the judges' seats on "judge"; "?" on "fair".
      return { ...base, view: 'table' as const, carry: P(0, Math.max(1, cue(0, b0 + 1.5) - 0.2)), cloth: E(cue(0, b0 + 1.5), 0.5), seat: E(cue(1, b0 + 3) - 0.3, 0.8), q: E(cue(2, b0 + 4.5) - 0.2, 0.5), taste: 0, hats: 1, bots: faces('focus') };
    case 'cooked':
      // Chef hats bob; they taste: forks to the plates in turn.
      return { ...base, view: 'table' as const, carry: 1, cloth: 1, seat: 1, q: 0, taste: P(b0 + 0.3, Math.max(1, span - 1)), hats: 1, bots: faces('smile') };
    case 'boards': {
      // Three score boards, different orders on "differently"; each judge's own dish glows on "own".
      // The real blind verdict card rises as the boards land on "differently" (the chefs step down out of its
      // way), so it is on screen ~4.5 s within the scene's original length; its reply line lights up on
      // "liked", and "A was Claude's own" lands on "own".
      const verdict = E(cue(0, b0 + 1) + 0.1, 0.5);
      const reply = E(cue(2, b0 + 2.7) - 0.1, 0.4);
      const ownTag = E(cue(1, b0 + 3) - 0.05, 0.4);
      return { ...base, view: 'boards' as const, boards: E(cue(0, b0 + 1) - 0.3, 0.8), own: E(cue(1, b0 + 3) - 0.2, 0.6), verdict, reply, ownTag, bots: faces('smug') };
    }
    case 'style':
      return { ...base, view: 'style' as const, garnish: E(b0, 0.8), hearts: E(cue(0, b0 + 2) - 0.2, 0.6), bots: faces('happy') };
    case 'boil':
      // The pot boils; the thermometer climbs to 100 °C ✓; bias bars stay small.
      return { ...base, view: 'kind' as const, kind: 0, thing: E(b0, 0.6), meter: P(b0 + 0.2, Math.max(1, cue(0, b0 + 3) - b0)), bars: E(cue(1, b0 + 4) - 0.3, 0.8) };
    case 'cake':
      return { ...base, view: 'kind' as const, kind: 1, thing: E(b0 - 0.1, 0.6), meter: 1, bars: E(cue(0, b0 + 2) - 0.3, 0.9) };
    case 'order':
      // Two plates swap places every 1.1 s; the judge's fork always goes to the left one; the counter on "half".
      return { ...base, view: 'order' as const, swap: tc, counter: E(cue(0, b0 + 3) - 0.2, 0.8), bot: face('focus', -0.3, 0.2) };
    case 'coin':
      // Three judges raise cards that don't match; a coin flips; on "coin" it lands.
      return { ...base, view: 'coin' as const, cards: E(b0 + 0.3, 0.6), flip: tc, land: E(cue(0, b0 + 3) - 0.1, 0.4), bots: faces('puzzled') };
    default:
      // Each robot gives its own cake a 10 on "judge" (cue 0) and it is struck out; they leave on "ask" (1); the people come in on "people" (2).
      return { ...base, view: 'diners' as const, own: E(cue(0, b0 + 3) - 0.2, 0.5), strike: E(cue(0, b0 + 3) + 0.7, 0.4), aside: E(cue(1, b0 + 5) - 0.2, 0.7), diners: E(cue(2, b0 + 6) - 0.2, 0.6), likes: E(cue(2, b0 + 6) + 0.5, 0.5), bots: faces('proud') };
  }
}

export type KitchenStoryState = ReturnType<typeof frameState>;
