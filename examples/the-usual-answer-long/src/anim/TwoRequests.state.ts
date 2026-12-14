// Pure state of the two ways to ask (rows 18-19, 25, 30, 31).
// - ways (rows 18-19): left, the friend, a crystal ball "oracle" and the short request; right, a
//   toolbox "tool", the narrator with his laptop and the long request typed out, its key phrases
//   lit on "want" and "proof". Marks: [oracle, ask, tool, want, proof].
// - compare (row 25): short and long side by side; under the long one "what you want + what
//   counts as proof". Marks: [nutrition, want].
// - heard (row 30): a chat with "I've read that keto hurts performance in long sets. Is that
//   true? Look it up." and the AI going to search. Marks: [say, Look, finds].
// - scroll (row 31): the long request scrolling, again and again, chat after chat. Marks: [typing, Nobody].
// No Remotion or React here.
import { beatOr, ease, mark, pickMode } from './usual.ts';
import { progress, sceneTime } from './steps.ts';

export const REQ_MODES = ['ways', 'compare', 'heard', 'scroll'] as const;
export type ReqMode = (typeof REQ_MODES)[number];
export type TwoRequestsProps = { mode?: ReqMode; marks?: number[] };

export const SHORT = 'Make me a diet for going to the gym.';
/** The long request as sent in ChatGPT on 14 Dec 2026 (screenshot 2), verbatim. */
export const LONG =
  "I'm torn between a keto diet and a paleo one. I do strength training three days a week and want to lose fat without losing muscle. Look for recent reviews and studies on each for this goal. For each claim, tell me what kind of evidence is behind it (clinical trial, observational study or expert opinion) and point out where there's no agreement. Then compare them and, with whichever fits best, make me a two-week plan.";
/** Phrases lit on "want" (first two) and on "proof" (last two). */
export const KEYS = ['strength training three days a week', 'lose fat without losing muscle', 'what kind of evidence', "where there's no agreement"] as const;
export const HEARD = "I've read that keto hurts performance in long sets. Is that true? Look it up.";

export type TwoRequestsState = {
  left: number;
  oracle: number;
  short: number;
  right: number;
  tool: number;
  typed: number;
  keys: number[];
  under: number;
  heard: { chat: number; bubble: number; search: number; found: number };
  scroll: { box: number; y: number; chats: number };
};

const zero = (): TwoRequestsState => ({
  left: 0,
  oracle: 0,
  short: 0,
  right: 0,
  tool: 0,
  typed: 0,
  keys: [0, 0, 0, 0],
  under: 0,
  heard: { chat: 0, bubble: 0, search: 0, found: 0 },
  scroll: { box: 0, y: 0, chats: 0 },
});

export function frameState(props: TwoRequestsProps, t: number, beats: number[], dur: number): TwoRequestsState {
  const mode = pickMode(props.mode, REQ_MODES);
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const s = zero();

  if (mode === 'ways') {
    const oracle = mark(m, 0, b0 + 3);
    const ask = Math.max(oracle + 0.4, mark(m, 1, oracle + 1));
    const tool = Math.max(ask + 0.6, mark(m, 2, beatOr(beats, 1, ask + 3) + 1.8));
    const want = Math.max(tool + 0.6, mark(m, 3, beatOr(beats, 2, tool + 2) + 0.8));
    const proof = Math.max(want + 0.6, mark(m, 4, want + 2));
    s.left = ease(T, b0, 0.5);
    s.oracle = ease(T, oracle - 0.2, 0.5);
    s.short = ease(T, ask - 0.1, 0.4);
    s.right = ease(T, tool - 0.6, 0.5);
    s.tool = ease(T, tool - 0.2, 0.4);
    s.typed = progress(T, tool, Math.max(1.5, proof - tool - 0.4));
    s.keys = [ease(T, want, 0.3), ease(T, want + 0.25, 0.3), ease(T, proof, 0.3), ease(T, proof + 0.25, 0.3)];
    return s;
  }

  if (mode === 'compare') {
    const want = mark(m, 1, b0 + 3);
    s.left = 1;
    s.short = 1;
    s.right = 1;
    s.typed = 1;
    s.keys = [1, 1, 1, 1].map(() => ease(T, want - 0.2, 0.4));
    s.under = ease(T, want - 0.1, 0.5);
    return s;
  }

  if (mode === 'heard') {
    const say = mark(m, 0, b0 + 1.6);
    const look = Math.max(say + 0.6, mark(m, 1, b0 + 4));
    const finds = Math.max(look + 0.8, mark(m, 2, b0 + 7));
    s.heard = { chat: ease(T, 0, 0.5), bubble: progress(T, say - 0.2, Math.max(0.8, look - say + 1)), search: ease(T, look + 1.2, 0.4), found: ease(T, finds - 0.1, 0.5) };
    return s;
  }

  // scroll
  const nobody = mark(m, 1, b0 + 2.6);
  s.scroll = { box: ease(T, 0, 0.5), y: Math.max(0, (Number.isFinite(T) && T < 1e6 ? T : dur) - 0.3) * 120, chats: ease(T, nobody - 0.4, 0.5) };
  return s;
}
