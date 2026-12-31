// Did Claude put spyware on your computer? One continuous shot over a laptop: the
// reports the Claude app sends to Sift, then the hidden module found in December. Source: "Leaving Claude Code: What Moves and What Gets Lost".
import type { Cuts } from './types.ts';
import { GAP, anim, lineSeconds, outro, say, videos, type Spec } from './narrate.ts';

/** Extra silence before a line (index: seconds), so the last thing drawn for the one before can be read. */
const PAUSE: Record<number, number> = { 8: 0.8, 9: 0.6, 10: 1.7, 11: 0.8 };
const paced = (specs: Spec[]): Spec[] => {
  let end = 0;
  return specs.map((s, i) => {
    const start = i === 0 ? s.at : end + GAP + (PAUSE[i] ?? 0);
    end = start + lineSeconds(`spy-${String(i + 1).padStart(2, '0')}`, s.en);
    return { ...s, at: start };
  });
};

const build = (): Cuts => ({
  main: [
    anim('spy', 'Spy', { marks: {
      researcher: [1, 'researcher'], fraud: [5, 'fraud'], report: [2, 'report'], another: [2, 'another'], title: [2, 'title'], health: [2, 'health'], four: [3, 'four'],
      titles: [4, 'titles'], account: [4, 'account'], list: [4, 'list'], works: [4, 'works'], sift: [5, 'sift'], makers: [5, 'anthropic'], find: [5, "couldn't"],
      hidden: [6, 'hidden'], company: [6, 'anthropic'], switch: [6, 'switch'], could: [7, 'it could'], network: [7, 'network'], count: [7, 'count'], ones: [7, 'ones'],
      test: [8, 'test'], never: [8, 'never'], updating: [8, 'updating'], told: [9, 'told'], separate: [8, 'but'], after: [9, 'after'],
      proven: [10, 'proven'], messages: [10, 'but'], enough: [11, 'for me'], caption: [12, 'the how'],
    } }, paced([
      say(0.1, 'Did Claude put spyware on your computer?', '', undefined, { emotion: 'curious' }),
      say(0, 'A researcher went through the files the app keeps on his Mac.', ''),
      say(0, 'One was a report, sent to another company. Inside was the title of one of his private chats. About a health question.', '', undefined, { emotion: 'surprised' }),
      say(0, 'So I checked my own Mac. I found four of those reports.', '', undefined, { emotion: 'amazed' }),
      say(0, 'No chat titles in mine. But they had my account ID, and a list of details that works like a fingerprint of my computer.', ''),
      say(0, "They went to Sift, a company that looks for fraud. Anthropic, who make Claude, say they use it. But I couldn't find where they say what they send.", '', undefined, { emotion: 'skeptical' }),
      say(0, "But those reports weren't the only thing. In December, researchers found hidden code in the same app. Anthropic could switch it on from far away.", '', undefined, { emotion: 'surprised' }),
      say(0, 'It could check which programs you had, your network, and even count the keys you pressed for a few seconds. Not which ones, just how many.', '', undefined, { emotion: 'amazed' }),
      say(0, 'Anthropic says that code was a short test to catch fraud, and never read your chats. Updating the app removes it, but not the reports to Sift.', '', undefined, { emotion: 'skeptical' }),
      say(0, 'But they only told us after it was found.', '', undefined, { emotion: 'confident' }),
      say(0, "So, is it spyware? That's not proven. One chat title did get out, but I've seen no proof that the messages did.", '', undefined, { emotion: 'confident' }),
      say(0, "But that code looked around some people's computers without telling them. For me, that's enough to stop trusting the app.", '', undefined, { emotion: 'confident' }),
      say(0, 'Want to look for those reports on your own Mac? The how-to is in the caption.', '', undefined, { emotion: 'curious' }),
    ])),
    outro('outro', [], 4.6),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
