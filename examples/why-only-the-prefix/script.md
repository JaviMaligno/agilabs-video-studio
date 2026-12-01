# Why Only the Prefix Is Cached — reel (EN) · script v2

Source: `why-only-the-prefix-is-cached` (personal-website, branch `blog/why-only-the-prefix-is-cached`,
`pubDate` 2026-12-29). Article URL: https://javieraguilar.ai/en/blog/why-only-the-prefix-is-cached
Experiment repo: JaviMaligno/kv-cache-beyond-prefix (public).

Kind: **concept**, the author's experiment as evidence. Audience: people who call LLMs through an API
(memory feedback-reels-publico-api). Distinct from reel 48 (the discount and the −41 %): this one is
about *why* only the beginning can be reused. Premise card v2 approved 2026-12-01, with Javier's note:
use the real terms (KV cache, key/value, few-shot) when explained in one sentence.

History: v1 → v2 after cold reads: hook says the document sits after text that changes (expert: position alone does not break the cache); the "fix" is named as reusing the cache wherever it lands (viewer: who fixes what?; expert: an API user can't do it); "the answer changes" → "can change, depending on the task" (expert: stronger than the article); the test is introduced as that fix; "open model" explained; the closing states the rule instead of referring to it.

Fixed names: **the document** (one card that travels through the video) · **the notes** (KV cache:
a key and a value per word, drawn as sticky notes on each word) · **the page number** (position,
restampable) · **what it read** (lines back to earlier text) · **cached** (green, 10 % price) /
**full price** (red).

| # | Component | EN line | Visual | Source sentence |
|---|---|---|---|---|
| 1 | bespoke `TwoPrompts` (hook) | Send the same document twice. First in your prompt, it's cached at a tenth of the price. Fifth, after text that changes every call, you pay full price. Why? | **Frame 0:** two prompts side by side as stacks of blocks; the same document card is first in the left one, glowing green "10 % of the price"; fifth in the right one, red "full price"; a "?" between them pulsing. | "Send the same long system prompt again within a few minutes and the provider charges a fraction of the price for it: a tenth on most Claude and OpenAI models." / "only an identical beginning is reused" |
| 2 | `TwoPrompts` (stakes) | Get this wrong and you pay more. And the obvious fix, reusing the cache wherever the document lands, makes your AI answer worse. | The red card flashes a coin; then a small answer bubble below it gets a red ✗. | "That costs accuracy, by an amount that depends on the task." |
| 3 | bespoke `Notes` (kv) | The cache doesn't keep your text. It keeps the notes the model took while reading it: a key and a value for every word. That's the KV cache. | The document card zooms in: its words appear, and as an eye passes over each one a small two-part sticky note pops on it ("key" / "value"); label "KV cache". | "What is cached is not your text, but the notes the model took while reading it." ... "a key ... and a value ... Together they are the KV cache" |
| 4 | `Notes` (position) | Those notes hold two things. One is where each word sat: its position. | Each sticky note gets a small page-number stamp "p. 1", "p. 2"… | "Two things go into those notes besides the token itself." / "The first is the token's position" |
| 5 | `Notes` (restamp) | That part is easy. Move the document, and you restamp the page numbers. Exact, and nearly free. | The document slides to position 5; a stamp comes down and the numbers change "p. 1 → p. 401"; green ✓ "exact". | "it can be corrected exactly" / "To move a cached key ... you just turn every pair further" (page-number restamp as the analogy for the RoPE rotation) |
| 6 | `Notes` (read) | The other is what each word had already read. Fifth in the prompt, your document read the four in front of it. | Right prompt: lines flow from the four blocks in front into the document's notes, the notes fill with colour. | "The second is what the token read" / "A token's notes are computed by attending to every token before it" |
| 7 | `Notes` (alone) | Cached on its own, it never read them. No restamp adds that. | Same document drawn alone (as it was cached): empty, pale notes, no lines; a stamp tries and bounces; red ✗ "only recomputing fixes it". | "A passage cached on its own never read the text that now sits in front of it ... No turning adds that; the only exact fix is to recompute" |
| 8 | `TwoPrompts` (verdict-mech) | So only an identical beginning can be reused exactly. Reuse anything else, and the answer can change. How much depends on the task. | Back to the two prompts: the first document stays green ("same notes"), the fifth turns grey with "notes ≠". | "the prefix is the only reuse in which every cached note is exactly what the model would compute" |
| 9 | bespoke `TestBars` (test) | I tested that obvious fix on a small open model, one you can run yourself: documents cached separately, then pasted. It cost accuracy, and fixing their positions recovered nothing. | Role cameo (author at laptop). Two bars per dataset fall: "full" vs "pasted"; a third "position fixed" bar lands at the same height as "pasted". Labels HotpotQA 0.50 → 0.30. | "pasting cost 0.20 F1 on HotpotQA (0.50 → 0.30) ... and fixing the position did not change it" |
| 10 | `TestBars` (few-shot) | It was worst with few-shot prompts, the worked examples you give it to copy a format. Cached one by one, right answers fell from 86 in 100 to 24. | 32 small example cards; when they are cached one by one they scatter; accuracy bar falls "0.86 → 0.24", small "32 examples". Reaction cameo (amazed). | "accuracy collapses, from 0.80 to 0.36 with 16 examples and from 0.86 to 0.24 with 32" ; "prompts that teach the task with worked examples" |
| 11 | `KeyQuote` (verdict, `confident`) | So it isn't arbitrary. Keep the beginning identical: instructions and the manual first, the customer's question last. | Card: "Same notes or no discount." / app prompt drawn: instructions · manual · (green) … customer question (last). | "what never changes goes first; timestamps, IDs and the question go last" |
| 12 | outro | More at javieraguilar.ai | Outro card. | — |

## Must show
- Frame 0: same document, green "10 % of the price" first vs red "full price" fifth, "?".
- The notes appearing on the words (KV cache, key/value).
- Page-number restamp: fixable, exact.
- Lines from the words in front into the document vs the same document alone with none.
- The few-shot fall 0.86 → 0.24 with "32 examples".

## For the caption (not in the voice)
- Model Qwen2.5-3B-Instruct on Kaggle; HotpotQA and 2WikiMultihopQA (multi-hop questions, F1); TREC with 16 and 32 examples.
- Pasting with the position fixed: HotpotQA 0.50 → 0.30, 2WikiMultihopQA 0.39 → 0.29; recomputing 15 % of the tokens (CacheBlend-lite) recovered about half and four fifths.
- Few-shot: 16 examples 0.80 → 0.36; caching each example after the task instruction kept 0.75 / 0.73.
- The page number is an analogy: real models encode position as a rotation (RoPE), which can be corrected exactly.

## Length
EN ≈ 205 words incl. outro → ~80–85 s.
