// Pure state of the DinnerParty scene: the article's dinner example of 3-SAT, the video's home.
// The picture: a table on the left, the four friends either seated at it (coming: yes) or standing
// in the lane above it (not coming: no), the three condition cards on the right. Motion comes from
// those pieces themselves: friends walk in, cards slide in, and a condition that acts leans towards
// the table while the friend it names walks to a seat or away from it. No counters or flashes.
// Modes (one beat per narration line):
//   cold    everything on from frame 0; the conditions take turns moving people in and out (TUG),
//           each move fixing its own condition and breaking another, so no list ever settles.
//   intro   friends walk in on beat 0; the cards slide in on beats 1-3 and, as each arrives, the
//           friends it names step towards it; on beat 4 two friends take a seat (yes), two stay (no).
//   stamp   the tug continues; the "?" on the table, then the "3-SAT" stamp halfway through the line.
//   count   the tug continues; the banner "stop deciding · start counting" lands on the table on beat 0.
//   check   the friends walk to one guest list (Ana yes, Bea no, Carlos yes, Diego no); each card ticks.
//   closer  the checked list stays; a banner "stop deciding · start counting" on beat 0.
//   endtail the closer, dimmed, with the avatar and the site band (YouTube end screen).
// Props: enter = scene second the picture fades in (after a chapter card); lead = seconds the tug
// starts ahead, so frame 0 is already mid-move (negative: the tug holds still that long first, so a
// scene that crossfades in from a still table starts still).
// No Remotion or React here.
import { beatsN, clamp01, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';

export type DinnerMode = 'cold' | 'intro' | 'stamp' | 'count' | 'check' | 'closer' | 'endtail';
export type DinnerPartyProps = { mode?: DinnerMode; enter?: number; lead?: number };

export const FRIENDS = ['Ana', 'Bea', 'Carlos', 'Diego'] as const;
/** The guest list that is checked: Ana yes, Bea no, Carlos yes, Diego no (meets all three). */
export const LIST = [true, false, true, false] as const;
export const CONDITIONS = [
  { en: "Ana comes, or Bea doesn't", es: 'Viene Ana, o no viene Bea' },
  { en: 'Carlos or Diego, at least one', es: 'Carlos o Diego, al menos uno' },
  { en: 'Not Ana, Bea and Carlos together', es: 'Ana, Bea y Carlos juntos no' },
] as const;
/** Which friends each condition names. */
export const NAMES: number[][] = [[0, 1], [2, 3], [0, 1, 2]];

export const meets = (l: readonly boolean[]): boolean[] => [l[0] || !l[1], l[2] || l[3], !(l[0] && l[1] && l[2])];

/** The cold tug: start list and moves (card, friend). Each move fixes that card and breaks another. */
export const TUG_START = [false, true, true, false];
export const TUG: { card: number; friend: number }[] = [
  { card: 0, friend: 0 }, // "Ana comes, or Bea doesn't": Ana sits down … now all three are in
  { card: 2, friend: 2 }, // "Not Ana, Bea and Carlos together": Carlos leaves … now neither C nor D
  { card: 1, friend: 2 }, // "Carlos or Diego": Carlos comes back … all three again
  { card: 2, friend: 0 }, // "Not … together": Ana leaves … back to the start
];
export const STEP = 2.2;
const WALK = [0.25, 1.15];

/** The list after k tug moves. */
export const tugList = (k: number): boolean[] => {
  const l = [...TUG_START];
  // The moves return to the start after one round, so only k mod TUG.length matters.
  const n = ((Math.floor(fin(k)) % TUG.length) + TUG.length) % TUG.length;
  for (let i = 0; i < n; i++) l[TUG[i].friend] = !l[TUG[i].friend];
  return l;
};

export type DinnerPartyState = {
  /** Per friend: 0 in the lane (not coming) … 1 seated (coming). */
  seat: number[];
  /** Per friend: 0..1 appearance (walk-in from the left). */
  friends: number[];
  /** Per friend: 0..1 lean towards the cards (they are being named). */
  step: number[];
  /** yes/no badges (0 hidden). */
  badges: number;
  cards: { appear: number; tick: number; lean: number }[];
  question: number;
  stamp: number;
  banner: number;
  end: number;
  enter: number;
};

const all = (n: number, v: number) => Array.from({ length: n }, () => v);

/** The tug at scene second t: seats (with the walking friend in between) and the leaning card. */
export function tugAt(t: number): { seat: number[]; lean: number[] } {
  const tt = Math.max(0, fin(t));
  const k = Math.floor(tt / STEP);
  const ph = tt - k * STEP;
  const before = tugList(k);
  const move = TUG[k % TUG.length];
  const w = inOut(clamp01((ph - WALK[0]) / (WALK[1] - WALK[0])));
  const seat = before.map((v, i) => (i === move.friend ? (v ? 1 - w : w) : v ? 1 : 0));
  const leanK = Math.min(clamp01(ph / 0.3), clamp01((1.6 - ph) / 0.4));
  const lean = [0, 1, 2].map((c) => (c === move.card ? leanK : 0));
  return { seat, lean };
}

export function frameState(props: DinnerPartyProps, t: number, beats: number[], dur: number): DinnerPartyState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const mode = props.mode ?? 'intro';
  const enter = props.enter === undefined ? 1 : pop(st, props.enter, 0.6);
  const lead = props.lead ?? 0;
  const base: DinnerPartyState = {
    seat: all(4, 0),
    friends: all(4, 1),
    step: all(4, 0),
    badges: 1,
    cards: CONDITIONS.map(() => ({ appear: 1, tick: 0, lean: 0 })),
    question: 0,
    stamp: 0,
    banner: 0,
    end: 0,
    enter,
  };
  const tugging = (q: number, stamp: number) => {
    const g = tugAt(st + lead);
    return { ...base, seat: g.seat, cards: base.cards.map((c, i) => ({ ...c, lean: g.lean[i] * (1 - stamp) })), question: q, stamp };
  };
  if (mode === 'cold') return tugging(1, 0);
  if (mode === 'count') {
    const [b0] = beatsN(beats, 1, d);
    return { ...tugging(0, 0), banner: pop(st, b0 + 0.3, 0.6) };
  }
  if (mode === 'stamp') {
    const [b0] = beatsN(beats, 1, d);
    const stamp = pop(st, b0 + d * 0.45, 0.5);
    return tugging(pop(st, b0, 0.5) * (1 - pop(st, b0 + d * 0.45 - 0.45, 0.4)), stamp);
  }
  // The checked list: friends walk to it one after another, then each card ticks.
  const checked = (at: number) => {
    const start = tugList(0).map((v) => (v ? 1 : 0));
    return {
      ...base,
      seat: LIST.map((v, i) => {
        const w = inOut(progress(st, at + i * 0.35, 0.8));
        return start[i] + ((v ? 1 : 0) - start[i]) * w;
      }),
      cards: CONDITIONS.map((_, i) => ({ appear: 1, tick: pop(st, at + 1.9 + i * 0.45, 0.3), lean: 0 })),
    };
  };
  if (mode === 'check') return checked(beatsN(beats, 1, d)[0] + 0.2);
  if (mode === 'closer') return { ...checked(-10), banner: pop(st, beatsN(beats, 1, d)[0] + 0.3, 0.6) };
  // The end screen opens after a dip from the recap: the cards are already gone, so YouTube's
  // boxes never sit over fading text.
  if (mode === 'endtail') return { ...checked(-10), banner: 1, end: 1 };
  // intro
  const b = beatsN(beats, 5, d);
  const cards = CONDITIONS.map((_, i) => ({ appear: pop(st, b[i + 1], 0.6), tick: 0, lean: 0 }));
  // As a card arrives, the friends it names step towards it, then back.
  const step = FRIENDS.map((_, f) =>
    Math.max(
      0,
      ...NAMES.map((ns, c) => (ns.includes(f) ? Math.min(pop(st, b[c + 1] + 0.5, 0.4), 1 - pop(st, b[c + 1] + 1.6, 0.4)) : 0)),
    ),
  );
  // "Each friend is a yes or a no": two take a seat (the tug's start list), the badges appear.
  const sit = tugList(0).map((v, i) => (v ? inOut(progress(st, b[4] + 0.2 + i * 0.15, 0.8)) : 0));
  return {
    ...base,
    friends: FRIENDS.map((_, i) => pop(st, b[0] + i * 0.15 - 0.2, 0.7)),
    step,
    seat: sit,
    badges: pop(st, b[4] + 0.6, 0.4),
    cards,
  };
}
