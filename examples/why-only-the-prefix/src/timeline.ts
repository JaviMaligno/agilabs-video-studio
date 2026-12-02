// Why Only the Prefix Is Cached — reel (EN). Narration from script v4 (script.md),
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
 * figure). The hook's tail is a little shorter (its last picture, the big "?", needs no reading
 * time) but long enough for the "Why?" caption to stay up 0.8 s.
 */
const TAIL_EXTRA: Record<string, number> = { alone: 0.8, 'verdict-mech': 0.5, rule: 0.7, test: 1.0, fewshot: 2.0, hook: -0.3 };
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
    // 1. Cold open (v4): a prompt on the left, an "AI API bill" on the right with the same document
    //    line twice (green 10 %, red 100 %, both readable from frame 0), words flying into the bill, a
    //    "?" pulsing. Line 2: the second call slides in over the first (the one move, no zoom); on "a
    //    tenth" a burst of "word" chips flies from its document into the green line and the 10 % pill
    //    takes a stamp punch. Line 3: the date in front ticks; on "full price" an arrow runs from the
    //    date to the red line and the 100 % pill takes the same punch, with a shake; the "?" grows.
    pin(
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
        { name: 'Prompts', props: { mode: 'hook' } },
      ),
      // Kokoro-measured pauses (silencedetect -35 dB, d 0.08): hook-01 "If your app calls an AI," 0–1.46,
      // "you pay for every word you send it." 1.86–3.36; hook-02 "Unless it has read them before." 0–1.40;
      // hook-03 "Send the same document again," 0–1.66, "and the provider charges a tenth:" 1.97–3.64
      // ("a tenth" ≈ 3.1), "it reuses what it already read." 4.14–5.78, "That's prompt caching." 6.28;
      // hook-04 "But only if everything in front of it is the same." 0–2.35 ("in front" ≈ 1.1), "Change
      // one word before it, and you pay full price." 2.84–5.58 ("full price" ≈ 4.9), "Why?" 6.05.
      { pay: [0, 1.86], unless: [1, 0], again: [2, 0], tenth: [2, 3.1], caching: [2, 6.28], front: [3, 1.1], change: [3, 2.84], full: [3, 4.9], why: [3, 6.05] },
    ),
    // 2. Stakes, its own picture: the cached document; on "reuse" the copy is dropped into the fifth
    //    slot of a later prompt ("reuse anyway?") and the answer gets a ✗ on "worse".
    pin(
      anim('stakes', 'Stakes', {}, [
        // 0.6: the first caption waits for the cross-fade out of the hook panel (0.6 s)
        say(0.6, 'So why not reuse that reading wherever the document lands?', ''),
        say(0, "Because the answer gets worse. Here's why.", ''),
      ]),
      // Kokoro-measured: stakes-01 "So why not reuse that reading" 0–1.61 ("reuse" ≈ 0.7), "wherever the
      // document lands?" 1.72–3.05; stakes-02 "Because the answer gets worse." 0–1.41 ("worse" ≈ 1.0),
      // "Here's why." 1.73.
      { reuse: [0, 0.7], worse: [1, 1.0] },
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
    // 9. The test, as a situation (v4: one line): a question linked to two of ten article cards;
    //    cached separately, the link between the two breaks and more answers get a ✗; the
    //    page-number stamp lands on "positions fixed" and the ✗ stay. Small written figure only.
    //    Laptop cameo on "I tried", big and centred on the stage so the first words never show a bare
    //    stage; it leaves at the colon (≈ 2.06 s), as the question enters at the top, and is gone (out
    //    spring ≈ 0.3 s) before the articles and the answers row (which sit where it stood) come in.
    pin(
      anim('test', 'TestBars', { mode: 'test', cameos: [{ pose: 'laptop', at: 0.2, dur: 1.86, size: 500, lift: true, inset: 290, raise: 250 }] }, [
        say(0.1, 'I tried it on a small open model: with documents cached separately, it got more questions wrong, even with the positions fixed.', ''),
      ]),
      // Kokoro-measured: test-01 "I tried it on a small open model:" 0–1.96 ("a small" ≈ 0.9), "with
      // documents cached separately," 2.47–4.24 ("cached" ≈ 3.3), "it got more questions wrong,"
      // 4.55–5.99 ("wrong" ≈ 5.5), "even with the positions fixed." 6.32–7.68.
      { title: [0, 0.9], question: [0, 1.96], two: [0, 2.3], cached: [0, 3.3], wrong: [0, 5.5], fixing: [0, 6.32] },
    ),
    // 10. Few-shot, as a situation: example cards teach a format; cached one by one they scatter
    //     and the answers come out off-format with ✗. Amazed cameo on the consequence.
    pin(
      anim('fewshot', 'FewShot', { mode: 'fewshot', cameos: [{ pose: 'amazed', at: 7.5, dur: 2.4, size: 230, lift: true, side: 'right', inset: 48, raise: 36 }] }, [
        say(0.1, "Worst of all when the prompt teaches by example, what's called few-shot: cached one by one, it forgot the format, and most answers came out wrong.", ''),
      ]),
      // Kokoro-measured: fewshot-01 "Worst of all when the prompt teaches by example," 0–2.47 ("by
      // example" ≈ 1.6), "what's called few-shot:" 2.80–3.97 ("few-shot" ≈ 3.3), "cached one by one,"
      // 4.58–5.76, "it forgot the format," 5.94–6.96, "and most answers came out wrong." 7.30–9.0
      // ("wrong" ≈ 8.6). Amazed cameo on "most answers": 0.1 + 7.4.
      { title: [0, 3.3], format: [0, 1.6], cached: [0, 4.58], forgot: [0, 5.94], answers: [0, 7.3], wrong: [0, 8.6] },
    ),
    // 11. The rule: an app prompt drawn in order, instructions and reference documents first, the
    //     user's question last.
    pin(
      anim('rule', 'PromptRule', { mode: 'rule' }, [
        say(0.2, "So it isn't arbitrary.", '', undefined, { emotion: 'confident', speed: 1.05 }),
        say(0, "In your app: instructions and reference documents first, the user's question last.", '', undefined, {
          emotion: 'confident',
          speed: 1.05,
        }),
      ]),
      // Kokoro-measured: rule-02 "In your app:" 0–0.57, "instructions and reference documents first,"
      // 1.02–3.25 ("reference" ≈ 1.9), "the user's question last." 3.54.
      { instr: [1, 1.02], manual: [1, 1.9], question: [1, 3.54] },
    ),
    outro('outro', [say(0.4, 'More at javieraguilar.ai', '')]),
  ].map((s) => (s.kind === 'outro' ? s : tail(s))),
});

export const VIDEOS = videos(build);
export const TIMELINE = VIDEOS.en.main;
