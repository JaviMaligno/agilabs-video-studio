// TwoAccounts: chapter 7b (VARIANT=with only), the two public accounts of the race. A chalk board
// with two equal columns, "OpenAI says" and "Buckmaster says". The rumour (a speech bubble and a
// small prediction-market chart that jumps) first points vaguely, then at the two generic figures
// "Alpöge & Buckmaster" ("personal collaboration"); then it clears. The left column fills with
// OpenAI's three points, the right with Buckmaster's four (a name crossed off a title page, drawn
// large in the gap, "declined"); a neutral quote card (no figure) sits BETWEEN the columns; finally
// both stay, unstamped,
// with "he hasn't seen the proof · not accusing anyone".
//
// The state is cumulative across modes: everything from earlier script rows is already drawn when
// a scene starts, and nothing from later rows shows. Pure numbers and strings (no Remotion or
// React), so `node --test` can check it. Format-free: progress values only, no pixels.
import { beatAt, clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';
import { FPS, SCENE_TRANSITION } from '../timing.ts';

export type TwoAccountsMode = 'intro' | 'rumour' | 'openai' | 'buckmaster' | 'neutral' | 'both' | 'all';

export type TwoAccountsProps = {
  mode: TwoAccountsMode | string;
  /**
   * Optional: the script rows (66-73) the scene's narration lines are, in order, when they differ
   * from the mode's default (e.g. `[66, 67, 68]` to open the rumour scene on the chapter line).
   */
  rows?: number[];
};

/** Script rows each mode narrates by default, one beat per row. */
export const MODE_ROWS: Record<TwoAccountsMode, number[]> = {
  intro: [66],
  rumour: [67, 68],
  openai: [69],
  buckmaster: [70, 71],
  neutral: [72],
  both: [73],
  all: [66, 67, 68, 69, 70, 71, 72, 73],
};

// On-screen text: matches the script's Visual column and the article.
export const TITLE = 'Two accounts';
export const HEADS = ['OpenAI says', 'Buckmaster says'] as const;
export const RUMOUR = 'Anthropic solved a major open problem?';
export const MARKET = 'prediction market';
export const PAIR = 'Alpöge & Buckmaster';
export const PERSONAL = 'personal collaboration';
/** Left column cards (one or two lines each). */
export const LEFT: readonly (readonly string[])[] = [
  ['offered to publish', 'at the same time'],
  ['offered to recognise their', 'priority on forced Euler'],
  ['nobody saw their work', 'before it was public'],
];
/** Right column cards; the third carries the title page with the crossed-off name. */
export const RIGHT: readonly (readonly string[])[] = [
  ['contacted OpenAI first'],
  ['told very little human input'],
  ['one offer: present', 'alone, Alpöge removed'],
  ['declined'],
];
export const PAGE = { kept: 'Buckmaster', crossed: 'Alpöge' } as const;
export const NEUTRAL = { who: 'Sébastien Bubeck:', lines: ['the allegations', 'are false;', 'followed', 'academic norms'] } as const;
export const FOOTNOTE = "he hasn't seen the proof · not accusing anyone";

/** An event: script row and fraction of that line at which it starts. */
type Ev = readonly [row: number, frac: number];
const EV = {
  title: [66, 0],
  titleUp: [66, 0.42],
  heads: [66, 0.55],
  bubble: [67, 0],
  chart: [67, 0.3],
  jump: [67, 0.42],
  pair: [68, 0],
  point: [68, 0.08],
  personal: [68, 0.42],
  compact: [69, 0],
  left: [
    [69, 0.18],
    [69, 0.45],
    [69, 0.74],
  ],
  right: [
    [70, 0.32],
    [70, 0.58],
    [71, 0.12],
    [71, 0.86],
  ],
  cross: [71, 0.5],
  fade: [72, 0],
  neutral: [72, 0.06],
  even: [73, 0],
  footnote: [73, 0.18],
} as const;

const resolveRows = (p: TwoAccountsProps): number[] => {
  const given = Array.isArray(p.rows) ? p.rows.filter((r) => Number.isFinite(r) && r >= 66 && r <= 73) : [];
  if (given.length) return [...given].sort((a, b) => a - b);
  return MODE_ROWS[(p.mode as TwoAccountsMode) in MODE_ROWS ? (p.mode as TwoAccountsMode) : 'all'];
};

const ordered = (beats: number[], n: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(Math.max(i ? out[i - 1] : 0, beatAt(beats, i)));
  return out;
};

const DONE = -1e9;

/**
 * The rumour note never starts before the cross-fade into its scene is over: the outgoing scene
 * still shows both columns, and the note must not sit on top of them.
 */
export const BUBBLE_AFTER = SCENE_TRANSITION / FPS;

/**
 * When each event starts in this scene: DONE for rows before the scene's first row, null for rows
 * after its last (never shown), else line start + frac x line length. A row between listed rows
 * that the scene does not narrate plays at the start of the next listed line.
 */
export const timing = (p: TwoAccountsProps, beats: number[], dur: number) => {
  const rows = resolveRows(p);
  const b = ordered(beats, rows.length);
  const d = Number.isFinite(dur) ? dur : 0;
  const ends = b.map((s, i) => (i + 1 < b.length ? b[i + 1] : Math.max(s + 1.5, d - 0.8)));
  const at = ([row, frac]: Ev): number | null => {
    if (row < rows[0]) return DONE;
    if (row > rows[rows.length - 1]) return null;
    const i = rows.indexOf(row);
    if (i < 0) return b[rows.findIndex((r) => r > row)];
    return b[i] + frac * Math.max(0, ends[i] - b[i]);
  };
  return { rows, b, at };
};

export function frameState(p: TwoAccountsProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const T = Number.isFinite(time) ? Math.min(Math.max(0, time), 1e5) : 0;
  const { at } = timing(p, beats, dur);
  const pr = (ev: Ev, len: number): number => {
    const s = at(ev);
    return s === null ? 0 : progress(t, s, len);
  };
  const ease = (ev: Ev, len: number) => easeOutCubic(pr(ev, len));
  const smooth = (x: number) => {
    const y = clamp01(x);
    return y * y * (3 - 2 * y);
  };
  const even = pr(EV.even, 1.2);
  const bubbleAt = at(EV.bubble);
  const bubble = bubbleAt === null ? 0 : easeOutCubic(progress(t, bubbleAt === DONE ? DONE : Math.max(bubbleAt, BUBBLE_AFTER), 0.45));
  return {
    T,
    /** "Two accounts": appears big in the middle, then rises to the top of the board. */
    title: ease(EV.title, 0.5),
    titleUp: smooth(pr(EV.titleUp, 0.8)),
    /** Both column frames and headers, drawn together (same weight). */
    heads: ease(EV.heads, 0.6),
    bubble,
    chart: ease(EV.chart, 0.45),
    /** The market line jumping up. */
    jump: smooth(pr(EV.jump, 0.7)),
    pair: ease(EV.pair, 0.5),
    /** Bubble tail: 0 points into the air, 1 at the two figures. */
    point: smooth(pr(EV.point, 0.7)),
    personal: ease(EV.personal, 0.4),
    /** The rumour note clears once the columns start filling. */
    compact: smooth(pr(EV.compact, 0.8)),
    /** ... and clears for the neutral card. */
    fade: smooth(pr(EV.fade, 0.5)),
    left: EV.left.map((e) => ease(e, 0.45)),
    right: EV.right.map((e) => ease(e, 0.45)),
    /** Chalk line drawn through the crossed-off name on the title page. */
    cross: pr(EV.cross, 0.5),
    neutral: ease(EV.neutral, 0.55),
    /** One equal glow on both column frames (0..1..0), neither side stamped. */
    glow: Math.sin(Math.PI * even),
    footnote: ease(EV.footnote, 0.5),
  };
}
