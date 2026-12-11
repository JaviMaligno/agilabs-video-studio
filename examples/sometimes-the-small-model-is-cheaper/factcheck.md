# Fact-check: «Sometimes the Small Model Is Cheaper. But What Decides It?» (reel, EN, script v9)

Source: `src/content/blog/en/sometimes-the-small-model-is-cheaper.md` (personal-website, branch of the article).
Board data: `data/connect4-game2.json` (copy of `code-world-models/results/claude_cost_per_win/scored/replays/connect4_cwm_vs_opus_medium.json`, entry `index: 1`).
Series data: `data/connect4-series.json` (the 30 games' `winner` field, in order, from `code-world-models/results/claude_cost_per_win/scored/pairings/connect4__cwm-haiku-medium__vs__direct-opus-medium-v2c__s1000000/games.json`; the replay file lacks games 8, 13 and 22, so it is not used for the series). Checked by the test `C4Game: the WINS counters only move when a game is won; the card runs the real series`.

| Claim | Where | Article sentence / data |
|---|---|---|
| Claude's smallest AI beat one of its biggest | Line 1; Haiku (teal) vs Opus (amber) | "Claude Haiku 5.5, Anthropic's smallest current model" / "Over the 30 games it beat Opus 17–12 with one draw" |
| Without playing a single move | Line 1 | "A classical search algorithm then played on that program without calling any model." (linkedinSummary) |
| The game shown is a real one, replayed move by move | The board (scenes 1, 2, 4, 5) | Figure caption: "Game 2 of the 30 the world-model player played directly against Opus 5.5, rebuilt from the run's logs" |
| WINS counters at 0 – 0, then 1 – 0 when game 2's diagonal lights up | Counters under the robots | Game 2 (index 1) winner A = Haiku's side; alt text: "Haiku's rules plus MCTS (teal) win in 18 moves with a diagonal four." |
| Opus, the big one, thinks hard about every move | Line 2; Opus leans over the board | "Sonnet 5.5 (high effort) and Opus 5.5 (medium) choose every move" |
| Haiku reads the rules once and turns them into a little program | Line 3; rules page → Haiku → sheet | "… writes Connect Four in Python from the rules text." / "you ask it once to write the game in Python" |
| The program covers legal moves, what each move does, who has won | Sheet lines | "(legal moves, what each move does, who has won)" |
| Haiku's program plays with a simple search that tries hundreds of futures before each move; no AI inside | Line 4; Haiku plugs its own chip into the sheet; fan of future boards | "Monte Carlo Tree Search (MCTS), a search algorithm that tries many continuations and picks the best, plays on that program." / "MCTS with 400 simulations per move plays on them." / "after that, every game is CPU." |
| Thirty games; Opus was ahead; then six wins in a row; seventeen to twelve | Line 5; series card, one pip per finished game | games.json `winner` in order: L W L W L L L W L W W L W W W W L L L W W W W W W L W W L D → 9–10 after game 19, games 20–25 all won, 17–12 with 1 draw |
| The small AI only needed the rules right | Line 6; ticks on the sheet | "The strength comes from the search; Haiku only had to translate the rules correctly." |
| Every win cost thousands of times less | Line 7; "+ bonus", receipts per win, "thousands of times cheaper per win" | "an exact copy of the game, thousands of times cheaper per win" / "more than 3,000 times cheaper per win than Sonnet and Opus" |
| If every rule can be written down, you may not need the biggest AI; just the rules, written once | Line 8; verdict card | "What decides it: Whether the rules can be written down completely" / "If it does, a small model writing them once plus ordinary search can be thousands of times cheaper" |
| "Rules you can write down → small AI + search" | Verdict card | same |

Illustrative, not data: Opus's lean and stunned face, the pace of the series card (one game per beat, not real time), the rules text on the page (a plain paraphrase of Connect Four's rules), the faint "future" boards (positions invented for the picture), the receipts' lengths (not to scale: the real ratio is in the thousands; no dollar figures shown), and the small board in the trick scene replaying game 2 at speed.
