# Fact-check: Why Only the Prefix Is Cached (reel, EN)

Source: `src/content/blog/en/why-only-the-prefix-is-cached.md` (personal-website, branch
`blog/why-only-the-prefix-is-cached`). Every spoken claim and every number on screen, with the
article sentence it comes from. Visuals are illustrative (see the last section).

| Claim | Where it appears | Article sentence |
|---|---|---|
| Same document; first in your prompt, a tenth of the price; "10 % of the price" | hook (hook panel + green tag, frame 0) | "Send the same long system prompt again within a few minutes and the provider charges a fraction of the price for it: a tenth on most Claude and OpenAI models." |
| Fifth, full price | hook (hook panel + red "full price" tag, frame 0) | "only an identical beginning is reused. Change one token near the top and everything after it is read and billed again, even if it is the same text you sent a minute ago." |
| The difference is what sits in front of it: text that changes on every call | hook, 2nd line (caption; bracket round the four blocks, "changes every call") | "only an identical beginning is reused. Change one token near the top and everything after it is read and billed again" |
| Why does that matter? (the document is the same whether first or fifth) | hook, 2nd line (the "?" grows) | "A retrieved document is the same document whether it comes first or fifth, so why can't its cached copy be reused wherever it lands?" |
| Get it wrong and you pay more | stakes (voice; price meter climbs, coins pour out) | "Change one token near the top and everything after it is read and billed again" |
| The obvious fix (reusing the cache wherever the document lands) makes the answer worse | stakes (voice; cached copy dropped into the fifth slot along "reuse anyway", answer gets a ✗) | "That costs accuracy, by an amount that depends on the task." / "Reuse beyond it exists, in research and in open-source serving, but it trades accuracy for speed" |
| The cache keeps the notes the model took while reading, not your text | kv (voice, "your text" bouncing off the cache) | "What is cached is not your text, but the notes the model took while reading it." |
| A key and a value for every word; that's the KV cache | kv (voice, K/V notes, "K = key", "V = value", "KV cache") | "it computes for every token, at every layer, two vectors: a *key* ... and a *value* ... Together they are the KV cache" |
| The notes hold two things; one is where each word sat, its position | position (voice, "1 position", page-number stamps) | "Two things go into those notes besides the token itself." / "The first is the token's position, and it can be corrected exactly." |
| Moving the document: restamp the page numbers; exact and nearly free | restamp (voice, stamp, "p. 1 → p. 401", "✓ exact", "nearly free") | "To move a cached key from position 0 to position 1,000 you just turn every pair further" / article figure: "moving a cached key = turning it further, exact, and nearly free" |
| The other is what each word had already read; fifth, the document read the four in front | read (voice, "2 what it read", lines from the four blocks) | "The second is what the token read, and that cannot." / "A token's notes are computed by attending to every token before it" |
| Cached on its own it never read them; no restamp adds that; only recomputing fixes it | alone (voice, pale notes, stamp bouncing, "only recomputing fixes it") | "A passage cached on its own never read the text that now sits in front of it ... No turning adds that; the only exact fix is to recompute the notes" |
| Only an identical beginning can be reused exactly | verdict-mech (voice, "same notes", ✓ exact) | "the prefix is the only reuse in which every cached note is exactly what the model would compute." |
| Reuse anything else and the answer can change; how much depends on the task | verdict-mech (voice, "notes ≠", "answer?", "depends on the task" gauge) | "Everything else is an approximation" / "That costs accuracy, by an amount that depends on the task." |
| I tried that fix myself on a small open model | test (voice, "a small open model", laptop cameo) | "I used Qwen2.5-3B-Instruct, a small open model that runs on two of Kaggle's free GPUs" |
| Questions that need two of ten Wikipedia articles; each article cached on its own | test (voice; question linked to two of ten article cards, each card stamped "cached", the cards drift apart and the join between the two breaks) | "two benchmarks of \"multi-hop\" questions whose answer needs facts from two of about ten Wikipedia passages" / "Questions over ~10 Wikipedia passages, each cached separately" |
| It got more of them wrong; small label "score 0.50 → 0.30" | test (voice; two more answers flip to ✗; label written small, not spoken) | "pasting cost 0.20 F1 on HotpotQA (0.50 → 0.30)" |
| Fixing the positions didn't help ("positions fixed · still ✗") | test (voice; the page-number stamp inks "p." on every card, the ✗ stay) | "and fixing the position did not change it" / "fixing their position recovered nothing" (summary) |
| Worst of all with few-shot prompts, the worked examples you give it to copy a format | fewshot (voice, "few-shot: worked examples", example cards with "Type: …", "same format every time") | "few-shot tasks, prompts that teach the task with worked examples" / "On few-shot prompts it lost most of it" (summary) |
| Cached one by one, it forgot the format, and most answers came out wrong; small label "0.86 → 0.24 · 32 examples" | fewshot (voice; cards scatter, "Type:" fades, answers come out off-format with ✗; label written small, not spoken) | "accuracy collapses, from 0.80 to 0.36 with 16 examples and from 0.86 to 0.24 with 32, and the model stops answering in the format the examples teach" |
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
- Test scene: the ten article cards, the question card and the ten answer tiles are illustrative.
  The tiles go from 5/10 ✓ to 3/10 ✓ to echo F1 0.50 → 0.30, but F1 is word overlap, not a count of
  right answers; the only figure on screen is the label "score 0.50 → 0.30": the article's figures exactly, with "F1" written as "score" so no unexplained jargon is on screen (reel-watcher round 1).
- Few-shot scene: six example cards stand for the 32 (the label says "32 examples"); the questions,
  the "Type: …" labels (TREC question types, simplified) and the four off-format answers are
  illustrative of "the model stops answering in the format the examples teach". The only figures on
  screen are "0.86 → 0.24 · 32 examples".
