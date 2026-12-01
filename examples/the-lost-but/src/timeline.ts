// Reel 25 rewrite (2026-11-16): "The lost 'but'", script v6 (approved by Javier). The concept of
// what-has-already-happened told in an everyday office plan, no experiment on screen: a note that
// states a dependency and cancels it with a 'but' in the same sentence; some AIs repeat the 'but' and
// still order the tasks by the dependency; saying only what is true leaves nothing to order.
// Measured on today's models (2026-11-16): office version Claude Haiku 6/8 ("B depends on A, even
// though you take the figures from the dashboard"), direct wording 0/40. Codex office scenes with the
// words, the robot's face and the motion drawn in code (LostBut). Same-picture scenes blend.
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
const start = (scene: Scene, line: number): number => scene.lines[line]?.start ?? NaN;
const cued = (scene: Scene, cues: (s: Scene) => number[]): Scene => {
  if (scene.anim) scene.anim.props = { ...scene.anim.props, cues: cues(scene) };
  return scene;
};

const build = (): Cuts => ({
  main: [
    cued(
      anim('hook', 'LostBut', { mode: 'hook' }, [say(0.1, "Your AI can read your 'but'… and still ignore it.", '', { en: "Your AI can read your 'but'... and still ignore it." })]),
      (s) => [at(s, 0, 'but'), at(s, 0, 'ignore')],
    ),
    cued(
      anim('monday', 'LostBut', { mode: 'monday' }, [
        say(0.15, 'Say you ask it to plan your Monday.', ''),
        say(0, 'Two jobs: A, the sales numbers, three hours. B, the slides.', ''),
      ]),
      (s) => [at(s, 0, 'plan'), at(s, 1, 'sales'), at(s, 1, 'slides')],
    ),
    cued(
      anim('note', 'LostBut', { mode: 'note', blend: true }, [say(0.15, "Your note: 'The slides use A's numbers, but I'll take them from the dashboard.'", '')]),
      (s) => [at(s, 0, 'slides'), at(s, 0, 'but'), at(s, 0, 'dashboard')],
    ),
    cued(
      anim('answer', 'LostBut', { mode: 'answer' }, [say(0.15, "Some AIs answer: 'Do A first. B depends on it.'", '')]),
      (s) => [at(s, 0, 'first'), at(s, 0, 'depends')],
    ),
    cued(
      anim('waits', 'LostBut', { mode: 'waits', blend: true }, [say(0.15, "It read your 'but'. It even repeated it. And the slides still wait three hours.", '')]),
      (s) => [at(s, 0, 'repeated'), at(s, 0, 'wait')],
    ),
    cued(
      anim('truth', 'LostBut', { mode: 'truth' }, [say(0.15, "So say only what's true: 'The slides take their numbers from the dashboard.'", '')]),
      (s) => [at(s, 0, 'true'), at(s, 0, 'dashboard')],
    ),
    cued(
      anim('nothing', 'LostBut', { mode: 'nothing' }, [say(0.15, 'Now nothing waits.', '')], { min: 2.6 }),
      (s) => [at(s, 0, 'nothing')],
    ),
    cued(
      anim('close', 'LostBut', { mode: 'close' }, [say(0.15, "Where's the 'but' in your instructions?", '')], { min: 3.2 }),
      (s) => [at(s, 0, 'but')],
    ),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
