// Reel 24 rewrite (2026-11-16): "The fix that loses". Narration from the approved script v3
// (~/Desktop/AGILabs-redes/guiones-reconversion-2026-11-14.md). Every scene is a Codex illustration
// with the words, faces and motion drawn in code (FixLoses), the method of reels 20 and 23.
// Source: explicit-state-misremembers (SKILL.state replication): a retroactive correction is applied
// in 70 of 72 episodes with explicit state (the notepad) and 10 of 72 with the full transcript (the
// scroll). Scenes on the same picture blend (`blend: true`): aisle 1/3/4, scroll 5/6, notepad 7/8.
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
      anim('hook', 'FixLoses', { mode: 'hook' }, [say(0.1, 'I corrected an AI. The fix was right there… and it kept using the old fact.', '', { en: 'I corrected an AI. The fix was right there... and it kept using the old fact.' })]),
      (s) => [at(s, 0, 'fix'), at(s, 0, 'old')],
    ),
    cued(
      anim('scroll', 'FixLoses', { mode: 'scroll' }, [
        say(0.15, 'Picture the AI as a robot running a warehouse.', ''),
        say(0, "Everything it's told goes on one long scroll, like a chat.", ''),
      ]),
      (s) => [start(s, 1), at(s, 1, 'chat')],
    ),
    cued(
      anim('file', 'FixLoses', { mode: 'file' }, [
        say(0.15, 'It files a box on shelf twelve.', ''),
        say(0, 'Later, a message: that box never actually made it onto the shelf. Twelve is empty.', ''),
      ]),
      (s) => [at(s, 0, 'files'), at(s, 1, 'message'), at(s, 1, 'never'), at(s, 1, 'empty')],
    ),
    cued(
      anim('past', 'FixLoses', { mode: 'past', blend: true }, [say(0.15, "Next box. It walks right past twelve, sure it's full.", '')]),
      (s) => [at(s, 0, 'walks'), at(s, 0, 'sure')],
    ),
    cued(
      anim('both', 'FixLoses', { mode: 'both' }, [say(0.15, "It didn't forget. The old fact and the fix are both on the scroll.", '')]),
      (s) => [at(s, 0, 'old'), at(s, 0, 'fix')],
    ),
    cued(
      anim('trust', 'FixLoses', { mode: 'trust', blend: true }, [say(0.15, 'And almost every time, it trusts the old one.', '')]),
      (s) => [at(s, 0, 'trusts')],
    ),
    cued(
      anim('notepad', 'FixLoses', { mode: 'notepad' }, [
        say(0.15, 'Now take the scroll away and give it a tiny notepad:', ''),
        say(0, 'just the current facts.', ''),
      ]),
      (s) => [at(s, 0, 'away'), at(s, 0, 'notepad'), start(s, 1)],
    ),
    cued(
      anim('erase', 'FixLoses', { mode: 'erase', blend: true }, [
        say(0.15, 'The fix erases the old line.', ''),
        say(0, 'And it gets it right almost every time.', ''),
      ]),
      (s) => [at(s, 0, 'erases'), at(s, 1, 'right')],
    ),
    cued(
      anim('chat', 'FixLoses', { mode: 'chat' }, [
        say(0.15, "My lesson for chats: when plans change, don't argue with the old version.", ''),
        say(0, 'Start fresh, with just the current facts.', ''),
      ]),
      (s) => [at(s, 0, 'argue'), start(s, 1), at(s, 1, 'current')],
    ),
    cued(
      anim('close', 'FixLoses', { mode: 'close' }, [say(0.15, "How many times have you typed 'no, I said…'?", '', { en: 'How many times have you typed... no, I said...?' })], { min: 4 }),
      (s) => [at(s, 0, 'typed'), at(s, 0, 'said')],
    ),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
