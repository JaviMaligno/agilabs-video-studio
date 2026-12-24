// Change the Locks — reel (vertical, EN). Narration from the approved script (script.md), one
// line per beat. One thread: the lock. Every scene is a bespoke drawing (src/anim/*).
import type { Cuts } from './types.ts';
import { anim, outro, say, videos } from './narrate.ts';
import { WORDS } from './audio.generated.ts';

/**
 * Seconds into line `key` at which `word` is spoken, from the voice's word timestamps; `fallback`
 * (the component's own default when undefined) while the line has none (draft voice).
 */
const said = (key: string, word: string, fallback?: number): number | undefined =>
  WORDS.en?.[key]?.find((w) => w[0].toLowerCase().startsWith(word.toLowerCase()))?.[1] ?? fallback;

const build = (): Cuts => ({
  main: [
    // 1. The real post, the claim in big words and the price, all on frame 0.
    anim('news', 'NewsOpen', { highlightDelay: said('news-01', 'eight'), dropDelay: said('news-03', 'fell'), pulseDelay: said('news-03', 'ten') }, [
      say(0.1, 'This week eight of the biggest tech companies said:', ''),
      say(0, "change the internet's locks.", ''),
      say(0, 'Bitcoin fell ten percent in a day.', ''),
    ], { min: 10 }),
    // 2. Nothing broken; the coin rolls in.
    anim('intact', 'IntactLock', {}, [say(0.3, 'Nothing was broken.', ''), say(0, 'So what is the hurry, and what has Bitcoin got to do with it?', '')]),
    // 3. The lock is a maths puzzle.
    anim('puzzle', 'LockPuzzle', { blendIn: true }, [
      say(0.3, 'A lock on the internet is a maths puzzle.', ''),
      say(0, 'Multiplying two numbers is easy.', ''),
      say(0, 'Getting them back from the result is hard.', ''),
    ]),
    // 4. Safe only because people tried and failed.
    anim('decades', 'DecadesFail', {}, [say(0.3, 'And it is safe for one reason only:', ''), say(0, 'clever people have tried for decades, and failed.', '')]),
    // 5. The old locks by name; the machine that would open both, not built yet.
    anim('quantum', 'QuantumGhost', { tagDelays: [said('quantum-01', 'RSA'), said('quantum-01', 'elliptic')], reachDelay: said('quantum-02', 'open'), labelDelay: said('quantum-02', 'quantum'), notBuiltDelay: said('quantum-03', 'built') }, [
      say(0.3, 'The locks in use today are called RSA and elliptic curves.', ''),
      say(0, 'We know one machine that would open both: a quantum computer.', ''),
      say(0, 'Nobody has built a big enough one yet.', ''),
    ]),
    // 6. Why now: the robot that does not sleep.
    anim('whynow', 'NightRobot', {}, [
      say(0.3, 'So why now?', ''),
      say(0, 'This autumn, AI began solving maths that had beaten people for a century.', ''),
      say(0, 'Nobody wants to wait and see what it solves next.', ''),
    ]),
    // 7. New locks are ready: switch.
    anim('street', 'LockStreet', { swapDelay: said('street-03', 'Switch') }, [
      say(0.3, 'New locks, built on a different puzzle, are ready.', ''),
      say(0, 'The message: the old locks are the weak ones.', ''),
      say(0, 'Switch now.', ''),
    ], { min: 10 }),
    // 8. The phone switches by itself; Bitcoin cannot.
    anim('phone', 'PhoneAndCoin', {}, [
      say(0.3, 'Your phone will switch by itself.', ''),
      say(0, 'Bitcoin cannot: only the owner holds the key that moves each coin.', ''),
    ]),
    // 9. Verdict: the creator's chest.
    anim('chest', 'SatoshiChest', { openDelay: said('chest-03', 'opens'), cameos: [{ pose: 'amazed', at: [2, 'opens'], dur: 2.4, side: 'right', box: { left: 730, top: 256, size: 262 } }] }, [
      say(0.3, 'About a million coins belong to its creator,', ''),
      say(0, 'who vanished years ago.', ''),
      say(0, 'The day a quantum computer exists, his chest opens for whoever built it.', ''),
    ]),
    // 10. Teaser: and the new locks? The next video.
    anim('next', 'NextLock', { robotDelay: said('next-02', 'AI'), attackDelay: said('next-02', 'attack'), questionDelay: said('next-03', 'How'), cardDelay: said('next-03', 'That') }, [
      say(0.3, 'And the new locks?', ''),
      say(0, 'An AI has just found a new kind of attack on those.', ''),
      say(0, 'How close did it get? That is the next video.', ''),
    ], { min: 11.4 }),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
