# Three New Year's resolutions for anyone who uses AI — reel script (EN) · v6, script only

For Friday 1 January 2027, 18:00 (IG + FB). Concept video, vertical 1080x1920, EN only.
Not built yet: no timeline, no TTS, no render. Voice: Kokoro until approved, then Cartesia; default
emotion `excited`, per-line tones marked in the table.

Author's brief (2026-12-03): "vamos con los tres propósitos, pero deberían ser aplicables por mucha
gente, aunque se basen en situaciones técnicas, tiene que ser algo general."

Sources (personal-website, `src/content/blog/en/`):
- `the-instrument-fails-in-your-favour.md` (habit one; reel 28, ScaleStory)
- `three-judges-three-rankings.md` (habit two; reel 26, KitchenStory)
- `restart-vs-iterate.md` (habit three; reel 35, RestartStory)

## Premise card

1. **The question:** it's a new year: what should I do differently with the AI I chat with?
2. **The thread:** a New Year's list, "2027 · STOP…", with three empty lines that the video fills in
   and ticks off. Each line gets one picture already approved in its own reel: the bathroom scale,
   the cooking contest where the judges also cooked, the crooked tower and the wrecking ball.
3. **Frame 0:** Javier's avatar in a party hat holding the list with three empty lines, a robot of
   the cast with a party horn. It asks which three; it answers none.
4. **The experiments:** one line of evidence per habit, without the setup (lines 6, 10–13, 16).
5. **Two concrete examples on screen:** the scale that reads −2.0 kg / +2.0 kg; the two bars
   69% / 86%.

## Fixed names

"habit" (never "tip" or "rule"), "the answer you hoped for", "taste" vs "one right answer",
"starting over" (never "regenerate" or "new chat": the article did not test a chat).

## Script

| # | Scene | Component (reused from) | EN line | Visual | Source sentence |
|---|---|---|---|---|---|
| 1 | Hook | **new** `ListCard` (intro) | New year. Which three habits with AI should you drop? *(curious)* | Frame 0 = cover: Javier's avatar (party hat) holds a paper list "2027 · STOP…" with three empty lines; a cast robot blows a party horn; confetti. On screen: "3 AI habits to drop in 2027". Confetti only here (as the snow of reel 46: off before any text scene). | framing, no claim |
| 2 | Open loop | `ListCard` | Here are mine. The third goes against what you're usually told. | Line 3 of the list glows with a "?". From here the list sits small in a corner for the whole video. | "There's a piece of agent folklore, crystallized by Andrej Karpathy as *"let the loop restart"*" (restart) |
| 3 | Habit 1 | `ScaleStory` mode `hook` (reel 28) | One. Stop believing the answer you hoped for. | The approved hook of reel 28: scale "−2.0 kg" with sparkles, avatar delighted. The line is written on the list. | "you stop looking when the number confirms." |
| 4 | Habit 1 | `ScaleStory` modes `believe` → `gained` | Your scale says you lost two kilos? You believe it. Gained two? You weigh yourself again. | Top view (feet): "believed" tick; then "+2.0 kg" in red, steps off, steps on, pushes the scale to another tile. | approved narration of reel 28 (v2, 16/11), a metaphor for: "A result that matches your expectation ends the investigation ... A result that contradicts it starts an investigation" |
| 5 | Habit 1 | `ScaleStory` modes `ai` → `other` | With AI it's the same. An answer you hoped for, you accept. One you didn't, you ask again. | Chat window: "Great plan ✓", avatar leans back; then "This plan has a problem." and he types "Are you sure?". | same sentences as row 4; reel 28 lines 5–6. The bubble is an illustration: the voice never says the AI flatters (the article does not measure that). |
| 6 | Habit 1, evidence | `ScaleStory` mode `broken` + cameo `avatar-sceptical.png`; **new** small prop: chart stamped "as expected ✓" that cracks | It happened to me last year. Several times, the numbers in my own experiments came out wrong. Each time, wrong in my favour. *(skeptical)* | Avatar at the laptop, pleased with a chart stamped "as expected ✓"; the chart cracks; behind him the cracked scale of reel 28 smiles at "−2.0 kg". | "In those three studies, every instrument I built broke at least once. Every break pointed toward the result I was already expecting." (2026) |
| 7 | Habit 1, do | `ScaleStory` mode `check` (+ the `ask`-scene magnifier on "yourself") | So check the good news as hard as the bad. Go and look yourself. *(confident)* | Magnifier over the scale and over "Great plan ✓"; the avatar counts by hand on paper. Tick on line 1 of the list. | "Audit hardest where the result pleased you." / "Go and look at the thing itself, not at what your tool says about it." |
| 8 | Habit 2 | `KitchenStory` mode `cooked` | Two. Stop asking the AI whether its own work is good. | Robot in a chef's hat tastes its own dish and holds up a "10". The line is written on the list. | "If it is 'which error message reads better', your judge is a participant." |
| 9 | Habit 2 | `KitchenStory` mode `contest` | Picture a cooking contest where the judges also cooked. | Three cast robots put three dishes under identical covers and sit down at the judges' table. | metaphor (announced with "Picture"); reel 26 line 2 |
| 10 | Habit 2, evidence | `KitchenStory` mode `contest` (second beat: covers) + real verdict card (`public/real/judge-verdict-subj-error-message.json`) | I ran it with three AIs, and the dishes covered: none could see whose was whose. | Identical covers over the three dishes, name tags blacked out; caption "their answers, names hidden"; the real blind verdict card of reel 26 slides in. | "Three models answer all fifteen ... Then each of those three models judges every pair of answers, blinded — no model names anywhere in the prompt" |
| 11 | Habit 2, evidence | `KitchenStory` mode `boards` | Each judge still liked its own dish more than the other two judges did. *(amazed)* | The scoreboards of reel 26, lit one dish at a time: its own cook scores it high, the other two lower; avatar sceptical cameo. | "Every judge puts itself higher than the other two put it." |
| 12 | Habit 2, evidence | `KitchenStory` modes `boil` → `cake` | When there was one right answer, only a little. When it was a matter of taste, a lot. | Left: boiling water at 100 °C, the balance barely tilts. Right: two cakes, the balance slams down. Small caption with the real task: "which error message reads better?". On screen, as the article writes it: "taste: +30 to +48 percentage points". | "On tasks with a checkable answer, self-preference is small or absent ... On tasks where the criterion is taste, it reaches +30 to +48 percentage points." / "which error message reads better" |
| 13 | Habit 2, evidence | `KitchenStory` mode `coin` | And asking another AI? On taste, two AIs agreed about as often as two tossed coins: pure chance. *(curious, then confident)* | Two judges with opposite cards; two coins spin. | "On the subjective tasks all three pairs are indistinguishable from chance. Two frontier judges grading the same subjective comparison agree exactly as often as two coin flips." |
| 14 | Habit 2, do | `KitchenStory` mode `diners` (`avatar-laughing.png`, `nadia/nadia-thumbs.png`) | So on taste, ask the person it's for. | Javier and Nadia at the table; she asks for seconds. Tick on line 2. | "go find a proxy that is: did the user come back, did the ticket get reopened, did the PR get merged." |
| 15 | Habit 3 | `RestartStory` mode `hook` (+ `rule`: the real post card, `PostCard`) | Three. Your AI gets something wrong, and a popular rule says: start over, fresh. | The approved hook of reel 35: crooked tower, robot stuck, RESTART button, wrecking ball swinging in; the real post of the rule (PostCard of reel 35) flashes. | "There's a piece of agent folklore, crystallized by Andrej Karpathy as *"let the loop restart"*: when a coding agent's attempt is going badly ... throw the attempt away and let it start fresh." |
| 16 | Habit 3, evidence | `RestartStory` mode `bars` | I tested it on real programming jobs. Starting from scratch every time, the AI finished 69% of them. Fixing its own work: 86%. | The two bars of reel 35, "start over: 69%" / "keep fixing: 86%", with the tower smashed and rebuilt on the left and repaired on the right. Chip: "same number of tries". | "iterate (patch with feedback) ... 86% [79–90]" / "restart-fresh (clean best-of-K) ... 69% [69–69]" (gpt-5.4) / "29 single-feature tasks across 5 real repositories" / "Every policy gets the same K" |
| 17 | Habit 3, do | `RestartStory` mode `rescue` | So stop starting over at the first mistake. Tell it what's wrong, and let it fix that. *(confident)* | The ball freezes; the scalpel lifts out only the red block, a new one slides in, the tower stands. The line is written on the list with its tick. | "Default to iterate with visible tests — don't restart-by-default, and don't hide the feedback." / "ITERATE — ... the agent patches its own work with the test results in hand." |
| 18 | Verdict | `ListCard` (full) | Check the good news. On taste, don't let the cook judge. Fix before you restart. Happy New Year! *(confident, speed 1.05; last sentence excited)* | The list complete, built item by item as spoken, each with its drawing (magnifier, chef's hat, scalpel); fireworks; avatar and robot toast. | recap of rows 7, 14, 17 |
| 19 | Outro | outro card (avatar with party hat) | More at javieraguilar.ai | AGILabs badge, javieraguilar.ai. | — |

Every scene keeps at least 1.6 s of picture after its last word (TAIL 1.6, as reels 24–28); rows
7, 14, 17 (short lines) get `min: 3.5`.

## Must show

- The list "2027 · STOP…" empty at frame 0, and complete with three ticks at the end (viewer must be
  able to retell the three habits and why).
- New Year dressing: party hat on the avatar and on the cast robots, confetti in the hook, fireworks
  in the verdict (not over text scenes).
- Scale −2.0 kg believed / +2.0 kg weighed again (reel 28).
- The judges who also cooked, and each board lighting its own dish (reel 26).
- "+30 to +48 percentage points" on screen, written as the article does.
- 69% and 86% as two bars, with "same number of tries" (reel 35).
- The scalpel replacing only the bad block, wrecking ball stopped.
- No personal name anywhere; AGILabs badge and javieraguilar.ai only.

## Cover

Frame 0: the avatar in a party hat holding the empty list "2027 · STOP…", headline
"3 AI habits to drop in 2027" (the phrase; it asks which three, it answers none).

## Length

EN = 269 words → ~108 s at 2.5 w/s; with scene tails (1.6 s) partly overlapping the pauses, estimated
cut ≈ 1:50–2:00. `targetSeconds: 115`. Inside the concept-video range (80 s to 2 min), above the usual
45–90 s of a reel: three habits, each with its picture, its evidence and what to do.
Shorter cut if the author prefers ~90 s (about −45 words): drop row 5 (the picture carries it), merge
rows 9–10 ("I ran a cooking contest with three AIs where the judges also cooked, dishes covered."),
and drop row 13 (the coins) or keep it and drop row 12.

## Decisions and open points for the author

- **Habit three is not "start a new conversation instead of patching".** The article found the
  opposite: "Iterating on feedback beats clean restarting", "The literal let-the-loop-restart ...
  loses on this benchmark". The habit is written as the source supports it: stop starting over at
  the first mistake; tell it what's wrong. It does not say "never restart" ("It does not say Karpathy
  is wrong in general"; long horizons are named as the regime where restarting may win).
- Order changed to scale → cook → tower: the scale is the scene every cold reader recognised, and
  the tower carries the one result that goes against the usual advice, announced in line 2.
- Framed as "habits to drop" so the three lines are parallel and none is prompt-writing advice.
- "Last year": the three articles are dated July–September 2026 and the reel airs 1 January 2027.
- The scalpel (scoped restart) is drawn but not claimed as measured: 91% vs 86% is not significant
  in the article.
- Habit two extends a blind pairwise comparison to "is your own work good?"; line 11 says what was
  measured.

## Cold reads (2026-12-03)

Six viewer rounds (v1–v6), two expert rounds (v1, v3). Expert, v3: "el guion es fiel y no hay
ningún error que cambie una conclusión". The viewer retold the three habits and the reason for each
from v2 on; the line it kept losing was the evidence of habit one (a counter that said 19 where the
hand count was 3), replaced from v5 by the article's own lead sentence, in plain words.
