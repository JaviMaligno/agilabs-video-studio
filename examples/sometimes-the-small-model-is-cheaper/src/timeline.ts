// The video: «Sometimes the Small Model Is Cheaper. But What Decides It?» (script.md v8c, EN only).
// David vs Goliath: the tiny teal robot (Haiku's rules + search) against the giant amber one (Opus).
// One picture across the story (C4Game): game 2 of the 30, with the running score of the series.
import type { Cuts } from './types.ts';
import { anim, intro, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    intro(
      'hook',
      [
        say(0.1, "Claude's smallest AI took on one of its biggest, at Connect Four. And the small one didn't even play.", '', undefined, {
          emotion: 'curious',
        }),
      ],
      3,
      { name: 'C4Game', props: { mode: 'hook' } },
    ),
    anim('opus', 'C4Game', { mode: 'opus' }, [say(0.7, 'Opus, the big one, thinks hard about every single move.', '')]),
    anim(
      'rules',
      'C4Game',
      { mode: 'rules', marks: { page: [0, 'reads'], sheet: [0, 'writes'], lines: [0, 'writes'] } },
      [say(0.3, 'Haiku, the small one, just reads the rules once and writes them down as a short program.', '')],
    ),
    anim(
      'search',
      'C4Game',
      { mode: 'search', marks: { chip: [0, 'hands'], futures: [0, 'tries'] } },
      [say(0.3, 'Then it hands them to a plain search program, like a chess computer, that tries hundreds of possible futures before each move.', '')],
    ),
    anim(
      'end',
      'C4Game',
      {
        mode: 'end',
        marks: { score: [0, 'thirty'], left: [0, 'seventeen'], right: [0, 'twelve'] },
        cameos: [{ pose: 'amazed', at: [0, 'thirty'], dur: 2.4 }],
      },
      [say(4.4, "In thirty games, the small one's team won seventeen. The big one, twelve.", '', undefined, { emotion: 'amazed' })],
      { min: 10.5 },
    ),
    anim(
      'trick',
      'C4Game',
      { mode: 'trick', marks: { ticks: [0, 'only'] }, cameos: [{ pose: 'laptop', at: [0, 'trick'], dur: 2.4 }] },
      [say(0.2, "That's the trick: the small AI doesn't have to play well. It only has to get the rules right.", '')],
    ),
    anim(
      'receipts',
      'C4Game',
      { mode: 'receipts', marks: { bonus: [0, 'bonus'], cheaper: [0, 'thousands'], long: [0, 'less'] } },
      [say(0.3, 'And as a bonus, each of its wins cost thousands of times less.', '')],
      { min: 6 },
    ),
    anim(
      'verdict',
      'KeyQuote',
      { text: 'Rules you can write down → small AI + search', emphasis: ['small AI + search'] },
      [
        say(
          0.2,
          "It works when every rule can be written down, like this game's. So before you put the biggest AI on every step, ask: could the rules be written down once?",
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
