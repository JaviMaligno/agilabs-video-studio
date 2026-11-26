# Fact check — It Passed Every Test. It Still Lost. (long, EN, both cuts)

Every number and claim in the narration and on screen, against the published articles
(`personal-website/src/content/blog/en/`). Abbreviations: **CWM** = `verified-world-model-still-loses.md`,
**BUG** = `the-bug-nobody-can-reach.md`, **WRONG** = `being-wrong-can-be-free.md`,
**INFER** = `infer-the-rule-in-one-dimension.md`, **FORGET** = `forgetting-you-dont-measure.md`.
Scene ids are those of `src/timeline.ts`.

| Claim | Where | Article sentence |
|---|---|---|
| Someone at home beat a chatbot at chess | `cold` line; hand takes the queen | Author's anecdote (2026-11-26), not an article claim. No face, no name on screen. |
| Chatbots are not built to keep a board in their head | `fuzzy` line; fuzzy board in the bubble | Framing analogy, not a measured claim (script v0.2 row 2). |
| Hand the AI the rules, let something else calculate | `handoff` line; "the rulebook", "the calculator" | CWM: "you ask it to **write the game's rules as a Python program** […] The division of labour is elegant: the LLM does translation (rules → code), classical search does the looking-ahead." |
| Left out one rule; passed every test | `test0` line; stamp "TEST PASSED · 100%" | CWM: "Now omit that rule from the spec and synthesize a world model. The result is a model that: passes the gate at **100% transition accuracy**" |
| And it still lost | `lose` line; king tips over | CWM: "and yet **loses systematically at play**" |
| Some mistakes cost nothing at all | `title` line 2; TitleCard | BUG: "A model of the world can be flatly wrong about a whole region, pass every test you can write, and cost you exactly nothing — provably." |
| The idea comes from a DeepMind paper; chip "DeepMind · Code World Models (2025)" | `paper` | CWM: "The paradigm I was poking at comes from DeepMind's *Code World Models for General Game Playing* ([Lehrach et al., 2025]…)" |
| Write the rules as a small program; "legal moves", "what happens next", "who won" | `rulebook` line 1; notebook lines | CWM: "a "world model" with functions for legal moves, transitions, and outcomes." |
| "the rulebook = world model"; researchers call it a world model | `rulebook` line 2 | CWM: same sentence ("a "world model" with functions…"). |
| A separate player looks many moves ahead | `calculator` | CWM: "classical search does the looking-ahead." |
| The AI translates. The calculator thinks ahead. | `split` | CWM: "the LLM does translation (rules → code), classical search does the looking-ahead." |
| I reproduced it: small AI + calculator beat the same AI on its own (balance bar + crown, no tallies) | `scoreboard` | CWM: "on known games a small model + MCTS beats the same model used as a direct policy by wide margins. I reproduced that." |
| One step bothered me: checking the rulebook | `question1` | CWM: "But one step bothered me: **the verification step.**" |
| Quick random games, rulebook vs real rules, move by move | `check` line 2; ghost board pairs | CWM: "reaches 100% transition accuracy on a batch of random play-throughs — predicted next-state, legal moves, outcome, all matching the true game." |
| If every move matches, it passes; stamp "TEST PASSED" | `passed` | CWM: "Pass that and you "pass the gate."" |
| Small fully written-down games: passing meant right; shelf of three small games (tic-tac-toe, mini chess, a triangular board, unnamed) | `shelf` | CWM: "on small, fully-specified games, the gate *is* enough. Tic-tac-toe, a generalized-chess variant (`army5x5a`, below), [Trike]…" |
| When can a test like this be fooled? | `fooled` | CWM: "So the interesting question becomes: **when can the gate be fooled?**" |
| A rule random games almost never reach, good games reach all the time | `paths` | CWM: "you need a rule that random play almost never triggers but competent play reliably seeks out." |
| Fifty-move draw; counter 47→50, "draw", "only deep into a long game" | `fifty` line 2 | FIDE Laws of Chess, art. 9.3 (general chess knowledge, linked in the description); no article claim. |
| 5×5 game from the DeepMind paper, win by capturing the enemy general; "My tests: a 5×5 chess game from the DeepMind paper (army5x5a)" | `shrink` | CWM: "I took a small generalized-chess game *from that same DeepMind paper* (`army5x5a` […]: a 5×5 board with general, infantry, and cavalry pieces, won by capturing the enemy general)" |
| Random games rarely get deep; a general given away early | `random` (the 12-move game and the board positions are illustrative; the 30 ray lengths are the experiment's random-game lengths) | CWM: "only about 3% of random games reach the cap; the rest end earlier, by blunder." |
| Good players keep their generals alive deep into long endgames | `competent` (glow strands = the experiment's competent-game lengths) | CWM: "Under *competent* play it decides roughly half of all games, because good play survives to the cap." |
| The added rule: moves run out, both generals standing, more pieces wins; floor "more pieces wins" | `crown` | CWM: "if the game reaches a long move cap with both generals still alive, the player with more material wins instead of drawing." The readout says "move cap" (the article gives no number for the cap; the "move 100" label was removed). |
| "about one game in forty" / "random games · 2.5%" | `bars` | CWM: "Under *random* play, that rule decides the game about 2.5% of the time" (1/40 = 2.5%). |
| "about half" / "good games · roughly half" | `bars` | CWM: "Under *competent* play it decides roughly half of all games" |
| Left that rule out of what I told the AI; crown line struck out | `omit` | CWM: "Now omit that rule from the spec and synthesize a world model." |
| Passed with every move right; "TEST PASSED · 100%" + "on random games" | `passed100` | CWM: "passes the gate at **100% transition accuracy**" (on "a batch of random play-throughs"). |
| At least 98% right where the calculator plays; "≥98%" / "right where the calculator plays" | `accuracy` | (measured on the hand-written rule-blind stand-in) CWM: "is **≥98% accurate** on the exact distribution of states the planner visits" |
| Won about four in ten vs half; "missing one rule 0.404", "correct rulebook 0.495" | `winmeter` | (hand-written rule-blind stand-in; caption: "rule-blind hand-written stand-in") CWM: "win rate 0.404 vs 0.495 for a calibrated fair baseline — a *play cost* of 0.091, with non-overlapping 95% confidence intervals" |
| Footnote "same calculator, same budget" | `winmeter` | CWM: "both playing the true game at the same budget." |
| Footnote "AI-written version lost by more" | `winmeter` | CWM table: "Synthesized, rule-absent (Panel B) 0.345 […] 0.154" vs "Rule-blind instrument (Panel A) 0.404 […] 0.091"; text: "with a cost at least as large as the one above." |
| The few wrong positions decide the game | `decisive` | CWM: "The handful of states it gets wrong are exactly the ones that decide games." |
| The test looks where random games go; the calculator plays elsewhere | `regions` | CWM: "It certifies the model exactly where your samples land, and competent behaviour systematically lands somewhere else" |
| A rulebook wrong about a walled-off corner | `corner` line 2 | BUG: "the model marks a whole sealed-off area as forbidden when only its rim is" |
| No test can catch it | `corner` line 3 | BUG: "**No test can catch it.** There is a proof." |
| It costs nothing; same path as the real rules | `corner` line 4; "the rulebook" = "the real rules" | BUG: "the planner trusting it takes the same action at every step as one holding the truth." |
| A little robot and a fence | `fence` | BUG: "A small robot on a plane. Somewhere on that plane there is a band it must not cross — a fence around a high-value spot" |
| Same move as the truth at every step; "same move, every step" | `free` | BUG: "Same result, same route, decision for decision." |
| A rulebook that doesn't know the fence exists, fence on the route | `blind` line 1 | BUG: "a model that does not know the fence exists at all, with the fence sitting on the route." |
| Worse than random; promised a way through; "1.116", "1.0 = acting at random" | `blind` line 2 | BUG: "That one costs 1.116 on a scale where 1.0 means you might as well have acted at random — the model actively promises a way through that is not there." |
| "0 = as good as the truth" | `blind` meter legend | BUG: "Zero means the wrong model costs nothing." |
| Gap in front: cost almost vanished; "0.029" | `gapfront` | BUG: "Open a gap in the fence in front of the robot, on the way it already wanted to go, and the same blind model costs 0.029." |
| Round the back: as bad as ever; "1.116"; "same rulebook, same mistake" | `gapback` | BUG: "Put the same gap round the back, where no route goes, and it is 1.116 again." / "Same model, same mistake, same shape of hole." |
| "Is it wrong anywhere the game actually goes?" | `question4` | WRONG: "the safety question is never "is the model right?" but "does the place where it is wrong intersect the operative reach of whatever is planning against it?"" |
| First I showed it examples, round after round | `examples` line 1 | CWM: "Can you *repair* the gap by feeding the model examples of the rule? I tried — properly: […] refinement loops that draw fresh data every iteration." |
| Six rounds later, still no rule; "round 1..6" | `examples` line 2 | CWM: "after six refinement passes the model still hasn't encoded it" |
| TOLD ✓ / SHOWN ✗ | `stamps` | CWM: "the model faithfully encodes rules it is *told*, and does not reliably infer rules it is only *shown*." |
| A cart on a rail and a wall I didn't mention | `cart` | INFER: "a cart on a rail, a wall that stops it dead, and a spec that simply omits the wall" |
| From a few bumps it worked out the wall: 105 of 111; "wall at x", "105 of 111" | `wall` | (105/111 spans the cart clamp and a pendulum stop, hence "walls like that") INFER: "a current model does infer the missing rule from a handful of contact transitions. It did that in 105 of 111 attempts" |
| The wall a circle on a flat floor: never got it, 0 of 156; "0 of 156" | `circle` | INFER: "Then I gave the rule one more dimension: a circular region instead of a threshold in one variable. Repair collapsed to 0 of 156." |
| A wall on a line usually works out; a game rule or a shape you write down | `verdict` | INFER: ""it'll figure it out from the data" is a bet you can only make in one dimension. Anything with a shape, you still have to specify." + CWM: "does not reliably infer rules it is only *shown*." |
| *(cut B)* Keep training an AI until it predicts that world | `train` | FORGET: "that turns an LLM into a *world model*: instead of answering as an assistant, the model learns to predict what an environment returns after an action." |
| *(cut B)* Predicting what a terminal prints; "notes.txt…" output is illustrative | `terminal` | FORGET: "generated a narrow "terminal simulator" dataset (real shell commands and their real outputs), and continually pre-trained the model to predict those outputs" |
| *(cut B)* Heavy way = "full fine-tuning" chip; task "~0.36 → ~0.90" | `meters` | FORGET: "Everything above used **full fine-tuning**" / "exact-match on held-out outputs jumps from ~0.36 to ~0.90) — and it forgets." |
| *(cut B)* It forgot things it used to know (bar drop is schematic, no scale) | `meters` line 2 | FORGET: "General accuracy drops across the board" / "it quietly forgets general knowledge" |
| *(cut B)* Ten percent ordinary text won back most; "10% ordinary text", "~73% recovered"; task bar stays ~0.90 | `mix` | FORGET: "Ten percent replay recovers about 73% of the average forgetting […] at **no cost to the new task** (task accuracy stays at ~0.90)." |
| *(cut B)* It has a price; how big depends on how you train it; measure it | `price` | FORGET: "how much it forgets depends heavily on how you specialize it" / title "The Forgetting You Don't Measure". |
| Test where it will be used: long, good games | `recipe` item 1 | CWM: "measure adequacy **on the distribution it will actually be used on**" |
| Write the rule down | `recipe` item 2 | CWM: "when correctness depends on a rule, put the rule in the spec — don't hope the system infers it." |
| Ask whether anything goes there before you panic | `recipe` item 3 | BUG: "Whether a plan crosses your model's error decides what it costs you." |
| Try it today: test on how you'll really use it | `kitchen` line 1 | CWM: "If you verify a world model (or, honestly, any model used for planning or decisions) by sampling, measure adequacy **on the distribution it will actually be used on**" |
| Passing every test only tells you the tests were happy | `kitchen` line 2 | CWM: "A passing test suite — or a sampling-based gate — is a *result-check with a coverage blind spot*." |
| Credits "from my own experiments"; site | `outro` (EndScreen) | No personal name on screen; AGILabs badge and `BRAND.site` only. |

| When the AI wrote it, it lost by more | `winmeter` | CWM table: "Synthesized, rule-absent (Panel B) 0.345 [...] 0.154" vs "Rule-blind instrument (Panel A) 0.404 [...] 0.091" |
