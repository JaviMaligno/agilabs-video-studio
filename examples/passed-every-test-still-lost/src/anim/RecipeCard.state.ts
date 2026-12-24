// Pure state of the recipe card: chapter 7, "What I'd do" (script rows 59-62).
// - build: the kitchen board faint behind; on the scene's first beat (row 59, "Three things, built
//   one by one") the card comes in with three empty numbered slots; each item then fills its slot
//   on its own beat (rows 60, 61, 62), the item being spoken lit and the earlier ones kept. Each
//   item has a small drawing that plays once it lands: 1 a long glowing game across a small
//   board, then a tick; 2 a notebook whose lines are written in; 3 a magnifier over the rose
//   patch while the path goes past it.
//   Beats: item i lands on beats[from + i]; `from` defaults to 1 when the scene has 4+ lines (row
//   59 first), else 0. `at` overrides each item's start (seconds).
// - done: the finished card, every item in, none lit (a held picture for a later line).
// No Remotion or React here.
import { beatAt, clamp01, easeOutCubic, progress, sceneTime, stepTimes } from './steps.ts';

export const RECIPE_CARD_MODES = ['build', 'done'] as const;
export type RecipeCardMode = (typeof RECIPE_CARD_MODES)[number];

/** The three items as written on the card (item 3 on two lines). */
export const RECIPE_ITEMS = [
  { n: '1', lines: ['Test where it will really be used'] },
  { n: '2', lines: ['Write the rule down'] },
  { n: '3', lines: ['Before you panic:', 'does anything go there?'] },
] as const;

export type RecipeCardProps = {
  mode?: RecipeCardMode;
  /** Beat index of item 1 (default: 1 if the scene has 4+ lines, else 0). */
  from?: number;
  /** Explicit start of each item, scene seconds (overrides its beat). */
  at?: (number | undefined)[];
};

export type RecipeCardItem = {
  /** The item written into its slot. */
  appear: number;
  /** Highlight while it is the item being spoken. */
  lit: number;
  /** Its small drawing playing out. */
  draw: number;
};

export type RecipeCardState = {
  mode: RecipeCardMode;
  /** The faint kitchen board behind. */
  board: number;
  /** The card and its three empty numbered slots. */
  card: number;
  items: RecipeCardItem[];
};

const APPEAR = 0.5;
const DRAW = 1.8;

export function frameState(props: RecipeCardProps, t: number, beats: number[], dur: number): RecipeCardState {
  const mode: RecipeCardMode = props?.mode === 'done' ? 'done' : 'build';
  const bs = Array.isArray(beats) ? beats : [];
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);

  if (mode === 'done') {
    return { mode, board: 1, card: 1, items: RECIPE_ITEMS.map(() => ({ appear: 1, lit: 0, draw: 1 })) };
  }

  const fromRaw = props?.from;
  const from = fromRaw !== undefined && Number.isInteger(fromRaw) && fromRaw >= 0 ? fromRaw : bs.length >= 4 ? 1 : 0;
  const b0 = beatAt(bs, 0);
  const itemBeats = bs.slice(from);
  const ats = props?.at ?? [];
  // Item starts never before the card: missing beats fall back to 0.6 s apart after the card.
  const raw = stepTimes(RECIPE_ITEMS.length, itemBeats.length ? itemBeats : [b0 + (from > 0 ? 2 : 0)], ats, APPEAR, dur);
  const starts: number[] = [];
  for (const r of raw) starts.push(Math.max(r, b0 + (from > 0 ? 0.6 : 0), starts.at(-1) ?? 0));
  const cardAt = Math.max(0, Math.min(b0, starts[0]) - 0.1);
  const items = starts.map((s, i) => {
    const next = starts[i + 1];
    const on = easeOutCubic(progress(T, s - 0.1, 0.4));
    const off = next === undefined ? 0 : easeOutCubic(progress(T, next - 0.1, 0.4));
    return {
      appear: easeOutCubic(progress(T, s, APPEAR)),
      lit: clamp01(on * (1 - off)),
      draw: clamp01(progress(T, s + 0.3, DRAW)),
    };
  });
  return {
    mode,
    board: easeOutCubic(progress(T, Math.max(0, cardAt - 0.1), 0.6)),
    card: easeOutCubic(progress(T, cardAt, 0.5)),
    items,
  };
}
