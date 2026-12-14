// Coding Agents Do Rethink the Design Unasked — reel (EN). Narration from script v7 (script.md),
// split only at sentence boundaries so every sentence starts on its own beat. Word-tied events are
// marks in the scene props ({ name: [line index, word] }), resolved by Video.tsx (from the TTS word
// timestamps when there are any, else from where the word sits in the line).
// Fixed vocabulary, drawn the same in every scene (src/anim/napkin.tsx): the box, the list (a
// taped row = a patch), the yellow complaint note, the teal rule note, the machine (number → unit
// → again), the green ✓ column, the two agents (Claude orange, Codex green).
// Joins: scenes 3-4, 5-6, 7-10 and 11-12 continue one picture (same component or `blend: true`);
// 1 → 2 (the post to the roof), 2 → 3 (the world to the box), 6 → 7 (into the lab), 10 → 11
// ("again from the start") and the outro dip on purpose.
import type { Cuts, Scene } from './types.ts';
import { anim, outro, say, videos } from './narrate.ts';
import { FPS, SCENE_TRANSITION } from './timing.ts';

/**
 * Every scene keeps at least 1.6 s of untouched picture after its last word. The next scene
 * overlaps this one by SCENE_TRANSITION frames, so the tail counts that overlap on top.
 */
const TAIL_MIN = 1.6 + SCENE_TRANSITION / FPS;
/**
 * Extra tail where the last on-screen action lands after the voice: the machine reading the input
 * through (rebuild, twist, rule), Claude's machine after "from the start" (case), the closing card's
 * eight words (verdict), the redesign beat after the last word (world).
 */
const TAIL_EXTRA: Record<string, number> = { world: 0.6, rebuild: 1.3, case: 0.5, twist: 1.2, rule: 1.6, verdict: 2.7 };
const tail = (s: Scene): Scene => {
  const last = s.lines.at(-1);
  const min = TAIL_MIN + (TAIL_EXTRA[s.id] ?? 0);
  return last ? { ...s, minSeconds: +Math.max(s.minSeconds ?? 0, last.start + last.dur + min).toFixed(3) } : s;
};

const build = (): Cuts => ({
  main: [
    // 1. Cold open on the post (v6): the captured LinkedIn post fills the stage from frame 0, the
    //    marker already sweeping over "...very poor at taking a step back"; then "Agents patch the
    //    single case instead." No cameo on the opening.
    anim('post', 'ListGrows', { mode: 'post', marks: { patching: [0, 'patching'] } }, [
      say(0.2, 'A post on LinkedIn said AI coding agents keep patching, and never step back to fix the cause.', ''),
    ]),
    // 2. The wider world (v7, dip from the post): a leaking ceiling, a bucket under every new drip;
    //    a rule sheet whose rows get taped exceptions (the tape of the scenes to come); on "Fixing
    //    the cause" the ceiling is mended, the buckets go, the sheet gives way to a clean blueprint.
    anim('world', 'World', { marks: { bucket: [0, 'bucket'], exception: [0, 'exception'], fixing: [1, 'fixing'] } }, [
      say(0.3, 'People do it too: a bucket under every new leak, one more exception to every rule.', ''),
      say(0, 'Fixing the cause means rethinking the design.', ''),
    ]),
    // 3. The question (dip from the world): the box "How long? [2h 30m] ✓" and its list; a complaint
    //    note has landed, a taped row "1.5h" joins the list; a second note, a second taped row.
    //    "fix the cause ? patch" under it, the "?" pulsing, each side popping as it is said.
    anim('hook', 'ListGrows', { mode: 'hook', dip: true, marks: { cause: [1, 'cause'], patch: [1, 'patch'] } }, [
      say(0.3, 'You tell an AI your app is broken.', ''),
      say(0, 'Does it fix the cause, or just patch the one case you showed it?', ''),
    ]),
    // 4. The story (same picture): the question fades, the taped rows peel off, the camera moves to
    //    the box; "2h 30m" typed and accepted; "1.5h" typed and refused, the complaint lands again,
    //    bigger.
    anim('story', 'ListGrows', { mode: 'story', marks: { box: [0, 'box'], type: [0, 'type'], complains: [1, 'complains'] } }, [
      say(0.4, 'Take a box in a task app where you type how long something takes.', ''),
      say(0, 'Someone complains: "1.5h doesn\'t work."', '', { en: 'Someone complains: "one point five H doesn\'t work."' }),
    ]),
    // 5. The patch: a taped row "1.5h"; the next complaint, the next taped row.
    anim('patch', 'TapeVsRebuild', { mode: 'patch', blend: true, marks: { add: [0, 'add'], complaint: [1, 'complaint'], row: [1, 'row'] } }, [
      say(0.3, 'The patch: add "1.5h" to a list of accepted answers.', '', { en: 'The patch: add "one point five H" to a list of accepted answers.' }),
      say(0, 'Next complaint, next row.', ''),
    ]),
    // 6. The rebuild: the machine on the right, "number", "unit", the loop arrow as they are named;
    //    "an hour and 15 minutes" bounces off the list and runs through the machine.
    anim(
      'rebuild',
      'TapeVsRebuild',
      { mode: 'rebuild', marks: { fix: [0, 'fix'], number: [0, 'number'], unit: [0, 'unit'], again: [0, 'again'], any: [1, 'any'] } },
      [say(0.2, 'The real fix: teach the box to read a number, then a unit, again and again.', ''), say(0, 'Then any mix works.', '')],
    ),
    // 7. The lab: laptop cameo; Claude and Codex pop in as they are named, each with the list.
    anim(
      'setup',
      'Lab',
      {
        mode: 'setup',
        marks: { claude: [0, 'claude'], codex: [0, 'codex'] },
        cameos: [{ pose: 'laptop', at: [0, 'tried'], dur: 2.2 }],
      },
      [say(0.3, 'I tried it with two coding AIs: Claude, and Codex, from OpenAI.', '', undefined, { emotion: 'contemplative' })],
    ),
    // 8. The case: "1.5h should work" on both lists; Codex tapes a row; Claude's list crumples and the
    //    machine takes its place, already reading "1.5h".
    anim('case', 'Lab', { mode: 'case', marks: { complaints: [0, 'complaints'], patched: [0, 'patched'], rebuilt: [2, 'rebuilt'] } }, [
      say(0.2, 'With complaints like that, one example at a time, Codex did what the post said: it patched.', ''),
      say(0, "Claude didn't.", ''),
      say(0, 'It rebuilt the box from the start.', ''),
    ]),
    // 9. Green but broken (same picture, the camera on Codex): a ✓ beside every row of its taped
    //    list, "tests: all pass"; "1 hour 30m" still bounces off with a ✗.
    anim(
      'green',
      'Lab',
      { mode: 'green', marks: { checks: [0, 'checks'], fine: [0, 'fine'], rejected: [0, 'rejected'], like: [0, 'like'] } },
      [
        say(0.3, 'And while it patched, its checks said everything was fine, but the box still rejected easy ones like "1 hour 30m".', '', {
          en: 'And while it patched, its checks said everything was fine, but the box still rejected easy ones like "1 hour 30 m".',
        }),
      ],
    ),
    // 10. The twist: two more notes, two more taped rows on Codex's list; then it crumples and the
    //    machine takes its place, reading "1 hour 30m". Amazed cameo.
    anim(
      'twist',
      'Lab',
      {
        mode: 'twist',
        marks: { complaints: [1, 'complaints'], rebuilt: [1, 'rebuilt'] },
        cameos: [{ pose: 'amazed', at: [1, 'rebuilt'], dur: 2.4 }],
      },
      [
        say(0.3, 'And yet nobody asked it to rebuild.', ''),
        say(0, 'A few rounds of complaints later, Codex rebuilt the box on its own.', '', undefined, { emotion: 'amazed' }),
      ],
    ),
    // 11. The rule, in a new run from the start: a fresh box and list; the yellow case note and the
    //     teal rule note pinned together, handed to Codex; the list gives way to the machine at once.
    anim(
      'rule',
      'CaseVsRule',
      { mode: 'rule', marks: { complaint: [0, 'complaint'], rule: [0, 'rule'], decimal: [0, 'decimal'], rebuilt: [1, 'rebuilt'] } },
      [
        say(0.3, 'So I tried again from the start, and this time the complaint also stated the rule: "any part can be a decimal".', ''),
        say(0, 'Codex rebuilt right away.', ''),
      ],
    ),
    // 12. The verdict: both agents with their machines; two lanes (the case alone reaches the machine
    //     after two taped rows, with the rule straight away); the closing card with the teal note.
    anim('verdict', 'CaseVsRule', { mode: 'verdict', dip: true, marks: { how: [1, 'how'], write: [2, 'write'] } }, [
      say(0.2, 'So in my test, both AIs usually went back and fixed the cause on their own.', '', undefined, { emotion: 'confident' }),
      say(0, 'How you wrote the bug decided how soon.', '', undefined, { emotion: 'confident' }),
      say(0, 'Write the rule, not just the case.', '', undefined, { emotion: 'confident' }),
    ]),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')], 4.6),
  ].map(tail),
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
