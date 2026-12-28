// The video: «Do you still need to pay for the best AI?» (script.md v6, EN only). One picture from
// start to end: three robots on pedestals (Steps) and the receipts on a shelf that never moves.
import type { Cuts } from './types.ts';
import { anim, intro, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    intro('opening', [say(0.1, 'Do you still need to pay for the best AI?', '', undefined, { emotion: 'curious' })], 2.6, { name: 'Steps', props: { mode: 'hook' } }),
    anim('kinds', 'Steps', { mode: 'kinds', marks: { pay: [0, 'One'], server: [1, 'server'] } }, [
      say(0.75, 'There are three kinds. One you pay to use online.', ''),
      say(0, "One you can download, but it's so big it needs a server, not a home computer.", ''),
      say(0, 'And one small enough for a laptop.', ''),
    ]),
    anim('lead', 'Steps', { mode: 'lead', marks: { ahead: [0, '2026'] } }, [
      say(0.2, 'The paid ones are the smartest. In 2026, they pulled further ahead on average.', '', undefined, { emotion: 'confident' }),
    ]),
    anim('job', 'Steps', { mode: 'job', marks: { receipts: [0, 'receipts'], top: [1, 'top'] } }, [
      say(0.2, 'But say all you want is to sort a month of receipts.', ''),
      say(0, 'And a year ago, a top paid AI already did that well.', ''),
    ]),
    anim('race', 'Steps', { mode: 'race', marks: { july: [0, 'did'], december: [1, 'did'] } }, [
      say(0.2, 'By July, one you can download did as well on tests as that one.', '', undefined, { emotion: 'surprised' }),
      say(0, 'By December, so did one on a laptop.', '', undefined, { emotion: 'amazed' }),
    ]),
    anim('moral', 'Steps', { mode: 'moral', marks: { smarter: [0, 'smarter'], harder: [0, 'receipts'], need: [1, 'need'] } }, [
      say(0.2, "The best AIs got smarter. Your receipts didn't get any harder.", '', undefined, { emotion: 'confident' }),
      say(0, "So that's a job you may not need to pay for anymore.", ''),
    ]),
    anim('catch', 'Steps', { mode: 'catch', marks: { laptop: [0, 'It'], dont: [1, "don't"], and: [1, 'And'], try: [1, 'try'] }, cameos: [{ pose: 'sceptical', at: [1, 'So'], dur: 2.2 }] }, [
      say(0.2, "The catch: not just any laptop will do. It has to be a high-end one.", '', undefined, { emotion: 'skeptical' }),
      say(0, "So don't buy one just for this. And tests aren't your receipts: try it on your own job first.", ''),
    ]),
    anim('result', 'Steps', { mode: 'result', marks: { keep: [0, 'keep'], paying: [1, 'paying'] } }, [
      say(0.2, 'If it works, you keep it, and your papers stay with you.', ''),
      say(0, "If it doesn't, paying may be worth it.", ''),
    ]),
    anim('more', 'Steps', { mode: 'more', marks: { jobs: [0, 'jobs'], laptop: [0, 'laptop'], less: [0, 'less'] } }, [
      say(0.2, 'The more jobs a laptop can do, the less the best AI is worth to you.', '', undefined, { emotion: 'confident' }),
    ]),
    anim('ask', 'Steps', { mode: 'ask' }, [say(0.2, 'So, which of your jobs still needs the best AI?', '', undefined, { emotion: 'curious' })], { min: 4 }),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })], 5),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
