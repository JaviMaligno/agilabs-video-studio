// Open it with a message — concept reel (EN). Narration = script.md v2, lines verbatim.
// Every picture starts empty (after a dip) or carries on from the previous scene, and is drawn as it
// is narrated: word-tied events are marks in the scene props ({ name: [line index, word] }),
// resolved by Video.tsx (from the TTS word timestamps when there are any, else from where the word
// sits in the line).
// Pictures: the farm (lines 1-5, one drawing, component Farm), the cost (6-7, Cost), the work log
// (8, Tractor), the three of them (9-12, Others, blended in from the work log), the question (13).
import type { Cuts, Scene } from './types.ts';
import { L, anim, outro, say, videos } from './narrate.ts';
import { FPS, SCENE_TRANSITION } from './timing.ts';

/**
 * Untouched picture after each scene's last word: 1.2 s, plus the SCENE_TRANSITION overlap with the
 * next scene. Extra where the last drawing lands after the voice (the tractor, the ticks, the question).
 */
const TAIL_MIN = 1.2 + SCENE_TRANSITION / FPS;
const TAIL_EXTRA: Record<string, number> = { open: 0.6, build: 0.6, price: 0.8, log: 0.8, none: 0.6, question: 1.6 };
const tail = (s: Scene): Scene => {
  const last = s.lines.at(-1);
  const min = TAIL_MIN + (TAIL_EXTRA[s.id] ?? 0);
  return last ? { ...s, minSeconds: +Math.max(s.minSeconds ?? 0, last.start + last.dur + min).toFixed(3) } : s;
};

const build = (): Cuts => ({
  main: [
    // 1. Frame 0: the phone with the team chat, "open" already being typed, the greenhouse being
    //    sketched; the message is sent on "open", the plastic side wall rolls up on "opens".
    anim('open', 'Farm', { mode: 'open', marks: { sent: [0, 'open'], opens: [0, 'opens'] } }, [
      say(0.1, 'A broccoli farmer in Japan types "open" in a chat, and his greenhouse opens.', ''),
    ]),
    // 2. The farmer sketched in beside it; books, a crossed-out hard hat, a crossed-out dusty laptop.
    anim('farmer', 'Farm', { mode: 'farmer', marks: { humanities: [0, 'humanities'], engineer: [0, 'engineer'], computer: [0, 'computer'] } }, [
      say(0.2, "He studied humanities, isn't an engineer, and hardly ever sits at a computer.", ''),
    ]),
    // 3. Before: the phone goes dark, the wall rolls down; he walks out, the thermometer, the crank.
    anim('before', 'Farm', { mode: 'before', marks: { walk: [0, 'walk'], thermometer: [0, 'thermometer'], roll: [0, 'roll'] } }, [
      say(0.2, 'Before, he had to walk out, check the thermometer and roll up the sides by hand.', ''),
    ]),
    // 4. The ChatGPT chat: "What parts do I need?"; the board and the motor drop in.
    anim('ask', 'Farm', { mode: 'ask', marks: { parts: [0, 'parts'], buy: [0, 'buy'] } }, [say(0.2, 'So he asked ChatGPT what parts to buy.', '')]),
    // 5. A photo of the parts, steps 1-2-3 back, wires board -> motor -> the wall's roller.
    anim('build', 'Farm', { mode: 'build', marks: { photos: [0, 'photos'], walked: [0, 'walked'], building: [0, 'build.'] } }, [
      say(0.2, 'Then he sent it photos of the parts, and it walked him through the build.', ''),
    ]),
    // 6. The cost (dip): two month sheets crossed off, "~2 months".
    anim('months', 'Cost', { mode: 'months', marks: { months: [0, 'months'] } }, [say(0.3, 'It took him about two months.', '')]),
    // 7. The two price tags and the bars.
    anim(
      'price',
      'Cost',
      { mode: 'price', marks: { hiring: [0, 'Hiring'], million: [0, 'million'], dollars: [0, 'dollars'], spent: [1, 'spent'], less: [1, 'less'] } },
      [say(0.2, 'Hiring someone could have cost about a million yen, around six thousand dollars.', ''), say(0, 'He spent less than a fifth of that.', '')],
    ),
    // 8. The work log (dip): the big phone, "Codex", rows filling, "1 day", the tractor.
    anim(
      'log',
      'Tractor',
      { marks: { codex: [0, 'Codex'], log: [0, 'log'], team: [0, 'team'], day: [0, 'day'], phone: [0, 'phone'], tractor: [0, 'tractor'] } },
      [say(0.3, 'Then, with Codex, he built a work log for his team in about a day, from his phone, on the tractor.', '')],
    ),
    // 9. Carries on from the work log: the phone slides away, the tractor into the top row, two empty frames.
    anim('others', 'Others', { mode: 'others', blend: true }, [say(0.2, "He's not the only one.", '')]),
    // 10. Row 2: the artist's game.
    anim(
      'artist',
      'Others',
      { mode: 'artist', marks: { artist: [0, 'artist'], code: [0, 'code'], made: [0, 'made'], released: [0, 'released'], video: [0, 'video'], own: [0, 'own'] } },
      [say(0.2, "An artist in Japan who can't code made and released a video game, on his own.", '')],
    ),
    // 11. Row 3: the 91-year-old's app.
    anim('elder', 'Others', { mode: 'elder', marks: { age: [0, '91'], app: [0, 'app'], church: [0, 'church'], charity: [0, 'charity'] } }, [
      say(0.2, "And a 91-year-old built an app to run his church's charity days.", ''),
    ]),
    // 12. A tick on each row.
    anim('none', 'Others', { mode: 'none', marks: { none: [0, 'None'] } }, [say(0.2, 'None of them had built software before.', '')]),
    // 13. The question (dip), word by word as spoken, over a phone with an empty chat.
    anim('question', 'AskQuote', { text: L('So, what would you open with a message?', ''), emphasis: ['open'], marks: { end: [0, 'message'] } }, [
      say(0.3, 'So, what would you open with a message?', ''),
    ]),
    outro('outro', [say(0.3, 'More at javieraguilar.ai', '', { en: 'More at javier aguilar dot A I.' })]),
  ].map((s) => (s.kind === 'anim' ? tail(s) : s)),
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
