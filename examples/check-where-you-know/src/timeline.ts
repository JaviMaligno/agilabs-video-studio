// Check it where you know the answer — concept reel (EN). Narration = script.md v6, lines verbatim.
// One desk for the whole video (Desk): the AI's sheet and a sheet whose answers are already checked.
import type { Cuts } from './types.ts';
import { anim, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    anim('ask', 'Desk', { mode: 'ask', marks: { dont: [0, "don't"], right: [0, 'right'] } }, [
      say(0.1, "How do you check an AI's work when you don't know the right answer either?", ''),
    ]),
    anim('job', 'Desk', { mode: 'job', marks: { know: [0, 'know'], answer: [0, 'answer'] } }, [
      say(0.3, 'Give it a job you already know the answer to.', ''),
    ], { min: 4.9 }),
    anim('overtime', 'Desk', { mode: 'overtime', marks: { crazy: [1, 'crazy'], spot: [1, 'spot'], 421: [2, 'four'], 412: [2, 'twelve'], fine: [3, 'fine'] } }, [
      say(0.3, "Say the AI works out your team's overtime pay.", ''),
      say(0, "A crazy number, you'd spot.", ''),
      say(0, 'But if it says 421 and it should be 412?', '', { en: 'But if it says four twenty-one, and it should be four twelve?' }),
      say(0, 'That looks fine.', ''),
    ], { min: 12.2 }),
    anim('blame', 'Desk', { mode: 'blame', dip: true, marks: { wrong: [0, 'wrong'], told: [0, 'told'], wont: [0, "won't"], You: [1, 'You'] } }, [
      say(0.3, 'If someone gets paid wrong, "the AI told me" won\'t help.', ''),
      say(0, 'You answer for it.', ''),
    ]),
    anim('month', 'Desk', { mode: 'month', dip: true, marks: { checked: [0, 'checked'], have: [0, 'have'], work: [0, 'work'] } }, [
      say(0.3, 'So take last month, already checked, and have the AI work it out from scratch.', ''),
    ]),
    anim('compare', 'Desk', { mode: 'compare', marks: { off: [1, 'off'], this: [1, 'this'], yet: [1, 'yet'] } }, [
      say(0.3, 'Then compare.', ''),
      say(1.9, "If one line is off, don't trust it with this month yet.", ''),
    ]),
    anim('match', 'Desk', { mode: 'match', marks: { matches: [0, 'matches'], good: [0, 'good'], have: [1, 'Have'], someone: [1, 'someone'], few: [1, 'few'] } }, [
      say(0.3, "If everything matches, that's a good start, not a guarantee.", ''),
      say(0, 'Have someone who knows check a few from this month too.', ''),
    ]),
    outro('outro', [say(0.3, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })], 4.3),
  ],
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
