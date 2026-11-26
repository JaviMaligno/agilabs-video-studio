# It Passed Every Test. It Still Lost. — long YouTube video (EN) · script v0.2 (after cold reads)

Concept video, landscape 1920x1080, chapters. Sources (javieraguilar.ai, all on `main`):
- CWM: `verified-world-model-still-loses` (2026-07-19), preprint arXiv:2607.14169
- reach: `the-bug-nobody-can-reach` (2026-09-17) + `being-wrong-can-be-free` (2026-09-15), arXiv:2608.28541
- inference: `infer-the-rule-in-one-dimension` (2026-08-30), arXiv:2608.17956
- forgetting (cut B only): `forgetting-you-dont-measure` (2026-07-06)

**Two cuts.** Cut A = without chapter 6. Cut B = with chapter 6 («Or teach it the game?»), the
forgetting chapter. Everything else is identical. The author picks after watching both.

**One example, start to finish:** a game of chess at the kitchen table. Someone at home (never
shown, never named: a hand, a sleeve) against a chatbot on a phone propped on the fruit bowl.
The real experiments enter as "in my tests…" lines; their numbers are never transferred to the
kitchen game.

**Five fixed names** (voice and on-screen labels, never synonyms):
1. **the rulebook**: the rules the AI writes down as code (the article's "world model").
2. **the calculator**: the player that looks moves ahead using the rulebook (the planner, MCTS).
3. **the test**: quick random games replayed against the real rules, every move compared (the gate).
4. **the rare rule**: a rule that only long, well-played games ever reach.
5. **the path**: where good play actually goes (reach).

Recurring visual language (bespoke, one board for the whole video): a wooden chessboard seen
from above on the kitchen table; the rulebook as a small notebook beside it; the calculator as a
little robot with a pencil drawing branching arrows over the board; the test as a stack of
small ghost boards that flicker through quick games with a green tick each; the path as a warm
glow over the squares good play visits; a rulebook mistake as a rose-tinted patch.

| # | Ch | EN line | Visual | Source sentence |
|---|---|---|---|---|
| 1 | 0 | Someone at home just beat a chatbot at chess. | **Cold open, frame 0.** Board on the kitchen table, phone against the fruit bowl, chatbot bubble "thinking…"; a hand (sleeve only) takes the chatbot's queen. | Author's anecdote (conversation 2026-11-26). |
| 2 | 0 | Chatbots are not built to keep a board in their head. | The phone's bubble shows a fuzzy, half-drawn board; pieces drift. **Analogy.** | General explanation, framed as a picture (no claim measured in the articles). |
| 3 | 0 | So the obvious fix is to hand the AI the rules, and let something else calculate the moves. | Notebook "the rulebook" slides in beside the board; a small robot "the calculator" draws arrows over it. | CWM: "you ask it to **write the game's rules as a Python program** […] Then a classical planner […] plays *against that synthesized program*." |
| 4 | 0 | I did that, and left out one rule, the way a real description forgets one. It passed every test I gave it. | A stack of ghost boards flicker; green ticks pile up; stamp **TEST PASSED · 100%**. `curious` | CWM: "passes the gate at **100% transition accuracy**". |
| 5 | 0 | And it still lost. | The glow crosses the board, one patch turns rose, the robot's king tips over. `amazed` | CWM: "and yet **loses systematically at play**". |
| 6 | 0 | This video is about why. And about the strange part: some mistakes cost nothing at all. | Title card **It Passed Every Test. It Still Lost.** | the-bug: "A model of the world can be flatly wrong about a whole region, pass every test you can write, and cost you exactly nothing". |
| 7 | 1 | **1 · A rulebook and a calculator.** The idea comes from a DeepMind paper. | Chapter card. Paper chip "DeepMind · Code World Models (2025)". | CWM: "The paradigm I was poking at comes from DeepMind's *Code World Models for General Game Playing*". |
| 8 | 1 | Instead of asking the AI to play, you ask it to write the rules of the game as a small program. | The phone turns into a hand writing in the notebook: "legal moves", "what happens next", "who won". | CWM: "a "world model" with functions for legal moves, transitions, and outcomes". |
| 9 | 1 | That program is the rulebook. Researchers call it a world model. | Label "the rulebook = world model" (once). | CWM: same. |
| 10 | 1 | Then a separate player, the calculator, looks many moves ahead using that rulebook. | Robot draws a branching tree of arrows from the current position. | CWM: "classical search does the looking-ahead". |
| 11 | 1 | The AI translates. The calculator thinks ahead. | Split: notebook ← AI / tree ← robot. | CWM: "the LLM does translation (rules → code), classical search does the looking-ahead". |
| 12 | 1 | It works. I reproduced it: a small AI with a calculator beat the same AI playing on its own. | Two mini scoreboards; the rulebook+calculator side wins. | CWM: "on known games a small model + MCTS beats the same model used as a direct policy by wide margins. I reproduced that." |
| 13 | 1 | But one step bothered me. Before the calculator trusts the rulebook, someone has to check it. | A question mark hovers over the notebook. | CWM: "But one step bothered me: **the verification step.**" |
| 14 | 2 | **2 · The test.** The check is simple. | Chapter card. | — |
| 15 | 2 | Play quick games with random moves, and compare the rulebook with the real rules, move by move. | Ghost boards pair up (real / rulebook), random moves, each pair gets a tick. | CWM: "100% transition accuracy on a batch of random play-throughs — predicted next-state, legal moves, outcome, all matching the true game." |
| 16 | 2 | If every move matches, the rulebook passes. | Stamp **TEST PASSED**. | CWM: "Pass that and you "pass the gate."" |
| 17 | 2 | And on small games where every rule was written down, that was enough. Passing meant right. | Small shelf: tic-tac-toe, a mini chess, a third small game, all with ticks. | CWM: "on small, fully-specified games, the gate *is* enough. Tic-tac-toe, a generalized-chess variant […], Trike". |
| 18 | 2 | So I asked a sharper question: when can a test like this be fooled? | The tick on the stamp wobbles. `curious` | CWM: "So the interesting question becomes: **when can the gate be fooled?**" |
| 19 | 2 | You need a rule that random games almost never reach, but good games reach all the time. | Two paths drawn on the board: a scribble that stops early, a long confident line. | CWM: "you need a rule that random play almost never triggers but competent play reliably seeks out." |
| 20 | 3 | **3 · The rare rule.** Chess has rules like that. | Chapter card. | — |
| 21 | 3 | Chess has rules that only matter deep into a long game, like the fifty-move draw. | **Two kings circling** a near-empty board, a counter ticking 47, 48, 49, 50 → "draw". Label "only deep into a long game". | FIDE rule (general chess knowledge; link in description). |
| 22 | 3 | My tests used a small chess game from that DeepMind paper, five by five, where you win by capturing the enemy general. | Board shrinks to 5×5 with general / infantry / cavalry pieces drawn as chess-like figures; the general wears a crown. On screen: "My tests: a 5×5 chess game from the DeepMind paper (army5x5a)". | Illustration of CWM: "only about 3% of random games reach the cap; the rest end earlier, by blunder". |
| 23 | 3 | A game of random moves almost never gets deep. Someone gives their general away early, and it's over. | A random game on a ghost board: a general wanders into capture at move 12, ✕. | Illustration of CWM: "Under *competent* play it decides roughly half of all games, because good play survives to the cap." |
| 24 | 3 | Two good players keep their generals alive, deep into long endgames. | The long line runs down the move counter to the cap. | CWM: "I took a small generalized-chess game *from that same DeepMind paper* (`army5x5a` […] a 5×5 board with general, infantry, and cavalry pieces […]) and added one rule". |
| 25 | 3 | So I added one rule for long games: if the moves run out with both generals standing, whoever has more pieces wins. | Counter hits the cap; the side with more pieces gets a gold crown. | CWM: "if the game reaches a long move cap with both generals still alive, the player with more material wins instead of drawing." |
| 26 | 3 | In random games, that rule decides about one game in forty. In good games, about half. | Two bars: "random games · 2.5%" / "good games · roughly half". | CWM: "Under *random* play, that rule decides the game about 2.5% of the time […] Under *competent* play it decides roughly half of all games". |
| 27 | 3 | Then I wrote a rulebook with just that rule left out. | The crown line is struck out in the notebook. | CWM: "Now omit that rule from the spec and synthesize a world model." |
| 28 | 3 | It passed the test with every move right. | Stamp **TEST PASSED · 100%**. | CWM: "passes the gate at **100% transition accuracy**". |
| 29 | 3 | Even on the positions the calculator actually plays, it was right at least ninety-eight percent of the time. | Glow over the board; "≥98% right where the calculator plays". Small label under the 100% stamp: "on random games". | CWM: "is **≥98% accurate** on the exact distribution of states the planner visits". |
| 30 | 3 | And it lost. It won about four games in ten, where a correct rulebook won half. When the AI wrote it, it lost by more. | Win-rate meter: "correct rulebook 0.495" vs "missing one rule 0.404"; footnote "same calculator, same budget · AI-written version lost by more". `confident` | CWM: "win rate 0.404 vs 0.495 for a calibrated fair baseline […] non-overlapping 95% confidence intervals"; "cleanly and reproducibly". |
| 31 | 3 | The few positions it got wrong were exactly the ones that decide the game. | The glow reaches the floor of the counter; the rose patch lights up exactly there. | CWM: "The handful of states it gets wrong are exactly the ones that decide games." |
| 32 | 3 | The test only ever looked where random games go. The calculator plays somewhere else. | Two regions: ticks in the shallow, glow in the deep. | CWM: "It certifies the model exactly where your samples land, and competent behaviour systematically lands somewhere else". |
| 33 | 3 | So is every rulebook mistake a disaster waiting to happen? | Question card. `skeptical` | Bridge. |
| 34 | 4 | **4 · The mistake that costs nothing.** Not at all. | Chapter card. | — |
| 35 | 4 | Suppose the rulebook is wrong about a corner of the board that is walled off, where no piece can ever get in. | A sealed corner of the board shaded rose. | the-bug: "the model marks a whole sealed-off area as forbidden when only its rim is". |
| 36 | 4 | No test can catch it, because no game can ever get there. | Ghost boards' moves never enter the corner. | the-bug: "**No test can catch it.** […] There is a proof." |
| 37 | 4 | And it costs nothing, because the calculator can't go there either. | The glow avoids the corner; same moves as the true rulebook, side by side. | the-bug: "the planner trusting it takes the same action at every step as one holding the truth." |
| 38 | 4 | The cleanest test of this I ran wasn't chess. It was a little robot and a fence. | Inset: robot on a plane, a ring fence around a prize. | the-bug: "A small robot on a plane. […] a fence around a high-value spot". |
| 39 | 4 | The rulebook got the whole fenced-off area wrong, and the robot made the same move as the truth, at every single step. | Two robots, model / truth, tracing identical routes. | the-bug: "Same result, same route, decision for decision." |
| 40 | 4 | Then I tried a worse mistake: a rulebook that doesn't know the fence exists, with the fence right on the robot's way. | The fence now crosses the robot's route; the rulebook doesn't know it exists. | the-bug: "a model that does not know the fence exists at all, with the fence sitting on the route." |
| 41 | 4 | That one did worse than moving at random, because it promised a way through that wasn't there. | Cost scale "0 = as good as the truth · 1.0 = acting at random"; bar at "1.116". `amazed` | the-bug: "That one costs 1.116 on a scale where 1.0 means you might as well have acted at random — the model actively promises a way through that is not there." |
| 42 | 4 | Then I opened a gap in the fence. In front of the robot, the cost almost vanished. Round the back, it was as bad as ever. | Gap in front: bar drops to "0.029"; same gap round the back: back to "1.116". Label "same rulebook, same mistake". | the-bug: "Open a gap in the fence in front of the robot […] costs 0.029. Put the same gap round the back, where no route goes, and it is 1.116 again." |
| 43 | 4 | Same mistake both times. So the question is not "is the rulebook right?" It's "is it wrong anywhere the game actually goes?" | Two-line card. | being-wrong: "the safety question is never "is the model right?" but "does the place where it is wrong intersect the operative reach of whatever is planning against it?"" |
| 44 | 4 | Which raises a better idea. If the AI sees the games where the rule matters, can it work out the rule itself? | Bridge: the notebook with a blank line, a stack of long games next to it. `curious` | Bridge to ch. 5. |
| 45 | 5 | **5 · Can it guess the missing rule?** First I showed it examples. | Chapter card. Long games with the crown rule fed into the notebook. | CWM: "Can you *repair* the gap by feeding the model examples of the rule? I tried". |
| 46 | 5 | Plenty of them, round after round. Six rounds later, the rulebook still didn't have the rule. | Six pages turn; the line stays blank. | CWM: "after six refinement passes the model still hasn't encoded it". |
| 47 | 5 | It wrote down the rules I told it. It didn't work out the ones I only showed it. | Two stamps: TOLD ✓ / SHOWN ✗. | CWM: "the model faithfully encodes rules it is *told*, and does not reliably infer rules it is only *shown*." |
| 48 | 5 | Then I moved to a physical world: a cart on a rail, and a wall I didn't mention. | Cart rolls on a rail, hits an unmentioned wall. | infer: "a cart on a track […] a wall at some position that stops the cart dead […] simply **omits the wall clause**." |
| 49 | 5 | From a few bumps against it, it worked out walls like that 105 times out of 111. | Rulebook adds "wall at x"; counter "105 of 111". | infer: "It did that in 105 of 111 attempts". |
| 50 | 5 | Then I made the wall a circle on a flat floor. A shape, not a line. It never got it. Not once in 156 tries. | Wall becomes a ring on a plane; counter "0 of 156". `amazed` | infer: "Then I gave the rule one more dimension: a circular region instead of a threshold in one variable. Repair collapsed to 0 of 156." |
| 51 | 5 | A wall on a line, it usually works out. A game rule, or anything with a shape, you still have to write down. | Card: line ✓ / shape ✗. | infer: "'it'll figure it out from the data' is a bet you can only make in one dimension. Anything with a shape, you still have to specify." |
| 52 | 5 | *(cut A)* So what do you do with all this? | Bridge to verdict. | — |
| 52B | 5 | *(cut B)* Which leaves one more way: skip the rulebook and teach the game to the AI itself. | Bridge to ch. 6. | — |
| 53B | 6 | **6 · Or teach it the game?** You can keep training an AI on one narrow job until it predicts that world itself. | Chapter card. The phone's bubble fills with a stack of training pages. | forgetting: "turns an LLM into a *world model* […] by taking a finished, general-purpose model and training it further". |
| 54B | 6 | In my test it wasn't chess. It was predicting what a computer terminal prints after each command. | A small terminal: command → predicted output. | forgetting: "generated a narrow "terminal simulator" dataset (real shell commands and their real outputs), and continually pre-trained the model to predict those outputs". |
| 55B | 6 | Trained the heavy way, it learned the job. And it quietly forgot things it used to know. | Task meter "~0.36 → ~0.90"; general-knowledge meter drops. | forgetting: "exact-match on held-out outputs jumps from ~0.36 to ~0.90) — and it forgets. General accuracy drops across the board". |
| 56B | 6 | Mixing in ten percent of ordinary text while it trained won back most of what it forgot. | Slider "10% ordinary text"; the drop mostly refills: "~73% recovered". | forgetting: "Ten percent replay recovers about 73% of the average forgetting […] at **no cost to the new task**". |
| 57B | 6 | Teaching the game into the AI has a price too. How big depends on how you train it, and you have to measure it. | Card. | forgetting title: "The Forgetting You Don't Measure". |
| 58B | 6 | So what do you do with all this? | Bridge to verdict. | — |
| 59 | 7 | **7 · What I'd do.** Three things, built one by one. | Chapter card; recipe card builds item by item. | — |
| 60 | 7 | Test where it will actually be used: long, good games, not quick random ones. | Item 1. | CWM: "measure adequacy **on the distribution it will actually be used on**, not on a convenient random one." |
| 61 | 7 | Write the rule down. Don't hope the AI works it out. | Item 2. | CWM: "when correctness depends on a rule, put the rule in the spec — don't hope the system infers it." |
| 62 | 7 | And when you find a mistake, ask whether anything ever goes there before you panic. | Item 3. | the-bug: "Whether a plan crosses your model's error decides what it costs you." |
| 63 | 7 | You can try the first one today: next time an AI writes something for you, test it on how you'll really use it. | The kitchen again; the hand sets up a long game. | CWM: same as 60 (generalised, as the article does: "or, honestly, any model used for planning or decisions"). |
| 64 | 7 | Passing every test only tells you the tests were happy. It doesn't tell you where the game is won. | Back to the kitchen board, glow on the decisive squares. Close. `confident` | CWM: "A passing test suite […] is a *result-check with a coverage blind spot*." |
| 65 | — | More at javieraguilar.ai | End-screen tail (15–20 s): kitchen board dimmed, avatar points to the free upper-right; site and credits in a low band. | — |

## Must show
- Chess narration, with the real experiment named once on screen as a 5×5 variant from the DeepMind paper (author, 2026-11-26).
- Title and hook announce something a generic world-models explainer doesn't, without giving the answer away.
- Cold open with the kitchen anecdote; the person at home never shown or named (minor).
- Two cuts: with and without the forgetting chapter (author, 2026-11-26).

## Cameos (author avatar)
- Row 12 *role* ("I reproduced it"): avatar beside the scoreboards.
- Row 30 *reaction* skeptical/amazed at the meter.
- Row 46 *self-deprecating* (laughing) as the sixth page stays blank.

## Word count
Cut A ≈ 1,150 words spoken (rows 1–52, 59–65) → ~6:20 at 2.9 w/s plus chapter cards (~7 min).
Cut B ≈ 1,270 words (adds 52B–58B, drops 52) → ~7:40.

## v0.2 changes (cold reads, 2026-11-26)
- Expert: hook no longer implies that complete rules lose (rows 3-4); real-chess 50-move analogy inverted in real chess, so the mechanism is told on the 5×5 game (rows 21-25), chess stays as the look and the kitchen frame; walled-off corner (35-37); two different mistakes in the robot test separated (40-42); "usually" for 105/111 and the game-rule/shape split (48-51); full fine-tuning condition in ch. 6; meter labels name the hand-written stand-in and note the AI-written version lost by more.
- Viewer: rule confusion fixed (one rule, said once); decimals off the voice ("four games in ten"); bridges before the robot and the cart; "Trike" dropped; viewer and expert both prefer cut A (ch. 6 opens a second story). Both cuts are built anyway, at the author's request.
