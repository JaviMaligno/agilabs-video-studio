# Three New Year's resolutions for anyone who uses AI — reel script (EN) · v11, script only

For Friday 1 January 2027, 18:00 (IG + FB). Concept video, vertical 1080x1920, EN only.
Not built yet: no timeline, no TTS, no render. Voice: Kokoro until approved, then Cartesia; default
emotion `excited`, per-line tones marked in the table.

Author's brief (2026-12-03): "vamos con los tres propósitos, pero deberían ser aplicables por mucha
gente, aunque se basen en situaciones técnicas, tiene que ser algo general."
Author's changes on v9 (2026-12-03): drop the own-results line; "Habit number 2"; no experiment
details, conceptual only; habits to KEEP, stated positively; habit two = ask another AI to review;
the third is one "you've been told to avoid".

Sources (personal-website, `src/content/blog/en/`), now only in the fact-check and the caption:
- `the-instrument-fails-in-your-favour.md` (habit one; reel 28, ScaleStory)
- `three-judges-three-rankings.md` (habit two; reel 26, KitchenStory)
- `restart-vs-iterate.md` (habit three; reel 35, RestartStory)

## Premise card

1. **The question:** it's a new year: what should I do differently with the AI I chat with?
2. **The thread:** opens on the New Year scale; a list "2027 · KEEP…" then collects three habits,
   each with one picture already approved in its own reel: the bathroom scale, the cook and a
   second cook tasting his dish, the crooked tower mended with the wrecking ball stopped.
3. **Frame 0:** Javier's avatar in a party hat, delighted on a scale reading −2.0 kg, phone in hand
   with "Great plan ✓". It asks whether you check good news; it does not answer.
4. **The experiments:** they do not enter the voice (author's decision). No figures on screen.
5. **Two concrete examples on screen:** the scale −2.0 kg / +2.0 kg; the cards "10" (own dish) and
   "6" (second cook), illustrative props, not data.

## Fixed names

"habit" (never "tip" or "rule"), "the good news", "a different AI" / "second opinion",
"fix" vs "start over / start fresh" (one word each; never "patch", "regenerate" or "new chat").

## Script

| # | Scene | Component (reused from) | EN line | Visual | Source sentence |
|---|---|---|---|---|---|
| 1 | Hook | `ScaleStory` mode `hook` (reel 28) + New Year dressing | New year, and your scale says you lost two kilos. Do you weigh yourself again? *(curious)* | Frame 0 = cover. Avatar (party hat) delighted on the scale "−2.0 kg", phone in hand with a "Great plan ✓" bubble; small "2027"; confetti only in this scene. | approved narration of reel 28 (v2), metaphor for: "you stop looking when the number confirms." |
| 2 | Hook, turn | `ScaleStory` modes `believe` → `gained` | No. But if it says you gained two, you do. | Top view (feet): "+2.0 kg" in red, he steps off, steps on, pushes the scale to another tile. | "A result that matches your expectation ends the investigation ... A result that contradicts it starts an investigation" |
| 3 | The same with AI | `ScaleStory` modes `ai` → `other` | You do the same with AI: the answer you hoped for, you don't check. | Chat window: "Great plan ✓", he closes the laptop; then "This plan has a problem." and he types "Are you sure?". | same sentences as rows 1–2 (the article is about the author's measuring tools; the reel carries the mechanism over to a chat, as reel 28 does). The bubble is an illustration: the voice never says the AI flatters. |
| 4 | Habit 1 | `ScaleStory` mode `check` + **new** `ListCard` | Habit number one: check the good news as hard as the bad. *(confident)* | He reopens the laptop on "Great plan ✓" and types "Are you sure?" there too; the magnifier of reel 28. The list "2027 · KEEP…" appears with line 1 written. | "Audit hardest where the result pleased you." |
| 5 | What this is + open loop | `ListCard` | It's one of three AI habits I'm keeping this year. The third, you've been told to avoid. | Line 2 empty; line 3 glows with a "?". From here the list sits small in a corner. | "There's a piece of agent folklore, crystallized by Andrej Karpathy as *"let the loop restart"*: ... don't keep patching the sinking ship" |
| 6 | Habit 2 | `KitchenStory` mode `cooked` (reel 26) + a second cook from the cast | Habit number two: have a different AI review the answer. | Robot cook (chef's hat + party hat) tastes its own dish and holds up a "10". A second cast robot, different colour and shape, walks in with a spoon. Line 2 is written on the list. | "Never use a judge from a family you're evaluating on a subjective dimension." |
| 7 | Habit 2, why | `KitchenStory` (`Robot`, `Dish`, cards of mode `boards`) | An AI goes easy on its own work. One from another maker doesn't share that soft spot. | The first cook hugs its dish; the second tastes the same dish, thinks, holds up a "6"; the "10" droops. | "Every judge puts itself higher than the other two put it." (three models from three families) |
| 8 | Habit 2, limit | `KitchenStory` (same pieces) + cameo `avatar-thinking.png` | But it has tastes of its own. So it's a second opinion, not a verdict. *(confident)* | The second cook pours chilli on its own plate and loves it; cards 10 and 6 side by side; the avatar tastes the dish himself. Tick on line 2. | "Three judges, three different orderings." / "Two frontier judges grading the same subjective comparison agree exactly as often as two coin flips." |
| 9 | Habit 3, the usual advice | `RestartStory` mode `hook` (reel 35) | Habit number three. When the AI gets something wrong, you've been told: wipe it, start fresh. | The approved hook of reel 35: crooked tower, robot stuck, RESTART button, wrecking ball swinging in. | "when a coding agent's attempt is going badly, don't keep patching the sinking ship — throw the attempt away and let it start fresh." |
| 10 | Habit 3 | `RestartStory` mode `rescue` | I'd fix first: tell it what's wrong, and let it fix it. Starting over can wait. *(confident)* | The ball freezes in mid-air. The avatar points at the red block; only that block is lifted out and a new one slides in; the tower stands. Line 3 written with its tick. `min: 5`. | "Default to iterate with visible tests — don't restart-by-default, and don't hide the feedback." / "Iterating on feedback beats clean restarting" |
| 11 | Verdict | `ListCard` (full) | Check the good news. Get a second opinion. Fix before you restart. Happy New Year! *(confident, speed 1.05; last sentence excited)* | The list "2027 · KEEP…" complete, built item by item as spoken, each with its drawing (magnifier, second chef's hat, mended block); fireworks; avatar and robot toast. | recap of rows 4, 6–8, 10 |
| 12 | Outro | outro card (avatar with party hat) | More at javieraguilar.ai | AGILabs badge, javieraguilar.ai. | — |

Every scene keeps at least 1.6 s of picture after its last word (TAIL 1.6, as reels 24–28).
No figure is needed on screen: the bars 69% / 86% and "+30 to +48 percentage points" of v9 are gone;
the scale readings and the cards 10 / 6 are props of the pictures.

## Must show

- The scale −2.0 kg believed / +2.0 kg weighed again (reel 28), with the New Year dressing: party
  hats on avatar and robots, "2027", confetti in the hook, fireworks in the verdict (never over text
  scenes).
- "Are you sure?" typed under the bad news, and then under the good news too.
- The list "2027 · KEEP…" filling in and ending with three ticks.
- The cook's own "10" and the second, visibly different cook's "6"; the second cook's own taste.
- The wrecking ball stopped in mid-air and only the bad block replaced.
- No personal name anywhere; AGILabs badge and javieraguilar.ai only.

## Cover

One image: the avatar in a party hat, beaming on the scale at "−2.0 kg", phone in hand with a
"Great plan ✓" bubble; a small "2027". Headline, two lines: "Good news from your AI. / Do you check
it?" It asks; it does not answer. (v9's robot holding the sign is gone: the cold viewer counted five
things in the frame.) Alternative for the sheet: the robot cook in a party hat giving its own dish a
"10" while a second cook raises a spoon, "It loves its own answer. / Who checks it?".

## Caption notes (what left the voice)

- Habit one: across my three studies of 2026, every measuring tool I built broke at least once, and
  every break pointed toward the result I was expecting.
- Habit two: GPT-5.5, Grok-4.3 and Claude Sonnet 4.6 judged each other's answers blind (15 tasks,
  45 comparisons in both orders, 378 judgments). Each rated its own higher than the other two did;
  on taste the gap reached +30 to +48 percentage points, and on taste two judges agreed about as
  often as two coin flips. So: a different maker, and a second opinion, not a verdict. If two AIs
  disagree: check what can be checked; on taste, look at what real readers do.
- Habit three: 29 real coding jobs, same number of tries; starting from scratch every time 69%,
  fixing its own work 86%. When starting over may win (not measured): a blank page, or a very long
  conversation.

## Length

EN = 160 words including the outro (counted from the table) → ~64 s at 2.5 w/s; with scene tails
partly overlapping the pauses, estimated cut ≈ 68–72 s. `targetSeconds: 70`.

## Decisions and open points for the author

- **Habit two follows the expert's exact wording** ("a different AI", "from another maker", "tastes
  of its own ... a second opinion, not a verdict"): the source measured judges from three different
  makers, found each has its own ranking, and on taste recommends "not more judges". Another chat
  of the same AI would not be the habit.
- **Habit three keeps the condition** ("fix first", "starting over can wait"): the article "does not
  say Karpathy is wrong in general".
- "I'm keeping" is the only first-person anchor; "I've tested each of these" is not used: habit one
  was lived, not tested, and "another AI reviews" was not tested as a remedy.
- "For taste, ask the person it's for" left the voice (the author did not ask for it); row 8's
  picture keeps it: the avatar tastes the dish himself.
- Rows 9–10 put the usual advice before the habit (the cold viewer met the advice only as it was
  being contradicted).

## Cold reads (2026-12-03)

Eleven viewer rounds (v1–v11), four expert rounds (v1, v3, v8, v10). See the hand-off report for the
last round's key sentences.
