# It Passed Every Test. It Still Lost. — long YouTube video (EN) · script v0.4

Concept video, landscape 1920x1080, chapters. Sources (javieraguilar.ai, all on `main`):
- CWM: `verified-world-model-still-loses` (2026-07-19), preprint arXiv:2607.14169
- reach: `the-bug-nobody-can-reach` (2026-09-17) + `being-wrong-can-be-free` (2026-09-15), arXiv:2608.28541
- inference: `infer-the-rule-in-one-dimension` (2026-08-30), arXiv:2608.17956
- forgetting (cut B only): `forgetting-you-dont-measure` (2026-07-06)
- External, linked in the description (not the author's experiments, never told in first person):
  - LLMs make illegal chess moves: Kuo et al. 2023, arXiv:2308.15118; SPIN-Bench, arXiv:2503.12349.
  - A model trained only on Othello moves carries the board inside it: Li et al., ICLR 2023, arXiv:2210.13382.
  - Video world models you can walk through: Google DeepMind Genie 3 (2025).
  - Draws rise with level (around 60% among 2600-rated players): lichess analysis by jk_182,
    https://lichess.org/@/jk_182/blog/predicting-the-outcome-of-chess-games/rq4a5JR3 ; ChessBase on elite draw rates.

**Two cuts.** Cut A = without chapter 7 (forgetting). Cut B = with it (`CUT=b`). Everything else identical.

**v0.3 brief (author, 2026-11-27):** the v0.2 cut was too short and read as a truism ("left out a
rule, lost"). Fixes: (1) show the chatbot's imagined board breaking the rules on screen; (2) the
hook is that the missing rule is *invisible to testing*: no quick game ever shows it, so the
rulebook knows every rule you can see; (3) draws rise with the players' level, which is why a rule
about how long games end matters only when people play well; (4) more concept: what a world model
is and three ways an AI gets one, with the experiments as the differentiator; (5) the open
question "is it the model's intelligence or what it sees?", answered in part with the inference
paper's controls; (6) the cut B silence after 5:00 was a chunk rendered with no audio stream (fixed
in render.mjs).

**One example, start to finish:** a game of chess at the kitchen table. Someone at home (never
shown, never named: a hand, a sleeve) against a chatbot on a phone propped on the fruit bowl.

**Five fixed names** (voice and on-screen labels, never synonyms):
1. **the rulebook**: the rules the AI writes down as code (a code world model).
2. **the calculator**: the player that looks moves ahead using the rulebook (the planner, MCTS).
3. **the test**: quick random games replayed against the real rules, every move compared (the gate).
4. **the rare rule**: a rule that only long, well-played games ever reach.
5. **the path**: where good play actually goes (reach).
"World model" is the umbrella term (chapter 1), said as such; "the rulebook" is the written kind.

| # | Ch | EN line | Visual | Source |
|---|---|---|---|---|
| 1 | 0 | Someone at home just beat a chatbot at chess. | **Frame 0.** Kitchen board, phone on the fruit bowl, chatbot bubble "thinking…"; the hand (sleeve only) takes the chatbot's queen. | Anecdote (author). |
| 2 | 0 | Play one long enough and it will do something the rules don't allow. | The chatbot's moves drawn on the board: a bishop slides **through** a pawn, a captured knight reappears; each gets a red ✕ "illegal". | Kuo et al. 2023; SPIN-Bench ("illegal moves"). |
| 3 | 0 | It isn't calculating badly. It's playing on a board it imagines, and that board drifts away from the real one. | Phone bubble shows its own board; pieces drift out of step with the real one; the two boards overlaid, mismatched squares glowing. Analogy. | Same. |
| 4 | 0 | That imagined board has a name. It's a world model, and any AI that plans needs one. | Label "world model" on the bubble board. | CWM: "A code world model is the program a planner uses to simulate the environment". |
| 5 | 0 | So I tried the fix: the rules written down as a small program, all but one rare rule, plus something that calculates. It passed the standard test with a perfect score. | Notebook "the rulebook" + small robot "the calculator"; ghost boards flicker, ticks pile up, stamp **TEST PASSED · 100%**. | CWM: "passes the gate at **100% transition accuracy**". |
| 6 | 0 | And it still lost. Not because it failed a test. Because the test games almost never reach the one rule it was missing. | Glow crosses the board, one patch turns rose, the robot's king tips. | CWM thesis: "a coverage blind spot". |
| 7 | 0 | (title, no voice beyond the card) | Title card **It Passed Every Test. It Still Lost.** | — |
| 8 | 1 · What a world model is | A world model answers one question: if I do this, what happens next? | Chapter card. On the board: a move arrow → the next position appears. | Concept. |
| 9 | 1 | You have one. Before you move a piece, you play the reply in your head. | The hand hovers over a piece; a faint ghost of the reply plays above the board. | Concept. |
| 10 | 1 | An AI can get one in three ways. | Three empty tiles. | Concept. |
| 11 | 1 | It can learn it by watching, the way video models learn to predict the next frame of a world you can walk through. | Tile 1: a little world frame sliding to the next frame. Chip "e.g. Genie 3". | Genie 3 (description). |
| 12 | 1 | It can pick it up from move lists. A model trained only on Othello moves turned out to carry the board inside it. | Tile 2: a stream of moves, a faint board forming inside a head. Chip "Li et al. 2023". | arXiv:2210.13382. |
| 13 | 1 | But a chatbot picks up chess from everything it ever read, and that board comes out blurry. That's the chatbot at the kitchen table. | Tile 2 blurs; the illegal ✕ from row 2 flashes on it. | Rows 2–3. |
| 14 | 1 | Or it can write the rules down, as a small program. I'll call that the rulebook. It's the one you can check. | Tile 3: the notebook with exact lines. Chip "DeepMind · Code World Models (2025)". Tile 3 lights. | CWM: DeepMind paper. |
| 15 | 2 · A rulebook and a calculator | Here's how that works. The AI translates the rules into the rulebook. | Chapter card. The hand writes in the notebook: "legal moves", "what happens next", "who won". | CWM. |
| 16 | 2 | Then a separate player, the calculator, looks many moves ahead using it. | Robot draws a branching tree of arrows from the current position. | CWM (MCTS). |
| 17 | 2 | It works. I reproduced it: a small AI with a calculator beat a much bigger AI playing on its own. | Two mini scoreboards; rulebook+calculator wins. Cameo laptop on "reproduced". | CWM reproduction. |
| 18 | 2 | But before the calculator trusts the rulebook, someone has to check it. | Question mark over the notebook. | CWM. |
| 19 | 3 · The test | The check is simple. Play lots of games with random moves, and compare the rulebook with the real rules, move by move. | Chapter card. Ghost boards pair up (real / rulebook), random moves, each pair gets a tick. | CWM: the gate. |
| 20 | 3 | If every move matches, the rulebook passes. On small games where every rule was written down, that was enough. | Stamp **TEST PASSED**; shelf of small games with ticks. | CWM. |
| 21 | 3 | But the test only sees what its games reach. So which rules do random games almost never reach? | The ghost games' moves light up a region of the board; the rest stays dark. | CWM: "Sampling verification certifies your model where your samples land" (infer). |
| 22 | 4 · The rule quick tests don't see | Think about how games between people end. Between beginners, almost every game ends with a win, usually after a blunder. | Chapter card. Quick game collapses with a ✕ blunder; bar "beginners: few draws". | lichess analysis (description). |
| 23 | 4 | The better the players, the more games end in a draw. At the top, more than half of them. | Bar grows: "2600-rated players: ~60% draws". | jk_182 lichess analysis ("2600 players draw around 60%"). |
| 24 | 4 | So the rules about how a game ends without a winner barely touch a beginner's game, and decide a strong player's. | The rule lines in the notebook that cover "no winner" light up only over the strong-game bar. | Inference from 22–23 (hedged, illustrative). |
| 25 | 4 | Real chess is too big to test this cleanly, so I used a small chess game from that DeepMind paper: five by five, where you win by capturing the enemy general, and random moves end the game fast, like a beginner's game. | Board shrinks to 5×5 with general / infantry / cavalry glyphs. On screen, once: "My tests: 5×5 chess variant from the DeepMind paper (army5x5a)". Quick random games collapse early. | CWM: `army5x5a`. |
| 26 | 4 | I gave it one rule like chess's draw rules, for long games: if the moves run out with both generals standing, whoever has more pieces wins. | Counter hits the cap; side with more pieces gets a gold crown. | CWM: "rare rule". |
| 27 | 4 | Random games almost never get there. That rule decides about one in forty of them. In well-played games, about half. | Two bars: "random games · 2.5%" / "good games · roughly half". | CWM: 2.5% vs ~half. |
| 28 | 4 | Then I wrote a rulebook by hand with just that rule left out. | The crown line is struck out in the notebook. | CWM: rule-blind stand-in. |
| 29 | 4 | Here's the thing. Random games reach that rule so rarely that a whole batch of them can miss it. When they do, my rulebook is right on every single move. | Ghost games stop well above the cap, a rare one dips near it; stamp **TEST PASSED · 100%**. | CWM: gate law (1−rarity)^N; "passes the gate only when the rare rule happens to be absent from its sample". |
| 30 | 4 | Even on the positions it meets in real play, it was right almost every time. | Glow over the board; on screen "≥98% right where the calculator plays". | CWM: "≥98% accurate". |
| 31 | 4 | And it lost. Out of every hundred games, it won about nine fewer than a correct rulebook. When the AI wrote its own and missed the same rule, it lost by more. | Win-rate meter: "correct rulebook 0.495" vs "missing one rule (hand-written) 0.404"; footnote "same calculator, same budget · AI-written version lost by more". Cameo sceptical. `confident` | CWM table: 0.404 vs 0.495 (≈9 fewer per 100); synthesized 0.345. |
| 32 | 4 | So it didn't get the rules it was tested on wrong. It got right everything the tests showed it. The one it missed hardly ever shows up unless you play well. | The two regions: ticks in the shallow, glow in the deep; the rose patch at the floor. | CWM thesis. |
| 33 | 4 | So is every mistake in a rulebook a disaster waiting to happen? | Question card. | Bridge. |
| 34 | 5 · The mistake that costs nothing | Not at all. Now take a mistake no test can ever catch: a rulebook that's wrong about a corner of the board no game can reach. | Chapter card. A walled-off corner shaded rose. | reach. |
| 35 | 5 | No test can catch it, because no game ever goes there. And it costs nothing, because the calculator can't go there either. | Ghost games never enter; the glow avoids it. | reach. |
| 36 | 5 | To see that clearly, I used a little robot and a fence. | Robot on a plane, ring fence round a prize. | reach. |
| 37 | 5 | The rulebook got a whole area wrong, and the robot made the same move as the truth at every single step. | Two robots, model / truth, identical routes. | reach. |
| 38 | 5 | The worse mistake is the opposite one: a rulebook that doesn't know the fence is on the robot's route. That one did worse than moving at random. | Fence crosses the route; cost bar "1.116 · 1.0 = random". | reach: 1.116. |
| 39 | 5 | Same mistake, different place. If the fence has a gap right where the robot heads, not knowing about the fence costs almost nothing. Move that gap round the back, and it's worse than random again. | Gap front: "0.029"; gap back: "1.116". | being-wrong. |
| 40 | 5 | So the question is not "is the rulebook right?" It's "is it wrong anywhere the game actually goes?" | Two-line card. | reach. |
| 41 | 6 · Is it the model, or what it sees? | Which raises a better idea. If the AI sees the games where the rule matters, can it work out the rule itself? | Chapter card. Notebook with a blank line, a stack of long games next to it. | inference. |
| 42 | 6 | I showed it plenty of them, round after round. Six rounds later, the rulebook still didn't have the rule. It wrote down the rules I told it, not the ones I only showed it. | Six pages turn; line stays blank; stamps TOLD ✓ / SHOWN ✗. Cameo laughing. | CWM: six refinement rounds. |
| 43 | 6 | Then I tried a physical world: a cart on a rail, and a wall I never mentioned. The AI's job was to write the cart's rulebook. | Cart rolls, hits an unmentioned wall. | inference. |
| 44 | 6 | From a few bumps against it, it worked out walls like that almost every time. | Rulebook adds "wall at x"; counter "105 of 111" on screen only. | inference: 105/111 (cart + pendulum). |
| 45 | 6 | Then I made the wall a circle on a flat floor. It never got it. Not once. | Ring on a plane; counter "0 of 156" on screen only. `amazed` | inference: 0/156. |
| 46 | 6 | That sounds absurd. A circle. So is the model just not smart enough, or did it not see enough? | Big question card, two options: "smart enough?" / "seen enough?". `curious` | Author's open question. |
| 47 | 6 | It saw enough. A few lines of simple maths find the circle from the same bumps more often than not. Spread the bumps out until the maths gets it every time, and the AI still never does. | The bump points on the floor; a fitted circle snaps onto them; then the bumps spread round the ring: maths "20 of 20" ✓ vs AI "0 of 20" ✗. | inference: least-squares fit 12/20 on the same evidence; 20/20 at wider angular coverage vs synthesizer 0/20 at every dose. |
| 48 | 6 | And it can do the maths. Tell it where the circle is, and it works out the size exactly, twenty times out of twenty. | Centre marked; radius line sweeps out; "20 of 20". | inference: "infers it exactly in 20 of 20 seeds". |
| 49 | 6 | What it can't do is find where the circle is. Even told it's a circle, it never placed it. | The empty floor; the AI's guesses (a straight edge, a blob round the bump points) miss the ring; label "told: a circle · placed: never". | inference: form alone (centres withheld) 0/20; form + centres 20/20. |
| 50 | 6 | So a wall in one direction, it can work out. A shape in a place, you still have to write down. | Card: line ✓ / shape ✗. | inference: "Everything with a shape, you still have to specify." |
| 51 | — | (cut A) So what do you do with all this? | Bridge to verdict. | — |
| 51B | 7 · Or teach it the game? | (cut B) Which leaves one more way: skip the rulebook and teach the game to the AI itself. | Bridge + chapter card. | LWM. |
| 52B | 7 | You can keep training an AI on one narrow job until it predicts that world itself. In my test it was predicting what a computer terminal prints after each command. | Training pages; a small terminal: command → predicted output. | LWM. |
| 53B | 7 | Trained that way, it learned the job, and quietly forgot things it used to know. | Task meter "~0.36 → ~0.90"; general meter drops. | LWM (full fine-tuning). |
| 54B | 7 | Mixing in ten percent of ordinary text while it trained won back most of what it forgot. | Slider "10% ordinary text"; "~73% recovered". | LWM. |
| 55B | 7 | Teaching the game into the AI has a price too. How big depends on how you train it, and you have to measure it. | Card "Teaching it has a price. / Measure it." | LWM. |
| 56B | 7 | So what do you do with all this? | Bridge. | — |
| 57 | 8 · What I'd do | Three things. Test where it will actually be used: long, good games, not quick random ones. | Chapter card; recipe card item 1. | CWM. |
| 58 | 8 | Write the rule down. A wall it may work out. A shape in a place, it won't. | Item 2. | inference. |
| 59 | 8 | And when you find a mistake, ask whether anything ever goes there before you panic. | Item 3. | reach. |
| 60 | 8 | You can try the first one today: if an AI writes you a spreadsheet formula, try it on your real, messy data, not the three tidy rows it made up. | Kitchen again; the hand sets up a long game. | CWM (generalised as the article does). |
| 61 | 8 | Passing every test only tells you the tests were happy. It doesn't tell you where the game is won. | Kitchen board, glow on the decisive squares. Close. `confident` | CWM. |
| 62 | — | More at javieraguilar.ai | End-screen tail (15–20 s). | — |

## v0.4 changes (cold reads, 2026-11-27)
- Expert: the rare rule is *rare*, not invisible (a 40-game batch catches it about two times in three; 100% when the batch misses it); "no test could ever" belongs only to ch. 5 (walled off, provably). Ch. 4 now "quick tests almost never see it, and it costs you"; ch. 5 "no test can see it, and it costs nothing". Rows 5, 6, 21, 29, 32.
- Expert: random *real-chess* games are long; "quick, ends in a blunder" holds only in the 5×5 game, so the draws bridge talks about games between people (22) and the 5×5 is introduced as where random moves end fast (25).
- Expert: circle controls stated exactly (47: 12/20 on the same bumps, every sample when spread; 49: told the shape, never placed it). Learned-network line dropped (viewer lost it). Othello-GPT learned from move lists; Genie from watching video.
- Viewer: who wrote which rulebook (28, 31); the loss as "nine fewer wins per hundred"; reasons for the 5×5 game; fence chapter simplified (39); spoken counts become "almost every time" / "not once" with the numbers on screen; concrete everyday step (60). Viewer prefers cut A again.

## v0.4.1 change (author, 2026-11-28)
- Row 17: "beat the same AI playing on its own" → "beat a much bigger AI playing on its own" (author's correction; only line re-voiced).

## Must show
- Chess narration, the real experiment named once on screen as a 5×5 variant from the DeepMind paper.
- The chatbot's illegal moves drawn on the board in the cold open (author, 2026-11-27).
- Hook: the missing rule is invisible to testing; not "it didn't know the rules" (author, 2026-11-27).
- Draws rise with level as the bridge to the rare rule (author, 2026-11-27).
- Three ways to get a world model; the experiments as the differentiator (author, 2026-11-27).
- "Smart enough or seen enough?" answered with the circle-fit and radius controls (author, 2026-11-27).
- Cold open with the kitchen anecdote; the person at home never shown or named (minor).
- Two cuts: with and without the forgetting chapter.

## Cameos (author avatar)
- Row 17 laptop ("reproduced"); row 31 sceptical ("lost"); row 42 laughing ("still didn't").

## Word count
Cut A ≈ 1,450 words → ~8:20 at the Kokoro draft pace, plus chapter cards (~9 min). Cut B ≈ +110.
