import type { Label } from '../types.ts';
import { beatAt, fit, progress, sceneTime } from './steps.ts';

export type CardRecallProps = {
  /** The question on the training card. */
  question: Label;
  /** The value the card taught, and the unit shared by every answer ("days"). */
  trained: string;
  unit: Label;
  /** What the memory answered, one card each. */
  answers: string[];
};

const APPEAR = 0.45;
const STAGGER = 0.55;
const BLUR = 0.9;

/**
 * Beat 0: the training card appears. Beat 1: the answer cards land one after another.
 * Beat 2: the digits of the answers blur while the unit stays sharp.
 */
export function frameState(p: CardRecallProps, time: number, beats: number[], dur: number) {
  const t = sceneTime(time, dur);
  const n = Math.max(0, p.answers.length);
  const cardStart = fit(beatAt(beats, 0), APPEAR, dur);
  const answersStart = beats[1] !== undefined && Number.isFinite(beats[1]) ? beats[1] : cardStart + 0.8;
  const answerStarts = Array.from({ length: n }, (_, i) => fit(answersStart + 0.6 + i * STAGGER, APPEAR, dur));
  const blurStart = beats[2] !== undefined && Number.isFinite(beats[2]) ? beats[2] : answersStart + 1.5 + n * STAGGER;
  return {
    card: progress(t, cardStart, APPEAR),
    answers: answerStarts.map((s) => progress(t, s, APPEAR)),
    blur: progress(t, fit(blurStart, BLUR, dur), BLUR),
  };
}
