// Why Only the Prefix Is Cached — reel (EN). Narration from script v4 (script.md),
// split at sentence boundaries so every sentence starts on its own beat. Word-tied events are
// marks in the scene props ({ name: [line index, word] }), resolved by Video.tsx from Cartesia's
// word timestamps.
// Fixed names: the document (one card), the notes (KV cache, sticky notes on the words), the page
// number (position, restampable), what it read (lines back to earlier text), cached (green) / full
// price (red).
import type { Cuts, Scene } from './types.ts';
import { anim, intro, outro, say, videos } from './narrate.ts';
import { FPS, SCENE_TRANSITION } from './timing.ts';

/**
 * Every scene keeps at least 1.6 s of untouched picture after its last word. The next scene
 * overlaps this one by SCENE_TRANSITION frames, so the tail counts that overlap on top.
 */
const TAIL_MIN = 1.6 + SCENE_TRANSITION / FPS;
/**
 * Extra tail for scenes whose last on-screen text lands late and needs its reading time before
 * the cut (≥ ~2.2 s for four words): alone ("only recomputing fixes it"), verdict-mech ("depends
 * on the task"), rule ("last", "cached"), test ("positions fixed · still ✗"), fewshot (the small
 * figure). The hook keeps the plain minimum: with the Cartesia take the shorter tail it had left
 * under 1.5 s after "Why?".
 */
const TAIL_EXTRA: Record<string, number> = { alone: 0.2, 'verdict-mech': 0, rule: 0.1, test: 0.4, fewshot: 1.4 };
const tail = (s: Scene): Scene => {
  const last = s.lines.at(-1);
  const min = TAIL_MIN + (TAIL_EXTRA[s.id] ?? 0);
  return last ? { ...s, minSeconds: +Math.max(s.minSeconds ?? 0, last.start + last.dur + min).toFixed(3) } : s;
};

const build = (): Cuts => ({
  main: [
    // 1. Cold open (v4): a prompt on the left, an "AI API bill" on the right with the same document
    //    line twice (green 10 %, red 100 %, both readable from frame 0), words flying into the bill, a
    //    "?" pulsing. Line 2: the second call slides in over the first (the one move, no zoom); on "a
    //    tenth" a burst of "word" chips flies from its document into the green line and the 10 % pill
    //    takes a stamp punch. Line 3: the date in front ticks; on "full price" an arrow runs from the
    //    date to the red line and the 100 % pill takes the same punch, with a shake; the "?" grows.
    intro(
      'hook',
      [
        // Only the first line is on the hook panel (at most two lines); the rest are normal captions.
        say(0.1, 'If your app calls an AI, you pay for every word you send it.', ''),
        say(0, 'Unless it has read them before.', ''),
        say(0, "Send the same document again, and the provider charges a tenth: it reuses what it already read. That's prompt caching.", ''),
        say(0, 'But only if everything in front of it is the same. Change one word before it, and you pay full price. Why?', ''),
      ],
      3,
      {
        name: 'Prompts',
        props: {
          mode: 'hook',
          marks: {
            pay: [0, 'pay'],
            unless: [1, 'unless'],
            again: [2, 'send'],
            tenth: [2, 'tenth'],
            caching: [2, "that's"],
            front: [3, 'front'],
            change: [3, 'change'],
            full: [3, 'full'],
            why: [3, 'why'],
          },
        },
      },
    ),
    // 2. Stakes, its own picture: the cached document; on "reuse" the copy is dropped into the fifth
    //    slot of a later prompt ("reuse anyway?") and the answer gets a ✗ on "worse".
    anim('stakes', 'Stakes', { marks: { reuse: [0, 'reuse'], worse: [1, 'worse'] } }, [
      // 0.6: the first caption waits for the cross-fade out of the hook panel (0.6 s)
      say(0.6, 'So why not reuse that reading wherever the document lands?', ''),
      say(0, "Because the answer gets worse. Here's why.", ''),
    ]),
    // 3. The notes: an eye reads the document word by word, a key/value sticky note pops on each word.
    anim('kv', 'Notes', { mode: 'kv', marks: { read: [1, 'keeps'], key: [1, 'key'] } }, [
      say(0.2, "The cache doesn't keep your text.", ''),
      say(0, 'It keeps the notes the model took while reading it: a key and a value for every word.', ''),
      say(0, "That's the KV cache.", ''),
    ]),
    // 4. Position: each note gets a page-number stamp ("sat"), "position" written into slot 1.
    anim('position', 'Notes', { mode: 'position', marks: { sat: [1, 'one'], position: [1, 'its'] } }, [
      say(0.1, 'Those notes hold two things.', ''),
      say(0, 'One is where each word sat: its position.', ''),
    ]),
    // 5. Restamp: the document moves to fifth place, a stamp comes down, p. 1 → p. 401, ✓ exact.
    anim('restamp', 'Notes', { mode: 'restamp', marks: { restamp: [1, 'restamp'] } }, [
      say(0.1, 'That part is easy.', ''),
      say(0, 'Move the document, and you restamp the page numbers.', ''),
      say(0, 'Exact, and nearly free.', ''),
    ]),
    // 6. What it read: lines from the four blocks in front fill the document's notes with colour.
    anim('read', 'Notes', { mode: 'read', marks: { already: [0, 'already'], four: [1, 'four'] } }, [
      say(0.1, 'The other is what each word had already read.', ''),
      say(0, 'Fifth in the prompt, your document read the four in front of it.', ''),
    ]),
    // 7. Alone: the same document as it was cached, pale notes, no lines; the stamp bounces.
    anim('alone', 'Notes', { mode: 'alone', marks: { never: [0, 'never'] } }, [
      say(0.1, 'Cached on its own, it never read them.', ''),
      say(0, 'No restamp adds that.', ''),
    ]),
    // 8. Back to the two prompts: first stays green (same notes), fifth goes grey (notes ≠); the copy
    //    greys, "notes ≠" and "answer?" on "anything else".
    anim('verdict-mech', 'Prompts', { mode: 'verdict', marks: { exact: [0, 'exactly'], change: [1, 'anything'] } }, [
      say(0.1, 'So only an identical beginning can be reused exactly.', ''),
      say(0, 'Reuse anything else, and the answer can change.', ''),
      say(0, 'How much depends on the task.', ''),
    ]),
    // 9. The test, as a situation (v4: one line): a question linked to two of ten article cards;
    //    cached separately, the link between the two breaks and more answers get a ✗; the
    //    page-number stamp lands on "positions fixed" and the ✗ stay. Small written figure only.
    //    Laptop cameo on "I tried", big and centred on the stage so the first words never show a bare
    //    stage; it leaves at the colon, as the question enters at the top, and is gone (out spring
    //    ≈ 0.3 s) before the articles and the answers row (which sit where it stood) come in.
    anim(
      'test',
      'TestBars',
      {
        mode: 'test',
        cameos: [{ pose: 'laptop', at: 0.2, dur: 1.86, size: 500, lift: true, inset: 290, raise: 250 }],
        marks: { title: [0, 'small'], question: [0, 'with'], two: [0, 'documents'], cached: [0, 'cached'], wrong: [0, 'wrong'], fixing: [0, 'even'] },
      },
      [say(0.1, 'I tried it on a small open model: with documents cached separately, it got more questions wrong, even with the positions fixed.', '')],
    ),
    // 10. Few-shot, as a situation: example cards teach a format; cached one by one they scatter
    //     and the answers come out off-format with ✗. Amazed cameo on the consequence ("most answers").
    anim(
      'fewshot',
      'FewShot',
      {
        mode: 'fewshot',
        cameos: [{ pose: 'amazed', at: [0, 'most'], dur: 2.4, size: 230, lift: true, side: 'right', inset: 48, raise: 36 }],
        marks: { title: [0, 'few-shot'], format: [0, 'by'], cached: [0, 'cached'], forgot: [0, 'forgot'], answers: [0, 'and'], wrong: [0, 'wrong'] },
      },
      [say(0.1, "Worst of all when the prompt teaches by example, what's called few-shot: cached one by one, it forgot the format, and most answers came out wrong.", '')],
    ),
    // 11. The rule: an app prompt drawn in order, instructions and reference documents first, the
    //     user's question last.
    anim('rule', 'PromptRule', { mode: 'rule', marks: { instr: [1, 'instructions'], manual: [1, 'reference'], question: [1, 'the'] } }, [
      say(0.2, "So it isn't arbitrary.", '', undefined, { emotion: 'confident', speed: 1.05 }),
      say(0, "In your app: instructions and reference documents first, the user's question last.", '', undefined, {
        emotion: 'confident',
        speed: 1.05,
      }),
    ]),
    // The outro goes through tail() like every other scene: its min follows the take
    // (0.4 s lead + the Cartesia take + TAIL_MIN), so "javieraguilar.ai" keeps ≥ 1.6 s of card.
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')], 4.6),
  ].map(tail),
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
