// Pure state of the closing advice card (row 11): a lead line ("Say what you want, and ask:") and
// the question to copy, each built word by word as the voice says it, then a copy icon that pops
// and turns into a tick. Word times are spread by character position between two marks per part:
// lead from marks[0] to marks[1], question from marks[2] to marks[3] (the first and last spoken
// word of each). No Remotion or React here.
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export type CopyQuoteProps = { lead: string; quote: string; emphasis?: string[]; marks?: number[] };

const WORD = 0.25;

const mk = (m: number[] | undefined, i: number, fb: number) => {
  const v = m?.[i];
  return v !== undefined && Number.isFinite(v) ? v : fb;
};

/** Start time of each word of `text`, spread from `from` (first word) to `to` (last word) by character offset. */
export const wordTimes = (text: string, from: number, to: number): number[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const offs: number[] = [];
  let pos = 0;
  for (const w of words) {
    const at = text.indexOf(w, pos);
    offs.push(at);
    pos = at + w.length;
  }
  const last = offs.at(-1) ?? 0;
  return offs.map((o) => (last > 0 ? from + ((to - from) * o) / last : from));
};

export function frameState(p: CopyQuoteProps, time: number, beats: number[], dur: number) {
  const T = sceneTime(Number.isFinite(time) ? time : 0, dur);
  const b0 = Number.isFinite(beats[0]) ? beats[0] : 0;
  const fitIn = (s: number, len: number) => (Number.isFinite(dur) ? Math.min(s, Math.max(0, dur - len)) : s);
  const l0 = fitIn(mk(p.marks, 0, b0 + 0.6), 1);
  const l1 = Math.max(l0, fitIn(mk(p.marks, 1, l0 + 1), 0.8));
  const q0 = Math.max(l1 + 0.3, fitIn(mk(p.marks, 2, l1 + 0.5), 0.8));
  const q1 = Math.max(q0, fitIn(mk(p.marks, 3, q0 + 2.5), 0.6));
  const lead = wordTimes(p.lead, l0, l1).map((t) => ({ opacity: easeOutCubic(progress(T, t - 0.05, WORD)) }));
  const quote = wordTimes(p.quote, q0, q1).map((t) => ({ opacity: easeOutCubic(progress(T, t - 0.05, WORD)) }));
  // the lead line is written straight on the background; the card draws in as the question starts
  const card = easeOutCubic(progress(T, q0 - 0.35, 0.4));
  const copy = easeOutCubic(progress(T, fitIn(q1 + 0.35, 0.9), 0.35));
  const tick = easeOutCubic(progress(T, fitIn(q1 + 0.85, 0.4), 0.35));
  return { card: clamp01(card), lead, quote, copy, tick };
}
