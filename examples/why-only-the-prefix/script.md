# Why Only the Prefix Is Cached — reel (EN) · script v4

Source: `why-only-the-prefix-is-cached` (personal-website, branch `blog/why-only-the-prefix-is-cached`,
`pubDate` 2026-12-29). Article URL: https://javieraguilar.ai/en/blog/why-only-the-prefix-is-cached
Experiment repo: JaviMaligno/kv-cache-beyond-prefix (public).

Kind: **concept**, the author's experiment as evidence. Audience: people who call LLMs through an API
(memory feedback-reels-publico-api). Distinct from reel 48 (the discount and the −41 %): this one is
about *why* only the beginning can be reused. Premise card v2 approved 2026-12-01, with Javier's note:
use the real terms (KV cache, key/value, few-shot) when explained in one sentence.

History: v3 → v4 (Javier 2026-12-02: "a tenth of the price / full price" didn't connect to the API bill for a cold viewer; the camera went prompt 2 → both → prompt 2): hook situates the viewer (your app, you pay per word, prompt caching named); stakes split into question + answer; experiment told in one situation sentence; few-shot introduced before its name; closing set in "your app"; a single zoom to prompt 2. Cold read WITHOUT context (viewer not told the topic).
v2 → v3 (Javier, after the Kokoro draft): the hook card held four sentences at once → only the first sentence on the hook card, the rest as normal captions; the opening picture stayed too similar for ~20 s → the stakes scene changes the picture and elements come and go every few seconds; the experiment was too technical → told as situations and consequences, figures only written small, no bars or F1 in the voice.
v1 → v2 after cold reads: hook says the document sits after text that changes (expert: position alone does not break the cache); the "fix" is named as reusing the cache wherever it lands (viewer: who fixes what?; expert: an API user can't do it); "the answer changes" → "can change, depending on the task" (expert: stronger than the article); the test is introduced as that fix; "open model" explained; the closing states the rule instead of referring to it.

Fixed names: **the document** (one card that travels through the video) · **the notes** (KV cache:
a key and a value per word, drawn as sticky notes on each word) · **the page number** (position,
restampable) · **what it read** (lines back to earlier text) · **cached** (green, 10 % price) /
**full price** (red).

| # | Component | EN line | Visual | Source sentence |
|---|---|---|---|---|
| 1 | bespoke `Prompts` (hook) | If your app calls an AI, you pay for every word you send it. Unless it has read them before. / Send the same document again, and the provider charges a tenth: it reuses what it already read. That's prompt caching. / But only if everything in front of it is the same. Change one word before it, and you pay full price. Why? | Frame 0: a prompt on the left and an "AI API bill" receipt on the right; the same "document" line twice on the receipt, green "10 %" and red "100 %"; "?" pulsing. Line 2: the document goes in again, its line turns green, label "prompt caching". Line 3: a block in front changes (a date ticks), the line turns red "100 %", "?" grows. ONE zoom to the second prompt, no back-and-forth. Only line 1 on the hook card. | "Send the same long system prompt again within a few minutes and the provider charges a fraction of the price for it: a tenth" / "Change one token near the top and everything after it is read and billed again" |
| 2 | `Stakes` | So why not reuse that reading wherever the document lands? / Because the answer gets worse. Here's why. | The document dropped into a later slot with a "reuse anyway?" arrow; answer bubble gets a red ✗ on "worse". | "none of this is offered by an API, because the output is no longer exactly what you would get without the cache" |
| 3 | bespoke `Notes` (kv) | The cache doesn't keep your text. It keeps the notes the model took while reading it: a key and a value for every word. That's the KV cache. | The document card zooms in: its words appear, and as an eye passes over each one a small two-part sticky note pops on it ("key" / "value"); label "KV cache". | "What is cached is not your text, but the notes the model took while reading it." ... "a key ... and a value ... Together they are the KV cache" |
| 4 | `Notes` (position) | Those notes hold two things. One is where each word sat: its position. | Each sticky note gets a small page-number stamp "p. 1", "p. 2"… | "Two things go into those notes besides the token itself." / "The first is the token's position" |
| 5 | `Notes` (restamp) | That part is easy. Move the document, and you restamp the page numbers. Exact, and nearly free. | The document slides to position 5; a stamp comes down and the numbers change "p. 1 → p. 401"; green ✓ "exact". | "it can be corrected exactly" / "To move a cached key ... you just turn every pair further" (page-number restamp as the analogy for the RoPE rotation) |
| 6 | `Notes` (read) | The other is what each word had already read. Fifth in the prompt, your document read the four in front of it. | Right prompt: lines flow from the four blocks in front into the document's notes, the notes fill with colour. | "The second is what the token read" / "A token's notes are computed by attending to every token before it" |
| 7 | `Notes` (alone) | Cached on its own, it never read them. No restamp adds that. | Same document drawn alone (as it was cached): empty, pale notes, no lines; a stamp tries and bounces; red ✗ "only recomputing fixes it". | "A passage cached on its own never read the text that now sits in front of it ... No turning adds that; the only exact fix is to recompute" |
| 8 | `TwoPrompts` (verdict-mech) | So only an identical beginning can be reused exactly. Reuse anything else, and the answer can change. How much depends on the task. | Back to the two prompts: the first document stays green ("same notes"), the fifth turns grey with "notes ≠". | "the prefix is the only reuse in which every cached note is exactly what the model would compute" |
| 9 | `TestBars` (test) | I tried it on a small open model: with documents cached separately, it got more questions wrong, even with the positions fixed. | Question card linked to two of ten article cards; cached separately the link breaks; answers flip to ✗; page-number stamp, still ✗; small "F1 0.50 → 0.30". Laptop cameo. | "pasting cost 0.20 F1 on HotpotQA (0.50 → 0.30) ... and fixing the position did not change it" |
| 10 | `FewShot` | Worst of all when the prompt teaches by example, what's called few-shot: cached one by one, it forgot the format, and most answers came out wrong. | Example cards "Type: place / person"; they scatter; off-format answers ✗; small "0.86 → 0.24 · 32 examples". Amazed cameo. | "accuracy collapses ... from 0.86 to 0.24 with 32, and the model stops answering in the format the examples teach" |
| 11 | `PromptRule` (verdict, `confident`) | So it isn't arbitrary. In your app: instructions and reference documents first, the user's question last. | Card "Same notes or no discount."; an app prompt: instructions · reference documents · … user question last. | "what never changes goes first; timestamps, IDs and the question go last" |
| 12 | outro | More at javieraguilar.ai | Outro card. | — |

## Must show
- Frame 0: same document, green "10 % of the price" first vs red "full price" fifth, "?".
- The notes appearing on the words (KV cache, key/value).
- Page-number restamp: fixable, exact.
- Lines from the words in front into the document vs the same document alone with none.
- The few-shot fall, as consequence (wrong answers, lost format), with "0.86 → 0.24 · 32 examples" written small.

## For the caption (not in the voice)
- Model Qwen2.5-3B-Instruct on Kaggle; HotpotQA and 2WikiMultihopQA (multi-hop questions, F1); TREC with 16 and 32 examples.
- Pasting with the position fixed: HotpotQA 0.50 → 0.30, 2WikiMultihopQA 0.39 → 0.29; recomputing 15 % of the tokens (CacheBlend-lite) recovered about half and four fifths.
- Few-shot: 16 examples 0.80 → 0.36; caching each example after the task instruction kept 0.75 / 0.73.
- The page number is an analogy: real models encode position as a rotation (RoPE), which can be corrected exactly.

## Built (v3, Kokoro draft)
- Hook panel holds only "Same document. First in your prompt, a tenth of the price. Fifth, full price." and lifts away once spoken; the rest of row 1 is a second line with normal captions. The picture gains a beat about every second: both documents glow on "same document", first, a tenth, fifth, full price, a bracket round the four blocks on "in front", "changes every call" with the blocks flashing, the "?" grows on "why".
- Stakes is its own component (`Stakes`): price meter + coins and pile, then the prompt row, "reuse anyway" arrow, cached copy into slot 5, answer ✗.
- Notes: the cache box leaves in the position scene for a close-up of "France" getting a big "p. 4" stamp; the read scene adds a close-up of "Paris." with lines from "The capital of France is" into its note.
- Test / few-shot (`TestBars`): bars removed; situations drawn as in rows 9 and 10.

## Length
EN ≈ 205 words incl. outro → ~80–85 s.
