// Good place to stop: short reel (about 30 s) from "LLMs Can Abstract. Choosing the Level Is the Hard Part".
// One idea and one continuous shot: the robot paints three boards of a fence that never ends.
// Second take; the first one (73 s, a box and bricks) was dropped by Javier on 31 Dec 2026.
import type { Cuts } from './types.ts';
import { anim, lineSeconds, outro, say, videos } from './narrate.ts';

const BOAST = 'My AI painted three boards of this fence, and told me it was a good place to stop.';
const FOREVER = 'Except the fence goes on forever.';
// The joke needs air: a beat before the turn, and a short silence on the whole fence after it.
const turn = () => 0.1 + lineSeconds('fence-01', BOAST) + 0.6;
const story = () => turn() + lineSeconds('fence-02', FOREVER) + 0.8;

const build = (): Cuts => ({
  main: [
    anim('fence', 'Fence', { marks: { told: [0, 'told'], paper: [2, 'paper'], three: [2, 'three'], gave: [2, 'gave'], said: [2, 'said'], infinitely: [3, 'infinitely'], asked: [3, 'asked'], hours: [3, 'hours'], ask: [4, 'ask'] } }, [
      say(0.1, BOAST, '', undefined, { emotion: 'curious' }),
      say(turn(), FOREVER, '', undefined, { emotion: 'amazed' }),
      say(story(), 'This actually happened to me. I gave an AI my PhD paper, it did the first three cases, and said that was a reasonable place to stop.', ''),
      say(0, 'There are infinitely many. So I asked for all of them, and it took less than two hours.', '', undefined, { emotion: 'surprised' }),
      say(0, "It could have done it from the start. So when your AI says it's finished, ask what it left out.", '', undefined, { emotion: 'confident' }),
    ]),
    outro('outro', [], 3.2),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
