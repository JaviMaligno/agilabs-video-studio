// Notes: the document zoomed in. An eye reads it word by word and a two-part sticky note (key |
// value) pops on each word and is copied into the cache box: the cache keeps notes, not text.
// Then the notes get page-number stamps (position), the document moves to fifth place and a rubber
// stamp restamps the numbers (exact), lines from the four blocks in front fill the notes (what it
// read), and the same document cached alone keeps pale notes that no restamp fixes.
// Pure state: no Remotion or React, tested with `node --test`.
import { clamp01, easeOutCubic, progress, sceneTime } from './steps.ts';

export type NotesMode = 'kv' | 'position' | 'restamp' | 'read' | 'alone';
export type NotesProps = { mode: NotesMode; marksAt?: Record<string, number> };

export const WORDS = ['The', 'capital', 'of', 'France', 'is', 'Paris.'] as const;
export const N = WORDS.length;
/** The page numbers before and after the document moves behind ~400 words of other text. */
export const FIRST_PAGE = 1;
export const MOVED_PAGE = 401;

export type NotesFrame = {
  pageOn: number;
  /** "your text" token flying to the cache box and bouncing off (0..1), its ✗ (0..1). */
  textFly: number;
  textX: number;
  /** Eye: on (0..1) and position along the words (0..N, fractional between words). */
  eyeOn: number;
  eyeI: number;
  /** Sticky note on each word (0..1) and its copy in the cache box (0..1). */
  notes: number[];
  copies: number[];
  /** "K = key / V = value" legend, the cache box and its "KV cache" title. */
  kvLegend: number;
  boxOn: number;
  boxKV: number;
  /** The "two things" legend: two numbered slots (1, 2), each label (position, what it read) only
   * once it is spoken, and their highlights. */
  legend1: number;
  legend2: number;
  label1: number;
  label2: number;
  hi1: number;
  hi2: number;
  /** Page-number stamp on each note (0..1); renum = 1 once the numbers read p. 401... */
  pageNo: number[];
  renum: number;
  /** The prompt strip on top (0..1), its four blocks leaving (0..1), the document in slot five (0..1), "5th" pulse. */
  strip: number;
  blocksOut: number;
  docSlot: number;
  fifth: number;
  /** Rubber stamp: height above its contact point (0 = touching .. 1 = out of view), tilt (degrees). */
  stampLift: number;
  stampTilt: number;
  /** Right column readout "p. 1 → p. 401", ✓ exact, "nearly free". */
  readout: number;
  exact: number;
  free: number;
  /** Lines from the four blocks into the notes (0..1 drawn) and how coloured the value halves are. */
  lines: number;
  readFill: number;
  /** Value halves emptied (0..1) while "what it read" is named. */
  emptied: number;
  /** Alone: pale notes, lines that try and snap, ✗, and the "only recomputing fixes it" card. */
  pale: number;
  tryLines: number;
  tryBreak: number;
  cross: number;
  recompute: number;
  /** Right-hand close-ups: one word with its note and a big page stamp landing (position), and
   * "Paris." with lines from the words before it into its note (what it read). */
  zoomPos: number;
  zoomStamp: number;
  zoomRead: number;
  zoomLines: number;
};

const base = (): NotesFrame => ({
  pageOn: 1,
  textFly: 0,
  textX: 0,
  eyeOn: 0,
  eyeI: 0,
  notes: new Array(N).fill(1),
  copies: new Array(N).fill(1),
  kvLegend: 0,
  boxOn: 1,
  boxKV: 1,
  legend1: 1,
  legend2: 1,
  label1: 1,
  label2: 1,
  hi1: 0,
  hi2: 0,
  pageNo: new Array(N).fill(1),
  renum: 0,
  strip: 0,
  blocksOut: 0,
  docSlot: 0,
  fifth: 0,
  stampLift: 1,
  stampTilt: 0,
  readout: 0,
  exact: 0,
  free: 0,
  lines: 0,
  readFill: 0,
  emptied: 0,
  pale: 0,
  tryLines: 0,
  tryBreak: 0,
  cross: 0,
  recompute: 0,
  zoomPos: 0,
  zoomStamp: 0,
  zoomRead: 0,
  zoomLines: 0,
});

/** Stamp that comes down at `hit`: 1 (out of view) → 0 at hit, holds 0.15 s, back up. */
const stampAt = (T: number, hit: number): number => {
  if (!(T >= hit - 0.4)) return 1;
  if (T < hit) return 1 - easeOutCubic(progress(T, hit - 0.4, 0.4));
  if (T < hit + 0.15) return 0;
  return easeOutCubic(progress(T, hit + 0.15, 0.5));
};

export const frameState = (props: NotesProps, t: number, beats: number[], dur: number): NotesFrame => {
  const T = sceneTime(t, dur);
  const D = Number.isFinite(dur) && dur > 0 ? dur : 1;
  const beat = (i: number, fb: number) => {
    const v = beats[i];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const mark = (k: string, fb: number) => {
    const v = props.marksAt?.[k];
    return v !== undefined && Number.isFinite(v) ? v : fb;
  };
  const f = base();
  const b0 = beat(0, 0);

  if (props.mode === 'kv') {
    const b1 = beat(1, D * 0.2);
    f.pageOn = easeOutCubic(progress(T, 0, 0.5));
    f.boxOn = easeOutCubic(progress(T, b0, 0.4));
    f.boxKV = easeOutCubic(progress(T, beat(2, D * 0.75), 0.4));
    f.textFly = progress(T, b0 + 0.5, 0.9);
    f.textX = easeOutCubic(progress(T, b0 + 1.1, 0.3)) * (1 - progress(T, b1 - 0.1, 0.4));
    const start = mark('read', b1);
    f.eyeI = clamp01((T - start) / (0.6 * N)) * N;
    f.eyeOn = progress(T, start - 0.2, 0.2) * (1 - progress(T, start + 0.6 * N, 0.3));
    for (let i = 0; i < N; i++) {
      f.notes[i] = easeOutCubic(progress(T, start + 0.6 * i + 0.25, 0.3));
      f.copies[i] = easeOutCubic(progress(T, start + 0.6 * i + 0.6, 0.4));
    }
    f.kvLegend = easeOutCubic(progress(T, mark('key', start + 2.8), 0.4));
    f.legend1 = 0;
    f.legend2 = 0;
    f.label1 = 0;
    f.label2 = 0;
    f.pageNo = new Array(N).fill(0);
    return f;
  }

  if (props.mode === 'position') {
    f.kvLegend = 1 - progress(T, 0, 0.4);
    // "two things": two empty numbered slots; "position" is written into slot 1 when it is said,
    // slot 2 stays unlabelled until the read scene names it
    f.legend1 = easeOutCubic(progress(T, b0 + 0.8, 0.4));
    f.legend2 = easeOutCubic(progress(T, b0 + 1.0, 0.4));
    f.label2 = 0;
    const sat = mark('sat', beat(1, D * 0.33));
    for (let i = 0; i < N; i++) f.pageNo[i] = easeOutCubic(progress(T, sat + 0.15 + 0.22 * i, 0.3));
    const pos = mark('position', sat + 1.67);
    f.label1 = easeOutCubic(progress(T, pos, 0.4));
    f.hi1 = f.label1;
    // the cache box makes way for a close-up of one word getting its page number
    f.boxOn = 1 - progress(T, b0, 0.5);
    f.zoomPos = easeOutCubic(progress(T, sat, 0.45));
    f.zoomStamp = easeOutCubic(progress(T, sat + 0.5, 0.35));
    return f;
  }

  if (props.mode === 'restamp') {
    const b1 = beat(1, D * 0.2);
    f.hi1 = 1;
    f.label2 = 0;
    f.boxOn = 0;
    f.zoomPos = 1 - progress(T, 0, 0.4);
    f.zoomStamp = f.zoomPos;
    f.strip = easeOutCubic(progress(T, b1, 0.5));
    f.docSlot = easeOutCubic(progress(T, b1 + 0.2, 1.0));
    f.readout = easeOutCubic(progress(T, b1 + 0.5, 0.4));
    const hit = mark('restamp', b1 + 1.4);
    f.stampLift = stampAt(T, hit);
    f.renum = T >= hit ? 1 : 0;
    const b2 = beat(2, D * 0.6);
    f.exact = easeOutCubic(progress(T, b2, 0.4));
    f.free = easeOutCubic(progress(T, b2 + 0.7, 0.4));
    return f;
  }

  if (props.mode === 'read') {
    const b1 = beat(1, D * 0.37);
    f.boxOn = 0;
    f.strip = 1;
    f.docSlot = 1;
    f.renum = 1;
    const already = mark('already', b0 + 1.9);
    f.label2 = easeOutCubic(progress(T, already, 0.4));
    f.hi1 = 1 - progress(T, already, 0.4);
    f.hi2 = f.label2;
    f.readout = 1 - progress(T, 0, 0.4);
    f.exact = f.readout;
    f.free = f.readout;
    f.emptied = easeOutCubic(progress(T, already, 0.5));
    f.fifth = easeOutCubic(progress(T, b1, 0.4));
    const four = mark('four', b1 + 1.5);
    f.lines = progress(T, four, 1.0);
    f.readFill = easeOutCubic(progress(T, four + 0.4, 0.9));
    // close-up on the right: "Paris." and lines from the words it read into its note
    f.zoomRead = easeOutCubic(progress(T, already + 0.3, 0.45));
    f.zoomLines = progress(T, already + 0.8, 0.9);
    return f;
  }

  // alone
  const b1 = beat(1, D * 0.45);
  f.boxOn = 0;
  f.strip = 1;
  f.docSlot = 1;
  f.renum = 1;
  f.hi2 = 1;
  f.fifth = 1 - progress(T, b0, 0.4);
  f.blocksOut = easeOutCubic(progress(T, b0, 0.6));
  f.lines = 1 - progress(T, b0, 0.4);
  // the notes keep the colour they had from "read" until "never": the fade to pale is the
  // consequence of "it never read them", so it starts on that word, not with the scene
  const never = mark('never', b0 + 1.2);
  f.readFill = 1 - progress(T, never, 0.5);
  f.emptied = 1;
  f.pale = easeOutCubic(progress(T, never, 0.6));
  f.zoomRead = 1 - progress(T, 0, 0.4);
  f.zoomLines = f.zoomRead;
  f.tryLines = progress(T, never, 0.5);
  f.tryBreak = progress(T, never + 0.5, 0.3);
  const hit = b1 + 0.35;
  f.stampLift = stampAt(T, hit);
  f.stampTilt = T >= hit ? -25 * progress(T, hit + 0.15, 0.5) : 0;
  f.cross = easeOutCubic(progress(T, hit + 0.2, 0.3));
  f.recompute = easeOutCubic(progress(T, hit + 0.5, 0.4));
  return f;
};
