// Reel 27 rewrite (2026-11-16): "Number one… at what?", script v6 (approved by Javier, cover A).
// Explains what a benchmark is and what benchmaxing is, from the article "Benchmaxing: Winning the
// Exam Is Not Doing Better Work": familiarity with the test, selective reporting (27 private Meta
// variants on LMArena, The Leaderboard Illusion) and, as the other side, the METR gap (19% longer,
// felt faster), which is not presented as benchmaxing. Classic animation drawn entirely in code
// (BenchStage): characters, props and motion as SVG, no still images.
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
      anim('hook', 'BenchStage', { mode: 'hook' }, [say(0.1, "Every new AI arrives with a score: 'number one on the test'.", '')]),
      (s) => [at(s, 0, 'score'), at(s, 0, 'number')],
    ),
    cued(
      anim('exam', 'BenchStage', { mode: 'exam' }, [
        say(0.15, 'That test is a benchmark: the same exam for every AI, so they can be compared.', ''),
        say(0, 'There are exams for coding, for maths, for writing, even for describing images.', ''),
      ]),
      (s) => [at(s, 0, 'benchmark'), at(s, 0, 'same'), at(s, 0, 'compared'), at(s, 1, 'coding'), at(s, 1, 'maths'), at(s, 1, 'writing'), at(s, 1, 'images')],
    ),
    cued(
      anim('catch', 'BenchStage', { mode: 'catch' }, [
        say(0.15, 'The catch: you can get better at the exam without getting better at the job.', ''),
        say(0, "That's benchmaxing.", ''),
      ]),
      (s) => [at(s, 0, 'exam'), at(s, 0, 'job'), start(s, 1)],
    ),
    cued(
      anim('practice', 'BenchStage', { mode: 'practice' }, [say(0.15, 'Like practising on questions too much like the test.', '')]),
      (s) => [at(s, 0, 'practising'), at(s, 0, 'test')],
    ),
    cued(
      anim('show', 'BenchStage', { mode: 'show' }, [say(0.15, 'Or only showing the results you like.', '')], { min: 2.6 }),
      (s) => [at(s, 0, 'showing'), at(s, 0, 'like')],
    ),
    cued(
      anim('meta', 'BenchStage', { mode: 'meta' }, [
        say(0.15, 'Before one launch, Meta tried twenty-seven private versions on a ranking where people vote, as the rules allowed.', ''),
        say(0, 'You saw one.', ''),
      ]),
      (s) => [at(s, 0, 'twenty'), at(s, 0, 'ranking'), at(s, 0, 'allowed'), start(s, 1), at(s, 0, 'meta')],
    ),
    cued(
      anim('metr', 'BenchStage', { mode: 'metr' }, [
        say(0.15, 'And even with no tricks, the exam can miss the job:', ''),
        say(0, 'in one study, experienced programmers using AI took nineteen percent longer… and felt faster.', '', {
          en: 'in one study, experienced programmers using AI took nineteen percent longer... and felt faster.',
        }),
      ]),
      (s) => [start(s, 1), at(s, 1, 'nineteen'), at(s, 1, 'felt')],
    ),
    cued(
      anim('lie', 'BenchStage', { mode: 'lie' }, [say(0.15, "A high score isn't a lie. It just tells you about that exam.", '')]),
      (s) => [at(s, 0, 'lie'), at(s, 0, 'exam')],
    ),
    cued(
      anim('email', 'BenchStage', { mode: 'email' }, [say(0.15, 'So before you choose, give the same email to two of them, and keep the one that helps.', '')]),
      (s) => [at(s, 0, 'email'), at(s, 0, 'two'), at(s, 0, 'keep')],
    ),
    cued(
      anim('close', 'BenchStage', { mode: 'close' }, [say(0.15, 'Number one… at what?', '', { en: 'Number one... at what?' })], { min: 2.8 }),
      (s) => [at(s, 0, 'what')],
    ),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
