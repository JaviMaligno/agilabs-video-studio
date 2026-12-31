// Three wasn't enough: concept reel from "LLMs Can Abstract. Choosing the Level Is the Hard Part".
// Route approved by Javier (31 Dec 2026); script v2 after two cold reads. One box throughout: the
// opening on its lid is the level of abstraction, a brick with n studs an operation with n inputs.
import type { Cuts } from './types.ts';
import { anim, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    anim('stop', 'BrickBox', { mode: 'stop', marks: { two: [0, 'two'], three: [0, 'three'], said: [0, 'said'], good: [0, 'good'], place: [0, 'place'], but: [1, 'But'], five: [1, 'five'], never: [1, 'never'] } }, [
      say(0.1, 'My AI did one, two, three, and said: good place to stop.', '', undefined, { emotion: 'curious' }),
      say(0, 'But there was a four. And a five. And they never end.', '', undefined, { emotion: 'amazed' }),
    ]),
    anim('paper', 'BrickBox', { mode: 'paper', blend: true, marks: { these: [0, 'These'], bricks: [0, 'bricks'], computer: [0, 'computer'], any: [1, 'any'], three: [1, 'three'] } }, [
      say(0.3, 'These bricks are my PhD paper. The AI was rewriting it so a computer can check every step.', ''),
      say(0, 'My paper works for any number. The AI had done up to three.', ''),
    ]),
    anim('climb', 'BrickBox', { mode: 'climb', blend: true, marks: { all: [0, 'all'], two: [0, 'Two'], done: [0, 'done'], just: [1, 'just'], three: [1, 'three'] } }, [
      say(0.3, 'So I asked for all of them. Two hours later, it was done.', '', undefined, { emotion: 'surprised' }),
      say(0, "It could do it all along. It just didn't know that three wasn't enough.", ''),
    ]),
    anim('wide', 'BrickBox', { mode: 'wide', blend: true, marks: { bigger: [0, 'more'], careful: [0, 'Careful'], loose: [1, 'loose'], right: [1, 'right'], dropped: [1, 'got'], second: [2, 'second'], catch: [2, 'catch'] } }, [
      say(0.3, 'So, should it always let more in? Careful.', '', undefined, { emotion: 'skeptical' }),
      say(0, 'Another time, its rule was too loose. The formulas were right, but the wrong kind of maths got in.', ''),
      say(0, 'A second AI had to catch it.', ''),
    ], { min: 15 }),
    anim('level', 'BrickBox', { mode: 'level', blend: true, marks: { small: [0, 'small'], leave: [0, 'leave'], big: [0, 'big'], gets: [0, 'gets'], right: [1, 'right'], depends: [1, 'depends'], nobody: [2, 'nobody'] } }, [
      say(0.3, 'Too small, and you leave things out. Too big, and anything gets in.', ''),
      say(0, 'The right size depends on what the box is for.', '', undefined, { emotion: 'confident' }),
      say(0, 'And often, nobody tells the AI.', ''),
    ]),
    anim('ask', 'BrickBox', { mode: 'ask', blend: true, marks: { list: [0, 'list'], plan: [0, 'plan'], summary: [0, 'summary'], done: [0, 'done'], what: [1, 'What'], what2: [2, 'what'] } }, [
      say(0.3, 'So when an AI says your list, your plan or your summary is done, ask two things.', ''),
      say(0, 'What did you leave out?', '', undefined, { emotion: 'curious' }),
      say(0, "And what got in that shouldn't?", '', undefined, { emotion: 'curious' }),
    ], { min: 11.4 }),
    anim('close', 'BrickBox', { mode: 'close', blend: true, marks: { know: [0, 'You'], what: [0, 'what'] } }, [
      say(0.3, "It can build the box. You know what it's for.", '', undefined, { emotion: 'confident' }),
    ], { min: 5 }),
    outro('outro', [say(0.15, 'More at javieraguilar.ai.', '', { en: 'More at javier aguilar dot A I.' })], 5),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
