// Pure state of the DinnerParty scene: the article's dinner example of 3-SAT, the video's home.
// Modes (one beat per narration line):
//   cold    everything on screen from frame 0, a "?" over the guest list, and a search running:
//           every TRY_PERIOD s the chips flip to a new guest list, the three cards are checked one
//           by one (✓ / ✗) and the friends each card names light up. Only failing lists are tried,
//           so frame 0 asks and never answers.
//   intro   friends on beat 0, the three condition cards on beats 1-3, chips on beat 4.
//   stamp   all on; the "?" on beat 0 and the "3-SAT" stamp halfway through the line.
//   check   one guest list fills in (Ana yes, Bea no, Carlos yes, Diego no), each card ticks.
//   closer  the checked list stays; a banner "stop deciding · start counting" on beat 0.
//   endtail the closer, dimmed, with the avatar and the site band (YouTube end screen).
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, pop, progress, sceneTime } from './ease.ts';

export type DinnerMode = 'cold' | 'intro' | 'stamp' | 'check' | 'closer' | 'endtail';
/** counter: show "trying list N of 16" (default true); enter: scene second the dinner fades in (after a chapter card). */
export type DinnerPartyProps = { mode?: DinnerMode; counter?: boolean; enter?: number; /** seconds the search clock starts ahead (frame 0 already mid-check) */ lead?: number };

export const FRIENDS = ['Ana', 'Bea', 'Carlos', 'Diego'] as const;
/** The guest list that is checked: Ana yes, Bea no, Carlos yes, Diego no (meets all three). */
export const LIST = [true, false, true, false] as const;
export const CONDITIONS = [
  { en: "Ana comes, or Bea doesn't", es: 'Viene Ana, o no viene Bea' },
  { en: 'Carlos or Diego, at least one', es: 'Carlos o Diego, al menos uno' },
  { en: 'Not Ana, Bea and Carlos together', es: 'Ana, Bea y Carlos juntos no' },
] as const;

/** Which friends each condition names (lit while that card is checked). */
export const NAMES: number[][] = [[0, 1], [2, 3], [0, 1, 2]];

export const meets = (l: readonly boolean[]): boolean[] => [l[0] || !l[1], l[2] || l[3], !(l[0] && l[1] && l[2])];

/** A list's number among the 16 (Ana is the high bit, yes = 0, as a reader would count them). */
export const listId = (l: readonly boolean[]): number => l.reduce<number>((n, v) => n * 2 + (v ? 0 : 1), 0) + 1;

/** Guest lists the cold search tries, in order: every one breaks at least one condition. */
export const TRIES: boolean[][] = [
  [false, true, true, false],
  [true, true, true, true],
  [false, false, false, false],
  [true, true, false, false],
  [false, true, false, true],
  [true, true, true, false],
  [true, false, false, false],
  [false, true, true, true],
  [false, true, false, false],
].sort((a, b) => listId(a) - listId(b));

export const TRY_PERIOD = 1.3;
const CHECK_AT = [0.3, 0.5, 0.7];

export type SearchState = {
  on: number;
  list: boolean[];
  id: number;
  /** 0..1 right after the chips flip (drives the flip animation). */
  flip: number;
  /** Per card: 0 unchecked, 1 checked; ok says whether it passed. */
  check: number[];
  ok: boolean[];
  /** Per friend: 0..1, lit while a card that names them is being checked. */
  lit: number[];
};

export function searchAt(t: number, on: number): SearchState {
  const tt = Math.max(0, fin(t));
  const k = Math.floor(tt / TRY_PERIOD);
  const ph = (tt - k * TRY_PERIOD) / TRY_PERIOD;
  const list = TRIES[k % TRIES.length];
  const ok = meets(list);
  const fade = 1 - clamp01((ph - 0.9) / 0.1);
  const check = CHECK_AT.map((c) => clamp01((ph - c) / 0.08) * fade);
  const lit = [0, 1, 2, 3].map((f) =>
    Math.max(0, ...CHECK_AT.map((c, ci) => (NAMES[ci].includes(f) ? Math.max(0, 1 - Math.abs(ph - c - 0.04) / 0.1) : 0))),
  );
  return { on, list, id: listId(list), flip: clamp01(ph / 0.12), check, ok, lit };
}

export type DinnerPartyState = {
  /** 0..1 fade-in of the whole dinner (1 unless `enter` is set). */
  enter: number;
  /** 1 when the "trying list N of 16" label shows. */
  counter: number;
  /** The cold search (on = 0 outside the cold and stamp modes). */
  search: SearchState;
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
  const st0 = sceneTime(fin(t), durOr(dur));
  const enter = props.enter === undefined ? 1 : pop(st0, props.enter, 0.6);
  const base = frameBase(props, t, beats, dur);
  return { ...base, enter, counter: props.counter === false ? 0 : 1 };
}

function frameBase(props: DinnerPartyProps, t: number, beats: number[], dur: number): Omit<DinnerPartyState, 'enter' | 'counter'> {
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
    search: searchAt(st, 0),
  };
  if (mode === 'cold') return { ...allOn, question: 1, search: searchAt(st + (props.lead ?? 0), 1) };
  if (mode === 'stamp') {
    const [b0] = beatsN(beats, 1, d);
    const stamp = pop(st, b0 + d * 0.45, 0.5);
    return { ...allOn, question: pop(st, b0, 0.5) * (1 - pop(st, b0 + d * 0.45, 0.4)), stamp, search: searchAt(st + (props.lead ?? 0), 1 - stamp) };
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
    search: searchAt(st, 0),
  };
}
