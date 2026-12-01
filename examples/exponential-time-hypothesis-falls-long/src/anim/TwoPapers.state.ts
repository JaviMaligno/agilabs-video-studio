// Pure state of the TwoPapers scene: the two papers of 26 October as cards.
//   papers  (3 beats) cards slide in on beat 0; the big minus sign and the "1818" tag on beat 1;
//           five chapter chips light one by one from beat 2.
//   doors   both cards, each with how it gets through ("grid + an 1818 identity" /
//           "deform, then read back"), the minus sign between them.
// No Remotion or React here.
import { beatsN, durOr, fin, pop, sceneTime } from './ease.ts';

export type TwoPapersMode = 'papers' | 'doors';
export type TwoPapersProps = {
  mode?: TwoPapersMode;
  /** Scene seconds of the words that name each element (resolved from `marks` in the timeline). */
  markAt?: Partial<Record<'minus' | 'tag' | 'puzzle' | 'bet' | 'wall' | 'sign' | 'words', number>>;
};

export const CHIPS = [
  { en: 'the puzzle', es: 'el puzle' },
  { en: 'the bet', es: 'la apuesta' },
  { en: 'the wall', es: 'el muro' },
  { en: 'the minus sign', es: 'el signo menos' },
  { en: 'two words', es: 'dos palabras' },
] as const;

const CHIP_MARKS = ['puzzle', 'bet', 'wall', 'sign', 'words'] as const;

export type TwoPapersState = {
  cards: number[];
  minus: number;
  tag: number;
  chips: number[];
  doors: number;
};

export function frameState(props: TwoPapersProps, t: number, beats: number[], dur: number): TwoPapersState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  if (props.mode === 'doors') {
    const [b0] = beatsN(beats, 1, d);
    return { cards: [1, 1], minus: 1, tag: 0, chips: CHIPS.map(() => 0), doors: pop(st, b0 + 0.6, 0.6) };
  }
  const b = beatsN(beats, 3, d);
  const m = props.markAt ?? {};
  const chipStep = Math.max(0.35, (d - b[2] - 1) / CHIPS.length);
  return {
    cards: [pop(st, b[0] - 0.1, 0.6), pop(st, b[0] + 0.5, 0.6)],
    // "…the same way: with a minus sign. One of them borrowed it from 1818."
    // Each element lands on the word that names it (marks); without marks, the old estimate.
    minus: pop(st, m.minus ?? b[1] + (b[2] - b[1]) * 0.5, 0.5),
    tag: pop(st, m.tag ?? b[1] + (b[2] - b[1]) * 0.85, 0.5),
    chips: CHIPS.map((_, i) => pop(st, (CHIP_MARKS.map((k) => m[k])[i] ?? b[2] + 1.0 + i * chipStep) - 0.1, 0.4)),
    doors: 0,
  };
}
