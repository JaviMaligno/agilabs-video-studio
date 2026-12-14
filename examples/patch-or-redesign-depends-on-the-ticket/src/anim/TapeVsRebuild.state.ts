// TapeVsRebuild: the patch against the rebuild, side by side under the box (scenes 4-5).
// - patch: on "add" a taped row "1.5h" joins the list (left); on "complaint" a second note lands
//   (right), on "row" its taped row. The box shows each complaint's input, refused then accepted.
// - rebuild: the notes leave; on "fix" the machine pops in on the right; "number", "unit" and the
//   loop arrow light as they are named. On "any", "an hour and 15 minutes" is typed in the box and
//   dropped on both: it bounces off the list (✗) and runs through the machine piece by piece (✓).
// Pure state: no Remotion or React.
import { beatAt, sceneTime } from './steps.ts';
import { at, cycle, ease, lin, readPieces, spinFrom } from './napkin.state.ts';

export type TapeVsRebuildMode = 'patch' | 'rebuild';
export type TapeVsRebuildProps = { mode: TapeVsRebuildMode; marksAt?: Record<string, number> };

/** Pieces of "an hour and 15 minutes" the machine reads, and how long each takes. */
export const HELD_OUT_PIECES = 5;
export const READ_EACH = 0.24;

export type TapeVsRebuildFrame = {
  /** Camera: 0 = the story's push on the box (the patch scene starts where the story ended),
   * 1 = pulled back and to the left, leaving the right half for the machine. */
  cam: number;
  note1: number;
  note2: number;
  notesOut: number;
  rowA: number;
  rowB: number;
  /** Which input the box shows: 0 "1.5h", 1 "2 hrs 30 mins", 2 the held-out input (rebuild). */
  boxInput: number;
  boxOk: number;
  boxBad: number;
  machine: number;
  spin: number;
  steps: number;
  loop: number;
  /** The held-out input: typed (0..1), copy falling on the list (0..1) and its ✗ (0..1), copy
   * flying to the machine (0..1), pieces read (0..5), ✓ (0..1). */
  typed: number;
  dropA: number;
  badA: number;
  dropB: number;
  read: number;
  okB: number;
  /** Copy A fading away after its ✗ (it must not stay on the list's rows). */
  outA: number;
};

export function frameState(props: TapeVsRebuildProps, rawT: number, beats: number[], dur: number): TapeVsRebuildFrame {
  const t = sceneTime(rawT, dur);
  const m = props.marksAt;
  const f: TapeVsRebuildFrame = {
    cam: 0,
    note1: 1,
    note2: 0,
    notesOut: 0,
    rowA: 0,
    rowB: 0,
    boxInput: 0,
    boxOk: 0,
    boxBad: 1,
    machine: 0,
    spin: 0,
    steps: 0,
    loop: 0,
    typed: 0,
    dropA: 0,
    badA: 0,
    dropB: 0,
    read: 0,
    okB: 0,
    outA: 0,
  };
  const l0 = beatAt(beats, 0);
  const l1 = beatAt(beats, 1);
  if (props.mode === 'patch') {
    const add = at(m, 'add', l0 + 0.9);
    const comp = at(m, 'complaint', l1 + 0.3);
    const row = at(m, 'row', l1 + 1.2);
    f.rowA = lin(t, add, 0.7);
    f.note2 = lin(t, comp, 0.6);
    f.rowB = lin(t, Math.min(row, comp + 0.35), 0.45);
    f.boxInput = t >= comp ? 1 : 0;
    const okA = ease(t, add + 0.5, 0.3);
    const okB = ease(t, row + 0.5, 0.3);
    f.boxOk = f.boxInput === 0 ? okA : okB;
    f.boxBad = f.boxInput === 0 ? 1 - okA : 1 - okB;
    return f;
  }
  // rebuild
  f.rowA = 1;
  f.rowB = 1;
  f.note2 = 1;
  // nothing moves until the cross-fade from the patch is over (0.6 s)
  f.notesOut = ease(t, 0.6, 0.6);
  f.cam = ease(t, 0.65, 0.8);
  f.boxInput = 1;
  f.boxOk = 1 - lin(t, 0.6, 0.3);
  f.boxBad = 0;
  const fix = at(m, 'fix', l0 + 0.5);
  f.machine = ease(t, fix, 0.5);
  f.spin = spinFrom(t, fix, 0.3);
  f.steps = lin(t, at(m, 'number', l0 + 2), 0.3) + lin(t, at(m, 'unit', l0 + 2.8), 0.3) + lin(t, at(m, 'again', l0 + 3.4), 0.3);
  f.loop = cycle(t, at(m, 'again', l0 + 3.4), 1.1);
  // the held-out input starts on "again", so it is accepted (✓) while "any mix works" is said
  const start = Math.min(at(m, 'any', l1 + 0.4) - 0.35, at(m, 'again', l0 + 3.4) - 0.2);
  f.boxInput = t >= start ? 2 : 1;
  f.typed = lin(t, start, 0.5);
  const drop = start + 0.5;
  f.dropA = lin(t, drop, 0.65);
  f.badA = ease(t, drop + 0.65, 0.25);
  f.dropB = lin(t, drop, 0.55);
  f.read = readPieces(t, drop + 0.55, HELD_OUT_PIECES, READ_EACH);
  f.okB = ease(t, drop + 0.55 + HELD_OUT_PIECES * READ_EACH, 0.3);
  f.outA = lin(t, drop + 1.4, 0.4);
  return f;
}

/** Scene second at which "an hour and 15 minutes" is accepted by the machine. */
export const rebuildDoneAt = (any: number, again: number) => Math.min(any - 0.35, again - 0.2) + 0.5 + 0.55 + HELD_OUT_PIECES * READ_EACH + 0.3;
