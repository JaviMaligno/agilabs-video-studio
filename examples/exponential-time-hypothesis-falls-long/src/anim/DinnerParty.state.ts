// Pure state of the DinnerParty scene: the article's dinner example of 3-SAT, the video's home.
// Modes (one beat per narration line):
//   cold    everything on screen from frame 0, chips flickering, a "?" over the guest list.
//   intro   friends on beat 0, the three condition cards on beats 1-3, chips on beat 4.
//   stamp   all on; the "?" on beat 0 and the "3-SAT" stamp halfway through the line.
//   check   one guest list fills in (Ana yes, Bea no, Carlos yes, Diego no), each card ticks.
//   closer  the checked list stays; a banner "stop deciding · start counting" on beat 0.
//   endtail the closer, dimmed, with the avatar and the site band (YouTube end screen).
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, pop, progress, sceneTime } from './ease.ts';

export type DinnerMode = 'cold' | 'intro' | 'stamp' | 'check' | 'closer' | 'endtail';
export type DinnerPartyProps = { mode?: DinnerMode };

export const FRIENDS = ['Ana', 'Bea', 'Carlos', 'Diego'] as const;
/** The guest list that is checked: Ana yes, Bea no, Carlos yes, Diego no (meets all three). */
export const LIST = [true, false, true, false] as const;
export const CONDITIONS = [
  { en: "Ana comes, or Bea doesn't", es: 'Viene Ana, o no viene Bea' },
  { en: 'Carlos or Diego, at least one', es: 'Carlos o Diego, al menos uno' },
  { en: 'Not Ana, Bea and Carlos together', es: 'Ana, Bea y Carlos juntos no' },
] as const;

export type DinnerPartyState = {
  friends: number[];
  cards: { appear: number; tick: number }[];
  /** Chips: appear, and fill (0 flickering, 1 the checked list's value). */
  chips: { appear: number; fill: number }[];
  question: number;
  stamp: number;
  banner: number;
  /** End screen: 0 normal, 1 dimmed with the avatar and the site band. */
  end: number;
};

const all = (n: number, v: number) => Array.from({ length: n }, () => v);

export function frameState(props: DinnerPartyProps, t: number, beats: number[], dur: number): DinnerPartyState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const mode = props.mode ?? 'intro';
  const allOn = {
    friends: all(4, 1),
    cards: CONDITIONS.map(() => ({ appear: 1, tick: 0 })),
    chips: FRIENDS.map(() => ({ appear: 1, fill: 0 })),
    question: 0,
    stamp: 0,
    banner: 0,
    end: 0,
  };
  if (mode === 'cold') return { ...allOn, question: 1 };
  if (mode === 'stamp') {
    const [b0] = beatsN(beats, 1, d);
    return { ...allOn, question: pop(st, b0, 0.5) * (1 - pop(st, b0 + d * 0.45, 0.4)), stamp: pop(st, b0 + d * 0.45, 0.5) };
  }
  const checked = (fillStart: number) => ({
    ...allOn,
    cards: CONDITIONS.map((_, i) => ({ appear: 1, tick: pop(st, fillStart + 1.0 + i * 0.45, 0.3) })),
    chips: FRIENDS.map((_, i) => ({ appear: 1, fill: pop(st, fillStart + i * 0.2, 0.3) })),
  });
  if (mode === 'check') return checked(beatsN(beats, 1, d)[0] + 0.2);
  if (mode === 'closer') return { ...checked(-10), banner: pop(st, beatsN(beats, 1, d)[0] + 0.3, 0.6) };
  if (mode === 'endtail') return { ...checked(-10), banner: 1, end: clamp01(progress(st, 0, 0.8)) };
  // intro
  const b = beatsN(beats, 5, d);
  return {
    friends: FRIENDS.map((_, i) => pop(st, b[0] + i * 0.12 - 0.2, 0.4)),
    cards: CONDITIONS.map((_, i) => ({ appear: pop(st, b[i + 1], 0.45), tick: 0 })),
    chips: FRIENDS.map((_, i) => ({ appear: pop(st, b[4] + i * 0.1, 0.35), fill: 0 })),
    question: 0,
    stamp: 0,
    banner: 0,
    end: 0,
  };
}
