# Three New Year's resolutions for anyone who uses AI — reel script (EN) · v9, script only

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
2. **The thread:** opens on the New Year scale (the resolution everyone knows); a list
   "2027 · STOP…" then collects three habits to drop, each with one picture already approved in its
   own reel: the bathroom scale, the cook who scores his own dish, the crooked tower and the
   wrecking ball.
3. **Frame 0:** Javier's avatar in a party hat, delighted on a scale reading −2.0 kg, while a cast
   robot in a party hat holds up "Great plan ✓". It asks whether you check good news; it does not
   answer.
4. **The experiments:** one line of evidence per habit, without the setup (rows 5, 7–8, 10).
5. **Two concrete examples on screen:** the scale −2.0 kg / +2.0 kg; the two bars 69% / 86%.

## Fixed names

"habit" (never "tip" or "rule"), "the answer you hoped for", "taste", "starting over" (never
"regenerate" or "new chat": the article did not test a chat).

## Script

| # | Scene | Component (reused from) | EN line | Visual | Source sentence |
|---|---|---|---|---|---|
| 1 | Hook | `ScaleStory` mode `hook` (reel 28) + New Year dressing | New year, and your scale says you lost two kilos. Do you weigh yourself again? *(curious)* | Frame 0 = cover. Avatar (party hat) delighted on the scale "−2.0 kg"; a cast robot in a party hat holds up "Great plan ✓"; "2027" banner, confetti (confetti only in this scene, as the snow of reel 46). | approved narration of reel 28 (v2), metaphor for: "you stop looking when the number confirms." |
| 2 | Hook, turn | `ScaleStory` modes `believe` → `gained` | No. But if it says you gained two, you do. | Top view (feet): "+2.0 kg" in red, he steps off, steps on, pushes the scale to another tile. | "A result that matches your expectation ends the investigation ... A result that contradicts it starts an investigation" |
| 3 | Habit 1 | `ScaleStory` modes `ai` → `other` | You do the same with AI: the answer you hoped for, you don't check. | Chat window: "Great plan ✓", he closes the laptop; then "This plan has a problem." and he types "Are you sure?". | same sentences as rows 1–2; reel 28 lines 5–6. The bubble is an illustration: the voice never says the AI flatters. |
| 4 | What this is + open loop | **new** `ListCard` | That's one of three AI habits to drop this year. The third, you've been told to keep. | The list "2027 · STOP…": line 1 written, line 2 empty, line 3 glows with a small RESTART button and a "?". From here the list sits small in a corner. | "There's a piece of agent folklore, crystallized by Andrej Karpathy as *"let the loop restart"*" |
| 5 | Habit 1, evidence + do | `ScaleStory` modes `broken` → `check`; cameo `avatar-sceptical.png`; **new** small prop: chart stamped "as expected ✓" that cracks | It caught me last year: results of mine came out wrong, each time in my favour. So check the good news as hard as the bad. *(skeptical, then confident)* | Avatar pleased with a chart stamped "as expected ✓"; it cracks; behind him the cracked scale of reel 28 smiles at "−2.0 kg". Then the magnifier over the scale and "Great plan ✓". Tick on line 1. | "In those three studies, every instrument I built broke at least once. Every break pointed toward the result I was already expecting." / "Audit hardest where the result pleased you." |
| 6 | Habit 2 | `KitchenStory` mode `cooked` | Two: asking the AI if its own answer is good. | Robot in a chef's hat (and party hat) tastes its own dish and holds up a "10". Line 2 is written on the list. | "If it is 'which error message reads better', your judge is a participant." |
| 7 | Habit 2, evidence | `KitchenStory` modes `contest` → `boards` + real verdict card (`public/real/judge-verdict-subj-error-message.json`) | I had three AIs judge each other's answers. Names hidden. Each one still liked its own more than the others did. *(amazed on the last sentence)* | Three cast robots, three dishes under identical covers, name tags blacked out; the real blind verdict card of reel 26 slides in. Then the boards, one dish at a time: its own cook scores it higher than the other two. The kitchen is the picture; the voice never explains it. | "each of those three models judges every pair of answers, blinded — no model names anywhere in the prompt" / "Every judge puts itself higher than the other two put it." |
| 8 | Habit 2, scope + do | `KitchenStory` modes `cake` → `diners` (`avatar-laughing.png`, `nadia/nadia-thumbs.png`) | Most of all on matters of taste, like which message reads better. So on taste, ask the person it's for. *(confident)* | Two cakes, the balance slams down on the judge's own; the one number, on screen as the article writes it: "taste: +30 to +48 percentage points". Then Javier and Nadia taste; she asks for seconds. Tick on line 2. | "On tasks where the criterion is taste, it reaches +30 to +48 percentage points." / "which error message reads better" / "go find a proxy that is: did the user come back" |
| 9 | Habit 3 | `RestartStory` mode `hook` (+ `PostCard` of mode `rule`) | Three: starting over the moment the AI gets it wrong. You've heard it: wipe it, start fresh. | The approved hook of reel 35: crooked tower, robot stuck, RESTART button, wrecking ball swinging in; the real post of the rule flashes. Line 3 is written on the list. | "when a coding agent's attempt is going badly, don't keep patching the sinking ship — throw the attempt away and let it start fresh." |
| 10 | Habit 3, evidence | `RestartStory` mode `bars` | I tested that on real programming jobs. Starting from scratch every time, the AI finished 69% of them. Fixing its own work: 86%. | The two bars of reel 35, "start over: 69%" / "keep fixing: 86%", the tower smashed and rebuilt on the left, repaired on the right. Chip: "same number of tries". This scene gets room: `min: 7`. | "restart-fresh (clean best-of-K) ... 69% [69–69]" / "iterate (patch with feedback) ... 86% [79–90]" (gpt-5.4) / "29 single-feature tasks across 5 real repositories" / "Every policy gets the same K" |
| 11 | Habit 3, do | `RestartStory` mode `rescue` | So before you start over, tell it what's wrong, and let it fix that. *(confident)* | The ball freezes; the scalpel lifts out only the red block, a new one slides in, the tower stands. Tick on line 3. `min: 4.5`. | "Default to iterate with visible tests — don't restart-by-default, and don't hide the feedback." |
| 12 | Verdict | `ListCard` (full) | Check the good news. On taste, don't let the cook judge. Fix before you restart. Happy New Year! *(confident, speed 1.05; last sentence excited)* | The list complete, built item by item as spoken, each with its drawing (magnifier, chef's hat, scalpel); fireworks; avatar and robot toast. | recap of rows 5, 8, 11 |
| 13 | Outro | outro card (avatar with party hat) | More at javieraguilar.ai | AGILabs badge, javieraguilar.ai. | — |

Every scene keeps at least 1.6 s of picture after its last word (TAIL 1.6, as reels 24–28).

## Must show

- The scale −2.0 kg believed / +2.0 kg weighed again (reel 28), with the New Year dressing: party
  hats on avatar and robots, "2027" banner, confetti in the hook, fireworks in the verdict (never
  over text scenes).
- The list "2027 · STOP…" filling in and ending with three ticks (the viewer must be able to retell
  the three habits and why).
- The robot cook giving its own dish a 10; the covered dishes; each cook scoring its own higher.
- "+30 to +48 percentage points" on screen, written as the article does (the only number of habit 2).
- 69% and 86% as two bars, with "same number of tries" (reel 35).
- The scalpel replacing only the bad block, wrecking ball stopped.
- No personal name anywhere; AGILabs badge and javieraguilar.ai only.

## Cover

One image, the claim of the hook with the New Year note: the robot in a party hat holds up a big
"Great plan ✓" sign to the avatar, who beams on the scale at "−2.0 kg"; "2027" banner. Headline,
two lines: "Good news from your AI. / Do you check it?" It asks; it does not answer.
Alternative to put next to it on the sheet: the robot cook in a party hat giving its own dish a 10,
"Would you ask the cook / if the food is good?" (closer to reel 26's cover, which airs 27/12).

## Length

EN = 208 words including the outro (counted from the table) → ~83 s at 2.5 w/s; with scene tails
partly overlapping the pauses, estimated cut ≈ 85–90 s. `targetSeconds: 88`.

## What v7–v9 cut from v6 (269 words, ~1:55)

- The list as hook and cover (generic) → the New Year scale, which is habit one already happening.
- "Here are mine…" and the spoken bridge "With AI it's the same … you ask again" (the chat picture
  carries the second half).
- Habit 2: the spoken analogy ("Picture a cooking contest where the judges also cooked"), the
  right-answer half of the contrast (kept only "most of all on matters of taste") and the coin-flip
  line (no cold viewer retold it). The kitchen stays as the picture.
- Habit 1: "Go and look yourself"; the evidence and the advice share one row.

## Decisions and open points for the author

- **Habit three is not "start a new conversation instead of patching".** The article found the
  opposite: "Iterating on feedback beats clean restarting", "The literal let-the-loop-restart ...
  loses on this benchmark". Written as the source supports it, with the condition in the line
  ("the moment the AI gets it wrong", "before you start over"): the article "does not say Karpathy
  is wrong in general" and names long horizons as the regime where restarting may win.
- Framed as "habits to drop" so the three are parallel and none is prompt-writing advice.
- "Last year": the three articles are dated July–September 2026 and the reel airs 1 January 2027.
- The scalpel (scoped restart) is drawn but not claimed as measured: 91% vs 86% is not significant.
- Habit two says "its own answer" (expert, final round): what was measured is a blind comparison
  between its own answer and another AI's.
- Known weak spot: row 5's evidence is the article's lead in plain words and stays abstract for a
  cold viewer; the concrete case tried in v3–v4 (a counter that said 19 where the hand count was 3)
  was lost twice.

## Cold reads (2026-12-03)

Nine viewer rounds (v1–v9), three expert rounds (v1, v3, v8). See the hand-off report for the last
round's key sentences.
