// ListGrows: the LinkedIn post, then the box, its list of accepted answers and the complaints
// (scenes 1-3).
// - post (cold open): the captured post fills the stage from frame 0, the marker already sweeping
//   over "AI coding agents are very poor at taking a step back"; then "Agents patch the single case
//   instead." is marked. A slow push keeps the card moving.
// - hook: from frame 0 a complaint note is already in the air; it slaps on, a taped row "1.5h" is
//   added; a second note ("10 mins"), a second taped row. Under it, "fix the cause ? patch" with the
//   "?" pulsing; each side pulses as it is spoken. No machine, no verdict.
// - story: the question fades, the taped rows peel off (the story starts again), the camera moves
//   to the box: "2h 30m" is typed and accepted; then "1.5h" is typed, refused, and the complaint
//   lands again, bigger.
// Pure state: no Remotion or React.
import { beatAt, clamp01, sceneTime } from './steps.ts';
import { at, breathe, ease, lin, pulse } from './napkin.state.ts';

export type ListGrowsMode = 'hook' | 'post' | 'story';
export type ListGrowsProps = { mode: ListGrowsMode; marksAt?: Record<string, number> };

export type ListGrowsFrame = {
  /** Complaint notes (0..1 flight → landed) and the taped rows they add (0..1). */
  note1: number;
  row1: number;
  note2: number;
  row2: number;
  /** The "fix the cause ? patch" chips: on, the "?" pulse, each side lit. */
  chips: number;
  qPulse: number;
  causeHi: number;
  patchHi: number;
  /** A short pop on each chip as the voice names it (0..1..0). */
  causePulse: number;
  patchPulse: number;
  /** The post card (0..1 in), its slow push (0..1) and its two marked passages. */
  post: number;
  push: number;
  hiStep: number;
  hiPatch: number;
  /** Story: the hook's accepted "2h 30m" still in the box (1) until it is cleared to start again. */
  held: number;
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
    note1: 0,
    row1: 0,
    note2: 0,
    row2: 0,
    chips: 0,
    qPulse: 1,
    causeHi: 0,
    patchHi: 0,
    causePulse: 0,
    patchPulse: 0,
    post: 0,
    push: 0,
    hiStep: 0,
    hiPatch: 0,
    held: 0,
    zoom: 0,
    type1: 0,
    ok1: 0,
    type2: 0,
    bad2: 0,
    bigNote: 0,
  };
  if (props.mode === 'hook') {
    // frame 0: the complaint has landed, its row sits in its slot and the tape is going on
    f.note1 = 1;
    f.row1 = lin(t, -0.6, 0.75);
    const n2 = Math.max(1.6, Math.min(2.2, beatAt(beats, 1) - 0.6));
    f.note2 = lin(t, n2, 0.7);
    f.row2 = lin(t, n2 + 0.85, 0.6);
    f.chips = 1;
    f.qPulse = breathe(t, 0.9, 0.12);
    const l1 = beatAt(beats, 1);
    // both options lit from frame 0; each pulses as it is named
    f.causeHi = 1;
    f.patchHi = 1;
    f.causePulse = pulse(t, at(m, 'cause', l1 + 1.2), 0.5);
    f.patchPulse = pulse(t, at(m, 'patch', l1 + 2.4), 0.5);
    return f;
  }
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
  // story: starts where the hook ends (rows taped, notes on, the question up)
  const peel = lin(t, 0.65, 0.5);
  f.note1 = 1 - peel;
  f.note2 = 1 - peel;
  f.row1 = 1 - peel;
  f.row2 = 1 - peel;
  // nothing moves until the cross-fade from the hook is over (0.6 s), so it never shows double
  f.chips = 1 - lin(t, 0.6, 0.4);
  // the box keeps the hook's "2h 30m ✓" until the patches peel off, then clears to be typed again
  f.held = t < 0.9 ? 1 : 0;
  f.causeHi = 1;
  f.patchHi = 1;
  f.qPulse = 1;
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
