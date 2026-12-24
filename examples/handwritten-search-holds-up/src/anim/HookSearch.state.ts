// Cold open: a search bar already typing on frame 0, a cabinet throwing articles, and the wrong
// results landing one by one with a red cross. A second scene with `settled` continues the same
// picture (everything landed) and adds a label and a highlight of the matched words. Pure, tested.
import { clamp01, easeOutCubic, fit, progress, sceneTime } from './steps.ts';
import { frameState as flight } from './HookDesk.state.ts';

export type HookSearchProps = {
  query: string;
  /** Wrong result titles and the scene second each one lands (negative: already there). */
  cards: { title: string; at: number }[];
  /** Fraction of the query already typed on frame 0. */
  typedAt0?: number;
  /** Start from the finished picture (the continuation scene). */
  settled?: boolean;
  labelAt?: number;
  highlightAt?: number;
  /** Card to single out, and when (negative: already singled out). */
  emphasis?: { index: number; at: number };
  /** Articles flying out of the cabinet (default true). */
  fly?: boolean;
};

export const frameState = (p: HookSearchProps, t: number, beats: number[], dur: number) => {
  const T = sceneTime(t, dur);
  const typeLen = 1.6;
  const typed = p.settled ? 1 : clamp01((p.typedAt0 ?? 0.35) + (1 - (p.typedAt0 ?? 0.35)) * progress(T, 0, typeLen));
  // A card with a negative `at` already landed in an earlier scene.
  const cards = p.cards.map((c) => (p.settled || c.at < 0 ? 1 : easeOutCubic(progress(T, fit(c.at, 0.4, dur), 0.4))));
  const label = p.labelAt === undefined ? 0 : easeOutCubic(progress(T, fit(p.labelAt, 0.5, dur), 0.5));
  const highlight = p.highlightAt === undefined ? 0 : easeOutCubic(progress(T, fit(p.highlightAt, 0.4, dur), 0.4));
  // Articles keep flying out of the cabinet in both scenes (same clock offset in the continuation).
  const fly = p.fly === false ? [] : flight({ noStamp: true, noSort: true }, T, beats, dur + 10).cards;
  const em = p.emphasis;
  const emph = !em ? 0 : em.at < 0 ? 1 : easeOutCubic(progress(T, fit(em.at, 0.35, dur), 0.35));
  return { emph, emIndex: em?.index ?? -1, chars: Math.round(typed * p.query.length), typed, cards, label, highlight, fly };
};
