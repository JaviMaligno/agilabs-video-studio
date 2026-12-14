// Pure state of the random-number chat (rows 1, 2 and 37).
// - ask (cold open, row 1): the chat with "Pick a random number between 1 and 10." on frame 0;
//   the answer "7." pops on the spoken "7". Marks: [7].
// - pile (row 2): the chat shrinks into one tile of a wall of small chats, every answer a 7;
//   the tiles fill in and a counter climbs to 900/900. Marks: [nine, 900, All].
// - return (row 37): one small 7 on the left, the friend with a magnifier on the right; "most
//   likely" under the 7, "the check: your part" under her. Marks: [7, likely, check].
// No Remotion or React here.
import { beatOr, bump, ease, mark, pickMode } from './usual.ts';
import { progress, sceneTime } from './steps.ts';

export const SEVEN_MODES = ['ask', 'pile', 'return'] as const;
export type SevenMode = (typeof SEVEN_MODES)[number];
export type ChatSevenProps = { mode?: SevenMode; marks?: number[] };

export const QUESTION = 'Pick a random number between 1 and 10.';
export const ANSWER = '7.';
export const TOTAL = 900;
export const PILE_NOTE = '5 Claude + 4 GPT models, 100 times each';
/** Tiles in the wall (a picture of the 900 answers, not one per answer). */
export const COLS = 12;
export const ROWS = 5;

export type ChatSevenState = {
  /** The single chat window: shown, shrink into the first tile (0..1). */
  chat: { opacity: number; shrink: number };
  /** The answer bubble in the window. */
  answer: { pop: number; lit: number };
  /** Wall: fraction of tiles shown (0..1), the count shown, the note. */
  wall: { fill: number; count: number; counter: number; note: number; done: number };
  /** return: the small 7, the friend, the two labels. */
  back: { seven: number; friend: number; likely: number; check: number };
};

const none = (): ChatSevenState => ({
  chat: { opacity: 0, shrink: 0 },
  answer: { pop: 0, lit: 0 },
  wall: { fill: 0, count: 0, counter: 0, note: 0, done: 0 },
  back: { seven: 0, friend: 0, likely: 0, check: 0 },
});

export function frameState(props: ChatSevenProps, t: number, beats: number[], dur: number): ChatSevenState {
  const mode = pickMode(props.mode, SEVEN_MODES);
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const s = none();

  if (mode === 'ask') {
    const seven = mark(m, 0, b0 + 3.4);
    s.chat.opacity = 1;
    s.answer = { pop: ease(T, seven - 0.05, 0.3), lit: bump(T, seven - 0.05, 1.2) };
    return s;
  }

  if (mode === 'pile') {
    const nine = mark(m, 0, b0 + 0.8);
    const n900 = Math.max(nine + 0.3, mark(m, 1, b0 + 1.6));
    const all = Math.max(n900 + 0.8, mark(m, 2, b0 + 3.2));
    const shrink = ease(T, 0, 0.8);
    s.chat = { opacity: 1 - ease(T, 0.6, 0.3), shrink };
    s.answer = { pop: 1, lit: 0 };
    const fill = progress(T, Math.min(nine, 0.8), Math.max(0.6, all - Math.min(nine, 0.8)));
    const counter = progress(T, n900 - 0.1, Math.max(0.5, all - n900));
    s.wall = {
      fill,
      count: Math.round(TOTAL * counter),
      counter: ease(T, n900 - 0.3, 0.3),
      note: ease(T, nine, 0.4),
      done: bump(T, all - 0.05, 1.2),
    };
    return s;
  }

  // return
  const seven = mark(m, 0, b0 + 0.4);
  const likely = Math.max(seven + 0.4, mark(m, 1, b0 + 3));
  const check = Math.max(likely + 0.4, mark(m, 2, b0 + 6));
  s.back = {
    seven: ease(T, Math.min(seven - 0.2, b0), 0.5),
    friend: ease(T, b0 + 0.3, 0.5),
    likely: ease(T, likely - 0.1, 0.4),
    check: ease(T, check - 0.1, 0.4),
  };
  return s;
}
