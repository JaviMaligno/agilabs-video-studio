// Reel 23 rewrite (2026-11-15): "The note that was true". Narration from the approved script v3
// (~/Desktop/AGILabs-redes/guiones-reconversion-2026-11-14.md). Every scene is a Codex illustration
// with the words, faces and motion drawn in code (NoteTrue), the method chosen for reel 20. The v1
// article video (PinnedNote, MemoryWall, MemoryStory) is in git history; its components stay registered.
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
      anim('hook', 'NoteTrue', { mode: 'hook' }, [
        say(0.1, 'My AI keeps notes about my work. One was pointing at a door that no longer exists.', ''),
      ]),
      (s) => [at(s, 0, 'door')],
    ),
    cued(
      anim('july', 'NoteTrue', { mode: 'july', blend: true }, [say(0.15, 'It was true when it wrote it, in July. Then things changed, and the note stayed put.', '')]),
      (s) => [at(s, 0, 'july'), at(s, 0, 'changed'), at(s, 0, 'stayed')],
    ),
    cued(
      anim('wall', 'NoteTrue', { mode: 'wall' }, [
        say(0.15, 'I checked its notes.', ''),
        say(0, 'Three had gone bad, and not one was a mistake.', ''),
      ]),
      (s) => [start(s, 1), at(s, 1, 'mistake')],
    ),
    cued(
      anim('pref', 'NoteTrue', { mode: 'pref', blend: true }, [
        say(0.15, "Not every note rots. 'Likes short emails' only changes when I change my mind.", ''),
      ]),
      (s) => [at(s, 0, 'likes'), at(s, 0, 'mind')],
    ),
    cued(
      anim('rot', 'NoteTrue', { mode: 'rot', blend: true }, [
        say(0.15, "The ones that rot say 'right now': 'this is pending', 'for now it works like this'.", '', {
          en: "The ones that rot say: right now. This is pending. For now, it works like this.",
        }),
      ]),
      (s) => [at(s, 0, 'pending'), at(s, 0, 'for')],
    ),
    cued(
      anim('pending', 'NoteTrue', { mode: 'pending' }, [
        say(0.15, 'One still said an article was pending.', ''),
        say(0, 'It was already published.', ''),
      ]),
      (s) => [start(s, 1)],
    ),
    cued(
      anim('moving', 'NoteTrue', { mode: 'moving' }, [
        say(0.15, "Nobody goes back, because the day things change, you're busy changing them.", ''),
      ]),
      (s) => [at(s, 0, 'busy')],
    ),
    cued(
      anim('fix', 'NoteTrue', { mode: 'fix' }, [
        say(0.15, 'So the fix is one question when you finish something:', ''),
        say(0, "'What did we write down that stopped being true today?'", '', { en: 'What did we write down... that stopped being true today?' }),
      ]),
      (s) => [start(s, 1), at(s, 1, 'today')],
    ),
    cued(
      anim('close', 'NoteTrue', { mode: 'close' }, [
        say(0.15, "I only checked my own AI's notes.", ''),
        say(0, 'But what is yours remembering about you that was only true for now?', '', {
          en: 'But what is yours remembering about you... that was only true for now?',
        }),
      ], { min: 6.5 }),
      (s) => [start(s, 1)],
    ),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
