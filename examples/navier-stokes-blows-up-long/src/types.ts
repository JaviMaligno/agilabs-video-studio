export type Lang = 'en' | 'es';

/** Text in both languages; ES may be left empty while a video is EN-only. */
export type Text = Record<Lang, string>;

/** Either one string for every language or a per-language pair. */
export type Label = string | Text;

export function tx(label: Label, lang: Lang): string {
  if (typeof label === 'string') return label;
  return label[lang] || label.en;
}

/**
 * One narration line. `start` and `dur` are seconds from the start of its scene. `text` is the
 * written form (captions); `spoken`, when set for a language, is what the TTS reads instead
 * ("fourteen out of twenty" for "14/20"), and the captions keep the written form.
 */
export type Line = { key: string; start: number; dur: number; text: Text; voice: Lang; spoken?: Partial<Text>; tone?: Tone };

/**
 * How one line is voiced when it departs from the config's default (Cartesia only): a Cartesia
 * emotion (`'confident'`, `'curious'`, `'amazed'`...) and/or a speed ratio (0.6-1.5).
 */
export type Tone = { emotion?: string; speed?: number };

/** What the TTS reads for a line: its spoken form when one is given, else the written text. */
export const spokenText = (line: Pick<Line, 'text' | 'spoken'>, lang: Lang): string => line.spoken?.[lang] || line.text[lang];

/** A spoken word from TTS: [word, start, end] in seconds from the start of its line. */
export type Word = [string, number, number];

export type SceneKind = 'intro' | 'anim' | 'outro';

export type Scene = {
  id: string;
  kind: SceneKind;
  chapter?: Label;
  anim?: { name: string; props: Record<string, unknown> };
  lines: Line[];
  /** Scene seconds at which each line starts; animations key off these. */
  beats: number[];
  minSeconds?: number;
  /** A chapter without a card (no number, no scrim): still a YouTube chapter. Used by 7b. */
  noCard?: boolean;
  /**
   * Enter with a cross-dissolve instead of a dip: for a scene of another component that opens on the
   * same picture the previous one ends on (the robot of `model` dissolving into the swarm of `cloud`).
   */
  blendIn?: boolean;
};

/**
 * `main` is the cut the scripts work on (src/variant.ts); `with` / `without` are both cuts, always
 * built, so the TTS voices every line of both.
 */
export type Cuts = { main: Scene[]; with?: Scene[]; without?: Scene[] };
