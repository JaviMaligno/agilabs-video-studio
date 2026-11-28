// Reel 36 (2026-11-18), script v2: "Two AIs on one job. That should beat one AI alone, right?" From
// "Coding Agents and Teamwork: Social Skills, or Structure?". The study card and the silent agent's
// messages are real. Classic animation (BridgeStory).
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
    cued(anim('hook', 'BridgeStory', { mode: 'hook' }, [say(0.15, 'Two AIs on one job. That should beat one AI alone, right?', '', { en: "Two A I's on one job. That should beat one A I alone, right?" })], { min: 4.5 }), (s) => [at(s, 0, 'right')]),
    cued(anim('relate', 'BridgeStory', { mode: 'relate' }, [say(0.15, 'Think of a group project: you write one half, someone else writes the other. Then you try to stick them together.', '')], { min: 5 }), (s) => [at(s, 0, 'stick')]),
    cued(anim('solo', 'BridgeStory', { mode: 'solo' }, [say(0.15, 'With AIs it went badly. On its own, my AI finished 30% of the coding jobs.', '', { en: 'With A I\'s it went badly. On its own, my A I finished thirty percent of the coding jobs.' })], { min: 5 }), (s) => [at(s, 0, 'own'), at(s, 0, 'jobs')]),
    cued(anim('pair', 'BridgeStory', { mode: 'pair' }, [say(1.0, 'As a pair: 7%.', '', { en: 'As a pair: seven percent.' })], { min: 4.6 }), (s) => [at(s, 0, 'seven')]),
    cued(anim('study', 'BridgeStory', { mode: 'study' }, [say(0.15, 'A study says they lack social skills.', '')], { min: 3.6 }), (s) => [at(s, 0, 'social'), at(s, 0, 'study')]),
    cued(anim('talk', 'BridgeStory', { mode: 'talk' }, [say(0.15, "But they did talk, all the time. One read its partner's request, told itself 'I should respond'... and never did.", '')], { min: 6 }), (s) => [at(s, 0, 'request'), at(s, 0, 'told'), at(s, 0, 'never')]),
    cued(anim('boss', 'BridgeStory', { mode: 'boss' }, [say(0.15, "So I tried the study's own fix: a boss, who does one half and stitches both together. They scored zero. The boss finished its own half, and never added its partner's.", '')], { min: 6 }), (s) => [at(s, 0, 'zero'), at(s, 0, 'never')]),
    cued(anim('worked', 'BridgeStory', { mode: 'worked' }, [say(0.15, 'What worked: not leaving the stitching for the end.', '')], { min: 4 }), (s) => [at(s, 0, 'end')]),
    cued(anim('turns', 'BridgeStory', { mode: 'turns' }, [say(0.15, "Take turns: the second builds on top of the first one's finished work. Nothing left to stitch.", '')], { min: 5 }), (s) => [at(s, 0, 'second'), at(s, 0, 'nothing')]),
    cued(anim('third', 'BridgeStory', { mode: 'third' }, [say(0.15, 'Or give the stitching to a third AI, whose only job is that.', '', { en: 'Or give the stitching to a third A I, whose only job is that.' })], { min: 4.2 }), (s) => [at(s, 0, 'only')]),
    cued(anim('climb', 'BridgeStory', { mode: 'climb' }, [say(0.15, 'From 7%, both climbed back to where one AI alone was.', '', { en: 'From seven percent, both climbed back to where one A I alone was.' })], { min: 4.2 }), (s) => [at(s, 0, 'climbed'), at(s, 0, 'alone')]),
    cued(anim('weak', 'BridgeStory', { mode: 'weak' }, [say(0.15, 'And a weaker AI, taking turns, did almost twice as well as on its own.', '', { en: 'And a weaker A I, taking turns, did almost twice as well as on its own.' })], { min: 4.2 }), (s) => [at(s, 0, 'turns'), at(s, 0, 'twice')]),
    cued(anim('verdict', 'BridgeStory', { mode: 'verdict' }, [say(0.15, "My takeaway, for AI teams and human ones: talking more isn't the fix. Give the stitching its own owner, not someone busy with their own half.", '', { en: "My takeaway, for A I teams and human ones: talking more isn't the fix. Give the stitching its own owner, not someone busy with their own half." })], { min: 5 }), (s) => [at(s, 0, 'talking'), at(s, 0, 'give')]),
    outro('outro', [say(0.15, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
