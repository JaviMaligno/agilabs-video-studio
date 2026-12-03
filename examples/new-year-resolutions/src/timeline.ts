// "Three AI habits for 2027" (New Year reel, Fri 1 Jan 2027), script v13 (script.md). Concept video, no
// experiment details in the voice: the scale of reel 28, the kitchen of reel 26 and the tower of reel 35,
// each habit landing as the same rubber stamp. From frame 0 a small tag says three habits are coming.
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
/** Adds to the scene's props values that depend on its lines' timing. */
const timed = (scene: Scene, extra: (s: Scene) => Record<string, unknown>): Scene => {
  if (scene.anim) scene.anim.props = { ...scene.anim.props, ...extra(scene) };
  return scene;
};

const build = (): Cuts => ({
  main: [
    // --- habit one: the scale, then the chat (no spoken sentence of its own: the stamp carries it) ---
    timed(
      anim('open', 'NYScale', { world: 'scale', mode: 'hook', tag: true, confetti: true }, [
        say(0.1, 'New year, and your scale says you lost two kilos. Do you weigh yourself again?', '', undefined, { emotion: 'curious' }),
      ]),
      (s) => ({ cues: [at(s, 0, 'lost')] }),
    ),
    timed(anim('gained', 'NYScaleTop', { world: 'scale', mode: 'gained', tag: true }, [say(0.15, 'No. But if it says you gained two, you do.', '')], { min: 6.8 }), (s) => {
      const off = at(s, 0, 'you do');
      return { cues: [at(s, 0, 'gained'), off, off + 0.7, off + 1.5] };
    }),
    timed(
      anim('ai', 'NYScaleChat', { world: 'scale', mode: 'ai', tag: true }, [
        say(0.15, "You do the same with AI: the answer you hoped for, you don't check.", '', { en: "You do the same with A I: the answer you hoped for, you don't check." }),
      ], { min: 7.4 }),
      (s) => ({ cues: [0.3, at(s, 0, 'the answer') + 0.2, s.lines[0].start + s.lines[0].dur + 0.5] }),
    ),
    timed(
      anim('habit1', 'NYHabit', { world: 'scale', mode: 'check', stamp: 1 }, [
        say(0.15, "That's the first of three AI habits I'm keeping this year.", '', { en: "That's the first of three A I habits I'm keeping this year." }),
      ], { min: 5 }),
      (s) => ({ stampAt: at(s, 0, 'first'), cues: [0.3, NaN] }),
    ),
    // --- habit two: the cook, its own dish, and a cook from another kitchen ---
    timed(anim('habit2', 'NYKitchen', { world: 'kitchen', mode: 'own', stamp: 2, collected: 1 }, [say(0.15, 'Habit number two: have a different AI review the answer.', '', { en: 'Habit number two: have a different A I review the answer.' })], { min: 5 }), (s) => ({
      stampAt: 0.6,
      cues: [at(s, 0, 'different')],
    })),
    timed(
      anim('kind', 'NYKitchen', { world: 'kitchen', mode: 'second', collected: 2 }, [
        say(0.15, "An AI is kind to its own work. A different one, from another company, isn't.", '', { en: "An A I is kind to its own work. A different one, from another company, isn't." }),
      ]),
      (s) => ({ cues: [at(s, 0, 'kind'), at(s, 0, 'different'), at(s, 0, "isn't")] }),
    ),
    timed(anim('opinion', 'NYKitchen', { world: 'kitchen', mode: 'opinion', collected: 2 }, [say(0.15, "It's still a second opinion, not a verdict.", '', undefined, { emotion: 'confident' })], { min: 5.6 }), (s) => ({
      cues: [at(s, 0, 'second'), at(s, 0, 'not a')],
    })),
    // --- habit three: fix the one bad block; what you've been told; why ---
    timed(
      anim('habit3', 'NYTower', { world: 'tower', mode: 'fix', stamp: 3, collected: 2 }, [
        say(0.15, "Habit number three: when the AI gets something wrong, tell it what's wrong and let it fix it.", '', {
          en: "Habit number three: when the A I gets something wrong, tell it what's wrong and let it fix it.",
        }),
      ]),
      (s) => ({ stampAt: 0.6, cues: [at(s, 0, 'tell'), at(s, 0, 'let it')] }),
    ),
    timed(anim('told', 'NYTower', { world: 'tower', mode: 'told', collected: 3 }, [say(0.15, "You've been told the opposite: wipe it, start fresh.", '')], { min: 4.6 }), (s) => ({ cues: [at(s, 0, 'wipe'), at(s, 0, 'start')] })),
    timed(anim('why', 'NYTower', { world: 'tower', mode: 'why', collected: 3 }, [say(0.15, 'But starting over throws away what already worked.', '', undefined, { emotion: 'confident' })], { min: 5.4 }), (s) => ({
      cues: [at(s, 0, 'what')],
    })),
    // --- the three stamps together ---
    timed(
      anim('final', 'NYFinal', { world: 'final', mode: 'final' }, [
        say(0.15, 'Check the good news. Get a second opinion. Fix before you restart. Happy New Year!', '', undefined, { emotion: 'confident', speed: 1.05 }),
      ], { min: 8 }),
      (s) => ({ cues: [at(s, 0, 'check'), at(s, 0, 'get'), at(s, 0, 'fix'), at(s, 0, 'happy')] }),
    ),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
