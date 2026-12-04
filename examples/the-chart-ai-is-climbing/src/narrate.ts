// Helpers for timeline.ts. A scene is a card or an animation with narration lines on top;
// lines play one after another, and their start times ("beats") drive the animation.
import { AUDIO } from './audio.generated.ts';
import { CHAPTER_CARD, CHAPTER_LEAD } from './timing.ts';
import { SETTINGS } from './settings.ts';
import { spokenText, type Cuts, type Label, type Lang, type Line, type Scene, type Text, type Tone } from './types.ts';

/** Silence between two lines, in seconds. */
export const GAP = 0.35;
/** Silence after the last line of a scene, in seconds: the picture stays ~1.5 s after the last word. */
export const TAIL = 2.1; // Cartesia clips end right after the last word; the ~0.3 s dip eats into this, leaving ≥1.5 s of picture
/**
 * The outro card: shown OUTRO_SECONDS when silent; when it speaks, held only OUTRO_TAIL after its
 * last line (the card carries the address, so a long silent hold just loses viewers at the end).
 */
export const OUTRO_SECONDS = 3;
export const OUTRO_TAIL = 0.5;

// The timeline is built once per narration language; helpers read the current one.
let current: Lang = 'en';
export const voice = (): Lang => current;

export const videos = (build: () => Cuts): Record<Lang, Cuts> => {
  const out = {} as Record<Lang, Cuts>;
  for (const lang of SETTINGS.voices) {
    current = lang;
    try {
      out[lang] = build();
    } finally {
      current = 'en';
    }
  }
  return out;
};

/** Bilingual on-screen label. */
export const L = (en: string, es: string): Label => ({ en, es });

/**
 * One narration line: `at` is the earliest scene second it may start. `spoken` optionally gives
 * what the TTS should read per language when it differs from the caption text (numbers, symbols,
 * version strings): `say(0, 'It solved 14/20.', '…', { en: 'It solved fourteen out of twenty.' })`.
 * `tone` voices this line with another emotion or speed than the config's default:
 * `say(0, 'So the verdict.', '', undefined, { emotion: 'confident', speed: 1.05 })`.
 */
export type Spec = { at: number; en: string; es: string; spoken?: Partial<Text>; tone?: Tone; pause?: number };
/**
 * The same line, `pause` seconds further from the line before it than GAP: positive for a breath
 * between two ideas, negative (down to -GAP) to run two lines closer together.
 */
export const after = (pause: number, spec: Spec): Spec => ({ ...spec, pause });
export const say = (at: number, en: string, es: string, spoken?: Partial<Text>, tone?: Tone): Spec => ({
  at,
  en,
  es,
  ...(spoken ? { spoken } : {}),
  ...(tone ? { tone } : {}),
});

const CHARS_PER_SECOND: Record<Lang, number> = { en: 14.5, es: 15.5 };

/** Expected spoken length of a text, from its length: used before TTS and by audio QA. */
export const estimateSeconds = (text: string, lang: Lang): number => text.length / CHARS_PER_SECOND[lang];

/** Spoken length of a line: the real audio once TTS has run, an estimate before that. */
export const lineSeconds = (key: string, text: string, lang: Lang = current): number =>
  AUDIO[lang]?.[key] ?? estimateSeconds(text, lang);

const round = (n: number) => +n.toFixed(3);

const place = (id: string, specs: Spec[]): Line[] => {
  const lines: Line[] = [];
  let prevEnd: number | null = null;
  specs.forEach((spec, i) => {
    const key = `${id}-${String(i + 1).padStart(2, '0')}`;
    const text = { en: spec.en, es: spec.es };
    const dur = lineSeconds(key, spokenText({ text, spoken: spec.spoken }, current), current);
    const start = prevEnd === null ? Math.max(0, spec.at) : Math.max(spec.at, prevEnd + Math.max(0, GAP + (spec.pause ?? 0)));
    lines.push({ key, start: round(start), dur, text, voice: current, ...(spec.spoken ? { spoken: spec.spoken } : {}), ...(spec.tone ? { tone: spec.tone } : {}) });
    prevEnd = start + dur;
  });
  return lines;
};

const scene = (id: string, kind: Scene['kind'], specs: Spec[], min: number, extra: Partial<Scene> = {}, tail = TAIL): Scene => {
  const lines = place(id, specs);
  const last = lines.at(-1);
  const minSeconds = round(Math.max(min, last ? last.start + last.dur + tail : 0));
  return { id, kind, ...extra, lines, beats: lines.map((l) => l.start), minSeconds };
};

/**
 * The hook card. With `visual`, the hook opens cold instead: that animation plays from the first
 * frame and the hook sits over it in full, its words lighting up as they are spoken.
 */
export const intro = (id: string, specs: Spec[], min = 3, visual?: { name: string; props: Record<string, unknown> }): Scene =>
  scene(id, 'intro', specs, min, visual ? { anim: visual } : {});

/**
 * An animation scene. `opts.chapter` starts a chapter there: the scene opens with a chapter card
 * ("n · label", numbered in timeline order) and its lines move CHAPTER_LEAD later, so `at` and
 * `min` keep their meaning relative to the card lifting. It is also a YouTube chapter (deliver).
 */
export const anim = (
  id: string,
  name: string,
  props: Record<string, unknown>,
  specs: Spec[],
  opts: { chapter?: Label; min?: number; tail?: number } = {},
): Scene => {
  const chaptered = opts.chapter !== undefined;
  const lead = chaptered ? CHAPTER_LEAD : 0;
  const min = chaptered ? Math.max(CHAPTER_CARD, (opts.min ?? 0) + lead) : (opts.min ?? 0);
  return scene(id, 'anim', specs.map((s) => ({ ...s, at: s.at + lead })), min, {
    anim: { name, props },
    ...(chaptered ? { chapter: opts.chapter } : {}),
  }, opts.tail ?? TAIL);
};

export const outro = (id: string, specs: Spec[], min = OUTRO_SECONDS): Scene => scene(id, 'outro', specs, min, {}, OUTRO_TAIL);
