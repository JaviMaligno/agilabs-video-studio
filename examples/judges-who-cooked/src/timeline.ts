// Reel 26 (2026-11-18), script v5: "I hid the names and asked three AIs to judge each other's answers.
// Would they play fair?" From "Three Judges, Three Rankings". Cooking-contest frame; the everyday examples
// (boiling water, which cake) illustrate the two kinds of question. Classic animation (KitchenStory).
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
    cued(anim('contest', 'KitchenStory', { mode: 'contest' }, [say(0.15, "I hid the names and asked three AIs to judge each other's answers. Would they play fair?", '', { en: "I hid the names and asked three A I's to judge each other's answers. Would they play fair?" })], { min: 5 }), (s) => [at(s, 0, 'hid'), at(s, 0, 'judge'), at(s, 0, 'fair')]),
    anim('cooked', 'KitchenStory', { mode: 'cooked' }, [say(0.15, 'Like a cooking contest where the judges also cooked.', '')], { min: 4 }),
    cued(anim('boards', 'KitchenStory', { mode: 'boards' }, [say(0.15, 'Each one ranked the dishes differently. And each liked its own more than the other two judges did.', '')], { min: 5.5 }), (s) => [at(s, 0, 'differently'), at(s, 0, 'own'), at(s, 0, 'liked')]),
    cued(anim('style', 'KitchenStory', { mode: 'style' }, [say(0.15, 'My guess: even with the names hidden, each AI recognises its own style.', '', { en: 'My guess: even with the names hidden, each A I recognises its own style.' })], { min: 4.6 }), (s) => [at(s, 0, 'recognises')]),
    cued(anim('boil', 'KitchenStory', { mode: 'boil' }, [say(0.15, "But it depends on the question. When there's a right answer, like 'at what temperature does water boil?', the bias was small.", '')], { min: 5.5 }), (s) => [at(s, 0, 'boil'), at(s, 0, 'small')]),
    cued(anim('cake', 'KitchenStory', { mode: 'cake' }, [say(0.15, "When it's taste, like 'which cake is nicer?', it jumped: up to half the votes.", '')], { min: 4.6 }), (s) => [at(s, 0, 'jumped')]),
    cued(anim('order', 'KitchenStory', { mode: 'order' }, [say(0.15, 'One judge even picked whichever dish it tasted first. Swap them, and on taste it changed its verdict half the time.', '')], { min: 5.5 }), (s) => [at(s, 0, 'half')]),
    cued(anim('coin', 'KitchenStory', { mode: 'coin' }, [say(0.15, "Worse: on taste, the three judges agreed with each other about as often as a coin toss. So adding judges won't fix it.", '')], { min: 5.5 }), (s) => [at(s, 0, 'coin')]),
    cued(anim('diners', 'KitchenStory', { mode: 'diners' }, [say(0.15, "My takeaway: if there's a right answer, any good judge will do. If it's taste, don't let an AI judge its own answer. Ask the people it's for.", '', { en: "My takeaway: if there's a right answer, any good judge will do. If it's taste, don't let an A I judge its own answer. Ask the people it's for." })], { min: 5.5 }), (s) => [at(s, 0, 'judge', 1), at(s, 0, 'ask'), at(s, 0, 'people')]),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
