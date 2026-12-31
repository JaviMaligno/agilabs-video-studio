// Did Claude put spyware on your computer? One continuous shot over a laptop, one case: the
// reports the Claude app sends to Sift. Source: "Leaving Claude Code: What Moves and What Gets Lost".
import type { Cuts } from './types.ts';
import { anim, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    anim('spy', 'Spy', { marks: {
      researcher: [1, 'researcher'], fraud: [5, 'fraud'], report: [2, 'report'], another: [2, 'another'], title: [2, 'title'], health: [2, 'health'], four: [3, 'four'],
      titles: [4, 'titles'], account: [4, 'account'], list: [4, 'list'], works: [4, 'works'], sift: [5, 'sift'], makers: [5, 'makers'], find: [5, "couldn't"],
      proven: [6, 'proven'], messages: [6, 'nobody'], reports: [7, 'report'], enough: [7, 'for me'], caption: [8, 'the how'],
    } }, [
      say(0.1, 'Did Claude put spyware on your computer?', '', undefined, { emotion: 'curious' }),
      say(0, 'Claude is an AI app, like ChatGPT. A researcher went through the files it keeps on his Mac.', ''),
      say(0, 'One was a report, sent to another company. Inside was the title of one of his private chats. About a health question.', '', undefined, { emotion: 'surprised' }),
      say(0, 'So I checked my own Mac. I found four of those reports.', '', undefined, { emotion: 'amazed' }),
      say(0, 'No chat titles in mine. But they had my account ID, and a list of details that works like a fingerprint of my computer.', ''),
      say(0, "The company is Sift. It looks for fraud, and Claude's makers say they use it. I couldn't find where they say what they send.", '', undefined, { emotion: 'skeptical' }),
      say(0, "So, is it spyware? That's not proven. Nobody has shown it sending the messages themselves.", '', undefined, { emotion: 'confident' }),
      say(0, "But it does report on your computer, and it took a researcher to see what it sends. For me, that's enough to stop trusting it.", '', undefined, { emotion: 'confident' }),
      say(0, 'Want to check your own Mac? The how-to is in the caption.', '', undefined, { emotion: 'curious' }),
    ]),
    outro('outro', [], 4.6),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
