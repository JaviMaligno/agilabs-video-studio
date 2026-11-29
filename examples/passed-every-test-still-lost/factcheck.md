# Fact check — It Passed Every Test. It Still Lost. (long, EN, script v0.4, both cuts)

Every number and claim in the narration and on screen, against the published articles
(`personal-website/src/content/blog/en/`) or the external source script.md names. Abbreviations:
**CWM** = `verified-world-model-still-loses.md`, **BUG** = `the-bug-nobody-can-reach.md`,
**WRONG** = `being-wrong-can-be-free.md`, **INFER** = `infer-the-rule-in-one-dimension.md`,
**FORGET** = `forgetting-you-dont-measure.md`. Scene ids are those of `src/timeline.ts`.
External sources are never told in the first person.

## Open (check by hand before publishing)
- **Row 17 (`scoreboard`), "a much bigger AI"** (author's correction, 2026-11-28): the article (CWM) and the
  preprint's Table 2 / Section 1 describe the baseline as "the same LLM used as a direct policy". The new
  wording rests on the author's knowledge of the reproduction runs; confirm which model played on its own.
- **Draw rates (rows 22-23, `beginners`, `climb`)**: the jk_182 lichess post returned HTTP 403 to an
  automated fetch (2026-11-27), so "2600 players draw around 60%" is taken from script.md's source
  column, not re-read. The beginners bar has no number; only "~60% draws" is on screen.
- **Illegal moves (row 2, `illegal`)**: the abstracts of Kuo et al. 2023 (arXiv:2308.15118: "robust
  metrics examining both the legality and quality of moves") and SPIN-Bench (arXiv:2503.12349) do not
  state the illegal-move finding in a quotable sentence; it is in the papers' bodies/results. The
  specific moves drawn (bishop through its own pawn, a captured knight back) are illustrative.

## Claims

| Claim | Where | Source sentence |
|---|---|---|
| Someone at home beat a chatbot at chess | `cold` | Author's anecdote, not an article claim. Hand and sleeve only; no face, no name (a minor). |
| Play one long enough and it does something the rules don't allow; ✕ "illegal" | `illegal` | Kuo et al. 2023 (arXiv:2308.15118), "metrics examining both the legality and quality of moves"; SPIN-Bench (arXiv:2503.12349). See Open. Moves on the board illustrative. |
| It plays on a board it imagines, which drifts from the real one | `drift` | Analogy (script row 3), not a measured claim; the drifted squares are illustrative. |
| That imagined board is a world model; any AI that plans needs one; label "world model" | `named` | CWM: "you ask it to **write the game's rules as a Python program** — a "world model" with functions for legal moves, transitions, and outcomes. Then a classical planner […] plays *against that synthesized program*." |
| The fix: rules as a small program, all but one rare rule, plus something that calculates; "the rulebook", "the calculator" | `handoff` | CWM: "Now omit that rule from the spec and synthesize a world model." + "the LLM does translation (rules → code), classical search does the looking-ahead." |
| Passed the standard test with a perfect score; "TEST PASSED · 100%" | `test0` | CWM: "passes the gate at **100% transition accuracy**" |
| And it still lost | `lose` | CWM: "and yet **loses systematically at play**" |
| Test games almost never reach the missing rule | `lose` | CWM: "Under *random* play, that rule decides the game about 2.5% of the time" + "a *result-check with a coverage blind spot*". |
| A world model answers "if I do this, what happens next?" | `next` | Concept; CWM: "functions for legal moves, transitions, and outcomes". |
| You play the reply in your head | `imagine` | Concept (script row 9). |
| Learn by watching: video models that predict the next frame of a world you can walk through; chip "e.g. Genie 3" | `watch` | Google DeepMind, Genie 3 (2025), linked in the description. |
| A model trained only on Othello moves carried the board inside it; chip "Li et al. 2023 · Othello" | `movelists` | Li et al., ICLR 2023 (arXiv:2210.13382): "we uncover evidence of an emergent nonlinear internal representation of the board state." The model was trained to predict legal Othello moves "with no prior knowledge of the game". |
| A chatbot's board from everything it read comes out blurry; ✕ "illegal" flashes | `blurry` | Analogy tying back to row 2 (same sources). |
| Write the rules down as a small program = the rulebook; the one you can check; chip "DeepMind · Code World Models (2025)"; `moves(b)`, `next(b, m)`, `winner(b)` | `written` | CWM: "DeepMind's *Code World Models for General Game Playing* ([Lehrach et al., 2025])" / "functions for legal moves, transitions, and outcomes". The function names are illustrative. |
| The AI translates the rules into the rulebook; "legal moves", "what happens next", "who won" | `rulebook` | CWM: "a "world model" with functions for legal moves, transitions, and outcomes." |
| A separate player, the calculator, looks many moves ahead | `calculator` | CWM: "Then a classical planner (Monte Carlo Tree Search) plays *against that synthesized program*." |
| I reproduced it: small AI + calculator beat a much bigger AI on its own | `scoreboard` | Author's correction (2026-11-28) of "the same AI". CWM: "on known games a small model + MCTS beats the same model used as a direct policy by wide margins. I reproduced that." See Open. On screen: the preprint's title card (arXiv:2607.14169). |
| Before the calculator trusts the rulebook, someone has to check it | `question1` | CWM: "Before the planner trusts the synthesized world model, the model is *refined* until it reaches 100% transition accuracy" |
| The check: lots of random games, rulebook vs real rules, move by move | `check` | CWM: "100% transition accuracy on a batch of random play-throughs — predicted next-state, legal moves, outcome, all matching the true game." |
| Every move matches → passes; "TEST PASSED" | `passed` | CWM: "Pass that and you "pass the gate."" |
| On small games where every rule was written down, that was enough | `shelf` | CWM: "on small, fully-specified games, the gate *is* enough." |
| The test only sees what its games reach | `paths` | CWM: "It certifies the model exactly where your samples land" |
| Between beginners almost every game ends in a win, usually after a blunder; "beginners: few draws" | `beginners` | jk_182 lichess analysis (description). No number on screen. See Open. |
| Better players draw more; at the top more than half; "2600-rated players: ~60% draws" | `climb` | jk_182: "2600 players draw around 60%" (as quoted in script.md). See Open. |
| Rules about ending without a winner barely touch a beginner's game and decide a strong player's | `drawrule` | Inference from rows 22-23 (illustrative, hedged); no number. |
| Real chess too big to test cleanly; a small 5×5 game from the DeepMind paper, win by capturing the enemy general; "My tests: 5×5 chess variant from the DeepMind paper (army5x5a)" | `shrink` | CWM: "I took a small generalized-chess game *from that same DeepMind paper* (`army5x5a` […]: a 5×5 board with general, infantry, and cavalry pieces, won by capturing the enemy general)" |
| Random moves end the game fast (in the 5×5 game) | `random` | CWM: "only about 3% of random games reach the cap; the rest end earlier, by blunder." (Ray lengths = the experiment's random-game lengths.) |
| One rule like chess's draw rules: moves run out, both generals standing, more pieces wins | `competent`, `crown` | CWM: "if the game reaches a long move cap with both generals still alive, the player with more material wins instead of drawing." |
| That rule decides about one in forty random games; "random games · 2.5%" | `bars` | CWM: "Under *random* play, that rule decides the game about 2.5% of the time" (1/40 = 2.5%). |
| In well-played games about half; "good games · roughly half" | `bars` | CWM: "Under *competent* play it decides roughly half of all games" |
| A rulebook written by hand with that rule left out; "written by hand" | `omit` | CWM: "The gate-passing, ≥98%-accurate rule-blind hand-written stand-in" |
| A whole batch of random games can miss it; when they do, right on every move; "TEST PASSED · 100%", "on random games" | `passed100` | CWM: "danger = play_cost × (1 − rarity)^N, here with N = 40 gate samples" and "the synthesized model passes the gate *only* when the rare rule happens to be absent from its sample". (1 − 0.025)^40 ≈ 0.36: a batch misses it about one time in three. The 93-move "rare game" ray is illustrative. |
| Right almost every time where it plays; "≥98% right where the calculator plays" | `accuracy` | CWM: "is **≥98% accurate** on the exact distribution of states the planner visits" |
| It lost: about nine fewer wins per hundred than a correct rulebook; "correct rulebook 0.495", "missing one rule (hand-written) 0.404" | `winmeter` | CWM: "win rate 0.404 vs 0.495 for a calibrated fair baseline — a *play cost* of 0.091, with non-overlapping 95% confidence intervals" (0.091 ≈ 9 per 100). |
| Footnote "same calculator, same budget" | `winmeter` | CWM: "at the same budget and with its own confidence intervals". |
| The AI's own version, missing the same rule, lost by more; "AI-written version lost by more" | `winmeter` | CWM table: "Synthesized, rule-absent (Panel B) 0.345 [0.317, 0.374] … 0.154" vs "Rule-blind instrument (Panel A) 0.404 … 0.091". |
| Right on everything the tests showed; the missed rule hardly shows up unless you play well | `regions` | CWM: "It certifies the model exactly where your samples land, and competent behaviour systematically lands somewhere else: the rare, pivotal, deep parts of the space." |
| A rulebook wrong about a corner no game can reach; no test can catch it | `corner` | BUG: "the model marks a whole sealed-off area as forbidden when only its rim is" / "**No test can catch it.** There is a proof." |
| It costs nothing; the calculator can't go there either | `corner` | BUG: "the planner trusting it takes the same action at every step as one holding the truth." |
| A little robot and a fence | `fence` | BUG: "A small robot on a plane. Somewhere on that plane there is a band it must not cross — a fence around a high-value spot" |
| Whole area wrong, same move as the truth at every step | `free` | BUG: "Same result, same route, decision for decision." |
| Doesn't know the fence is on the route: worse than random; "1.116 · 1.0 = random" | `blind` | BUG: "That one costs 1.116 on a scale where 1.0 means you might as well have acted at random" |
| Gap where the robot heads: costs almost nothing; "0.029" | `gapfront` | BUG: "Open a gap in the fence in front of the robot, on the way it already wanted to go, and the same blind model costs 0.029." |
| Gap round the back: worse than random again; "1.116" | `gapback` | BUG: "Put the same gap round the back, where no route goes, and it is 1.116 again." |
| Not "is the rulebook right?" but "is it wrong anywhere the game actually goes?" | `question4` | WRONG: "the safety question is never "is the model right?" but "does the place where it is wrong intersect the operative reach of whatever is planning against it?"" |
| Showed it plenty of games, round after round; six rounds later, no rule | `examples` | CWM: "refinement loops that draw fresh data every iteration" / "after six refinement passes the model still hasn't encoded it" |
| It wrote down the rules it was told, not the ones only shown; TOLD ✓ / SHOWN ✗ | `stamps` | CWM: "the model faithfully encodes rules it is *told*, and does not reliably infer rules it is only *shown*." |
| A cart on a rail, a wall never mentioned; the AI writes the cart's rulebook | `cart` | INFER: "a cart on a rail, a wall that stops it dead, and a spec that simply omits the wall" |
| From a few bumps it worked out walls like that almost every time; "105 of 111" on screen | `wall` | INFER: "Across the two one-dimensional instruments (the cart's position clamp and a pendulum's angular stop) it did this in **105 of 111 mode-containing synthesis draws**." |
| The wall as a circle on a flat floor: never, not once; "0 of 156" on screen | `circle` | INFER: "a circular region instead of a threshold in one variable. Repair collapsed to 0 of 156." |
| "smart enough?" / "seen enough?" | `ask` | Author's open question (script row 46). |
| Simple maths finds the circle from the same bumps more often than not; chip "same bumps · maths 12 of 20" | `fit` | INFER: "a plain algebraic least-squares circle fit — three lines of linear algebra […] on exactly the evidence the synthesizer was handed. It recovers both the centre and the radius to within a tenth on 12 of 20 samples." |
| Spread the bumps until the maths gets it every time; the AI never does; "maths 20 of 20" ✓, "AI 0 of 20" ✗ | `fit` | INFER: "I can dose the evidence until that fit succeeds on every single sample." / "the synthesizer recovers it on none, at every dose." |
| Told where the circle is, it works out the size exactly, twenty of twenty; "told: the centre", "AI 20 of 20" | `radius` | INFER: "Given the region's form **and** its centres, with only the radius withheld […] the synthesizer infers it **exactly in 20 of 20 seeds**" |
| Even told it's a circle, it never placed it; "told: a circle · placed: never" | `guesses` | INFER: "Given the form **alone**, centres withheld: **0 of 20**." The guessed edge and blob are illustrative. |
| A wall in one direction it can work out; a shape in a place you write down | `verdict` | INFER: ""it'll figure it out from the data" is a bet you can only make in one dimension. Anything with a shape, you still have to specify." |
| *(cut B)* Skip the rulebook, teach the game to the AI itself; keep training until it predicts that world | `teachit`, `train` | FORGET: "the model learns to predict what an environment returns after an action." |
| *(cut B)* Predicting what a terminal prints after each command; `ls`/`pwd` outputs illustrative | `terminal` | FORGET: "generated a narrow "terminal simulator" dataset (real shell commands and their real outputs), and continually pre-trained the model to predict those outputs" |
| *(cut B)* Learned the job, quietly forgot; task "~0.36 → ~0.90"; general meter schematic | `meters` | FORGET: "exact-match on held-out outputs jumps from ~0.36 to ~0.90) — and it forgets." / "it quietly forgets general knowledge" |
| *(cut B)* Ten percent ordinary text won back most; "10% ordinary text", "~73% recovered" | `mix` | FORGET: "Ten percent replay recovers about 73% of the average forgetting […] at **no cost to the new task**" |
| *(cut B)* It has a price; how big depends on how you train it; measure it | `price` | FORGET: "how much it forgets depends heavily on how you specialize it" / title "The Forgetting You Don't Measure". |
| Test where it will actually be used: long, good games | `recipe` item 1 | CWM: "measure adequacy **on the distribution it will actually be used on**" |
| Write the rule down; a wall it may work out, a shape in a place it won't | `recipe` item 2 | CWM: "when correctness depends on a rule, put the rule in the spec — don't hope the system infers it." + INFER verdict above. |
| Ask whether anything ever goes there before you panic | `recipe` item 3 | BUG: "Whether a plan crosses your model's error decides what it costs you." |
| Try the spreadsheet formula on your real, messy data, not three tidy rows | `kitchen` line 1 | Generalisation of CWM: "If you verify a world model (or, honestly, any model used for planning or decisions) by sampling, measure adequacy **on the distribution it will actually be used on**". |
| Passing every test only tells you the tests were happy | `kitchen` line 2 | CWM: "A passing test suite — or a sampling-based gate — is a *result-check with a coverage blind spot*." |
| Site, credits | `outro` | No personal name on screen; AGILabs badge and site only. |
