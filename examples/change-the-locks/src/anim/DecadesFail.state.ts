// DecadesFail: 3233 grows into a number hundreds of digits long; two mathematicians come in and
// give up while calendar pages fly past (1980, 2000, 2020). Pure state.
import { sceneTime } from './steps.ts';
import { beatOr, lin, ramp } from './beat.ts';

export const YEARS = ['1980', '2000', '2020'] as const;
export const COLS = 30;
export const ROWS = 8;
export const TOTAL = COLS * ROWS;

/** The digit wall: starts with 3233, the rest is a fixed made-up sequence (an illustration). */
export const DIGITS: string = (() => {
  let seed = 3233;
  let out = '3233';
  while (out.length < TOTAL) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    out += String(Math.floor((seed / 2147483648) * 10));
  }
  return out;
})();

export type DecadesFailProps = { peopleDelay?: number; pagesDelay?: number };

export type DecadesFailFrame = {
  appear: number;
  /** Big 3233 shrinking into the wall, 0..1. */
  shrink: number;
  /** Digits of the wall on screen. */
  count: number;
  man: number;
  woman: number;
  /** One per year: 0 (off stage) .. 1 (landed). */
  pages: number[];
};

export const frameState = (props: DecadesFailProps, t: number, beats: number[], dur: number): DecadesFailFrame => {
  const T = sceneTime(t, dur);
  const growAt = beatOr(beats, 0, 0.5);
  const people = beatOr(beats, 1, props.peopleDelay ?? 0);
  const pages = beatOr(beats, 1, props.pagesDelay ?? 0.6);
  return {
    appear: ramp(T, 0, 0.4, dur),
    shrink: ramp(T, growAt, 0.6, dur),
    count: Math.round(4 + (TOTAL - 4) * lin(T, growAt + 0.2, 1.8, dur)),
    man: ramp(T, people, 0.45, dur),
    woman: ramp(T, people + 0.45, 0.45, dur),
    pages: YEARS.map((_, i) => ramp(T, pages + i * 0.4, 0.6, dur)),
  };
};
