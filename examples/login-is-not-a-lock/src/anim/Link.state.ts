// Pure state of the open link (line 5): a web address is opened, a list of transactions fills in with
// its names covered, and an empty password box is struck out.
import { beatOr, ease, lin, mark, sceneT, type MarksAt } from './kit.ts';
export type LinkProps = { marksAt?: MarksAt };
export const ROWS = 5;
export type LinkState = { address: number; rows: number[]; covered: number; password: number; strike: number };
export function frameState(props: LinkProps, t: number, beats: number[], dur: number): LinkState {
  const T = sceneT(t, dur);
  const b0 = beatOr(beats, 0, 0.3);
  const M = (n: string, d: number) => mark(props.marksAt, n, b0 + d);
  const list = M('could', 1.6);
  return {
    address: lin(T, 0, Math.max(0.6, M('link', 1.2))),
    rows: Array.from({ length: ROWS }, (_, i) => ease(T, list + i * 0.26, 0.35)),
    covered: lin(T, M('names', 3.8) - 0.1, 0.8),
    password: ease(T, M('No', 5.2) - 0.1, 0.35),
    strike: lin(T, M('No', 5.2) + 0.35, 0.4),
  };
}
