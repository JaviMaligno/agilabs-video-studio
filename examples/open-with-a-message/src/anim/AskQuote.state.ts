// Pure state of the closing question card (line 13): the sentence appears word by word as it is
// spoken (each word at its share of the line, from the first beat to the `end` mark on the last
// word), "open" in the accent; under it a phone with an empty chat is sketched in, its cursor
// blinking. No Remotion or React here.
import { tx, type Label, type Lang } from '../types.ts';
import { beatOr, ease, lin, mark, sceneT, type MarksAt } from './kit.ts';

export type AskQuoteProps = { text: Label; emphasis?: string[]; marksAt?: MarksAt };

export type AskQuoteState = {
  words: { text: string; emphasis: boolean; opacity: number }[];
  phone: number;
};

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

export function frameState(p: AskQuoteProps, t: number, beats: number[], dur: number, lang: Lang = 'en'): AskQuoteState {
  const T = sceneT(t, dur);
  const b0 = beatOr(beats, 0, 0.2);
  const words = tx(p.text, lang).split(/\s+/).filter(Boolean);
  const total = Math.max(1, words.join(' ').length);
  const end = Math.max(b0 + 0.6, mark(p.marksAt, 'end', b0 + total / 14.5));
  const emph = new Set((p.emphasis ?? []).map(norm));
  let offset = 0;
  const out = words.map((text) => {
    const at = b0 + (offset / total) * (end - b0);
    offset += text.length + 1;
    return { text, emphasis: emph.has(norm(text)), opacity: ease(T, at - 0.05, 0.25) };
  });
  return { words: out, phone: lin(T, b0 + 0.2, 1.0) };
}
