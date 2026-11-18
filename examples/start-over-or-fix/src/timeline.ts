// Reel 35 (2026-11-18), script v7: "Your AI is halfway through a job, and it's stuck. Should it tear it all
// down and start over?" From "Let the Loop Iterate" (restart-vs-iterate). The job on screen is the real
// CooperBench task; the rule is the viral "let the loop restart" (attribution unverified, so no name).
// Classic animation (RestartStory).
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
    cued(anim('hook', 'RestartStory', { mode: 'hook' }, [say(0.15, "Your AI is halfway through a job, and it's stuck. Should it tear it all down and start over?", '', { en: "Your A I is halfway through a job, and it's stuck. Should it tear it all down and start over?" })], { min: 5 }), (s) => [at(s, 0, 'stuck'), at(s, 0, 'tear'), at(s, 0, 'over')]),
    cued(anim('rule', 'RestartStory', { mode: 'rule', blend: true }, [say(0.15, "A rule that went viral among AI builders says yes: when it's stuck, throw it all away and start fresh.", '', { en: "A rule that went viral among A I builders says yes: when it's stuck, throw it all away and start fresh." })], { min: 5 }), (s) => [at(s, 0, 'throw'), at(s, 0, 'fresh')]),
    cued(anim('test', 'RestartStory', { mode: 'test' }, [say(0.15, 'So I tested it. Two AIs, a stronger one and a weaker one. 29 real coding jobs, each one run three times.', '', { en: "So I tested it. Two A I's, a stronger one and a weaker one. Twenty-nine real coding jobs, each one run three times." })], { min: 5 }), (s) => [at(s, 0, 'three')]),
    cued(anim('bars', 'RestartStory', { mode: 'bars' }, [say(0.15, 'With the same four tries, starting fresh every time, the stronger AI finished 69% of the jobs. Just fixing its own work: 86%. The rule loses.', '', { en: 'With the same four tries, starting fresh every time, the stronger A I finished sixty-nine percent of the jobs. Just fixing its own work: eighty-six percent. The rule loses.' })], { min: 5 }), (s) => [at(s, 0, 'finished'), at(s, 0, 'fixing'), at(s, 0, 'loses')]),
    cued(anim('job', 'RestartStory', { mode: 'job' }, [say(0.15, "But fixing gets stuck too. Like on this job: when a website says 'not allowed', make it also say what is allowed.", '')], { min: 5 }), (s) => [at(s, 0, 'website'), at(s, 0, 'allowed', 1)]),
    cued(anim('fixing', 'RestartStory', { mode: 'fixing' }, [say(0.15, 'After each try, a checklist of what still fails. The stronger AI kept fixing, and never got every check to pass.', '', { en: 'After each try, a checklist of what still fails. The stronger A I kept fixing, and never got every check to pass.' })], { min: 5 }), (s) => [at(s, 0, 'kept'), at(s, 0, 'never')]),
    cued(anim('button', 'RestartStory', { mode: 'button' }, [say(0.15, 'So I gave it a restart button, where it chooses how much to throw away: one file, or everything.', '')], { min: 4.6 }), (s) => [at(s, 0, 'one'), at(s, 0, 'everything')]),
    cued(anim('rescue', 'RestartStory', { mode: 'rescue', blend: true }, [say(0.15, 'Same job. It threw away one file and rebuilt it. Then once more. On the last try, every check passed.', '')], { min: 5 }), (s) => [at(s, 0, 'threw'), at(s, 0, 'once'), at(s, 0, 'passed')]),
    cued(anim('presses', 'RestartStory', { mode: 'presses' }, [say(0.15, 'And it barely used the button: seven presses over all its runs. Mostly for a single file. A scalpel.', '')], { min: 4.6 }), (s) => [at(s, 0, 'single'), at(s, 0, 'seven')]),
    cued(anim('weak', 'RestartStory', { mode: 'weak' }, [say(0.15, 'The weaker AI pressed it 34 times, and mostly blew everything up. A wrecking ball. And on those jobs, it lost almost every one anyway, button or not.', '', { en: 'The weaker A I pressed it thirty-four times, and mostly blew everything up. A wrecking ball. And on those jobs, it lost almost every one anyway, button or not.' })], { min: 6 }), (s) => [at(s, 0, 'pressed'), at(s, 0, 'ball'), at(s, 0, 'those'), at(s, 0, 'anyway')]),
    cued(anim('overall', 'RestartStory', { mode: 'overall' }, [say(0.15, 'Overall, the score barely moved: the stronger AI only needed the button on four jobs, and saved three. What mattered was knowing what to throw away.', '', { en: 'Overall, the score barely moved: the stronger A I only needed the button on four jobs, and saved three. What mattered was knowing what to throw away.' })], { min: 5 }), (s) => [at(s, 0, 'barely'), at(s, 0, 'four'), at(s, 0, 'saved')]),
    cued(anim('verdict', 'RestartStory', { mode: 'verdict' }, [say(0.15, "So on code that already exists, don't start over from scratch. Start over only if you know what to throw away.", '')], { min: 5 }), (s) => [at(s, 0, 'only')]),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
