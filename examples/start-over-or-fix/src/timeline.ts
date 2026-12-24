// Reel 35 (2026-11-18), script v10: "Your AI is halfway through a job, and it's stuck. Should it tear it all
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
    cued(anim('relate', 'RestartStory', { mode: 'relate' }, [say(0.15, "You've been there too: a document or a presentation you've patched for hours. Keep fixing it, or start again?", '')], { min: 5 }), (s) => [at(s, 0, 'start')]),
    cued(anim('rule', 'RestartStory', { mode: 'rule' }, [say(0.15, 'A rule that went viral among AI builders says: start again. So I tested it, on real coding jobs.', '', { en: 'A rule that went viral among A I builders says: start again. So I tested it, on real coding jobs.' })], { min: 5 }), (s) => [at(s, 0, 'start'), at(s, 0, 'tested')]),
    cued(anim('bars', 'RestartStory', { mode: 'bars' }, [say(0.15, 'Starting fresh every time, the AI finished 69% of them. Just fixing its own work: 86%. The rule loses.', '', { en: 'Starting fresh every time, the A I finished sixty-nine percent of them. Just fixing its own work: eighty-six percent. The rule loses.' })], { min: 5 }), (s) => [at(s, 0, 'finished'), at(s, 0, 'fixing'), at(s, 0, 'loses')]),
    cued(anim('button', 'RestartStory', { mode: 'button' }, [say(0.15, 'Then I gave it a restart button, where it chooses how much to throw away: one file, a folder, or everything.', '')], { min: 4.6 }), (s) => [at(s, 0, 'one'), at(s, 0, 'everything')]),
    cued(anim('duo', 'RestartStory', { mode: 'duo' }, [say(0.15, 'The score barely moved. What surprised me was how they used it.', '')], { min: 4 }), (s) => [at(s, 0, 'used')]),
    cued(anim('presses', 'RestartStory', { mode: 'presses' }, [say(0.15, 'The stronger AI, like a scalpel: rarely, one file at a time.', '', { en: 'The stronger A I, like a scalpel: rarely, one file at a time.' })], { min: 4.2 }), (s) => [at(s, 0, 'scalpel'), at(s, 0, 'rarely')]),
    cued(anim('weak', 'RestartStory', { mode: 'weak' }, [say(0.15, 'The weaker one, like a wrecking ball: again and again, everything.', '')], { min: 4.6 }), (s) => [at(s, 0, 'like'), at(s, 0, 'everything')]),
    cued(anim('rescue', 'RestartStory', { mode: 'rescue' }, [say(0.15, 'On this job, patching never got there. Throwing out just the bad piece and redoing it did, twice. Every check passed.', '')], { min: 5 }), (s) => [at(s, 0, 'throwing'), at(s, 0, 'twice'), at(s, 0, 'passed')]),
    cued(anim('lost', 'RestartStory', { mode: 'lost' }, [say(0.15, "And the wrecking ball? It didn't help: those jobs were lost either way.", '')], { min: 4.2 }), (s) => [at(s, 0, 'lost')]),
    cued(anim('verdict', 'RestartStory', { mode: 'verdict' }, [say(0.15, "My takeaway, even for my own slides: keep fixing. And when you're stuck, try the scalpel before the wrecking ball.", '')], { min: 5 }), (s) => [at(s, 0, 'keep'), at(s, 0, 'stuck')]),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
