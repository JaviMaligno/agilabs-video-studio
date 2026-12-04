import type { Label } from '../types.ts';
import { beatAt, clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

/**
 * The race of the two robots: the big, pricier one (Opus) and the small, cheaper one (Sonnet),
 * each printing a receipt as it spends tokens.
 * - start: both at the start line, nothing printed (frame 0: the question).
 * - tick: still at the start, the printers tick a first line.
 * - long: a long job. The small one takes many short hops and its receipt runs to the floor;
 *   the big one takes a few long strides (finishing around beat 1) with a short receipt.
 * - final: the end of the long job, held; `labels` appear on their beat under the receipts.
 * - short: a short job. The small one hops to the finish on beat 0 with a short receipt; on
 *   beat 1 the big one takes more steps and its receipt is the long one; `ratio` appears.
 */
export type RaceProps = {
  mode: 'start' | 'tick' | 'long' | 'final' | 'short';
  /** Tags read the model names instead of the price ratio. */
  names?: boolean;
  headline?: Label;
  labels?: { big: Label; small: Label; beat?: number };
  ratio?: string;
};

/** Final receipt lengths (1 = runs to the floor). Long job: Sonnet 19.4B vs Opus 8.0B tokens. */
export const LONG = { big: 8.0 / 19.4, small: 1 };
/** Short job: Opus 3.5x Sonnet per accepted patch. */
export const SHORT = { small: 0.12, big: 0.42 };

/** What both printers show when the race starts (the hook already ticks up to this). */
export const START = 0.1;
/** Where the hook leaves the robots: the race has already started. */
export const HOOK_X = { big: 0.07, small: 0.09 };

const hop = (p: number, n: number) => Math.abs(Math.sin(clamp01(p) * Math.PI * n));

export function frameState(p: RaceProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const b0 = beatAt(beats, 0);
  const bi = p.mode === 'short' ? 2 : 1;
  const b1 = beats[bi] !== undefined && Number.isFinite(beats[bi]) ? beats[bi] : b0 + 2;
  const b3 = beats[3] !== undefined && Number.isFinite(beats[3]) ? beats[3] : b1 + 2.4;
  const end = Number.isFinite(dur) && dur > 0 ? dur : b0 + 4;
  let bigX = 0, smallX = 0, bigBob = 0, smallBob = 0, bigReceipt = 0, smallReceipt = 0, ratioIn = 0;
  let finish = 0.9;
  switch (p.mode) {
    case 'start': {
      // Frame 0 already moves: the race starts, printers tick from the first frame.
      const k = clamp01(t / Math.max(1, end));
      bigX = HOOK_X.big * k;
      smallX = HOOK_X.small * k;
      // Bounce fades out by the scene end so the next scene starts from the same picture.
      bigBob = hop(t / 0.9, 1) * 0.6 * (1 - k);
      smallBob = hop(t / 0.5, 1) * 0.6 * (1 - k);
      bigReceipt = START * (0.3 + 0.3 * k);
      smallReceipt = START * (0.35 + 0.65 * k);
      break;
    }
    case 'tick': {
      const k = progress(t, b0, 2);
      bigX = HOOK_X.big;
      smallX = HOOK_X.small;
      bigReceipt = START * (0.6 + 0.4 * k);
      smallReceipt = START;
      break;
    }
    case 'long': {
      const ps = progress(t, b0, Math.max(1, end - b0 - 0.4));
      const bigLen = Math.max(1, b1 - b0 + 1.2);
      const pbLin = progress(t, b0, bigLen);
      const pb = easeOutCubic(pbLin);
      smallX = HOOK_X.small + (finish - HOOK_X.small) * ps + (ps >= 1 ? 0 : 0.06 * Math.sin(ps * Math.PI * 14));
      smallBob = ps >= 1 ? 0 : hop(ps, 16);
      smallReceipt = START + (LONG.small - START) * ps;
      bigX = HOOK_X.big + (finish - HOOK_X.big) * pb;
      bigBob = pb >= 1 ? 0 : hop(pb, 3);
      bigReceipt = START + (LONG.big - START) * pbLin;
      break;
    }
    case 'final':
      bigX = smallX = finish;
      bigReceipt = LONG.big;
      smallReceipt = LONG.small;
      break;
    case 'short': {
      finish = 0.45;
      const ps = progress(t, beatAt(beats, 1), 1.2);
      const pb = progress(t, b1, 2.4);
      smallX = finish * easeOutCubic(ps);
      smallBob = ps >= 1 ? 0 : hop(ps, 2);
      smallReceipt = SHORT.small * ps;
      bigX = finish * pb;
      bigBob = pb >= 1 ? 0 : hop(pb, 9);
      bigReceipt = SHORT.big * pb;
      ratioIn = progress(t, b3, 0.4);
      break;
    }
  }
  const labelsOn = !p.labels ? 0 : p.labels.beat === -1 ? 1 : progress(t, beatAt(beats, p.labels.beat ?? 0) + 0.3, 0.4);
  // Labels leave before the cross-fade so two sets never overlap.
  const labelsIn = p.mode === 'final' && Number.isFinite(dur) ? labelsOn * (1 - progress(time, dur - 0.5, 0.35)) : labelsOn;
  return {
    finish,
    bigX: clamp01(bigX),
    smallX: clamp01(smallX),
    bigBob: clamp01(bigBob),
    smallBob: clamp01(smallBob),
    bigReceipt: clamp01(bigReceipt),
    smallReceipt: clamp01(smallReceipt),
    labelsIn,
    ratioIn: p.ratio ? ratioIn : 0,
    headlineIn: p.headline ? 1 : 0,
  };
}
