// Pure state of the chat (lines 7-8). `answers`: two requests and their answers, then an empty bubble.
// `type`: the question is typed into that same bubble.
import { beatOr, ease, lin, mark, sceneT, type MarksAt } from './kit.ts';
export type ChatProps = { mode: 'answers' | 'type'; marksAt?: MarksAt };
export type ChatState = { bubbles: number[]; empty: number; typed: number };
export function frameState(props: ChatProps, t: number, beats: number[], dur: number): ChatState {
  const T = sceneT(t, dur);
  const b0 = beatOr(beats, 0, 0.3);
  const M = (n: string, d: number, min = 0) => Math.max(min, mark(props.marksAt, n, b0 + d));
  if (props.mode === 'type') return { bubbles: [1, 1, 1, 1], empty: 1, typed: lin(T, M('can', 1, 0.65), 2) };
  const a = M('answers', 0.5);
  return { bubbles: [0, a, a + 0.55, a + 1.0].map((at) => ease(T, at, 0.35)), empty: ease(T, M('forgot', 3.2) - 0.2, 0.4), typed: 0 };
}
