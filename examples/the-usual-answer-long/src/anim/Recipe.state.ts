// Pure state of the closing recipe (row 38) and the YouTube end-screen tail (row 39).
// - recipe: a card "Next time" built item by item on the spoken words: "What kind of evidence?",
//   "Where does nobody agree?", "Save your rules once.". Marks: [evidence, nobody, write].
// - endtail: the card dims and shrinks to the left, out of the end-screen boxes (next video top
//   right, subscribe circle under it); the avatar points at the free side; the site and the
//   sources come in on a low band once the spoken site line and its caption are over.
// No Remotion or React here.
import { beatOr, ease, mark } from './usual.ts';
import { sceneTime } from './steps.ts';

export type RecipeProps = { marks?: number[]; endtail?: boolean };

export const ITEMS = ['What kind of evidence?', 'Where does nobody agree?', 'Save your rules once.'] as const;

export type RecipeState = { card: number; items: number[]; move: number; avatar: number; band: number };

export function frameState(props: RecipeProps, t: number, beats: number[], dur: number): RecipeState {
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const b0 = beatOr(beats, 0, 0);
  if (props.endtail === true) {
    // Nothing moves until the cross-fade from the recipe is over (0.6 s), or the card doubles.
    return { card: 1, items: [1, 1, 1], move: ease(T, 0.7, 1.2), avatar: ease(T, 1.4, 0.7), band: ease(T, b0 + 3.0, 0.8) };
  }
  const m = props.marks;
  const e = mark(m, 0, b0 + 1.4);
  const n = Math.max(e + 0.5, mark(m, 1, beatOr(beats, 1, e + 1) + 0.6));
  const w = Math.max(n + 0.5, mark(m, 2, beatOr(beats, 2, n + 1) + 0.6));
  return { card: ease(T, 0, 0.5), items: [e, n, w].map((x) => ease(T, x - 0.15, 0.35)), move: 0, avatar: 0, band: 0 };
}
