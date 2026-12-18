// Why AI always says 7 — vertical reel (EN only), from script.md v2.
// Narration = the script's EN lines, verbatim (a row may be split into several say() at sentence ends).
// Consecutive scenes drawn by the same component share one picture (no dip): wall (rows 1-2),
// crowd → survey (rows 3-4), answer → verdict (rows 8-9). The chart of row 4 comes back in rows
// 7a-7b on its end picture, and the AI's 7 bar shoots to 100% on "always".
// Marks ([line, word]) land a drawing on the word that names it: estimated from the text until TTS
// has run, then taken from the word timestamps when there are any.
import type { Cuts, Scene } from './types.ts';
import { anim, outro, say, videos, voice } from './narrate.ts';
import { WORDS } from './audio.generated.ts';
import { resolveMark, type MarkSpec } from './marks.ts';

/** Marks resolved to scene seconds; a `follow` quote spreads its words over its spoken line. */
const finish = (scenes: Scene[]): Scene[] => {
  const words = WORDS[voice()];
  return scenes.map((s) => {
    if (s.anim?.props.follow && s.lines.length) {
      const { follow: _f, ...rest } = s.anim.props;
      const last = s.lines[s.lines.length - 1];
      const spread = +(last.start + last.dur - s.lines[0].start - 0.4).toFixed(3);
      return { ...s, anim: { ...s.anim, props: { ...rest, spread } } };
    }
    if (!s.anim || !Array.isArray(s.anim.props.marks)) return s;
    const marks = (s.anim.props.marks as MarkSpec[]).map((m) => resolveMark(s.lines, m, words, voice()));
    return { ...s, anim: { ...s.anim, props: { ...s.anim.props, marks } } };
  });
};

/** Extra seconds after a scene's last line, so its last picture can be read before the cut. */
const hold = (s: Scene, extra: number): Scene => ({ ...s, minSeconds: +((s.minSeconds ?? 0) + extra).toFixed(3) });

const CURIOUS = { emotion: 'curious' } as const;
const CONFIDENT = { emotion: 'confident' } as const;

const build = (): Cuts => ({
  main: finish([
    // 1-2 · Frame 0: the question alone and 0/900; the wall fills to 900/900, the stamp on "All".
    hold(
      anim('wall', 'SevenWall', { marks: [[0, 'Nine'], [1, 'All'], [1, 'seven']] }, [
        say(0.1, 'I asked AI for a random number between 1 and 10. Nine hundred times.', ''),
        say(0, 'All nine hundred answers: seven.', ''),
      ]),
      0.5,
    ),
    // 3 · The crowd holding their numbers; the 7s light on "we".
    anim('crowd', 'PeopleChart', { mode: 'crowd', marks: [[0, 'we']] }, [say(0.2, 'Why seven? Because we do it too.', '', undefined, CURIOUS)]),
    // 4 · The crowd moves up, the article's chart grows: 7 at 33%, chance at 10%.
    anim('survey', 'PeopleChart', { mode: 'survey', marks: [[0, 'third'], [1, 'Chance']] }, [
      say(0.3, 'Ask people, and a third of them pick seven.', ''),
      say(0, 'Chance would give one in ten.', ''),
    ]),
    // 5-6 · Pages into the robot, the next word, then the 7.
    hold(
      anim('nextword', 'NextWord', { marks: [[0, 'next'], [0, 'people'], [1, 'learned']] }, [
        say(0.2, 'An AI learns by predicting the next word of what people have written.', ''),
        say(0, 'So it learned our favourite number.', ''),
      ]),
      1.5,
    ),
    // 7a-7c · Back on the chart: "most likely" on the people's 7; the AI's 7 bar enters on "AI" and
    // shoots to 100% on "always"; the nine model chips beside it on "Nine models I tried…".
    hold(
      anim('ai', 'PeopleChart', { mode: 'ai', marks: [[0, 'likely'], [1, 'third'], [2, 'always'], [2, 'AI'], [3, 'Nine']] }, [
        say(0.2, 'And it goes for the most likely one.', ''),
        say(0, 'We pick seven a third of the time.', ''),
        say(0, 'The AI, always.', ''),
        say(0, 'Nine models I tried, from the makers of ChatGPT and Claude.', ''),
      ]),
      1.2,
    ),
    // 8 · The 7 shrinks into a chat; a long answer under it, pulled the same way.
    anim('answer', 'EveryAnswer', { mode: 'answer', marks: [[0, 'harmless'], [1, 'every'], [1, 'pull']] }, [
      // starts after the dip has lifted, so the question visibly enters on "For"
      say(0.45, "For a number, that's harmless.", ''),
      say(0, 'But that same pull is behind every answer it gives you.', ''),
    ]),
    // 9 · "most common ≠ best supported"; the friend with the magnifier on "Finding", "up to you" on "up".
    hold(
      anim('verdict', 'EveryAnswer', { mode: 'verdict', marks: [[0, 'common'], [0, 'supported'], [1, 'Finding'], [1, 'up']] }, [
        say(0.3, 'Its first answer is the most common one, not the best supported.', '', undefined, CONFIDENT),
        say(0, 'Finding the best supported one is up to you.', '', undefined, CONFIDENT),
      ]),
      1.2,
    ),
    // 10 · The closing advice as a quote, written as it is spoken.
    anim('advice', 'KeyQuote', { text: "Don't stop at its first answer: ask what it's based on.", emphasis: ["ask what it's based on"], follow: true }, [
      say(0.3, "Don't stop at its first answer: ask what it's based on.", ''),
    ], { min: 5.4 }),
    // 11 · Outro.
    outro('outro', [say(0.3, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ]),
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
