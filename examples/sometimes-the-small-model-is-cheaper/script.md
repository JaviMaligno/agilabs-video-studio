# Reel v6 — «Sometimes the Small Model Is Cheaper. But What Decides It?» (EN, vertical, ~45 s)
Javier 2026-12-11: only Connect Four; failure cases stay in the article. Omissions are not errors.

Fixed names: OPUS (big amber robot, bill meter); HAIKU'S SIDE (small teal robot + its rule sheet + a search chip; label "Haiku's rules + search"); THE BOARD (real game 2 vs Opus, replayed from the moves JSON).

1. [Frame 0: the real game mid-way. Amber discs drop, Opus's bill meter ticks up in cents; teal meter frozen at $0.] — "Two AIs, one game of Connect Four. Only one of them is paying." (curious)
2. [Opus leans over the board; a coin drops into its meter with each amber disc.] — "Opus, a big, expensive AI, thinks about every single move, and every move goes on the bill."
3. [Haiku reads a page of plain-English rules and writes a short sheet: "legal moves / what each move does / who has won". Tag: "$0.003, once".] — "Haiku, a small, cheap one, doesn't play at all. It reads the rules in plain English and turns them into a short program, once."
4. [A search chip plugs into Haiku's sheet; faint future boards fan out; the chip drops the teal disc. Teal meter stays $0.] — "Then a search program, like a chess computer, plays on Haiku's rules, trying hundreds of possible futures before each move. No AI, no bill."
5. [The game ends: the teal diagonal lights up. Meters: Opus $0.18, Haiku's side $0. Then scoreboard "Haiku's side 17 – Opus 12" (1 draw). Author cameo, role.] — "In thirty games, Haiku's side won seventeen, Opus twelve."
6. [Two receipts: a tiny one; one that unrolls off screen. "thousands of times cheaper per win".] — "And each of its wins cost thousands of times less."
7. [Haiku ticks its sheet while the chip plays. Author cameo: amazed.] — "That's the trick: the cheap AI doesn't have to play well. It only has to get the rules right." (amazed)
8. [Verdict card: "Rules you can write down → small AI + search".] — "It works when every rule can be written down, like this game's. So before you pay a big AI for every step, ask: could the rules be written down once?" (confident)
9. [Outro card] — "More at javieraguilar.ai"

Caption (not voiced): where it breaks (a rare rule missing; vague instructions on a real planning task) → article; 5/5 rule versions right first time; 63 of 100 vs a fixed opponent; Opus paid $0.18 in the game shown.
Source notes: L3 article "writes Connect Four as Python from the rules text"; "legal moves, what each move does, who has won"; five versions, all passed first attempt. L4 MCTS 400 sims. L5 games.json 17–12–1; $0.18 = GIF/alt text. L6 ">3,000×" (head-to-head ~5,400×). L7 "Haiku only had to translate the rules correctly". L8 article conclusion "ask whether the decision has rules you could write down".
