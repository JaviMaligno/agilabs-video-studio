// Pure state of the work-log picture (line 8), after a dip from the cost: a big phone is sketched in
// on "Then"; the "Codex" chip on "Codex"; the log's rows fill in from "work log" to "team"; the
// "1 day" stamp on "day"; the tractor with the farmer holding his phone is sketched in from
// "phone" to "tractor", with the zoom lines from the phone in his hand to the big phone.
// No Remotion or React here.
import { beatOr, ease, lin, mark, sceneT, type MarksAt } from './kit.ts';

export type TractorProps = { marksAt?: MarksAt };

export const LOG_ROWS = 5;

export type TractorState = {
  phone: number;
  codex: number;
  rows: number[];
  day: number;
  tractor: number;
  zoom: number;
};

export function frameState(props: TractorProps, t: number, beats: number[], dur: number): TractorState {
  const T = sceneT(t, dur);
  const m = props.marksAt;
  const b0 = beatOr(beats, 0, 0.2);
  const codex = Math.max(b0 + 0.3, mark(m, 'codex', b0 + 0.6));
  const log = Math.max(codex + 0.3, mark(m, 'log', b0 + 1.8));
  const team = Math.max(log + 0.4, mark(m, 'team', b0 + 2.4));
  const day = Math.max(team + 0.3, mark(m, 'day', b0 + 3.2));
  const phone = Math.max(day + 0.3, mark(m, 'phone', b0 + 4.0));
  const tractor = Math.max(phone + 0.5, mark(m, 'tractor', b0 + 4.8));
  const span = team + 0.6 - log;
  return {
    phone: lin(T, b0, 0.6),
    codex: ease(T, codex - 0.1, 0.4),
    rows: Array.from({ length: LOG_ROWS }, (_, i) => ease(T, log + (i * span) / LOG_ROWS, 0.3)),
    day: ease(T, day - 0.1, 0.4),
    tractor: lin(T, phone - 0.1, Math.max(0.6, tractor + 0.3 - phone)),
    zoom: ease(T, tractor, 0.5),
  };
}
