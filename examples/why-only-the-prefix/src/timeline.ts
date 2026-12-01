// Why Only the Prefix Is Cached — reel (EN). Narration from script v3 (script.md),
// split at sentence boundaries so every sentence starts on its own beat (Kokoro has no word
// timestamps: line starts are exact, word marks inside a line are estimates).
// Fixed names: the document (one card), the notes (KV cache, sticky notes on the words), the page
// number (position, restampable), what it read (lines back to earlier text), cached (green) / full
// price (red).
import type { Cuts, Scene } from './types.ts';
import { anim, intro, outro, say, videos } from './narrate.ts';

/** Every scene keeps at least this much picture after its last word. */
const TAIL_MIN = 1.6;
/**
 * Extra tail for scenes whose last on-screen text lands late and needs its reading time before
 * the cut (≥ ~2.2 s for four words): alone ("only recomputing fixes it"), verdict-mech ("depends
 * on the task"), rule ("last", "cached"), test ("positions fixed · still ✗"), fewshot (the small
 * figure). The hook's tail is shorter: its last picture (the big "?") needs no reading time.
 */
const TAIL_EXTRA: Record<string, number> = { alone: 0.8, 'verdict-mech': 0.5, rule: 0.7, test: 1.0, fewshot: 0.4, hook: -0.6 };
const tail = (s: Scene): Scene => {
  const last = s.lines.at(-1);
  const min = TAIL_MIN + (TAIL_EXTRA[s.id] ?? 0);
  return last ? { ...s, minSeconds: +Math.max(s.minSeconds ?? 0, last.start + last.dur + min).toFixed(3) } : s;
};

/**
 * Kokoro-measured marks. Kokoro gives no word timestamps and the estimated word marks land early,
 * so on-screen events tied to a word are pinned to the pause boundaries measured in that line's WAV
 * (ffmpeg silencedetect, noise -35 dB, d 0.12): [line index, seconds into the line] → scene seconds.
 * Re-measure after any re-voicing.
 */
const pin = (s: Scene, marks: Record<string, [number, number]>): Scene => {
  if (!s.anim) return s;
  const at = Object.fromEntries(Object.entries(marks).map(([k, [li, off]]) => [k, +((s.lines[li]?.start ?? 0) + off).toFixed(3)]));
  const props = s.anim.props as { marks?: Record<string, unknown> };
  return { ...s, anim: { ...s.anim, props: { ...props, marks: { ...(props.marks ?? {}), ...at } } } };
};

const build = (): Cuts => ({
  main: [
    // 1. Cold open: two prompts, the same document first (green, 10 % of the price) and fifth after
    //    blocks that keep changing (red, full price), a "?" pulsing between them.
    pin(
      intro(
        'hook',
        [
          // Only "Same document." is on the hook panel (two words, read at once); the prices are drawn
          // (green and red tags) and spoken as a normal caption once the panel has gone.
          say(0.1, 'Same document.', ''),
          say(0, 'First in your prompt, a tenth of the price. Fifth, full price.', ''),
          say(0, 'The difference is what sits in front of it: text that changes on every call. Why does that matter?', ''),
        ],
        3,
        { name: 'Prompts', props: { mode: 'hook' } },
      ),
      // Kokoro-measured pauses (silencedetect -35 dB, d 0.08): hook-01 "Same document." 0–0.89;
      // hook-02 "First in your prompt," 0–0.95, "a tenth of the price." 1.09–2.05, "Fifth," 2.57–2.92,
      // "full price." 3.05; hook-03 "…what sits in front of it:" 0–1.81 ("in front" ≈ 1.15),
      // "text that changes on every call." 2.24–4.15, "Why does that matter?" 4.57.
      { same: [0, 0], first: [1, 0], tenth: [1, 1.09], fifth: [1, 2.57], full: [1, 3.05], front: [2, 1.15], changes: [2, 2.24], why: [2, 4.57] },
    ),
    // 2. Stakes, its own picture: the price meter pours coins on "pay more"; the obvious fix drops
    //    the cached copy into the fifth slot ("reuse anyway") and the answer gets a ✗.
    pin(
      anim('stakes', 'Stakes', {}, [
        // 0.6: the first caption waits for the cross-fade out of the hook panel (0.6 s)
        say(0.6, 'Get this wrong and you pay more.', ''),
        say(0, 'And the obvious fix, reusing the cache wherever the document lands, makes your AI answer worse.', ''),
      ]),
      // more: "and you pay more" runs 0.85–1.57 s in stakes-01 (Kokoro-measured), "pay more" ≈ 1.1
      { more: [0, 1.1], reuse: [1, 1.53], worse: [1, 4.33] },
    ),
    // 3. The notes: an eye reads the document word by word, a key/value sticky note pops on each word.
    pin(
      anim('kv', 'Notes', { mode: 'kv' }, [
        say(0.2, "The cache doesn't keep your text.", ''),
        say(0, 'It keeps the notes the model took while reading it: a key and a value for every word.', ''),
        say(0, "That's the KV cache.", ''),
      ]),
      { read: [1, 0.2], key: [1, 2.77] },
    ),
    // 4. Position: each note gets a page-number stamp.
    pin(anim('position', 'Notes', { mode: 'position' }, [say(0.1, 'Those notes hold two things.', ''), say(0, 'One is where each word sat: its position.', '')]), {
      sat: [1, 0],
      position: [1, 1.67],
    }),
    // 5. Restamp: the document moves to fifth place, a stamp comes down, p. 1 → p. 401, ✓ exact.
    pin(
      anim('restamp', 'Notes', { mode: 'restamp' }, [
        say(0.1, 'That part is easy.', ''),
        say(0, 'Move the document, and you restamp the page numbers.', ''),
        say(0, 'Exact, and nearly free.', ''),
      ]),
      { restamp: [1, 1.9] },
    ),
    // 6. What it read: lines from the four blocks in front fill the document's notes with colour.
    pin(
      anim('read', 'Notes', { mode: 'read' }, [
        say(0.1, 'The other is what each word had already read.', ''),
        say(0, 'Fifth in the prompt, your document read the four in front of it.', ''),
      ]),
      { already: [0, 1.6], four: [1, 2.2] },
    ),
    // 7. Alone: the same document as it was cached, pale notes, no lines; the stamp bounces.
    pin(anim('alone', 'Notes', { mode: 'alone' }, [say(0.1, 'Cached on its own, it never read them.', ''), say(0, 'No restamp adds that.', '')]), {
      never: [0, 1.2],
    }),
    // 8. Back to the two prompts: first stays green (same notes), fifth goes grey (notes ≠).
    pin(
      anim('verdict-mech', 'Prompts', { mode: 'verdict' }, [
        say(0.1, 'So only an identical beginning can be reused exactly.', ''),
        say(0, 'Reuse anything else, and the answer can change.', ''),
        say(0, 'How much depends on the task.', ''),
      ]),
      // verdict-mech-02 (Kokoro-measured, -30 dB d 0.03): "Reuse" 0–0.50, "anything else," 0.56–0.96,
      // "and the answer can change." 1.26: the copy greys, "notes ≠" and "answer?" on "anything else"
      { exact: [0, 2.1], change: [1, 0.56] },
    ),
    // 9. The test, as a situation: a question linked to two of ten article cards; cached one by
    //    one, the link between the two breaks and more answers get a ✗; the page-number stamp
    //    tries and the ✗ stay. Small written figure only. Laptop cameo on "I tried", big and centred
    //    on the stage (≈ half its width) so test-01 never shows a bare stage; it starts leaving as
    //    test-02 starts (3.52 s), while the question enters at the top, and is gone (out spring
    //    ≈ 0.3 s)
    //    before the articles and the answers row (which sit where it stood) come in.
    pin(
      anim('test', 'TestBars', { mode: 'test', cameos: [{ pose: 'laptop', at: 0.2, dur: 3.32, size: 500, lift: true, inset: 290, raise: 250 }] }, [
        say(0.1, 'I tried that fix myself on a small open model.', ''),
        say(0, 'Questions that need two of ten Wikipedia articles: with each article cached on its own, it got more of them wrong.', ''),
        say(0, "Fixing the positions didn't help.", ''),
      ]),
      // Kokoro-measured: test-01 "on a small" starts 1.52; test-02
      // "Questions that need two of ten Wikipedia articles:" 0–3.14 ("two" ≈ 1.2), "with each article
      // cached on its own," 3.67–5.62, "it got more of them wrong." 5.95–7.12; test-03 1.67 long.
      // The question and the ten articles enter on "Questions" (test-02 start), not before.
      { title: [0, 1.52], question: [1, 0], two: [1, 1.2], cached: [1, 3.67], wrong: [1, 5.95], fixing: [2, 0] },
    ),
    // 10. Few-shot, as a situation: example cards teach a format; cached one by one they scatter
    //     and the answers come out off-format with ✗. Amazed cameo on the consequence.
    pin(
      anim('fewshot', 'FewShot', { mode: 'fewshot', cameos: [{ pose: 'amazed', at: 8.17, dur: 2.4, size: 230, lift: true, side: 'right', inset: 48, raise: 36 }] }, [
        say(0.1, 'Worst of all with few-shot prompts, the worked examples you give it to copy a format.', ''),
        say(0, 'Cached one by one, it forgot the format, and most answers came out wrong.', ''),
      ]),
      // Kokoro-measured: fewshot-01 "with few-shot prompts," 1.48–1.95, "the worked examples you give
      // it to copy a format." 2.35–4.82 ("copy a format" ≈ 4.0); fewshot-02 (starts 5.27) "Cached one
      // by one," 0–1.15, "it forgot the format," 1.54–2.54, "and most answers came out wrong."
      // 2.83–4.52 ("wrong" ≈ 4.15). Amazed cameo on "most answers": 5.27 + 2.9.
      { title: [0, 1.48], format: [0, 4.0], cached: [1, 0], forgot: [1, 1.54], answers: [1, 2.83], wrong: [1, 4.15] },
    ),
    // 11. The rule: an app prompt drawn in order, instructions and manual first, the question last.
    pin(
      anim('rule', 'PromptRule', { mode: 'rule' }, [
        say(0.2, "So it isn't arbitrary.", '', undefined, { emotion: 'confident', speed: 1.05 }),
        say(0, "Keep the beginning identical: instructions and the manual first, the customer's question last.", '', undefined, {
          emotion: 'confident',
          speed: 1.05,
        }),
      ]),
      { instr: [1, 2.09], question: [1, 4.23] },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')]),
  ].map((s) => (s.kind === 'outro' ? s : tail(s))),
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
