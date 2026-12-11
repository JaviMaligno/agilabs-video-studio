// The video: «Sometimes the Small Model Is Cheaper. But What Decides It?» (script.md v6, EN only).
// One picture across the story (C4Game): game 2 of the 30 Haiku's side played against Opus.
import type { Cuts } from './types.ts';
import { anim, intro, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    intro(
      'hook',
      [say(0.1, 'Two AIs, one game of Connect Four. Only one of them is paying.', '', undefined, { emotion: 'curious' })],
      3,
      { name: 'C4Game', props: { mode: 'hook' } },
    ),
    anim('opus', 'C4Game', { mode: 'opus' }, [
      say(0.7, 'Opus, a big, expensive AI, thinks about every single move, and every move goes on the bill.', ''),
    ]),
    anim(
      'rules',
      'C4Game',
      { mode: 'rules', marks: { page: [0, 'reads'], sheet: [0, 'turns'], lines: [0, 'turns'], tag: [0, 'once'] } },
      [say(0.3, "Haiku, a small, cheap one, doesn't play at all. It reads the rules in plain English and turns them into a short program, once.", '')],
    ),
    anim(
      'search',
      'C4Game',
      { mode: 'search', marks: { chip: [0, 'search'], futures: [0, 'trying'], stop: [0, 'No'] } },
      [say(0.3, "Then a search program, like a chess computer, plays on Haiku's rules, trying hundreds of possible futures before each move. No AI, no bill.", '')],
    ),
    anim(
      'end',
      'C4Game',
      {
        mode: 'end',
        marks: { score: [0, 'thirty'], left: [0, 'seventeen'], right: [0, 'twelve'] },
        cameos: [{ pose: 'laptop', at: [0, 'thirty'], dur: 2.4 }],
      },
      [say(3.2, "In thirty games, Haiku's side won seventeen, Opus twelve.", '')],
      { min: 8.5 },
    ),
    anim(
      'receipts',
      'C4Game',
      { mode: 'receipts', marks: { cheaper: [0, 'thousands'], long: [0, 'less'] } },
      [say(0.3, 'And each of its wins cost thousands of times less.', '')],
      { min: 5.5 },
    ),
    anim(
      'trick',
      'C4Game',
      { mode: 'trick', marks: { ticks: [0, 'only'] }, cameos: [{ pose: 'amazed', at: [0, 'trick'], dur: 2.4 }] },
      [say(0.2, "That's the trick: the cheap AI doesn't have to play well. It only has to get the rules right.", '', undefined, { emotion: 'amazed' })],
    ),
    anim(
      'verdict',
      'KeyQuote',
      { text: 'Rules you can write down → small AI + search', emphasis: ['small AI + search'] },
      [
        say(
          0.2,
          "It works when every rule can be written down, like this game's. So before you pay a big AI for every step, ask: could the rules be written down once?",
          '',
          undefined,
          { emotion: 'confident' },
        ),
      ],
      { min: 5 },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')], 4),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
