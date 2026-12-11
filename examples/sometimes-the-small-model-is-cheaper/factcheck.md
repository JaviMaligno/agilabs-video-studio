# Fact-check: «Sometimes the Small Model Is Cheaper. But What Decides It?» (reel, EN)

Source: `src/content/blog/en/sometimes-the-small-model-is-cheaper.md` (personal-website, branch of the article).
Board data: `data/connect4-game2.json` (copy of `code-world-models/results/claude_cost_per_win/scored/replays/connect4_cwm_vs_opus_medium.json`, entry `index: 1`, plus Opus's per-move costs from the run used for the article GIF).

| Claim | Where | Article sentence |
|---|---|---|
| Connect Four game between two AIs; Opus pays, Haiku's side doesn't | Line 1; the board and the two bills | "Here is one real game from the run, the world-model player against Opus" / alt text: "Opus's bill climbs to $0.18 over its 9 moves; the world-model side stays at $0." |
| The game shown is a real one, replayed move by move | The board (scenes hook, opus, search, end) | Figure caption: "Game 2 of the 30 the world-model player played directly against Opus 5.5, rebuilt from the run's logs" |
| Opus chooses every move and pays per move | Line 2; coin per amber disc; bill ticking | "Sonnet 5.5 (high effort) and Opus 5.5 (medium) choose every move" / "A model that plays directly pays for a call on every move." |
| Opus's bill after each of its moves ($0.003 … $0.18) | Opus's bill on screen | Per-move costs of game 2 from the run (data file); alt text: "Opus's bill climbs to $0.18 over its 9 moves" |
| Haiku is the small, cheap one; it doesn't play; it reads the rules and writes a short program once | Line 3; rules page → Haiku → sheet | "Claude Haiku 5.5, Anthropic's smallest current model, … writes Connect Four in Python from the rules text." / "you ask it once to write the game in Python" |
| The program covers legal moves, what each move does, who has won | Sheet lines | "(legal moves, what each move does, who has won)" |
| "$0.003, once" | Sticker on the sheet | "Writing the rules cost about \$0.003 per version" / "A model that writes the rules pays once" |
| A search program plays on Haiku's rules, trying hundreds of futures per move | Line 4; chip, fan of future boards | "Monte Carlo Tree Search (MCTS), a search algorithm that tries many continuations and picks the best, plays on that program." / "MCTS with 400 simulations per move plays on them." |
| No AI, no bill (while playing) | Line 4; Haiku's bill stays $0 | "after that, every game is CPU." / "A classical search algorithm then played on that program without calling any model." (linkedinSummary) |
| Haiku's side wins this game with a diagonal | End of the game; teal diagonal lit | Alt text: "Haiku's rules plus MCTS (teal) win in 18 moves with a diagonal four." |
| 30 games: Haiku's side 17, Opus 12, 1 draw | Line 5; scoreboard | "Over the 30 games it beat Opus 17–12 with one draw" |
| Each of its wins cost thousands of times less | Line 6; "thousands of times cheaper per win" | "an exact copy of the game, thousands of times cheaper per win" / "more than 3,000 times cheaper per win than Sonnet and Opus" |
| The cheap AI only has to get the rules right | Line 7; ticks on the sheet | "The strength comes from the search; Haiku only had to translate the rules correctly." |
| It works when every rule can be written down, like this game's | Line 8; verdict card | "What decides it: Whether the rules can be written down completely" / table: "Connect Four – Complete, short, in the prompt" |
| Before paying a big AI for every step, ask whether the rules could be written down once | Line 8 | "Before paying a model for every step of a repetitive decision, ask whether the decision has rules you could write down." |
| "Rules you can write down → small AI + search" | Verdict card | "If it does, a small model writing them once plus ordinary search can be thousands of times cheaper" |

Illustrative, not data: the rules text on the page (a plain paraphrase of Connect Four's rules), the coin per amber disc, the faint "future" boards (positions invented for the picture), the receipts' lengths (not to scale: the real ratio is in the thousands), and the small board in the last scene replaying game 2 at speed.
