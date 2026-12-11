# Fact-check: «Sometimes the Small Model Is Cheaper. But What Decides It?» (reel, EN, script v8c)

Source: `src/content/blog/en/sometimes-the-small-model-is-cheaper.md` (personal-website, branch of the article).
Board data: `data/connect4-game2.json` (copy of `code-world-models/results/claude_cost_per_win/scored/replays/connect4_cwm_vs_opus_medium.json`, entry `index: 1`, plus Opus's per-move costs from the run used for the article GIF).
Score data: `data/connect4-series.json` (the 30 games' `winner` field, in order, from `code-world-models/results/claude_cost_per_win/scored/pairings/connect4__cwm-haiku-medium__vs__direct-opus-medium-v2c__s1000000/games.json`; the replay file lacks games 8, 13 and 22, so it is not used for the score). Checked by the test `C4Game: the score ticks the 30 games in their real order`.

| Claim | Where | Article sentence / data |
|---|---|---|
| Claude's smallest AI against one of its biggest, at Connect Four | Line 1; tiny teal robot vs giant amber robot; the board | "Claude Haiku 5.5, Anthropic's smallest current model" / "Here is one real game from the run, the world-model player against Opus" |
| The small one didn't even play | Line 1 | "A classical search algorithm then played on that program without calling any model." (linkedinSummary) |
| The game shown is a real one, replayed move by move | The board (scenes hook, opus, search, end) | Figure caption: "Game 2 of the 30 the world-model player played directly against Opus 5.5, rebuilt from the run's logs" |
| The running score ticks the real series: 9–10 after game 19 (Opus ahead), six wins in a row in games 20–25, 17–12 with 1 draw | THE SCORE, top centre (scenes 1–5) | games.json `winner` in order: L W L W L L L W L W W L W W W W L L L W W W W W W L W W L D |
| Opus, the big one, thinks hard about every single move | Line 2; the giant leans over the board | "Sonnet 5.5 (high effort) and Opus 5.5 (medium) choose every move" |
| Haiku reads the rules once and writes them down as a short program | Line 3; rules page → Haiku → sheet | "… writes Connect Four in Python from the rules text." / "you ask it once to write the game in Python" |
| The program covers legal moves, what each move does, who has won | Sheet lines | "(legal moves, what each move does, who has won)" |
| It hands them to a plain search program that tries hundreds of futures before each move | Line 4; Haiku plugs its own chip into the sheet; fan of future boards | "Monte Carlo Tree Search (MCTS), a search algorithm that tries many continuations and picks the best, plays on that program." / "MCTS with 400 simulations per move plays on them." |
| Haiku's side wins this game with a diagonal | End of the game; teal diagonal lit | Alt text: "Haiku's rules plus MCTS (teal) win in 18 moves with a diagonal four." |
| 30 games: the small one's team 17, the big one 12 (1 draw) | Line 5; scoreboard | "Over the 30 games it beat Opus 17–12 with one draw" |
| The small AI only has to get the rules right | Line 6; ticks on the sheet | "The strength comes from the search; Haiku only had to translate the rules correctly." |
| As a bonus, each of its wins cost thousands of times less | Line 7; "+ bonus", receipts per win, "thousands of times cheaper per win" | "an exact copy of the game, thousands of times cheaper per win" / "more than 3,000 times cheaper per win than Sonnet and Opus" |
| It works when every rule can be written down, like this game's | Line 8; verdict card | "What decides it: Whether the rules can be written down completely" / table: "Connect Four – Complete, short, in the prompt" |
| Before putting the biggest AI on every step, ask whether the rules could be written down once | Line 8 | "Before paying a model for every step of a repetitive decision, ask whether the decision has rules you could write down." |
| "Rules you can write down → small AI + search" | Verdict card | "If it does, a small model writing them once plus ordinary search can be thousands of times cheaper" |

Illustrative, not data: the robots' sizes (the big/small contrast, not a measure of the models), the giant's lean and stunned recoil, the pace of the score (one game per tick, not real time), the rules text on the page (a plain paraphrase of Connect Four's rules), the faint "future" boards (positions invented for the picture), the receipts' lengths (not to scale: the real ratio is in the thousands; no dollar figures shown), and the small board in the trick scene replaying game 2 at speed.
