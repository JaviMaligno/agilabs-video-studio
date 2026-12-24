// Pure state of the SearchTree scene ("prune": what the clever algorithms do instead of trying
// everything). One line: "The best algorithms don't try everything. They prune, guess cleverly,
// and backtrack." The scene opens a chapter, so the drawing enters after the card.
//   the full yes/no tree over Ana, Bea, Carlos, Diego, faint ("everything");
//   prune: two branches that already break a condition are cut and fade;
//   guess: a path runs down Ana yes, Bea no, Carlos no, Diego no;
//   backtrack: Diego no breaks "Carlos or Diego", the path steps back and takes Diego yes.
// No Remotion or React here.
import { clamp01, beatsN, durOr, fin, inOut, pop, progress, sceneTime } from './ease.ts';
import { meets } from './DinnerParty.state.ts';

export type SearchTreeProps = { enter?: number };

/** A node of the tree by its path of answers (true = yes), root = []. */
export type Path = boolean[];
export const key = (p: Path): string => p.map((v) => (v ? 'Y' : 'N')).join('');

/** Branches cut when pruning: Ana yes, Bea yes, Carlos yes (breaks "not all three"), and Ana no, Bea yes (breaks "Ana, or not Bea"). */
export const CUTS: Path[] = [
  [true, true, true],
  [false, true],
];
/** The guessed path, and the leaf it backtracks to. */
export const GUESS: Path = [true, false, false, false];
export const FIX: Path = [true, false, false, true];

/** True when a full list (4 answers) meets every condition. */
export const works = (p: Path): boolean => p.length === 4 && meets(p).every(Boolean);

export type SearchTreeState = {
  appear: number;
  /** Per cut: 0..1 the cut mark, then the branch fades. */
  cuts: number[];
  /** 0..4: how far down GUESS the path has run. */
  guess: number;
  /** The wrong leaf marked, then the step back, then FIX lit. */
  wrong: number;
  back: number;
  fix: number;
};

export function frameState(props: SearchTreeProps, t: number, beats: number[], dur: number): SearchTreeState {
  const st = sceneTime(fin(t), dur);
  const d = durOr(dur);
  const [b0] = beatsN(beats, 1, d);
  // The line runs ~5 s; words are placed as fractions of it (the scene may hold longer after it).
  const end = Math.max(b0 + 2, Math.min(d - 0.6, b0 + 5.2));
  // Word positions along the line, as fractions of it.
  const at = (f: number) => b0 + (end - b0) * f;
  return {
    appear: pop(st, props.enter ?? 0, 0.6),
    // "…They prune,"
    cuts: CUTS.map((_, i) => pop(st, at(0.5) + i * 0.3, 0.4)),
    // "guess cleverly,"
    guess: 4 * clamp01(progress(st, at(0.62), 1.0)),
    // "and backtrack."
    wrong: pop(st, at(0.62) + 1.0, 0.3),
    back: inOut(progress(st, at(0.62) + 1.3, 0.5)),
    fix: pop(st, at(0.62) + 1.8, 0.4),
  };
}
