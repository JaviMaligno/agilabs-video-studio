# Credits: real images (public/real/)

Each image carries a short source line on screen where it appears (the card's credit strip).
Pages are rendered from the arXiv PDFs with `pdftoppm -r 300` (2550x3300); the crops, highlights,
rings and highlights are drawn in code (`src/reals.ts`), not baked into the files.

| File | What | Source | Author | Licence | Where in the video |
|---|---|---|---|---|---|
| `public/real/chatbot-illegal-move.png` | A real chat: Mistral Small 4 on duck.ai, asked after 29. Rxe4+ to draw the board and move; it draws a wrong board and answers the illegal "Kd7" (its own knight is on d7). Copied from reel 47 (`how-machines-play-chess`) | Own capture, November 2026 | Javier Aguilar | Own work | Row 2 (`illegal`, after "allow", "Kd7" highlighted) and row 3 (`drift`, zoomed onto its board: "what it thinks") |
| `public/real/real-position.png` (+ `real-position.fen`) | The true position after 29. Rxe4+ in that game (FEN `r2rk3/1b1n4/6Np/2p4Q/1p2R3/7P/PP3PP1/3R2K1 b - - 0 29`). Copied from reel 47 | Own diagram of the game | Javier Aguilar | Own work | Row 3 (`drift`, "the real board", on "real"; the ring on its bishop on b7 is ours) |
| `public/real/li2023-p1.png` | First page of "Emergent World Representations: Exploring a Sequence Model Trained on a Synthetic Task" (shown: the start of the title) | https://arxiv.org/abs/2210.13382 (Li et al., ICLR 2023) | Kenneth Li, Aspen K. Hopkins, David Bau, Fernanda Viégas, Hanspeter Pfister, Martin Wattenberg | CC BY 4.0 (arXiv abstract page) | Row 12 (`movelists`, on "Othello") |
| `public/real/li2023-fig2-board.png` | Fig. 2 (B), lower-left panel of the same paper: the "World State" board probed from the model's internal representation (crop of page 6; a fragment of the neighbouring panel's label painted white) | https://arxiv.org/abs/2210.13382 | Li et al. | CC BY 4.0 | Row 12 (`movelists`, on "board") |
| `public/real/cwm-p1-01.png` | First page of "Code World Models for General Game Playing" (shown: title, authors, "Google DeepMind"). Copied from reel 47 | https://arxiv.org/abs/2510.04542 (Lehrach et al., 2025, Google DeepMind) | Lehrach et al. | CC BY 4.0 (arXiv abstract page) | Row 14 (`written`, on "program") and row 25 (`shrink`, on "DeepMind") |
| `public/real/aguilar2026-cwm-p1.png` | First page of "When a Verified World Model Still Loses: Play-Adequacy vs Prediction-Accuracy in LLM-Synthesized Code World Models" (shown: the title block) | https://arxiv.org/abs/2607.14169 (Aguilar Martín, 2026) | Javier Aguilar Martín | CC BY 4.0 (own preprint) | Row 17 (`scoreboard`, on "reproduced") and row 29 (`passed100`, on "my") |
| `public/real/aguilar2026-cwm-p13.png` | Page 13 of the same preprint (shown: Table 6, the two win rates 0.495 and 0.404; the row highlights are ours) | https://arxiv.org/abs/2607.14169 | Javier Aguilar Martín | CC BY 4.0 (own preprint) | Row 31 (`winmeter`, on "Out"; rows lit on "fewer" and "correct") |
| `public/real/aguilar2026-infer-p1.png` | First page of "An Omitted Mode Is a Rare Rule: The Sampling-Verification Danger Law in Continuous Code World Models" (shown: the title block) | https://arxiv.org/abs/2608.17956 (Aguilar Martín, 2026) | Javier Aguilar Martín | CC BY 4.0 (own preprint) | Row 43 (`cart`, on "physical") |

Not used: the preprint arXiv:2608.17956 has no circle-fit figure (its figures are the danger
curve, the reach distributions, return violins, the danger quadrant and off-mode error), so rows
44-49 keep their drawings.
