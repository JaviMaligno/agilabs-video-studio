// It guessed her goal — reel (EN, vertical). Narration from script.md v4.1, rows 1-12, verbatim
// (rows 1 and 2 are split into one say() per sentence so each sentence is a beat).
// Rows 1-10 are one component (GoalChats), so consecutive rows cross-fade without a dip; within it,
// rows that share a picture (1-3, 3-4, 5-6, 7-10) continue it. Marks ([line, word]) land a highlight
// or a drawing on the word that names it: estimated from the text until TTS has word timestamps.
import type { Cuts, Scene } from './types.ts';
import { anim, outro, say, videos, voice } from './narrate.ts';
import { WORDS } from './audio.generated.ts';
import { resolveMark, type MarkSpec } from './marks.ts';

/** Marks resolved to scene seconds. */
const finish = (scenes: Scene[]): Scene[] => {
  const words = WORDS[voice()];
  return scenes.map((s) => {
    if (!s.anim || !Array.isArray(s.anim.props.marks)) return s;
    const marks = (s.anim.props.marks as MarkSpec[]).map((m) => resolveMark(s.lines, m, words, voice()));
    return { ...s, anim: { ...s.anim, props: { ...s.anim.props, marks } } };
  });
};

const build = (): Cuts => ({
  main: finish([
    // 1 · frame 0: two empty chats drawing themselves, filling with the two real answers
    anim('twoanswers', 'GoalChats', { mode: 'hook', marks: [[1, 'guessed'], [1, 'wrong'], [2, 'picked'], [2, "isn't"]] }, [
      say(0.1, "Two ChatGPT answers about my friend's gym diet.", ''),
      say(0, 'One guessed her goal, and got it wrong.', ''),
      say(0, "The other picked a diet and admitted it isn't proven best.", ''),
    ]),
    // 2 · same AI on top, different requests in the input boxes
    anim('differ', 'GoalChats', { mode: 'differ', marks: [[0, 'AI'], [1, 'asked']] }, [
      say(0.3, "The difference wasn't the AI.", ''),
      say(0, 'It was what we asked for.', ''),
    ]),
    // 3 · the left chat takes the screen; her message types in and is sent
    anim('herask', 'GoalChats', { mode: 'herask', marks: [[0, 'Her'], [0, 'Make'], [0, 'gym']] }, [
      say(0.6, 'Her message, word for word: "Make me a diet for going to the gym."', ''),
    ]),
    // 4 · the real answer: the guessed goal, the breakfast, the lunch
    anim('assumed', 'GoalChats', { mode: 'assumed', marks: [[0, 'assumed'], [0, 'chicken'], [0, 'rice'], [0, 'oats']] }, [
      say(0.6, 'It assumed she wanted muscle, and served chicken, rice and oats.', ''),
    ], { min: 5.6 }),
    // 5 · her real goal and the two diets
    anim('realgoal', 'GoalChats', { mode: 'realgoal', marks: [[0, 'real'], [0, 'lose'], [0, 'muscle'], [0, 'paleo'], [0, 'keto']] }, [
      say(0.3, 'Her real goal: lose fat without losing muscle, and she was torn between paleo and keto.', ''),
    ], { min: 7.2 }),
    // 6 · what is written most
    anim('written', 'GoalChats', { mode: 'written', marks: [[0, 'never'], [0, 'written'], [0, 'standard']] }, [
      say(0.6, "She never said it, so it gave what's written most: the standard gym advice.", ''),
    ], { min: 7 }),
    // 7-8 · the second chat: the long request
    anim('askagain', 'GoalChats', { mode: 'askagain', marks: [[0, 'asked'], [0, 'goal'], [0, 'diets']] }, [
      say(0.4, 'So I asked again: her goal, both diets,', ''),
    ]),
    anim('studies', 'GoalChats', { mode: 'studies', marks: [[0, 'studies'], [0, 'agreement']] }, [
      say(0.3, "and: look up the studies, and tell me where there's no agreement.", ''),
    ]),
    // 9 · thought for 50 s, sources
    anim('thought', 'GoalChats', { mode: 'thought', marks: [[0, 'thought'], [0, 'searched']] }, [
      say(0.6, 'It thought for almost a minute and searched the medical studies.', ''),
    ]),
    // 10 · the verdict, real lines lit, then "Where there is still no consensus"
    anim('verdict', 'GoalChats', { mode: 'verdict', marks: [[0, 'picked'], [0, 'claim'], [0, 'keto']] }, [
      say(0.6, "It picked paleo for her, but said plainly it would not claim it's proven better than keto.", ''),
    ], { min: 9.2 }),
    // 11 · the line to copy, built word by word
    anim(
      'copy',
      'CopyQuote',
      {
        lead: 'Next time, say what you want, and ask:',
        quote: 'What studies are behind this, and where do they disagree?',
        emphasis: ['studies', 'disagree'],
        marks: [[0, 'Next'], [0, 'ask'], [0, 'what', 2], [0, 'disagree']],
      },
      [say(0.3, 'Next time, say what you want, and ask: "What studies are behind this, and where do they disagree?"', '')],
      { min: 11.5 },
    ),
    // 12
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')]),
  ]),
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
