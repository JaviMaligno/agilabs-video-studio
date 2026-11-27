// Pure state of the three ways an AI gets a world model: chapter 1 (script rows 10-14).
// Three tiles fill the stage; each row is one mode, and each mode starts from the finished picture
// of the one before, so consecutive scenes advance one picture at a time:
// - tiles   (row 10, "three ways"): three empty numbered tiles come in, one after the other.
// - watch   (row 11): tile 1 "learns by watching": a little world in a film frame slides on to its
//   next frame, step by step; chip "e.g. Genie 3".
// - text    (row 12): tile 2 "picks it up from move lists": a stream of moves flows into a robot
//   head, and a faint Othello board forms in its glass dome; chip "Li et al. 2023 · Othello".
// - blurry  (row 13): tile 2 again: the moves turn into scraps of text (everything it read), the
//   board in the dome becomes a chess board and goes blurry, and the illegal cross flashes on it.
// - written (row 14): tile 3 "writes the rules down": the kitchen notebook, its exact lines
//   written in; chip "DeepMind · Code World Models (2025)"; the tag "the rulebook"; then tile 3
//   lights and the other two dim.
// Steps per mode (explicit `at[i]`, scene seconds, overrides the default; the integrator sets
// them with `atMarks`):
//   tiles   [tile 1, tile 2, tile 3]
//   watch   [header, slide, chip]
//   text    [header, stream, board, chip]
//   blurry  [blur, cross]
//   written [header, write, chip, tag, light]
// Every field below except `mode` is progress in [0, 1]. No Remotion or React here.
import { beatAt, clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';

export const WORLD_MODEL_KINDS_MODES = ['tiles', 'watch', 'text', 'blurry', 'written'] as const;
export type WorldModelKindsMode = (typeof WORLD_MODEL_KINDS_MODES)[number];

/** Header of each tile, as written on screen. */
export const KIND_HEADERS = ['learns by watching', 'picks it up from move lists', 'writes the rules down'] as const;
/** Source chip of each tile. */
export const KIND_CHIPS = ['e.g. Genie 3', 'Li et al. 2023 · Othello', 'DeepMind · Code World Models (2025)'] as const;

export type WorldModelKindsProps = {
  mode?: WorldModelKindsMode;
  /** Explicit start of each step of the mode, scene seconds (see the list above). */
  at?: (number | undefined)[];
};

export type KindTile = {
  /** The empty tile and its number. */
  frame: number;
  /** Its header and picture. */
  header: number;
  /** Its source chip. */
  chip: number;
  /** Accent border while it is the tile being spoken. */
  focus: number;
  /** Dimmed (row 14: the other two, once tile 3 lights). */
  dim: number;
};

export type WorldModelKindsState = {
  mode: WorldModelKindsMode;
  tiles: [KindTile, KindTile, KindTile];
  /** Tile 1: how far the world has slid on (0 = first frame, 1 = the last one). */
  slide: number;
  /** Tile 2: how far the stream of moves has flowed (also how many have gone in). */
  stream: number;
  /** Tile 2: the faint board formed inside the head. */
  board: number;
  /** Tile 2 (row 13): blur of the board, and the moves turned into scraps of text. */
  blur: number;
  /** Tile 2 (row 13): the illegal cross, in. */
  cross: number;
  /** Tile 2 (row 13): the cross's flash (pulses, back to 0 at rest). */
  flash: number;
  /** Tile 3: how much of its exact lines are written. */
  write: number;
  /** Tile 3: the tag "the rulebook". */
  tag: number;
  /** Tile 3: lit (the one you can check). */
  light: number;
};

const IN = 0.5;
const ORDER: Record<WorldModelKindsMode, number> = { tiles: 0, watch: 1, text: 2, blurry: 3, written: 4 };

const finiteOr = (x: number | undefined, d: number): number => (x !== undefined && Number.isFinite(x) ? x : d);

/** Step starts: `at[i]` if given, else the default; each fitted into the scene, never before the previous one. */
const starts = (defs: number[], lens: number[], at: (number | undefined)[] | undefined, dur: number): number[] => {
  const out: number[] = [];
  defs.forEach((d, i) => {
    const raw = finiteOr(Array.isArray(at) ? at[i] : undefined, d);
    out.push(Math.max(fit(raw, lens[i], dur), out.at(-1) ?? 0));
  });
  return out;
};

const tile = (frame: number, header: number, chip: number, focus = 0, dim = 0): KindTile => ({
  frame: clamp01(frame),
  header: clamp01(header),
  chip: clamp01(chip),
  focus: clamp01(focus),
  dim: clamp01(dim),
});

export function frameState(props: WorldModelKindsProps, t: number, beats: number[], dur: number): WorldModelKindsState {
  const mode: WorldModelKindsMode = (WORLD_MODEL_KINDS_MODES as readonly string[]).includes(props?.mode as string) ? (props.mode as WorldModelKindsMode) : 'tiles';
  const bs = Array.isArray(beats) ? beats : [];
  const D = Number.isFinite(dur) && dur > 0 ? dur : 0;
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const b0 = Math.min(beatAt(bs, 0), D);
  const span = Math.max(0, D - b0);
  const at = props?.at;
  const ord = ORDER[mode];
  const e = (s: number, len: number) => easeOutCubic(progress(T, s, len));

  // Finished pictures of earlier modes.
  const done = (m: WorldModelKindsMode) => (ord > ORDER[m] ? 1 : 0);
  const st: WorldModelKindsState = {
    mode,
    tiles: [
      tile(done('tiles'), done('watch'), done('watch')),
      tile(done('tiles'), done('text'), done('text')),
      tile(done('tiles'), done('written'), done('written')),
    ],
    slide: done('watch'),
    stream: done('text'),
    board: done('text'),
    blur: done('blurry'),
    cross: done('blurry'),
    flash: 0,
    write: done('written'),
    tag: done('written'),
    light: done('written'),
  };

  if (mode === 'tiles') {
    const s = starts([b0, b0 + 0.3, b0 + 0.6], [IN, IN, IN], at, D);
    st.tiles = [tile(e(s[0], IN), 0, 0), tile(e(s[1], IN), 0, 0), tile(e(s[2], IN), 0, 0)];
  } else if (mode === 'watch') {
    const slideLen = Math.max(1.2, Math.min(4.5, span - 1.4));
    const s = starts([b0, b0 + 0.7, b0 + 0.45 * span], [IN, slideLen, 0.4], at, D);
    const focus = e(s[0] - 0.1, 0.4);
    st.tiles[0] = tile(1, e(s[0], 0.6), e(s[2], 0.4), focus);
    st.slide = clamp01(progress(T, s[1], slideLen));
  } else if (mode === 'text') {
    const streamLen = Math.max(1.5, Math.min(6, span * 0.75));
    const s = starts([b0, b0 + 0.5, b0 + 0.3 * span, b0 + 0.55 * span], [IN, streamLen, 2.2, 0.4], at, D);
    st.tiles[1] = tile(1, e(s[0], 0.6), e(s[3], 0.4), e(s[0] - 0.1, 0.4));
    st.stream = clamp01(progress(T, s[1], streamLen));
    st.board = clamp01(progress(T, s[2], 2.2));
  } else if (mode === 'blurry') {
    const s = starts([b0 + 0.3 * span, b0 + 0.6 * span], [1.4, 1.6], at, D);
    st.tiles[1] = tile(1, 1, 1, 1);
    st.blur = e(s[0], 1.4);
    st.cross = e(s[1], 0.35);
    // Two quick pulses after the cross lands, then rest.
    const k = progress(T, s[1], 1.6);
    st.flash = k > 0 && k < 1 ? clamp01(Math.sin(k * Math.PI * 2) ** 2 * (1 - k)) : 0;
  } else {
    const writeLen = Math.max(1.2, Math.min(3, span * 0.4));
    const s = starts([b0, b0 + 0.6, b0 + 0.35 * span, b0 + 0.55 * span, b0 + 0.75 * span], [IN, writeLen, 0.4, 0.4, 0.8], at, D);
    const light = e(s[4], 0.8);
    st.light = light;
    st.tiles = [tile(1, 1, 1, 0, light), tile(1, 1, 1, 0, light), tile(1, e(s[0], 0.6), e(s[2], 0.4), e(s[0] - 0.1, 0.4))];
    st.write = clamp01(progress(T, s[1], writeLen));
    st.tag = e(s[3], 0.4);
  }
  return st;
}
