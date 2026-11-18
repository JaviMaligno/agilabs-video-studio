// Reel 34 (2026-11-17), script v8: "I taught a small AI one new thing. Afterwards, it got worse at doing
// what it's told. And it kept passing its exam." From "The Forgetting You Don't Measure". Every example on
// screen is real (ARC-Easy, IFEval, the experiment's command generator). Classic animation (ExamStory).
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
    anim('hook', 'ExamStory', { mode: 'hook' }, [say(0.15, "I taught a small AI one new thing. Afterwards, it got worse at doing what it's told. And it kept passing its exam.", '', { en: "I taught a small A I one new thing. Afterwards, it got worse at doing what it's told. And it kept passing its exam." })], { min: 5 }),
    cued(anim('skill', 'ExamStory', { mode: 'skill' }, [say(0.15, 'The new thing: predict what a computer prints when you type a command. It learned it well, from 36% right to 90%.', '', { en: 'The new thing: predict what a computer prints when you type a command. It learned it well, from thirty-six percent right to ninety.' })], { min: 5 }), (s) => [at(s, 0, 'ninety')]),
    cued(anim('quiz', 'ExamStory', { mode: 'quiz' }, [say(0.15, "The exam was a general knowledge quiz. Questions like: plants use sunlight to make… soil, minerals, food, or water? It lost some points there. But that wasn't all it lost.", '')], { min: 6 }), (s) => [at(s, 0, 'food'), at(s, 0, 'points')]),
    cued(anim('rewrite', 'ExamStory', { mode: 'rewrite' }, [say(0.15, "Before we get there: there are two ways to teach an AI something new, and which one you pick matters. The first: let it rewrite everything it knows. That's called full fine-tuning.", '', { en: "Before we get there: there are two ways to teach an A I something new, and which one you pick matters. The first: let it rewrite everything it knows. That's called full fine-tuning." })], { min: 4.6 }), (s) => [at(s, 0, 'full'), at(s, 0, 'first')]),
    cued(anim('notebook', 'ExamStory', { mode: 'notebook', blend: true }, [say(0.15, "The second: freeze what it knows, and add a small notebook on top. That's called LoRA.", '', { en: "The second: freeze what it knows, and add a small notebook on top. That's called Lora." })], { min: 4.6 }), (s) => [at(s, 0, 'called')]),
    cued(anim('both', 'ExamStory', { mode: 'both' }, [say(0.15, 'Both learned the new skill just as well. On the quiz, the rewrite lost some points. The notebook, almost nothing.', '')], { min: 5 }), (s) => [at(s, 0, 'quiz')]),
    cued(anim('instr', 'ExamStory', { mode: 'instr', blend: true }, [say(0.15, "Then the tests the quiz couldn't see. Simple instructions, like: write a riddle for kids, without using any commas. After the rewrite, it got them right a third less often.", '')], { min: 5 }), (s) => [at(s, 0, 'third')]),
    anim('instr2', 'ExamStory', { mode: 'instr2', blend: true }, [say(0.15, 'With the notebook, slightly more often.', '')], { min: 3.4 }),
    cued(anim('unseen', 'ExamStory', { mode: 'unseen', blend: true }, [say(0.15, 'And commands it had never practised, like turning a word backwards. The rewrite scored zero. It had memorised the examples, not the skill. The notebook still got some right.', '')], { min: 6 }), (s) => [at(s, 0, 'zero'), at(s, 0, 'memorised'), at(s, 0, 'some')]),
    anim('close', 'ExamStory', { mode: 'close' }, [say(0.15, 'One exam shows you one cost. When you teach an AI something new, check what else it lost, and how you taught it.', '', { en: 'One exam shows you one cost. When you teach an A I something new, check what else it lost, and how you taught it.' })], { min: 5 }),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
