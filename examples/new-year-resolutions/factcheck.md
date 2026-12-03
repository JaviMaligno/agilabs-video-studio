# Fact-check — Three New Year's resolutions for anyone who uses AI (script v9)

Articles (`personal-website/src/content/blog/en/`): `the-instrument-fails-in-your-favour.md` (2026-09-04),
`three-judges-three-rankings.md` (2026-07-30), `restart-vs-iterate.md` (2026-07-17). The reel airs
2027-01-01, hence "last year". Covers the narration and the numbers and claims on screen.

| Claim | Where | Article sentence |
|---|---|---|
| You don't re-check the reading you hoped for; you re-check the one you didn't (scale; an AI's answer). Headline "Good news from your AI. / Do you check it?" | rows 1–3 (voice, picture, cover) | instrument: "you stop looking when the number confirms. A result that matches your expectation ends the investigation ... A result that contradicts it starts an investigation, and that investigation finds whatever bug is there." The scale and the chat bubbles are the approved metaphor of reel 28, not experiment footage; the voice does not say the AI flatters. |
| The third habit is one you've been told to keep | row 4 (voice) | restart: "There's a piece of agent folklore, crystallized by Andrej Karpathy as *"let the loop restart"*: when a coding agent's attempt is going badly, don't keep patching the sinking ship — throw the attempt away and let it start fresh." |
| Last year, results of mine came out wrong, each time in my favour | row 5 (voice) | instrument: "it is what I did in three separate studies this year. ... In those three studies, every instrument I built broke at least once. Every break pointed toward the result I was already expecting." Scope note: in the body, of three defects in one study "two of which would have flattered my thesis, one of which changed nothing"; the narration follows the article's lead and title. |
| Check the good news as hard as the bad | rows 5, 12 (voice) | instrument: "Audit hardest where the result pleased you." |
| Habit two: asking the AI if its own answer is good | row 6 (voice) | judges: "a judge from the same family as one of the systems you're comparing is close to harmless on objective work and close to unusable on subjective work." What was measured is a blind pairwise comparison; row 7 states it. |
| Three AIs judged each other's answers, names hidden; each liked its own more than the others did | row 7 (voice, boards) | judges: "Three models answer all fifteen ... Then each of those three models judges every pair of answers, blinded — no model names anywhere in the prompt" / "Every judge puts itself higher than the other two put it." / deltas "+28.3pp", "+25.0pp", "+21.7pp", "all three intervals excluding zero" |
| Most of all on matters of taste, like which message reads better. On screen "taste: +30 to +48 percentage points" | row 8 (voice, screen) | judges: "On tasks with a checkable answer, self-preference is small or absent ... On tasks where the criterion is taste, it reaches +30 to +48 percentage points." / "which error message reads better". The cakes are the illustration approved in reel 26, not a task of the experiment. |
| On taste, ask the person it's for | rows 8, 12 (voice) | judges: "the honest move is not more judges. It is to stop pretending the dimension is measurable by judge and go find a proxy that is: did the user come back, did the ticket get reopened, did the PR get merged." Author's takeaway for a chat user (people were not measured); reel 26 closes the same way. |
| Starting over the moment the AI gets it wrong; "wipe it, start fresh" is something you've heard | row 9 (voice, post card) | restart: same sentence as row 4. |
| Real programming jobs; from scratch every time 69%; fixing its own work 86%; same number of tries | row 10 (voice, bars, chip) | restart: "29 single-feature tasks across 5 real repositories" / "restart-fresh (clean best-of-K) ... 69% [69–69]" and "iterate (patch with feedback) ... 86% [79–90]" (gpt-5.4) / "RESTART-FRESH — ... each round starts from a clean checkout with a fresh context." / "Every policy gets the same K, the same per-round compute caps" / "gpt-5.4 iterate wins 17–2 over restart-fresh (p=0.001)" |
| Before you start over, tell it what's wrong and let it fix that; "Fix before you restart" | rows 11, 12 (voice) | restart: "Default to iterate with visible tests — don't restart-by-default, and don't hide the feedback." / "the agent patches its own work with the test results in hand." Not "never restart": "It does not say Karpathy is wrong in general." |
| Scalpel replaces only the bad block | row 11 (picture only) | restart: "the restart that *does* pay is scoped, informed, and rare." Drawn, not claimed as measured: "Against pure iterate the edge is not significant (8–4, p=0.39)". |

## Not in the video (for the caption)

- GPT-5.5, Grok-4.3, Claude Sonnet 4.6; 15 tasks, 45 comparisons, each in both orders; 378 judgments.
- On taste, the judges agreed with each other "exactly as often as two coin flips" (cut from the voice in v7).
- 29 jobs, 3 seeds, up to 4 rounds; the weaker model leaned the same way (63% vs 74%).
- Where restarting may win, per the article: greenfield tasks and much longer horizons (not measured).
