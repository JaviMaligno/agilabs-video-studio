// Two cuts of this video (script.md, "Two cuts"): `without` (default) and `with`, identical except
// chapter 7b "Two accounts" (rows 66-73), which only the `with` cut carries.
//
// How the cut is chosen:
//   - Node scripts: env VARIANT=with|without, or the flag --with (scripts/lib.mjs sets VARIANT
//     before the timeline is imported). It picks VIDEOS[lang].main; both cuts are always built too
//     (VIDEOS[lang].with / .without), so `npm run tts` voices every line of both in one pass.
//   - Remotion bundle: the composition's input prop `variant` (render.mjs and deliver.mjs pass
//     --props with it); Root.tsx sizes the composition from that cut with calculateMetadata.
// No Remotion or browser imports here.
export type Variant = 'without' | 'with';
export const VARIANTS: Variant[] = ['without', 'with'];
export const DEFAULT_VARIANT: Variant = 'without';

export const asVariant = (v: unknown): Variant => (v === 'with' ? 'with' : 'without');

/** The cut the Node scripts work on (env VARIANT); `without` in the browser bundle. */
export const envVariant = (): Variant => {
  const env = typeof process !== 'undefined' && process?.env ? process.env : {};
  return asVariant(env.VARIANT);
};

/** Output-name suffix of a cut: main-en-landscape-without.mp4, youtube-chapters-en-with.txt. */
export const variantSuffix = (v: Variant): string => `-${v}`;
