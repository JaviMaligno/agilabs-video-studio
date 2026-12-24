// The Chart AI Is Climbing — reel 2 (vertical, EN). Narration from the approved script
// (script.md), one line per beat. One thread: the chart, bottom to top. Scenes 2–9 of the script are one
// scene (TierChart), so the chart and its marker are the same elements throughout.
import type { Cuts } from './types.ts';
import { after, anim, outro, say, videos } from './narrate.ts';

const build = (): Cuts => ({
  main: [
    // 1. The real post on frame 0, the marker already climbing it.
    anim('viral', 'ChartHook', {}, [
      say(0.1, 'A joke chart went viral last week.', ''),
      after(-0.13, say(0, 'It ranks maths problems by how much trouble we are in if an AI solves them.', '')),
      after(-0.13, say(0, 'This year, AI has been climbing it.', '')),
    ]),
    // 2–9. The chart, one scene: the same rows, marks and marker from the first line to the last
    // (TierChart.state.ts LINE names these lines by index: keep the two in step).
    anim('chart', 'TierChart', { blendIn: true, cameos: [{ pose: 'amazed', at: [13, 'steps'], dur: 2.0, side: 'right', box: { left: 780, top: 262, size: 220, round: true } }] }, [
      // 2. Bottom row.
      say(0.15, 'Bottom row: famous puzzles that change nothing.', ''),
      after(-0.13, say(0, 'A YouTuber makes a video.', '')),
      // 3. The million-dollar row: two solved.
      after(-0.05, say(0, 'Next row: the million-dollar problems.', '')),
      after(-0.13, say(0, 'Two were solved this autumn with AI, after beating mathematicians for more than a century.', '')),
      after(-0.13, say(0, 'A computer checked the proofs.', '')),
      // 4. The textbook row: one solved.
      after(-0.05, say(0, 'Above that, results that rewrite textbooks.', '')),
      after(-0.13, say(0, 'In October, an old assumption about how fast computers can be fell: the ETH.', '', { en: 'In October, an old assumption about how fast computers can be fell: the Exponential Time Hypothesis.' })),
      // 5. Then come the locks.
      after(-0.05, say(0, 'Then come the locks: the maths puzzles that keep your messages and your money secret.', '')),
      // 5b. A lock nobody uses: dented.
      after(-0.05, say(0, 'First, a lock nobody uses yet.', '')),
      after(-0.13, say(0, 'Back in July, an AI had already dented it.', '')),
      // 6. The new locks: a new kind of attack.
      after(-0.05, say(0, 'Higher: the new locks, the ones your phone is moving to.', '')),
      after(-0.13, say(0, 'Days ago, an AI found a new kind of attack on them.', '')),
      // 7. On paper only (close-up of the new padlock).
      after(-0.13, say(0, 'On paper.', '')),
      after(-0.13, say(0, 'It would take more steps than there are atoms in the universe.', '')),
      // 8. The top row: no AI mark.
      after(0.92, say(0, 'One row is left: the locks your bank still runs on.', '')),
      after(-0.13, say(0, 'No AI has touched it.', '')),
      // 8b. But a way in is known (close-up of the old padlock and the machine).
      after(-0.01, say(0, 'But a way into those has been known for thirty years.', '')),
      after(-0.13, say(0, 'It only needs a quantum computer, a machine nobody has built yet.', '')),
      // 9. Count the marks; the years it takes.
      after(1.4, say(0, 'So no lock is broken.', '')),
      after(-0.13, say(0, 'But count the marks: five in five months, and the newest is the highest.', '')),
      after(-0.01, say(0, "Changing the world's locks takes years.", '')),
    ], { tail: 2.0 }), // >=1.5 s of picture after "years"; the silence is trimmed at the verdict's start (Javier, 4/12)
    // 10. Verdict: the two padlocks; the real post only passes by.
    anim('verdict', 'Verdict', {}, [
      say(0.1, 'That is why, this week, eight of the biggest tech companies said:', ''),
      after(-0.13, say(0, 'stop waiting. Move to the new locks.', '')),
      after(-0.13, say(0, 'One scratch on paper still beats a lock with a known way in.', '')),
    ]),
    // 11. Everything else, still on brass.
    anim('mile', 'LastMile', { machineDelay: 1.9 }, [say(0.3, 'Will everything else get there before someone builds that machine?', '')]),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')]),
  ],
});

export const VIDEOS = videos(build);
/** The English main cut. */
export const TIMELINE = VIDEOS.en.main;
