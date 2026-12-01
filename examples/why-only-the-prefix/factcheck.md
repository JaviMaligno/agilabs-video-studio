# Fact-check: Why Only the Prefix Is Cached (reel, EN)

Source: `src/content/blog/en/why-only-the-prefix-is-cached.md` (personal-website, branch
`blog/why-only-the-prefix-is-cached`). Every spoken claim and every number on screen, with the
article sentence it comes from. Visuals are illustrative (see the last section).

| Claim | Where it appears | Article sentence |
|---|---|---|
| Same document first in the prompt is cached at a tenth of the price; "10 % of the price" | hook (voice + green tag, frame 0) | "Send the same long system prompt again within a few minutes and the provider charges a fraction of the price for it: a tenth on most Claude and OpenAI models." |
| Fifth, after text that changes every call, you pay full price | hook (voice + red "full price" tag, frame 0) | "only an identical beginning is reused. Change one token near the top and everything after it is read and billed again, even if it is the same text you sent a minute ago." |
| A document is the same whether first or fifth: why can't it be reused? | hook ("Why?", the "?") | "A retrieved document is the same document whether it comes first or fifth, so why can't its cached copy be reused wherever it lands?" |
| Get it wrong and you pay more | stakes (voice, coins) | "Change one token near the top and everything after it is read and billed again" |
| The obvious fix (reusing the cache wherever the document lands) makes the answer worse | stakes (voice, ✗ on the answer) | "That costs accuracy, by an amount that depends on the task." / "Reuse beyond it exists, in research and in open-source serving, but it trades accuracy for speed" |
| The cache keeps the notes the model took while reading, not your text | kv (voice, "your text" bouncing off the cache) | "What is cached is not your text, but the notes the model took while reading it." |
| A key and a value for every word; that's the KV cache | kv (voice, K/V notes, "K = key", "V = value", "KV cache") | "it computes for every token, at every layer, two vectors: a *key* ... and a *value* ... Together they are the KV cache" |
| The notes hold two things; one is where each word sat, its position | position (voice, "1 position", page-number stamps) | "Two things go into those notes besides the token itself." / "The first is the token's position, and it can be corrected exactly." |
| Moving the document: restamp the page numbers; exact and nearly free | restamp (voice, stamp, "p. 1 → p. 401", "✓ exact", "nearly free") | "To move a cached key from position 0 to position 1,000 you just turn every pair further" / article figure: "moving a cached key = turning it further, exact, and nearly free" |
| The other is what each word had already read; fifth, the document read the four in front | read (voice, "2 what it read", lines from the four blocks) | "The second is what the token read, and that cannot." / "A token's notes are computed by attending to every token before it" |
| Cached on its own it never read them; no restamp adds that; only recomputing fixes it | alone (voice, pale notes, stamp bouncing, "only recomputing fixes it") | "A passage cached on its own never read the text that now sits in front of it ... No turning adds that; the only exact fix is to recompute the notes" |
| Only an identical beginning can be reused exactly | verdict-mech (voice, "same notes", ✓ exact) | "the prefix is the only reuse in which every cached note is exactly what the model would compute." |
| Reuse anything else and the answer can change; how much depends on the task | verdict-mech (voice, "notes ≠", "answer?", "depends on the task" gauge) | "Everything else is an approximation" / "That costs accuracy, by an amount that depends on the task." |
| I tested it on a small open model you can run yourself | test (voice, "a small open model", laptop cameo) | "I used Qwen2.5-3B-Instruct, a small open model that runs on two of Kaggle's free GPUs" |
| Documents cached separately, then pasted | test (voice, three pages each "cached", then "pasted into one prompt") | "Questions over ~10 Wikipedia passages, each cached separately" / "when passages are cached separately and pasted" |
| It cost accuracy; HotpotQA F1 0.50 → 0.30 | test (voice; bars "full 0.50", "pasted 0.30", headline "0.50 → 0.30", label "HotpotQA · F1") | "pasting cost 0.20 F1 on HotpotQA (0.50 → 0.30)" |
| Fixing their positions recovered nothing ("position fixed", "no change") | test (voice, stamp on the pasted bar, which stays at 0.30) | "and fixing the position did not change it" / "fixing their position recovered nothing" (summary) |
| Worst with few-shot prompts, the worked examples you give it to copy a format | fewshot (voice, "few-shot: worked examples", 32 cards with a Q/A format) | "the model stops answering in the format the examples teach" / "few-shot tasks, prompts that teach the task with worked examples" |
| Cached one by one, right answers fell from 86 in 100 to 24; "0.86 → 0.24", "32 examples" | fewshot (voice, bar, headline, "right answers · 32 examples") | "accuracy collapses, from 0.80 to 0.36 with 16 examples and from 0.86 to 0.24 with 32" |
| So it isn't arbitrary | rule (voice) | "It looks arbitrary. It isn't." (summary) / "So the prefix rule isn't a limitation providers forgot to remove." |
| Keep the beginning identical: instructions and the manual first, the customer's question last | rule (voice, prompt drawn in that order, "identical", "cached", "last") | "what never changes goes first; timestamps, IDs and the question go last." |
| "Same notes or no discount." | rule (card) | Restates "the prefix is the only reuse in which every cached note is exactly what the model would compute" with "only an identical beginning is reused" (the discount). |

## Illustrative, not measured

- The page number is an analogy for RoPE: the article says position is a rotation that can be
  corrected exactly. "p. 1 → p. 401" is an illustrative move behind ~400 words, not a measured
  position (the article's example moves a key from position 0 to 1,000).
- The words on the document ("The capital of France is Paris.") come from the article's own
  example of what a token reads.
- "depends on the task" is drawn as a gauge whose needle never settles: no value is claimed.
- The pasted bar without the position fix is not given a number on screen; the article gives 0.30
  for the pasted passages with the position fixed and says accuracy was the same either way.
- The few-shot bar falls through intermediate lengths but shows only 0.86 and 0.24 as numbers.
