// Pure state of the friend's diet chat (rows 3-6 and 13-15).
// - ask (row 3): the friend with her phone beside a chat; she types "Make me a diet for going to
//   the gym." and sends it. Marks: [Funny, matters].
// - answer (row 4): the two options she had in mind (keto, paleo, each with a one-line gloss)
//   appear, then the usual answer lands over them, well formatted, with a plate of chicken and
//   rice and two small badges ("mechanism", "studies"); its carbs line lights. Marks: [gym, paleo, usual, carbs].
// - split (row 5): the friend and the chat go; the 7 on the left, the carbs answer on the right,
//   the same "seen most" stamp on both, then "checked?" crossed. Marks: [7, carbs, checked].
// - blur (row 6): the answer moves left; a second answer appears blurred behind a frosted pane,
//   and the title "Why AI gives you the usual answer". Marks: [other, standing].
// - books (rows 13-15): the answer back; behind it a tall stack of books "mainstream" and a thin
//   one "alternatives"; a tick; then keto and paleo come in front, equal size, and the answer
//   shrinks to one side. Marks: [written, right, agreement, personal, two].
// No Remotion or React here.
import { beatOr, bump, ease, mark, pickMode } from './usual.ts';
import { progress, sceneTime } from './steps.ts';

export const DIET_MODES = ['ask', 'answer', 'split', 'blur', 'books'] as const;
export type DietMode = (typeof DIET_MODES)[number];
export type ChatDietProps = { mode?: DietMode; marks?: number[] };

export const REQUEST = 'Make me a diet for going to the gym.';
export const ANSWER_TITLE = 'Your gym diet';
export const ANSWER_LINE = 'If you go to the gym, you need carbohydrates.';
/** Glosses from ChatGPT's long answer (14 Dec 2026), shortened as in script row 4. */
export const KETO = { name: 'keto', gloss: 'very low carb, high fat' };
export const PALEO = { name: 'paleo', gloss: 'meat, fish, fruit and veg; no grains, dairy or legumes' };
export const BADGES = ['mechanism', 'studies'] as const;
export const TITLE = 'Why AI gives you the usual answer';

export type ChatDietState = {
  friend: number;
  chat: number;
  typed: number;
  sent: number;
  /** keto/paleo cards: shown, dimmed behind the answer (0..1), in front at full size (0..1). */
  options: { opacity: number; behind: number; front: number };
  /** The answer card: shown, its carbs line lit, badges, plate; where it sits (0 = in the chat). */
  answer: { opacity: number; lit: number; badges: number; plate: number; toSplit: number; toLeft: number; toBooks: number; shrink: number };
  /** split: the 7 tile, the two stamps, "checked?". */
  split: { seven: number; stampL: number; stampR: number; checked: number };
  /** blur: the frosted pane and the title. */
  blur: { pane: number; reveal: number; title: number };
  /** books: the two stacks and the tick. */
  books: { opacity: number; lit: number; tick: number };
};

const zero = (): ChatDietState => ({
  friend: 0,
  chat: 0,
  typed: 0,
  sent: 0,
  options: { opacity: 0, behind: 0, front: 0 },
  answer: { opacity: 0, lit: 0, badges: 0, plate: 0, toSplit: 0, toLeft: 0, toBooks: 0, shrink: 0 },
  split: { seven: 0, stampL: 0, stampR: 0, checked: 0 },
  blur: { pane: 0, reveal: 0, title: 0 },
  books: { opacity: 0, lit: 0, tick: 0 },
});

export function frameState(props: ChatDietProps, t: number, beats: number[], dur: number): ChatDietState {
  const mode = pickMode(props.mode, DIET_MODES);
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const s = zero();

  if (mode === 'ask') {
    const funny = mark(m, 0, b0 + 0.2);
    const matters = Math.max(funny + 0.8, mark(m, 1, b0 + 2.2));
    s.friend = 1;
    s.chat = 1;
    s.typed = progress(T, funny, Math.max(0.6, matters - funny));
    s.sent = ease(T, matters + 0.1, 0.4);
    return s;
  }

  if (mode === 'answer') {
    const paleo = mark(m, 1, beatOr(beats, 1, b0 + 3));
    const usual = Math.max(paleo + 0.6, mark(m, 2, beatOr(beats, 2, b0 + 6)));
    const carbs = Math.max(usual + 0.6, mark(m, 3, beatOr(beats, 3, b0 + 9)));
    s.friend = 1;
    s.chat = 1;
    s.typed = 1;
    s.sent = 1;
    s.options = { opacity: ease(T, paleo - 0.2, 0.5), behind: ease(T, usual - 0.1, 0.6), front: 0 };
    s.answer = {
      ...s.answer,
      opacity: ease(T, usual - 0.1, 0.5),
      badges: ease(T, usual + 1.0, 0.5),
      plate: ease(T, usual + 0.5, 0.5),
      lit: Math.max(bump(T, carbs - 0.1, 1.6), 0.35 * ease(T, carbs + 0.6, 0.4)),
    };
    return s;
  }

  if (mode === 'split') {
    const seven = mark(m, 0, b0 + 0.6);
    const carbs = Math.max(seven + 0.4, mark(m, 1, beatOr(beats, 1, b0 + 3)));
    const checked = Math.max(carbs + 0.4, mark(m, 2, beatOr(beats, 2, b0 + 5)));
    const go = ease(T, 0, 0.8);
    s.friend = 1 - go;
    s.chat = 1 - go;
    s.typed = 1;
    s.sent = 1;
    s.options = { opacity: 1 - go, behind: 1, front: 0 };
    s.answer = { ...s.answer, opacity: 1, badges: 1, plate: 1, lit: 0.35 * (1 - go), toSplit: go };
    s.split = {
      seven: ease(T, Math.min(seven - 0.3, 0.6), 0.5),
      stampL: ease(T, seven + 0.5, 0.35),
      stampR: ease(T, carbs + 0.6, 0.35),
      checked: ease(T, checked - 0.05, 0.4),
    };
    return s;
  }

  if (mode === 'blur') {
    const other = mark(m, 0, b0 + 0.6);
    const standing = Math.max(other + 0.8, mark(m, 1, beatOr(beats, 2, b0 + 4)));
    const go = ease(T, 0, 0.8);
    s.answer = { ...s.answer, opacity: 1, badges: 1, plate: 1, toSplit: 1, toLeft: go };
    s.split = { seven: 1 - go, stampL: 1 - go, stampR: 1 - go, checked: 1 - go };
    s.blur = { pane: ease(T, other - 0.1, 0.6), reveal: ease(T, standing - 0.1, 0.8), title: ease(T, standing + 0.6, 0.6) };
    return s;
  }

  // books
  const written = mark(m, 0, b0 + 2.4);
  const right = Math.max(written + 0.6, mark(m, 1, beatOr(beats, 1, b0 + 4)));
  const agreement = Math.max(right + 0.4, mark(m, 2, beatOr(beats, 2, b0 + 6)));
  const personal = Math.max(agreement + 0.6, mark(m, 3, beatOr(beats, 3, b0 + 9)));
  const two = Math.max(personal + 0.4, mark(m, 4, b0 + 11));
  s.answer = { ...s.answer, opacity: ease(T, b0, 0.6), badges: 1, plate: 1, toBooks: 1, shrink: ease(T, personal - 0.1, 0.8) };
  s.books = {
    opacity: ease(T, written - 0.3, 0.6) * (1 - 0.6 * ease(T, personal - 0.1, 0.6)),
    lit: bump(T, written - 0.1, 1.4),
    tick: ease(T, right - 0.1, 0.35),
  };
  s.options = { opacity: ease(T, two - 0.4, 0.5), behind: 0, front: 1 };
  return s;
}
