# Reel v8 — «Sometimes the Small Model Is Cheaper. But What Decides It?» (EN, vertical)
Javier 2026-12-11: only Connect Four; failure cases stay in the article. Omissions are not errors.
v8c: expert check passed (fidelity OK; running score real, sequence L W L W L L L W L W W L W W W W L L L W W W W W W L W W L D).
v8b: viewer fixes (who Opus/Haiku are, search is the small one's own tool, receipts per win without $).
v8 (Javier 2026-12-11): David vs Goliath leads; money becomes a secondary bonus (most viewers don't pay per call). Roles of "who wins" and "what it costs" inverted vs v6. Cover E ("Small AI beat the big one").

Fixed names: THE BIG ONE = OPUS (giant amber robot); THE SMALL ONE = HAIKU (tiny teal robot + its rule sheet + a search chip; label "Haiku's rules + search"); THE BOARD (real game 2 vs Opus, replayed from the moves JSON); THE SCORE (running series score, top centre).

1. [Frame 0: the real game mid-way; the amber robot is drawn huge, the teal one tiny, as in cover E. Top centre THE SCORE "Small 0 – 0 Big" starts ticking game by game in the real order of the 30 games (games.json, field winner; NOT the replay file, which lacks games 8, 13, 22). Opus leads early. No bills anywhere until scene 7.] — "Claude's smallest AI took on one of its biggest, at Connect Four. And the small one didn't even play." (curious)
2. [The giant leans over the board and thinks hard before each amber disc. THE SCORE keeps ticking quietly through scenes 2–4 and pauses at 9–10 after game 19, Opus ahead.] — "Opus, the big one, thinks hard about every single move."
3. [The tiny robot reads a page of plain-English rules and writes a short sheet: "legal moves / what each move does / who has won".] — "Haiku, the small one, just reads the rules once and writes them down as a short program."
4. [The tiny robot plugs its own search chip into its sheet; faint future boards fan out; the chip drops the teal disc.] — "Then it hands them to a plain search program, like a chess computer, that tries hundreds of possible futures before each move."
5. [The game ends: the teal diagonal lights up, the giant is stunned. THE SCORE runs the real comeback (six wins in a row, games 20–25) and lands on the full scoreboard "Haiku's team 17 – Opus 12" (1 draw). Author cameo: amazed.] — "In thirty games, the small one's team won seventeen. The big one, twelve." (amazed)
6. [Haiku ticks its sheet while the chip plays.] — "That's the trick: the small AI doesn't have to play well. It only has to get the rules right."
7. [Sticker "+ bonus". Two receipts labelled "per win": Opus's one unrolls off screen; the small team's is a sliver. No dollar figures on them, so the picture never contradicts "thousands".] — "And as a bonus, each of its wins cost thousands of times less." 
8. [Verdict card: "Rules you can write down → small AI + search".] — "It works when every rule can be written down, like this game's. So before you put the biggest AI on every step, ask: could the rules be written down once?" (confident)
9. [Outro card] — "More at javieraguilar.ai"

Caption (not voiced): where it breaks (a rare rule missing; vague instructions on a real planning task) → article; Haiku at max effort playing directly also wins, at a big-model price → article; 5/5 rule versions right first time; vs the same fixed opponent the small team won 63 of 100, Opus 44; Opus paid $0.18 in the game shown.
Source notes: L2 "Opus 5.5 (medium) choose every move". L3 article "writes Connect Four as Python from the rules text"; "legal moves, what each move does, who has won". L4 MCTS 400 sims. L5 games.json 17–12–1. L7 ">3,000×" (head-to-head ~5,400×); "$0.003 per version"; $0.18 = GIF alt text. L8 "ask whether the decision has rules you could write down".
