// Lab: the two agents, Claude (left) and Codex (right), each with its own list (scenes 6-9). One
// picture across the scenes: the case, the checks and the twist continue each other.
// - setup: two dim, unnamed silhouettes hold the agents' places from frame 0; each robot lights up
//   (with its name and model) as the voice names it, then its list comes in under it.
// - case: on "complaints" a "1.5h should work" note lands on both lists; on "patched" Codex's list
//   gets a taped row; on "rebuilt" Claude's list crumples and the machine takes its place, already
//   reading "1.5h" (✓) while Codex's taped list stays.
// - green: the camera moves onto Codex (focus 0 → 1; Claude's side fades): the box appears, a green
//   ✓ pops beside each row on "checks", "tests: all pass" on "fine"; on "rejected" "1 hour 30m" is
//   typed; on "like" it drops on the list and bounces with a ✗, the ✓ column stays green.
// - twist: the camera pulls back (focus 1 → 0), Claude's machine idles dimmed; on "complaints" two
//   more notes land, each adding a taped row; on "rebuilt" Codex's taped list crumples, the machine
//   takes its place and reads "1 hour 30m" (✓).
// Pure state: no Remotion or React.
import { beatAt, sceneTime } from './steps.ts';
import { at, ease, lin, readPieces, spinFrom } from './napkin.state.ts';

export type LabMode = 'setup' | 'case' | 'green' | 'twist';
export type LabProps = { mode: LabMode; marksAt?: Record<string, number> };

export const READ_EACH = 0.4;
/** Rows of Codex's list that carry a ✓ in the green scene (the three shapes and the taped "1.5h"). */
export const CHECK_ROWS = 4;

export type LabFrame = {
  claude: number;
  codex: number;
  /** Setup: the dim silhouettes holding each agent's place until it is named (0..1). */
  claudeSpot: number;
  codexSpot: number;
  claudeDim: number;
  /** Camera on Codex (0 = both agents side by side, 1 = Codex's list big, with the box). */
  focus: number;
  /** Claude's side: list on (0..1), its note, list crumpling (0..1), machine (0..1), spin, pieces of
   * "1.5h" read (0..2) and ✓. */
  claudeList: number;
  claudeNote: number;
  claudeCrumple: number;
  claudeMachine: number;
  claudeSpin: number;
  claudeRead: number;
  claudeOk: number;
  /** Codex's side: list, notes (the case, then two more), taped rows, crumple, machine, "1 hour 30m". */
  codexList: number;
  codexNote: number;
  codexNote2: number;
  codexNote3: number;
  /** The two twist notes fading away as the list crumples (0..1). */
  codexNotesOut: number;
  rowA: number;
  rowB: number;
  rowC: number;
  codexCrumple: number;
  codexMachine: number;
  codexSpin: number;
  codexRead: number;
  codexOk: number;
  /** Green: one ✓ per row, "tests: all pass", "1 hour 30m" typed, dropped and refused. */
  checks: number[];
  allPass: number;
  typed: number;
  drop: number;
  bad: number;
  /** The refused "1 hour 30m" fading away after its ✗, so it never sits on the rows. */
  out: number;
};

export function frameState(props: LabProps, rawT: number, beats: number[], dur: number): LabFrame {
  const t = sceneTime(rawT, dur);
  const m = props.marksAt;
  const l0 = beatAt(beats, 0);
  const f: LabFrame = {
    claude: 1,
    codex: 1,
    claudeSpot: 0,
    codexSpot: 0,
    claudeDim: 0,
    focus: 0,
    claudeList: 1,
    claudeNote: 0,
    claudeCrumple: 0,
    claudeMachine: 0,
    claudeSpin: 0,
    claudeRead: 0,
    claudeOk: 0,
    codexList: 1,
    codexNote: 0,
    codexNote2: 0,
    codexNote3: 0,
    codexNotesOut: 0,
    rowA: 0,
    rowB: 0,
    rowC: 0,
    codexCrumple: 0,
    codexMachine: 0,
    codexSpin: 0,
    codexRead: 0,
    codexOk: 0,
    checks: Array.from({ length: CHECK_ROWS }, () => 0),
    allPass: 0,
    typed: 0,
    drop: 0,
    bad: 0,
    out: 0,
  };
  if (props.mode === 'setup') {
    const c1 = at(m, 'claude', l0 + 1.8);
    const c2 = at(m, 'codex', l0 + 2.6);
    // each agent lights up on its name (Cartesia word timestamps), never before
    f.claude = ease(t, c1 - 0.1, 0.4);
    f.codex = ease(t, c2 - 0.1, 0.4);
    const spots = ease(t, 0, 0.4);
    f.claudeSpot = spots * (1 - f.claude);
    f.codexSpot = spots * (1 - f.codex);
    f.claudeList = ease(t, c1 + 0.25, 0.5);
    f.codexList = ease(t, c2 + 0.25, 0.5);
    return f;
  }
  // Claude's side after the case: its machine, having read "1.5h"
  const claudeDone = (spinStart: number) => {
    f.claudeList = 0;
    f.claudeCrumple = 1;
    f.claudeMachine = 1;
    f.claudeSpin = spinFrom(t, spinStart, 0.35);
    f.claudeRead = 2;
    f.claudeOk = 1;
  };
  if (props.mode === 'case') {
    const comp = at(m, 'complaints', l0 + 0.4);
    f.claudeNote = lin(t, comp, 0.6);
    f.codexNote = lin(t, comp + 0.2, 0.6);
    const patched = at(m, 'patched', l0 + 4.5);
    f.rowA = lin(t, patched - 0.1, 0.7);
    const rebuilt = at(m, 'rebuilt', beatAt(beats, 2) + 0.3);
    f.claudeCrumple = lin(t, rebuilt - 0.05, 0.6);
    f.claudeList = f.claudeCrumple >= 1 ? 0 : 1;
    f.claudeNote = Math.min(f.claudeNote, 1 - lin(t, rebuilt - 0.05, 0.4));
    f.claudeMachine = ease(t, rebuilt + 0.45, 0.5);
    f.claudeSpin = spinFrom(t, rebuilt + 0.45, 0.35);
    f.claudeRead = readPieces(t, rebuilt + 1.0, 2, READ_EACH);
    f.claudeOk = ease(t, rebuilt + 1.0 + 2 * READ_EACH, 0.3);
    return f;
  }
  f.rowA = 1;
  if (props.mode === 'green') {
    claudeDone(-30);
    f.focus = ease(t, 0.6, 0.8);
    const c = at(m, 'checks', l0 + 1.4);
    f.checks = f.checks.map((_, i) => ease(t, c + 0.16 * i, 0.25));
    f.allPass = ease(t, at(m, 'fine', l0 + 3), 0.4);
    const rej = at(m, 'rejected', l0 + 4.4);
    const like = Math.max(rej + 0.4, at(m, 'like', l0 + 5.6));
    f.typed = lin(t, rej, 0.5);
    f.drop = lin(t, like - 0.15, 0.6);
    f.bad = ease(t, like + 0.45, 0.25);
    f.out = lin(t, like + 1.0, 0.4);
    return f;
  }
  // twist: starts where green ended (focus 1, ✓ column, the refused input), pulls back
  claudeDone(-40);
  f.claudeDim = ease(t, 0.6, 0.6);
  f.focus = 1 - ease(t, 0.6, 0.8);
  f.checks = f.checks.map(() => 1);
  f.allPass = 1;
  f.typed = 1;
  f.drop = 1;
  f.bad = 1;
  f.out = 1;
  const l1 = beatAt(beats, 1);
  const comp = at(m, 'complaints', l1 + 0.9);
  f.codexNote2 = lin(t, comp - 0.35, 0.5);
  f.rowB = lin(t, comp + 0.3, 0.45);
  f.codexNote3 = lin(t, comp + 0.4, 0.45);
  f.rowC = lin(t, comp + 1.0, 0.45);
  const rebuilt = at(m, 'rebuilt', l1 + 2.6);
  f.codexCrumple = lin(t, rebuilt - 0.05, 0.6);
  f.codexNotesOut = lin(t, rebuilt - 0.05, 0.35);
  f.codexMachine = ease(t, rebuilt + 0.45, 0.5);
  f.codexSpin = spinFrom(t, rebuilt + 0.45, 0.35);
  f.codexRead = readPieces(t, rebuilt + 1.0, 4, READ_EACH);
  f.codexOk = ease(t, rebuilt + 1.0 + 4 * READ_EACH, 0.3);
  return f;
}

/** Scene second at which Codex's machine accepts "1 hour 30m" in the twist. */
export const twistDoneAt = (rebuilt: number) => rebuilt + 1.0 + 4 * READ_EACH + 0.3;
