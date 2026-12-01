# How machines play chess (reel, vertical) — script v0.4

v0.4: row 14 says "in up to 20% of the games" (an illegal move forfeits the game, so 6/30 and 5/30 games = 20% and 17%) instead of "five or six times in thirty games".

Kind: **concept** (history + one line of my own experiment as the fix). Target ~70 s.
Sources: `personal-website/src/content/blog/en/verified-world-model-still-loses.md` (the fix) and the
reproduction's results (tic-tac-toe and Connect Four, 30 games each, small model + search vs gpt-5.4
playing directly; memory historico/2026-06-24-cwm-mvp-tictactoe-connect4.md, repo docs/EXPERIMENTS.md), Kuo et al. 2023 (chatbots' illegal moves), Deep Blue (IBM, 1997), AlphaZero (Silver et
al., 2017/2018).

Fixed names: **the chatbot** (the phone), **Deep Blue**, **AlphaZero**, **the rules written down**,
**something that calculates**.

Setting: the kitchen table from the long video ("It Passed Every Test. It Still Lost."): board, phone on
the fruit bowl. A hand and a sleeve only (the person at home is a minor: never a face, never a name).

| # | Narration (EN) | On screen |
|---|---|---|
| 1 | In 1997, a computer beat the world chess champion. | Cold open (frame 0): the phone slides a bishop straight through a pawn; a huge red ✕ on the square; a hand on the table shakes with laughter. |
| 2 | So why do chatbots still break the rules of chess? | A second ✕ (a knight lands on an impossible square). |
| 3 | Because there's more than one way for a machine to play. | Three seats round the board light up: a 1997 cabinet, a robot facing a mirror copy of itself, the phone with a "?". |
| 4 | Deep Blue was handed the rules by people, and checked millions of moves before each one. | The cabinet; "1997 · Deep Blue"; a move tree fans out from the board; "200 million positions a second" (not spoken). |
| 5 | AlphaZero got only the rules, played itself for a few hours, and beat the strongest chess program of the day. | The robot plays its mirror copy; game counter spinning; clock "≈4 hours"; crown over a "Stockfish" box. "2017 · AlphaZero". |
| 6 | The chatbot did neither. | The phone alone at its seat. |
| 7 | It has read millions of games, but never really played one. | Game scores and books pour into the phone. |
| 8 | So the board in its head is blurry, and a bishop can slip through a pawn. | Thought bubble: fuzzy board; the bishop ghosts through the pawn; ✕. |
| 9 | The fix doesn't retrain it at all. | A sheet of paper and a small calculator robot are set next to the phone. |
| 10 | It's a trick from DeepMind: give the chatbot the rules, and it writes them out as a small program. | The sheet fills with ticked rules; small credit "idea: Google DeepMind, 2025". |
| 11 | Then a calculator tries moves ahead with that program, a bit like Deep Blue, only smaller. | The calculator robot: a small look-ahead tree fans out from the board. |
| 12 | Chess is huge, so I tried it on tic-tac-toe and Connect Four. | The board shrinks into a 3×3 grid and a Connect Four rack, same table. |
| 13 | A small chatbot set up like this beat a much bigger one playing on its own. | A small phone with its sheet and calculator vs a big phone; the small one wins game after game; crown. |
| 14 | The small one never made an illegal move. The big one did, in up to 20% of the games. | Two tallies of ✕: the small phone's stays empty ("0"); the big phone's fills, "up to 20% of games" ("tic-tac-toe, 30 games"). |
| 15 | Reading about a game isn't knowing it. Give it every rule, written down, and a way to think ahead, and it plays. | The three seats again, the phone now with its sheet; all three lit. |
| 16 | More at javieraguilar.ai. | Outro card. |

Must show: the illegal move with a ✕ on frame 0; the three ways; "read, never played"; the fix on the same
table (sheet + calculator next to the phone); the small chatbot beating the big one, with an empty ✕ tally next to the big one's "up to 20% of games".
