// CaseVsRule: the complaint with the rule written on it (scenes 10-11).
// - rule: a fresh box and list (a new run from the start) next to Codex; on "complaint" the yellow
//   "1.5h should work" note lands, on "rule" the teal "any part can be a decimal" note is pinned to
//   it; an arrow hands both to Codex. On "rebuilt" the list gives way to the machine at once, and
//   "1 hour 30m" runs through it (✓).
// - verdict: both agents with their machines (✓); on "how" two lanes: the case alone reaches the
//   machine after two taped rows, the case with the rule reaches it straight away; on "write" the
//   closing card "Write the rule, not just the case." with the teal note pinned to it.
// Pure state: no Remotion or React.
import { beatAt, sceneTime } from './steps.ts';
import { at, ease, lin, readPieces, spinFrom } from './napkin.state.ts';

export type CaseVsRuleMode = 'rule' | 'verdict';
export type CaseVsRuleProps = { mode: CaseVsRuleMode; marksAt?: Record<string, number> };

export const READ_EACH = 0.4;

export type CaseVsRuleFrame = {
  fresh: number;
  caseNote: number;
  ruleNote: number;
  pin: number;
  handOver: number;
  crumple: number;
  machine: number;
  spin: number;
  read: number;
  ok: number;
  /** verdict: the two agents with their machines (0..1, then lifting away), the lanes, the card. */
  agents: number;
  agentsOut: number;
  lane1: number;
  lane2: number;
  lanesOut: number;
  card: number;
  cardNote: number;
};

export function frameState(props: CaseVsRuleProps, rawT: number, beats: number[], dur: number): CaseVsRuleFrame {
  const t = sceneTime(rawT, dur);
  const m = props.marksAt;
  const l0 = beatAt(beats, 0);
  const l1 = beatAt(beats, 1);
  const f: CaseVsRuleFrame = {
    fresh: 1,
    caseNote: 0,
    ruleNote: 0,
    pin: 0,
    handOver: 0,
    crumple: 0,
    machine: 0,
    spin: 0,
    read: 0,
    ok: 0,
    agents: 0,
    agentsOut: 0,
    lane1: 0,
    lane2: 0,
    lanesOut: 0,
    card: 0,
    cardNote: 0,
  };
  if (props.mode === 'rule') {
    f.fresh = ease(t, 0, 0.6);
    const comp = at(m, 'complaint', l0 + 3.2);
    const rule = at(m, 'rule', l0 + 4.4);
    f.caseNote = lin(t, comp, 0.6);
    f.ruleNote = lin(t, rule, 0.6);
    f.pin = ease(t, rule + 0.6, 0.3);
    f.handOver = ease(t, at(m, 'decimal', rule + 1.6), 0.5);
    const rebuilt = at(m, 'rebuilt', l1 + 0.4);
    f.crumple = lin(t, rebuilt - 0.05, 0.55);
    f.machine = ease(t, rebuilt + 0.35, 0.5);
    f.spin = spinFrom(t, rebuilt + 0.35, 0.35);
    f.read = readPieces(t, rebuilt + 0.9, 4, READ_EACH);
    f.ok = ease(t, rebuilt + 0.9 + 4 * READ_EACH, 0.3);
    return f;
  }
  // verdict
  f.caseNote = 1;
  f.ruleNote = 1;
  f.agents = ease(t, 0, 0.6);
  f.spin = spinFrom(t, 0, 0.3);
  const how = at(m, 'how', l1 + 0.1);
  const write = at(m, 'write', beatAt(beats, 2) + 0.1);
  // the two ✓ machines hold through line 1; the lanes draw from "how" (line 2) and stay up
  // ≥ 3.6 s, through "Write the rule"
  f.agentsOut = ease(t, how - 0.2, 0.4);
  f.lane1 = lin(t, how, 0.7);
  f.lane2 = lin(t, how + 0.3, 0.45);
  f.lanesOut = ease(t, Math.max(write + 1.3, how + 4.45), 0.4);
  const cardAt = Math.max(write + 1.3, how + 4.45) + 0.15;
  f.card = ease(t, cardAt, 0.5);
  f.cardNote = lin(t, cardAt + 0.55, 0.6);
  return f;
}

/** Scene second at which the rebuilt machine accepts "1 hour 30m" in the rule scene. */
export const ruleDoneAt = (rebuilt: number) => rebuilt + 0.9 + 4 * READ_EACH + 0.3;
