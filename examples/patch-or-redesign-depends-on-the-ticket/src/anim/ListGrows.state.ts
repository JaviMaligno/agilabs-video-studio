// ListGrows: the LinkedIn post, then the box, its list of accepted answers and the complaint
// (scenes 1 and 3).
// - post (cold open): the captured post fills the stage from frame 0, the marker already sweeping
//   over "AI coding agents are very poor at taking a step back"; then "Agents patch the single case
//   instead." is marked. A slow push keeps the card moving.
// - story (a new picture, dip from the world): the empty box and its list; the camera moves to the
//   box: "2h 30m" is typed and accepted; then "1.5h" is typed, refused, and the complaint lands,
//   big.
// Pure state: no Remotion or React.
import { beatAt, clamp01, sceneTime } from './steps.ts';
import { at, ease, lin } from './napkin.state.ts';

export type ListGrowsMode = 'post' | 'story';
export type ListGrowsProps = { mode: ListGrowsMode; marksAt?: Record<string, number> };

export type ListGrowsFrame = {
  /** The post card (0..1 in), its slow push (0..1) and its two marked passages. */
  post: number;
  push: number;
  hiStep: number;
  hiPatch: number;
  /** Story: camera push on the box (0..1); typing progress of "2h 30m" and of "1.5h" (0..1). */
  zoom: number;
  type1: number;
  ok1: number;
  type2: number;
  bad2: number;
  /** Story: the big complaint note landing (0..1). */
  bigNote: number;
};

export function frameState(props: ListGrowsProps, rawT: number, beats: number[], dur: number): ListGrowsFrame {
  const t = sceneTime(rawT, dur);
  const m = props.marksAt;
  const f: ListGrowsFrame = {
    post: 0,
    push: 0,
    hiStep: 0,
    hiPatch: 0,
    zoom: 0,
    type1: 0,
    ok1: 0,
    type2: 0,
    bad2: 0,
    bigNote: 0,
  };
  if (props.mode === 'post') {
    // cold open: the card is already up and the marker already moving on frame 0
    f.post = 1;
    f.push = clamp01(t / Math.max(1, dur));
    f.hiStep = lin(t, -0.3, 2);
    // the second passage right after the first, by 2.8 s at the latest (it may lead the voice), so
    // it stays fully marked ≥5 s before the dip
    f.hiPatch = lin(t, Math.max(1.9, Math.min(2.8, at(m, 'patching', beatAt(beats, 0) + 2.4))), 0.9);
    return f;
  }
  // story: a new picture after the dip; the box starts empty and the camera waits for the dip
  // (0.6 s) to clear
  f.zoom = ease(t, Math.max(0.9, at(m, 'box', beatAt(beats, 0) + 0.5)), 0.8);
  const typeAt = at(m, 'type', beatAt(beats, 0) + 2);
  f.type1 = lin(t, typeAt, 0.6);
  f.ok1 = ease(t, typeAt + 0.7, 0.3);
  const comp = at(m, 'complains', beatAt(beats, 1) + 0.6);
  f.type2 = lin(t, comp + 0.1, 0.45);
  f.bad2 = ease(t, comp + 0.65, 0.3);
  f.bigNote = lin(t, comp + 0.35, 0.6);
  f.ok1 = clamp01(f.ok1 * (1 - f.type2 * 4));
  return f;
}
