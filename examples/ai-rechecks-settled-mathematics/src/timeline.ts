// Nobody added it up: concept reel from "AI Is Also Rechecking the Mathematics We Took for Settled".
// Premise approved by Javier (23 Dec 2026); script v2 after two cold reads. One sheet throughout:
// the restaurant bill that turns into the paper.
import type { Cuts } from './types.ts';
import { anim, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    anim('table', 'Bill', { mode: 'table', marks: { nobody: [2, 'Nobody'], each: [2, 'Each'], nodded: [1, 'nodded'], passed: [1, 'passed'] } }, [
      say(0.1, 'Four people checked this bill. So how can it be wrong?', '', undefined, { emotion: 'curious' }),
      say(0, 'Each one checked their own part, nodded, and passed it on.', ''),
      say(0, 'Nobody checked the whole thing. Each one thought someone else had.', '', undefined, { emotion: 'amazed' }),
    ]),
    anim('bill', 'Bill', { mode: 'bill', blend: true, marks: { twenty: [0, 'twenty'], off: [0, 'taken'] } }, [
      say(0.4, 'And look: the twenty off was added, not taken off.', ''),
    ]),
    anim('paper', 'Bill', { mode: 'paper', blend: true, marks: { paper: [0, 'paper'], 'I’d': [1, "I'd"], sup: [1, 'supervisor'], out: [1, 'outside'], plus: [2, 'plus'] } }, [
      say(0.3, 'My PhD paper was like that bill.', '', undefined, { emotion: 'confident' }),
      say(0, "I'd checked it many times. So had my supervisor, and then outside reviewers.", ''),
      say(0, "But checking every plus and minus is dull. People assume it's done.", ''),
    ]),
    anim('audit', 'Bill', { mode: 'audit', blend: true, marks: { ai: [0, 'AI'], line: [0, 'line'], end: [1, 'end'], n98: [1, '98'] } }, [
      say(0.3, 'So I gave it to an AI and asked it to go line by line.', ''),
      say(0, 'By the end there were 98 corrections. Many were typos.', ''),
    ]),
    anim('sign', 'Bill', { mode: 'sign', blend: true, marks: { sign: [0, 'sign'], zero: [0, 'zero'], fix: [1, 'Fix'], works: [1, 'works'], idea: [2, 'idea'], wrote: [2, 'written'] } }, [
      say(0.3, 'But one wrong sign made the maths say that two equals zero.', '', undefined, { emotion: 'amazed' }),
      say(4.9, 'Fix that sign, and the maths works.', ''),
      say(0, "The idea was right. We'd just written it down wrong.", ''),
    ], { min: 11.3 }),
    anim('proof', 'Bill', { mode: 'proof', blend: true, marks: { wrong: [0, 'wrong'], hint: [0, 'too'], second: [1, 'second'], step: [1, 'step'], n46: [2, '46'], rest: [2, 'rest'] } }, [
      say(0.3, 'But an AI can be wrong too.', '', undefined, { emotion: 'skeptical' }),
      say(0, 'So a second program checked its proofs, step by step.', ''),
      say(0, 'That confirmed 46 of the 98. The rest were worked out on paper.', ''),
    ]),
    anim('advice', 'Bill', { mode: 'advice', blend: true, marks: { opinion: [1, 'ask'], strike: [1, 'thinks'], show: [2, 'show'], breaks: [2, 'breaks'] } }, [
      say(0.3, 'So if everyone assumes someone checked it,', ''),
      say(0, "don't ask an AI what it thinks.", ''),
      say(0, 'Ask it to show you the line that breaks.', '', undefined, { emotion: 'confident' }),
    ], { min: 9 }),
    anim('street', 'Bill', { mode: 'street', marks: { good: [0, 'good'], where: [1, 'where'] } }, [
      say(0.3, 'AI is getting good at checking the bill.', ''),
      say(0, "It hasn't suggested where to eat next.", '', undefined, { emotion: 'confident' }),
    ]),
    outro('outro', [say(0.15, 'More at javieraguilar.ai.', '', { en: 'More at javier aguilar dot A I.' })], 5),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
