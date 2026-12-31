// Good place to stop: short reel (about 30 s) from "LLMs Can Abstract. Choosing the Level Is the Hard Part".
// One idea and one continuous shot: the robot paints three boards of a fence that never ends.
// Second take; the first one (73 s, a box and bricks) was dropped by Javier on 31 Dec 2026.
import type { Cuts } from './types.ts';
import { anim, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    anim('fence', 'Fence', { marks: { told: [0, 'told'], paper: [2, 'paper'], three: [2, 'three'], reasonable: [2, 'reasonable'], infinitely: [3, 'infinitely'], asked: [3, 'asked'], hours: [3, 'hours'], ask: [4, 'ask'] } }, [
      say(0.1, 'My AI painted three boards of this fence, and told me it was a good place to stop.', '', undefined, { emotion: 'curious' }),
      say(0, 'Look at the fence.', '', undefined, { emotion: 'amazed' }),
      say(0, 'This actually happened to me. I gave an AI my PhD paper, it did the first three cases, and said that was a reasonable place to stop.', ''),
      say(0, 'There are infinitely many. So I asked for all of them, and it took less than two hours.', '', undefined, { emotion: 'surprised' }),
      say(0, "It could have done it from the start. So when your AI tells you it's finished, ask it what it left out.", '', undefined, { emotion: 'confident' }),
    ]),
    outro('outro', [], 2.2),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
