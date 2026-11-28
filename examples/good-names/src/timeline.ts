// Reel 37 (2026-11-18), script v6: "I wrecked the code an AI had to fix. Gibberish names, no folders, no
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
    cued(anim('tidy', 'DrawerStory', { mode: 'tidy' }, [say(0.15, 'We keep things tidy for people: clear labels, folders, notes. Does an AI even need any of that?', '', { en: 'We keep things tidy for people: clear labels, folders, notes. Does an A I even need any of that?' })], { min: 5 }), (s) => [at(s, 0, 'that')]),
    cued(anim('reads', 'DrawerStory', { mode: 'reads' }, [say(0.15, 'It reads anything. Paste it the messiest text you have, and it still gets it.', '')], { min: 4.6 }), (s) => [at(s, 0, 'gets')]),
    cued(anim('wreck', 'DrawerStory', { mode: 'wreck' }, [say(0.15, 'So I tested it on code. I hid bugs in it and let an AI fix them. But first, I wrecked it: gibberish names, no folders, no notes. The program still worked exactly the same.', '', { en: 'So I tested it on code. I hid bugs in it and let an A I fix them. But first, I wrecked it: gibberish names, no folders, no notes. The program still worked exactly the same.' })], { min: 7 }), (s) => [at(s, 0, 'bugs'), at(s, 0, 'wrecked'), at(s, 0, 'same')]),
    cued(anim('bet', 'DrawerStory', { mode: 'bet' }, [say(0.15, "My bet: losing the folders would hurt most. It wouldn't know where to look.", '')], { min: 4.6 }), (s) => [at(s, 0, 'know')]),
    cued(anim('small', 'DrawerStory', { mode: 'small' }, [say(0.15, 'In a small project, it barely noticed.', '')], { min: 5.5 }), (s) => [at(s, 0, 'small')]),
    cued(anim('big', 'DrawerStory', { mode: 'big' }, [say(0.15, 'In a big one, it fell apart. Even with clean code, it fixed about half the bugs. With the wrecked code, a quarter.', '')], { min: 6 }), (s) => [at(s, 0, 'half'), at(s, 0, 'quarter'), at(s, 0, 'big')]),
    cued(anim('search', 'DrawerStory', { mode: 'search' }, [say(0.15, "And the folders? They barely mattered. My guess: it searched for a word, like Ctrl+F, and went straight to the right drawer. Finding things wasn't the problem.", '', { en: "And the folders? They barely mattered. My guess: it searched for a word, like control F, and went straight to the right drawer. Finding things wasn't the problem." })], { min: 6 }), (s) => [at(s, 0, 'barely'), at(s, 0, 'searched'), at(s, 0, 'problem')]),
    cued(anim('exam', 'DrawerStory', { mode: 'exam' }, [say(0.15, 'Reading was. Like an exam against the clock where every question is badly written: in the big project, it ran out of time.', '')], { min: 6 }), (s) => [at(s, 0, 'time')]),
    cued(anim('names', 'DrawerStory', { mode: 'names' }, [say(0.15, "Back in the small project, I gave things back to the wrecked code one at a time. Only one made a real difference: the names. 'get birth date' instead of 'f183'.", '', { en: 'Back in the small project, I gave things back to the wrecked code one at a time. Only one made a real difference: the names. Get birth date, instead of f one eighty-three.' })], { min: 13.4 }), (s) => [at(s, 0, 'gave'), at(s, 0, 'names'), at(s, 0, 'birth')]),
    cued(anim('verdict', 'DrawerStory', { mode: 'verdict' }, [say(0.15, 'My takeaway: an AI reads mess well, but not for free. And when nothing else is left, it needs what we need: a good name.', '', { en: 'My takeaway: an A I reads mess well, but not for free. And when nothing else is left, it needs what we need: a good name.' })], { min: 5 }), (s) => [at(s, 0, 'name')]),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
