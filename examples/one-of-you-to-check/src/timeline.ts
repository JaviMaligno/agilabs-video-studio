// Three AIs, one of you to check them — concept reel (EN). Narration = script.md, lines verbatim.
// One picture for the whole video (Trio): three robots at three desks and one man who gets every page.
import type { Cuts } from './types.ts';
import { anim, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    anim('trio', 'Trio', { mode: 'trio', marks: { one: [1, 'one'] } }, [
      say(0.1, 'You can have three AIs working for you at once.', ''),
      say(0, "But there's only one of you to check them.", ''),
    ]),
    anim('write', 'Trio', { mode: 'write', marks: { quote: [0, 'quote'], contract: [0, 'contract'], email: [0, 'email'] } }, [
      say(0.3, 'Say one writes a quote, one writes the contract, and one writes the email to the client.', ''),
    ]),
    anim('chats', 'Trio', { mode: 'chats', marks: { jump: [0, 'jump'], time: [1, 'time'], have: [1, 'have'], what: [1, 'what'] } }, [
      say(0.3, 'You jump from chat to chat.', ''),
      say(0, 'I do this all the time, and sometimes I have to ask the AI: what were we doing?', ''),
    ]),
    anim('finish', 'Trio', { mode: 'finish', marks: { finish: [0, 'finish'], each: [1, 'Each'], fine: [1, 'fine'], send: [1, 'send'] } }, [
      say(0.6, 'Then they all finish.', ''),
      say(0, 'Each one looks fine, so you send them.', ''),
    ]),
    anim('clash', 'Trio', { mode: 'clash', dip: true, marks: { March: [0, 'March'], contract: [0, 'contract'], May: [0, 'May'] } }, [
      say(0.6, "But the quote says you'll finish in March, and the contract says May.", ''),
    ], { min: 7.2 }),
    anim('apart', 'Trio', { mode: 'apart', marks: { own: [0, 'own'], never: [1, 'never'], side: [1, 'side'] } }, [
      say(0.6, 'Each one looked fine on its own.', ''),
      say(0, 'You never put them side by side.', ''),
    ]),
    anim('share', 'Trio', { mode: 'share', dip: true, marks: { see: [0, 'see'], paste: [1, 'paste'], now: [2, 'Now'], dates: [2, 'dates'], match: [2, 'match'] } }, [
      say(0.6, "So I let my AIs see each other's work.", ''),
      say(0, 'You can just paste the quote into the other two chats.', ''),
      say(0, 'Now the dates are more likely to match.', ''),
    ]),
    anim('zero', 'Trio', { mode: 'zero', marks: { zero: [0, 'zero'], now: [0, 'now'], they: [1, 'they'] } }, [
      say(0.3, 'But if the quote is missing a zero, now all three can be missing a zero.', ''),
      say(0, 'And they all agree.', ''),
    ]),
    anim('check', 'Trio', { mode: 'check', marks: { checking: [0, 'checking'], job: [0, 'job'], stop: [1, 'stop'], three: [1, 'three'], separate: [1, 'separate'], more: [2, 'more'] } }, [
      say(0.6, 'So checking is still my job.', ''),
      say(0, 'I stop at two or three at once, and the more separate they are, the better.', ''),
      say(0, "Any more and I'm just skimming.", ''),
    ]),
    anim('done', 'Trio', { mode: 'done', dip: true, marks: { done: [0, 'done'], only: [0, 'only'], turn: [0, 'turn'] } }, [
      say(0.6, 'When an AI says "done", it only means it\'s your turn.', ''),
    ], { min: 5.8 }),
    outro('outro', [say(0.3, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })], 5.4),
  ],
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
