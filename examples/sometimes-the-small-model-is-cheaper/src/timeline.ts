// The video: «Sometimes the Small Model Is Cheaper. But What Decides It?» (script.md v9, EN only).
// v6 opening (both robots either side of game 2's board); WINS counters that only move on a win;
// the 30-game series runs on its own card in line 5. Money only as the bonus at the end.
import type { Cuts } from './types.ts';
import { anim, intro, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    intro(
      'hook',
      [say(0.1, "Claude's smallest AI just beat one of its biggest. Without playing a single move.", '', undefined, { emotion: 'surprised' })],
      3,
      { name: 'C4Game', props: { mode: 'hook' } },
    ),
    anim('opus', 'C4Game', { mode: 'opus' }, [say(0.7, 'Opus, the big one, thinks hard about every move.', '', undefined, { emotion: 'confident' })]),
    anim(
      'rules',
      'C4Game',
      { mode: 'rules', marks: { page: [0, 'reads'], sheet: [0, 'turns'], lines: [0, 'turns'] } },
      [say(0.3, 'Haiku, the tiny one, does something else. It reads the rules once, and turns them into a little program.', '', undefined, { emotion: 'excited' })],
    ),
    anim(
      'search',
      'C4Game',
      { mode: 'search', marks: { chip: [0, 'plays'], futures: [0, 'tries'] } },
      [say(0.3, "Then Haiku's program plays, with a simple search. It tries hundreds of futures before each move. No AI inside.", '', undefined, { emotion: 'excited' })],
    ),
    anim(
      'end',
      'C4Game',
      {
        mode: 'end',
        marks: { start: [0, 'Thirty'], ahead: [1, 'Opus'], then: [1, 'Then'], row: [1, 'row'], final: [1, 'Seventeen'] },
        cameos: [{ pose: 'amazed', at: [1, 'six'], dur: 2.4 }],
      },
      [
        say(2.3, 'Thirty games.', '', undefined, { emotion: 'amazed' }),
        say(5.2, 'Opus was ahead. Then six wins in a row. Seventeen to twelve.', '', undefined, { emotion: 'amazed' }),
      ],
      { min: 11.0 }, // 17-12 readable for ~2.2 s before the cut, no long silence
    ),
    anim(
      'trick',
      'C4Game',
      { mode: 'trick', marks: { ticks: [0, 'needed'] }, cameos: [{ pose: 'laptop', at: [0, 'small'], dur: 2.4 }] },
      [say(0.2, "The small AI didn't need to play well. It just needed the rules right.", '', undefined, { emotion: 'amazed' })],
    ),
    anim(
      'receipts',
      'C4Game',
      { mode: 'receipts', marks: { bonus: [0, 'Oh'], cheaper: [0, 'cost'], long: [0, 'less'] } },
      [say(0.3, 'Oh, and every win cost thousands of times less.', '', undefined, { emotion: 'excited' })],
      { min: 4.9 }, // "thousands of times cheaper per win" readable ~2.7 s
    ),
    anim(
      'verdict',
      'KeyQuote',
      { text: 'Rules you can write down → small AI + search', emphasis: ['small AI + search'] },
      [say(0.2, 'If every rule can be written down, you may not need the biggest AI. Just the rules, written once.', '', undefined, { emotion: 'confident' })],
      { min: 5 },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')], 4),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
