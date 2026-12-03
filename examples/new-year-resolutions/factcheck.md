# Fact-check — Three New Year's resolutions for anyone who uses AI (script v6)

Articles (`personal-website/src/content/blog/en/`): `the-instrument-fails-in-your-favour.md` (2026-09-04),
`three-judges-three-rankings.md` (2026-07-30), `restart-vs-iterate.md` (2026-07-17). The reel airs
2027-01-01, hence "last year". Covers the narration and the numbers and claims on screen.

| Claim | Where | Article sentence |
|---|---|---|
| The third habit goes against what you're usually told | row 2 (voice) | restart: "There's a piece of agent folklore, crystallized by Andrej Karpathy as *"let the loop restart"*: when a coding agent's attempt is going badly, don't keep patching the sinking ship — throw the attempt away and let it start fresh." |
| You believe the reading you hoped for and re-check the one you didn't (scale; an answer from an AI) | rows 3–5 (voice, picture) | instrument: "you stop looking when the number confirms. A result that matches your expectation ends the investigation ... A result that contradicts it starts an investigation, and that investigation finds whatever bug is there." The scale and the chat bubbles are the approved metaphor of reel 28, not experiment footage; the voice does not say the AI flatters. |
| Last year, several times, the numbers in my own experiments came out wrong, each time in my favour | row 6 (voice) | instrument: "it is what I did in three separate studies this year. ... In those three studies, every instrument I built broke at least once. Every break pointed toward the result I was already expecting." Scope note: in the body, of three defects in one study "two of which would have flattered my thesis, one of which changed nothing"; the narration follows the article's lead ("each time") and its title. |
| Check the good news as hard as the bad; go and look yourself | row 7 (voice) | instrument: "Audit hardest where the result pleased you." / "Go and look at the thing itself, not at what your tool says about it." |
| Three AIs; none could see whose answer was whose | rows 9–10 (voice, caption "their answers, names hidden") | judges: "Three models answer all fifteen: GPT-5.5, Grok-4.3 and Claude Sonnet 4.6. Then each of those three models judges every pair of answers, blinded — no model names anywhere in the prompt". The cooking contest is a metaphor, announced with "Picture". |
| Each judge liked its own more than the other two judges did | row 11 (voice, boards) | judges: "Every judge puts itself higher than the other two put it." / deltas "+28.3pp", "+25.0pp", "+21.7pp", "All three positive, all three intervals excluding zero" |
| One right answer: only a little. Taste: a lot. On screen "taste: +30 to +48 percentage points"; caption "which error message reads better?" | row 12 (voice, screen) | judges: "On tasks with a checkable answer, self-preference is small or absent ... On tasks where the criterion is taste, it reaches +30 to +48 percentage points." / "If it is 'which error message reads better', your judge is a participant." Boiling water and cakes are the illustrations approved in reel 26, not tasks of the experiment. |
| On taste, two AIs agreed about as often as two tossed coins: pure chance | row 13 (voice) | judges: "On the subjective tasks all three pairs are indistinguishable from chance. Two frontier judges grading the same subjective comparison agree exactly as often as two coin flips." |
| On taste, ask the person it's for | row 14 (voice) | judges: "the honest move is not more judges. It is to stop pretending the dimension is measurable by judge and go find a proxy that is: did the user come back, did the ticket get reopened, did the PR get merged." Author's takeaway for a chat user (people were not measured); reel 26 closes the same way ("Watch whether people come back for seconds"). |
| Stop asking the AI whether its own work is good | row 8 (voice) | judges: "a judge from the same family as one of the systems you're comparing is close to harmless on objective work and close to unusable on subjective work." Extension from a blind pairwise comparison to self-assessment; row 11 states what was measured. |
| A popular rule says: start over, fresh | row 15 (voice, post card) | restart: same sentence as row 2. |
| Real programming jobs; from scratch every time 69%; fixing its own work 86%; same number of tries | row 16 (voice, bars, chip) | restart: "29 single-feature tasks across 5 real repositories" / "restart-fresh (clean best-of-K) ... 69% [69–69]" and "iterate (patch with feedback) ... 86% [79–90]" (gpt-5.4) / "RESTART-FRESH — ... each round starts from a clean checkout with a fresh context." / "Every policy gets the same K, the same per-round compute caps" / "gpt-5.4 iterate wins 17–2 over restart-fresh (p=0.001)" |
| Stop starting over at the first mistake; tell it what's wrong and let it fix that | row 17 (voice) | restart: "Default to iterate with visible tests — don't restart-by-default, and don't hide the feedback." / "the agent patches its own work with the test results in hand." Not "never restart": "It does not say Karpathy is wrong in general." |
| Scalpel replaces only the bad block | row 17 (picture only) | restart: "the restart that *does* pay is scoped, informed, and rare." Drawn, not claimed as measured: "Against pure iterate the edge is not significant (8–4, p=0.39)". |
| Recap: check the good news; on taste, don't let the cook judge; fix before you restart | row 18 (voice, list) | rows 7, 14, 17 above. |

## Not in the video (for the caption)

- GPT-5.5, Grok-4.3, Claude Sonnet 4.6; 15 tasks, 45 comparisons, each in both orders; 378 judgments.
- 29 jobs, 3 seeds, up to 4 rounds; the weaker model leaned the same way (63% vs 74%).
- Where restarting may win, per the article: greenfield tasks and much longer horizons.
