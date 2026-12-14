// Pure state of "argue once" (rows 32-36).
// - write (row 32): a note card "your rules" being written. Marks: [argue, write].
// - path (row 33): the ChatGPT settings path as a breadcrumb, "Settings › Personalization ›
//   Custom instructions" (checked 14 Dec 2026), then "Claude · Gemini: same kind of thing", then
//   "no engineering needed". Marks: [Settings, custom, Claude, engineering].
// - text (row 34): the whole instruction, built line by line and held to be read; "Also in the
//   description." Marks: [Something, Pause].
// - lock (row 35): the card drops into "Custom instructions"; a new chat opens with a small
//   "your rules" badge. Marks: [Paste, every].
// - loop (row 36): a loop arrow around the chat: going round again. Marks: [always, round, rethinking].
// No Remotion or React here.
import { beatOr, bump, ease, mark, pickMode } from './usual.ts';
import { progress, sceneTime } from './steps.ts';

export const RULE_MODES = ['write', 'path', 'text', 'lock', 'loop'] as const;
export type RuleMode = (typeof RULE_MODES)[number];
export type SaveRulesProps = { mode?: RuleMode; marks?: number[] };

export const CRUMBS = ['Settings', 'Personalization', 'Custom instructions'] as const;
/** The instruction from "What AI makes you learn", verbatim. */
export const RULES =
  "When I ask about health, nutrition or any topic where there's debate, don't just give me the mainstream recommendation. Tell me what kind of evidence is behind each claim, separate consensus from opinion, lay out the serious alternatives, and search for sources before answering if the topic warrants it. If there's no agreement, say so.";

export type SaveRulesState = {
  note: { opacity: number; write: number; small: number };
  crumbs: number[];
  others: number;
  noEng: number;
  text: { opacity: number; typed: number; desc: number; pause: number };
  lock: { drop: number; chat: number; badge: number };
  loop: { chat: number; arrow: number; again: number; ignore: number };
};

export function frameState(props: SaveRulesProps, t: number, beats: number[], dur: number): SaveRulesState {
  const mode = pickMode(props.mode, RULE_MODES);
  const T = sceneTime(Number.isFinite(t) ? t : 0, dur);
  const m = props.marks;
  const b0 = beatOr(beats, 0, 0);
  const s: SaveRulesState = {
    note: { opacity: 0, write: 0, small: 0 },
    crumbs: [0, 0, 0],
    others: 0,
    noEng: 0,
    text: { opacity: 0, typed: 0, desc: 0, pause: 0 },
    lock: { drop: 0, chat: 0, badge: 0 },
    loop: { chat: 0, arrow: 0, again: 0, ignore: 0 },
  };
  if (mode === 'write') {
    const write = mark(m, 1, b0 + 2);
    s.note = { opacity: ease(T, Math.min(b0, 1.2), 0.5), write: progress(T, write - 0.3, 2.2), small: 0 };
    return s;
  }
  if (mode === 'path') {
    const settings = mark(m, 0, b0 + 1.5);
    const custom = Math.max(settings + 0.6, mark(m, 1, b0 + 3));
    const claude = Math.max(custom + 0.4, mark(m, 2, beatOr(beats, 1, custom + 1)));
    const eng = Math.max(claude + 0.6, mark(m, 3, beatOr(beats, 2, claude + 2)));
    s.note = { opacity: 1, write: 1, small: ease(T, 0, 0.7) };
    s.crumbs = [ease(T, settings - 0.3, 0.35), ease(T, (settings + custom) / 2 - 0.1, 0.35), ease(T, custom - 0.1, 0.35)];
    s.others = ease(T, claude - 0.1, 0.4);
    s.noEng = ease(T, eng - 0.1, 0.4);
    return s;
  }
  if (mode === 'text') {
    const something = mark(m, 0, b0 + 0.3);
    const pause = Math.max(something + 1, mark(m, 1, b0 + 2.6));
    s.text = { opacity: ease(T, 0, 0.5), typed: progress(T, something - 0.2, 3.2), desc: ease(T, pause + 0.8, 0.5), pause: bump(T, pause - 0.1, 1.8) };
    return s;
  }
  if (mode === 'lock') {
    const paste = mark(m, 0, b0 + 0.3);
    const every = Math.max(paste + 1, mark(m, 1, beatOr(beats, 1, paste + 2) + 0.6));
    s.text = { opacity: 1, typed: 1, desc: 0, pause: 0 };
    s.lock = { drop: ease(T, paste - 0.1, 1.0), chat: ease(T, every - 0.6, 0.6), badge: ease(T, every + 0.1, 0.4) };
    return s;
  }
  // loop
  const always = mark(m, 0, b0 + 0.8);
  const round = Math.max(always + 1, mark(m, 1, beatOr(beats, 1, always + 3) + 1.6));
  s.loop = {
    chat: ease(T, 0, 0.5),
    ignore: bump(T, always - 0.1, 1.4),
    arrow: progress(T, round - 0.4, 1.6),
    again: ease(T, round + 0.6, 0.5),
  };
  return s;
}
