// Why Only the Prefix Is Cached — reel (EN). Narration from the approved script v2 (script.md),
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
 * on the task"), rule ("last", "cached").
 */
const TAIL_EXTRA: Record<string, number> = { alone: 0.8, 'verdict-mech': 0.5, rule: 0.7 };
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
          say(
            0.1,
            "Send the same document twice. First in your prompt, it's cached at a tenth of the price. Fifth, after text that changes every call, you pay full price. Why?",
            '',
          ),
        ],
        3,
        { name: 'Prompts', props: { mode: 'hook' } },
      ),
      { first: [0, 2.23], tenth: [0, 4.15], fifth: [0, 5.56], after: [0, 6.23], full: [0, 8.55], why: [0, 9.81] },
    ),
    // 2. Stakes: the red card costs coins; the obvious fix (reuse wherever it lands) gets a ✗ answer.
    pin(
      anim('stakes', 'Prompts', { mode: 'stakes' }, [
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
      { exact: [0, 2.1], change: [1, 1.26] },
    ),
    // 9. The test: documents cached separately, then pasted; HotpotQA F1 0.50 → 0.30, the position
    //    fix changes nothing. Laptop cameo on "one you can run yourself" (Kokoro-measured: 3.38 s into
    //    the line, line at 0.1).
    pin(
      anim('test', 'TestBars', { mode: 'test', cameos: [{ pose: 'laptop', at: 3.48, dur: 2.6, size: 230, lift: true, inset: 48, raise: 36 }] }, [
        say(0.1, 'I tested that obvious fix on a small open model, one you can run yourself: documents cached separately, then pasted.', ''),
        say(0, 'It cost accuracy, and fixing their positions recovered nothing.', ''),
      ]),
      // title: "on a small open model" runs 1.54–3.05 s in test-01 (Kokoro-measured), "small" ≈ 1.85.
      // docs: the three documents are on stage from the scene's first frame.
      { title: [0, 1.85], docs: [0, -0.1], separately: [0, 5.16], pasted: [0, 7.2], fixing: [1, 1.8] },
    ),
    // 10. Few-shot: 32 example cards scatter when cached one by one; 0.86 → 0.24. Amazed cameo on
    //     "fell" (Kokoro-measured: ~2.3 s into line 2, which starts at 5.31).
    pin(
      anim('fewshot', 'FewShot', { mode: 'fewshot', cameos: [{ pose: 'amazed', at: 7.6, dur: 2.4, size: 230, lift: true, side: 'right', inset: 48, raise: 36 }] }, [
        say(0.1, 'It was worst with few-shot prompts, the worked examples you give it to copy a format.', ''),
        say(0, 'Cached one by one, right answers fell from 86 in 100 to 24.', ''),
      ]),
      // title: "with few-shot prompts" starts at 1.53 s in fewshot-01 (Kokoro-measured, pause 1.42–1.53)
      { title: [0, 1.5], worked: [0, 2.42], fell: [1, 2.3] },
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
