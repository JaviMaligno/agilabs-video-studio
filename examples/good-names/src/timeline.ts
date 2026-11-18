// Reel 37 (2026-11-18), script v3: "I wrecked the code an AI had to fix. Gibberish names, no folders, no
// notes. Did it even care?" From "Bad Code Doesn't Hurt an Agent. Until the Repository Is Large." Opaque
// names follow the experiment's pattern (f12, K3). Classic animation (DrawerStory).
import type { Cuts, Scene } from './types.ts';
import { WORDS } from './audio.generated.ts';
import { anim, outro, say, videos, voice } from './narrate.ts';

/**
 * Scene second where `word` (its nth occurrence) is spoken in line `line`: from the TTS word timings
 * (Cartesia), or, with none (Kokoro), from the word's position in the spoken text.
 */
const at = (scene: Scene, line: number, word: string, nth = 0): number => {
  const l = scene.lines[line];
  if (!l) return NaN;
  const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
  const words = WORDS[voice()]?.[l.key];
  if (words) {
    const w = words.filter((x) => norm(x[0]) === norm(word))[nth];
    return w ? +(l.start + w[1]).toFixed(3) : NaN;
  }
  const text = (l.spoken?.[l.voice] ?? l.text[l.voice] ?? '').toLowerCase();
  let i = -1;
  for (let k = 0; k <= nth; k++) i = text.indexOf(word.toLowerCase(), i + 1);
  return i < 0 || !text.length ? NaN : +(l.start + (l.dur * i) / text.length).toFixed(3);
};
const cued = (scene: Scene, cues: (s: Scene) => number[]): Scene => {
  if (scene.anim) scene.anim.props = { ...scene.anim.props, cues: cues(scene) };
  return scene;
};

const build = (): Cuts => ({
  main: [
    cued(anim('hook', 'DrawerStory', { mode: 'hook' }, [say(0.15, 'I wrecked the code an AI had to fix. Gibberish names, no folders, no notes. Did it even care?', '', { en: 'I wrecked the code an A I had to fix. Gibberish names, no folders, no notes. Did it even care?' })], { min: 5 }), (s) => [at(s, 0, 'care')]),
    cued(anim('sheet', 'DrawerStory', { mode: 'sheet' }, [say(0.15, "You've seen this at work: a spreadsheet where every column is called col1, col2, col3.", '', { en: "You've seen this at work: a spreadsheet where every column is called col one, col two, col three." })], { min: 5 }), (s) => [at(s, 0, 'called')]),
    cued(anim('bet', 'DrawerStory', { mode: 'bet' }, [say(0.15, "My bet: losing the folders would hurt most. It wouldn't know where to look.", '')], { min: 4.6 }), (s) => [at(s, 0, 'know')]),
    cued(anim('same', 'DrawerStory', { mode: 'same' }, [say(0.15, 'The program still worked exactly the same. Then I hid bugs in it, and let the AI fix them.', '', { en: 'The program still worked exactly the same. Then I hid bugs in it, and let the A I fix them.' })], { min: 5 }), (s) => [at(s, 0, 'same'), at(s, 0, 'bugs'), at(s, 0, 'fix')]),
    anim('small', 'DrawerStory', { mode: 'small' }, [say(0.15, 'In a small project, it barely noticed.', '')], { min: 4 }),
    cued(anim('big', 'DrawerStory', { mode: 'big' }, [say(0.15, 'In a big one, it fell apart. Even with clean code, it fixed about half the bugs. With the wrecked code, a quarter.', '')], { min: 6 }), (s) => [at(s, 0, 'half'), at(s, 0, 'quarter')]),
    cued(anim('search', 'DrawerStory', { mode: 'search' }, [say(0.15, "And the folders? They barely mattered. My guess: it just searched. Finding things wasn't the problem.", '')], { min: 5 }), (s) => [at(s, 0, 'barely'), at(s, 0, 'searched'), at(s, 0, 'problem')]),
    cued(anim('exam', 'DrawerStory', { mode: 'exam' }, [say(0.15, 'Reading them was. Like an exam against the clock where every question is badly written: in the big project, it ran out of time.', '')], { min: 6 }), (s) => [at(s, 0, 'time')]),
    cued(anim('names', 'DrawerStory', { mode: 'names' }, [say(0.15, "Back in the small project, I gave things back to the wrecked code one at a time. Only one made a real difference: the names. 'validate' instead of 'f2'.", '', { en: 'Back in the small project, I gave things back to the wrecked code one at a time. Only one made a real difference: the names. Validate, instead of f two.' })], { min: 6 }), (s) => [at(s, 0, 'gave'), at(s, 0, 'names'), at(s, 0, 'validate')]),
    cued(anim('verdict', 'DrawerStory', { mode: 'verdict' }, [say(0.15, 'My takeaway: for an AI, like for a person, the cheapest help is a good name. Even in a spreadsheet.', '', { en: 'My takeaway: for an A I, like for a person, the cheapest help is a good name. Even in a spreadsheet.' })], { min: 5 }), (s) => [at(s, 0, 'name')]),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
