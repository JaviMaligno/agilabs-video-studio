// Reel 24 rewrite (2026-11-16): "The fix that loses", script v9 (approved by Javier). The concept of
// explicit-state-misremembers told entirely in an everyday chat, with no experiment on screen: a fix
// from way back sits in the chat next to the old plan, and in a long chat the old plan can win;
// restating the current facts right before it acts, or a fresh chat with only those, gets it right.
// Codex illustrations of one kitchen with the words, the robot's face and the motion drawn in code
// (FixLoses). Scenes on the same picture blend (`blend: true`).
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
      anim('hook', 'FixLoses', { mode: 'hook' }, [
        say(0.1, 'Say you ask your AI to book dinner for four on Saturday.', ''),
        say(0, 'Then plans change: six people, not four. You tell it.', ''),
      ]),
      (s) => [at(s, 0, 'book'), start(s, 1), at(s, 1, 'tell')],
    ),
    cued(
      anim('books', 'FixLoses', { mode: 'books', blend: true }, [
        say(0.15, 'You keep chatting: the place, the time, an allergy… and then it books a table for four.', '', {
          en: 'You keep chatting: the place, the time, an allergy... and then it books a table for four.',
        }),
      ]),
      (s) => [at(s, 0, 'place'), at(s, 0, 'time'), at(s, 0, 'allergy'), at(s, 0, 'books')],
    ),
    cued(
      anim('there', 'FixLoses', { mode: 'there' }, [say(0.15, "It didn't forget. Your fix is right there in the chat.", '')]),
      (s) => [at(s, 0, 'fix')],
    ),
    cued(
      anim('four', 'FixLoses', { mode: 'four', blend: true }, [
        say(0.15, "But 'four' is still there too, further up.", ''),
        say(0, 'And in a long chat, the old plan can easily win.', ''),
      ]),
      (s) => [at(s, 0, 'four'), start(s, 1), at(s, 1, 'win')],
    ),
    cued(
      anim('restate', 'FixLoses', { mode: 'restate' }, [
        say(0.15, 'So before it books, say it all again in one message: Saturday, 8 pm, six people, gluten-free.', '', {
          en: 'So before it books, say it all again in one message: Saturday, eight p.m., six people, gluten-free.',
        }),
      ]),
      (s) => [at(s, 0, 'again'), at(s, 0, 'saturday'), at(s, 0, 'gluten')],
    ),
    cued(
      anim('fresh', 'FixLoses', { mode: 'fresh', blend: true }, [say(0.15, 'Or start a new chat with just that. No old plan left to pick.', '')]),
      (s) => [at(s, 0, 'new'), at(s, 0, 'pick')],
    ),
    cued(
      anim('close', 'FixLoses', { mode: 'close' }, [say(0.15, "What's the worst thing your AI kept getting wrong?", '')], { min: 3.5 }),
      (s) => [at(s, 0, 'worst')],
    ),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
