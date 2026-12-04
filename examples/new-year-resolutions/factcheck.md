# Fact-check — Three New Year's resolutions for anyone who uses AI (script v12, conceptual)

Articles (`personal-website/src/content/blog/en/`): `the-instrument-fails-in-your-favour.md` (2026-09-04),
`three-judges-three-rankings.md` (2026-07-30), `restart-vs-iterate.md` (2026-07-17). By the author's
decision the voice carries no experiment details; every claim still traces to a sentence below.
No figures on screen (scale readings and the cards 10 / 6 are props, not data).

| Claim | Where | Article sentence |
|---|---|---|
| You don't re-check the reading you hoped for; you re-check the one you didn't (scale; an AI's answer) | rows 1–3 (voice, picture) | instrument: "you stop looking when the number confirms. A result that matches your expectation ends the investigation ... A result that contradicts it starts an investigation, and that investigation finds whatever bug is there." The article is about the author's measuring tools; the reel carries the mechanism over to a chat answer (as approved reel 28 does). The voice does not say the AI flatters. |
| Stamp "HABIT 1 · CHECK THE GOOD NEWS TOO"; "Check the good news" | rows 4, 11 (stamp, voice) | instrument: "Audit hardest where the result pleased you." |
| "the first of three AI habits I'm keeping this year" | row 4 (voice) | framing; no claim of having tested the three as habits. |
| Habit two: have a different AI review the answer. Stamp "HABIT 2 · GET A SECOND OPINION" | rows 5, 11 (voice, stamp) | judges: "Never use a judge from a family you're evaluating on a subjective dimension." |
| An AI is kind to its own work; a different one, from another company, isn't | row 6 (voice, cards 10 vs 6) | judges: "Every judge puts itself higher than the other two put it." / "how much more often a judge picks its own answer than its peers pick that same answer": "+28.3pp", "+25.0pp", "+21.7pp", "all three intervals excluding zero" (GPT-5.5, Claude Sonnet 4.6, Grok-4.3: three companies; "across three tiers of *one* family, the deltas came out ... noise pointing nowhere") |
| It's still a second opinion, not a verdict | row 7 (voice) | judges: "Three judges, three different orderings." / "Two frontier judges grading the same subjective comparison agree exactly as often as two coin flips." / "On subjective dimensions, the honest move is not more judges." What was measured is blind pairwise judging, not error-finding: the script never says the second AI catches what the first missed. |
| Habit three: when the AI gets something wrong, tell it what's wrong and let it fix it. Stamp "HABIT 3 · FIX BEFORE YOU RESTART" | rows 8, 11 (voice, stamp) | restart: "Iterating on feedback beats clean restarting — decisively for the strong model." / "Default to iterate with visible tests — don't restart-by-default, and don't hide the feedback." Not "never restart": "It does not say Karpathy is wrong in general." |
| You've been told the opposite: wipe it, start fresh | row 9 (voice) | restart: "There's a piece of agent folklore, crystallized by Andrej Karpathy as *"let the loop restart"*: when a coding agent's attempt is going badly, don't keep patching the sinking ship — throw the attempt away and let it start fresh." |
| Starting over throws away what already worked | row 10 (voice, lit blocks) | restart: "What hurts isn't the contaminated context — it's losing the working tree." / "The harness-built lesson recovers part of the gap, but nothing beats keeping the actual code." (the informed-restart arm has one seed) |
| Only the bad block is replaced; the wrecking ball stops | rows 8, 10 (picture only) | restart: "the restart that *does* pay is scoped, informed, and rare." Illustration of fixing, not a measured claim. |

## Moved to the caption

See "Caption notes" in `script.md`: the three setups and their figures, as the articles write them
(69% / 86%; +30 to +48 percentage points; "exactly as often as two coin flips"; "every instrument I
built broke at least once").

## Alternatives for habit two

Quoted source sentences for the three ranked alternatives are in `script.md`
("Alternatives for habit two"); none is in the script.

## v14 (2026-12-04): habit three, the stuck case

| Claim | Where | Article sentence |
|---|---|---|
| When you're stuck after several fixes, don't wipe it all yet; redo just the piece that's wrong. Stamp "STUCK? REDO THE PIECE FIRST"; "Stuck? Redo the piece first." | rows 8, 11 (voice, stamp) | restart: "Strong tier — the scalpel genuinely rescues. Those same 4 features solve **0/4 under iterate**; restarts — two of the three file-scoped — turned three of them into wins ... at n=4 it's directional (exact p≈0.25), not significant." / "the restart that *does* pay is scoped, informed, and rare." / "Iterating on feedback beats clean restarting — decisively for the strong model." |
| You've been told the opposite: wipe it, start fresh | row 9 (voice) | restart: "when a coding agent's attempt is going badly, don't keep patching the sinking ship — throw the attempt away and let it start fresh." |
| Starting over throws away what already worked | row 10 (voice; the good blocks lit in the rubble) | restart: "What hurts isn't the contaminated context — it's losing the working tree." |
| The mended wall stands next to the rubble | row 10 (picture) | narrative rounding accepted by the expert: the rescue was 3 of 4; no lettering says it always works. |

Expert (reel-expert, read the article, 2026-12-04): the lines pass with one change, applied: "redo", not
"fix", on the stamp and in the closing, because for the stuck case the article supports throwing out just
the piece and redoing it, not one more patch (0/4), and the evidence is weak (n=4). "Yet" stays: the
article expects a full restart may pay on a blank page or a very long conversation, which it did not
measure. For the caption: measured on coding agents, small jobs on existing code, four rounds, tests
visible; the scoped rescue was only seen on the stronger model; in the experiment the agent chose what to
throw away.

The v13 rows for habit three above ("Fix before you restart", "tell it what's wrong, and let it fix it")
are superseded by this section.
